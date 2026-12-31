from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.app.core.database import Base, get_db
from backend.app.main import app
from backend.app.core.security import create_access_token
from backend.app.models.catalog import Product, ProductVariant, ProfessionalProfile, Salon, Service
from backend.app.models.booking import Booking, BookingStatus
from backend.app.models.commerce import EscrowStatus, ReturnRequest, ReturnStatus, SellerEscrowRecord, SellerListing, SubOrder, SubOrderStatus
from backend.app.models.order import Order, OrderItem, OrderStatus
from backend.app.schemas.commerce import ReturnDecisionRequest
from backend.app.models.review import Review
from backend.app.models.user import User, UserRole
from backend.app.schemas.commerce import ReservationItem
from backend.app.services.ai_concierge_service import build_catalog_context, detect_mentioned_city
from backend.app.services.catalog_hygiene import reconcile_live_catalog_integrity
from backend.app.services.commerce_service import CommerceService


def _make_client():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSession = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    db = TestingSession()
    seller = User(
        id=10,
        email="seller@glamgo.com",
        full_name="Lumière Seller",
        hashed_password="x",
        role=UserRole.SELLER,
        is_active=True,
    )
    buyer = User(
        id=11,
        email="buyer@qa.test",
        full_name="QA Buyer",
        hashed_password="x",
        role=UserRole.CUSTOMER,
        is_active=True,
    )
    svc = Service(
        id="s1",
        name="The Signature Facial",
        category="Skin",
        price=1499.0,
        duration="75 min",
        img="https://example.com/s1.jpg",
        desc="Restorative glow facial.",
        service_cities="Mumbai,Bengaluru,Delhi",
        audience="women",
        is_active=True,
    )
    prod = Product(
        id="b2",
        brand="THE BOTANIST",
        name="Barrier Repair Moisturiser",
        category="Skincare",
        price=1490.0,
        stock=97,
        img="https://example.com/b2.jpg",
        description="Ceramides & squalane.",
        audience="unisex",
        is_active=True,
    )
    v1 = ProductVariant(product_id="b2", name="50 ml", stock=50)
    v2 = ProductVariant(product_id="b2", name="100 ml", stock=47)
    db.add_all([seller, buyer, svc, prod, v1, v2])
    db.commit()

    def override_get_db():
        s = TestingSession()
        try:
            yield s
        finally:
            s.close()

    app.dependency_overrides[get_db] = override_get_db
    return TestClient(app), db


def test_reconcile_live_catalog_and_b2_self_heal():
    _client, db = _make_client()
    try:
        assert db.query(SellerListing).filter(SellerListing.product_id == "b2").count() == 0

        stats = reconcile_live_catalog_integrity(db)
        assert stats["services_city_updated"] == 1
        assert stats["products_listings_repaired"] == 1

        s1 = db.query(Service).filter(Service.id == "s1").first()
        assert s1.service_cities == "Bengaluru"

        listings = db.query(SellerListing).filter(
            SellerListing.product_id == "b2", SellerListing.is_active == True
        ).all()
        assert len(listings) >= 1

        # Remove listings again to prove reserve_inventory self-heals on-the-fly
        for li in listings:
            db.delete(li)
        db.commit()

        prod = db.query(Product).filter(Product.id == "b2").first()
        prod.stock = 50
        db.commit()

        res = CommerceService.reserve_inventory(
            db,
            user_id=11,
            items=[ReservationItem(product_id="b2", variant_name="50 ml", qty=1)],
        )
        assert res["reservation_token"]
    finally:
        app.dependency_overrides.clear()
        db.close()


def test_concierge_blocks_mumbai_at_home_facial_and_allows_bengaluru():
    client, db = _make_client()
    try:
        reconcile_live_catalog_integrity(db)

        assert detect_mentioned_city("I want a facial in Mumbai") == "Mumbai"
        assert detect_mentioned_city("facial in Bangalore") == "Bengaluru"

        ctx, validators = build_catalog_context(
            db, city="Bengaluru", audience="women", user=None, message="facial in Mumbai"
        )
        assert "NOT available in Mumbai" in ctx
        assert validators["valid_service_ids"] == set()

        r_mum = client.post(
            "/api/v1/concierge/chat",
            json={"message": "I want a facial in Mumbai", "city": "Mumbai", "audience": "women"},
        )
        assert r_mum.status_code == 200
        body_mum = r_mum.json()
        assert "bengaluru" in body_mum["reply"].lower()
        assert not any(a.get("action") in ("book-home", "service-detail") for a in body_mum["actions"])
        assert any(a.get("action") == "location-set" for a in body_mum["actions"])

        r_blr = client.post(
            "/api/v1/concierge/chat",
            json={"message": "Recommend a facial", "city": "Bengaluru", "audience": "women"},
        )
        assert r_blr.status_code == 200
        body_blr = r_blr.json()
        assert any(a.get("action") == "book-home" for a in body_blr["actions"])
    finally:
        app.dependency_overrides.clear()
        db.close()


def test_salon_review_counts_match_real_reviews():
    client, db = _make_client()
    try:
        salon = Salon(
            id="ml2",
            name="Apex Barber & Spa",
            city="Bengaluru",
            area="Indiranagar, Bengaluru",
            distance="1.9 km away",
            rating=4.9,
            reviews=196,
            price=900.0,
            img="https://example.com/ml2.jpg",
            services_list="Hair,Beard,Spa",
            hours="9:30 AM - 9:00 PM",
            about="Grooming lounge",
            audience="men",
        )
        db.add(salon)
        db.commit()

        # No rows in reviews table -> must report 0 (never stale 196)
        r0 = client.get("/api/v1/salons/")
        assert r0.status_code == 200
        apex0 = next(x for x in r0.json() if x["id"] == "ml2")
        assert apex0["reviews"] == 0
        assert client.get("/api/v1/reviews", params={"item_id": "ml2", "item_type": "salon"}).json() == []

        # Submitting a real review updates live count & average immediately
        auth = {"Authorization": f"Bearer {create_access_token(11, 'customer')}"}
        post = client.post(
            "/api/v1/reviews",
            json={"item_id": "ml2", "item_type": "salon", "rating": 5, "comment": "Great cut and spa!"},
            headers=auth,
        )
        assert post.status_code == 200

        r1 = client.get("/api/v1/salons/")
        assert r1.status_code == 200
        apex1 = next(x for x in r1.json() if x["id"] == "ml2")
        assert apex1["reviews"] == 1
        assert apex1["rating"] == 5.0
        assert db.query(Review).filter(Review.item_id == "ml2").count() == 1
    finally:
        app.dependency_overrides.clear()
        db.close()


def _upload_dummy_file(client: TestClient, headers: dict, category: str, filename: str, content_type: str = "image/jpeg"):
    resp = client.post(
        "/api/v1/partners/uploads",
        headers=headers,
        files={"file": (filename, b"\xff\xd8\xff\xe0dummy", content_type)},
        data={"category": category},
    )
    assert resp.status_code == 200, resp.text
    return resp.json()


def test_specialist_structured_application_and_approval():
    client, db = _make_client()
    try:
        admin = User(
            id=99,
            email="admin@glamgo.com",
            full_name="GlamGo Admin",
            hashed_password="x",
            role=UserRole.ADMIN,
            is_active=True,
        )
        db.add(admin)
        db.commit()

        buyer_headers = {"Authorization": f"Bearer {create_access_token(11, 'customer')}"}
        admin_headers = {"Authorization": f"Bearer {create_access_token(99, 'admin')}"}

        photo = _upload_dummy_file(client, buyer_headers, "specialist_photo", "ananya.jpg")
        assert photo["is_public"] is True
        id_proof = _upload_dummy_file(client, buyer_headers, "specialist_id_proof", "aadhaar.pdf", "application/pdf")
        assert id_proof["is_public"] is False

        payload = {
            "role": "professional",
            "name": "Ananya Rao",
            "phone": "+91 98765 43210",
            "city": "Bengaluru",
            "price": 1299,
            "description": "Senior skincare and bridal artist.",
            "specialist_application": {
                "personal_kyc": {
                    "full_name": "Ananya Rao",
                    "mobile": "+91 98765 43210",
                    "email": "ananya@glamgo.test",
                    "gender": "Female",
                    "profile_photo": photo,
                    "govt_id_type": "Aadhaar",
                    "govt_id_proof": [id_proof],
                    "address": "12th Main, Indiranagar, Bengaluru",
                    "city": "Bengaluru",
                    "pin_code": "560038",
                },
                "skills_experience": {
                    "audience": "women",
                    "categories": ["Skin", "Bridal"],
                    "experience_years": "6 years",
                    "bio": "Certified dermal therapist specializing in bridal glow and calm facials.",
                    "visit_fee": 1299,
                    "certificates": [],
                },
                "availability_areas": {
                    "city": "Bengaluru",
                    "service_areas": "Indiranagar, Koramangala, HSR Layout",
                    "working_days": ["Mon", "Wed", "Fri", "Sat"],
                    "working_hours": "9:00 AM - 7:00 PM",
                    "own_conveyance": True,
                },
                "kit_portfolio": {
                    "owns_kit": True,
                    "product_brands": "Dermalogica, Forest Essentials, MAC",
                    "portfolio_photos": [],
                    "instagram_url": "https://instagram.com/ananyabeauty",
                },
                "payment_details": {
                    "bank_name": "HDFC Bank",
                    "account_holder_name": "Ananya Rao",
                    "account_number": "50100234567890",
                    "ifsc_code": "HDFC0001234",
                    "upi_id": "ananya@okhdfcbank",
                    "bank_proof": [],
                },
                "hygiene_agreement": True,
            },
        }

        res = client.post("/api/v1/partners/apply", json=payload, headers=buyer_headers)
        assert res.status_code == 200, res.text
        draft = res.json()
        assert draft["role"] == "Professional"
        assert draft["name"] == "Ananya Rao"
        assert draft["price"] == 1299.0
        assert draft["application_data"]["skills_experience"]["categories"] == ["Skin", "Bridal"]

        appr = client.patch(f"/api/v1/admin/partners/drafts/{draft['id']}/approve", headers=admin_headers)
        assert appr.status_code == 200, appr.text

        pro = db.query(ProfessionalProfile).filter(ProfessionalProfile.user_id == 11).first()
        assert pro is not None
        assert pro.name == "Ananya Rao"
        assert pro.city == "Bengaluru"
        assert pro.area == "Indiranagar, Koramangala, HSR Layout"
        assert pro.specialty == "Skin, Bridal"
        assert pro.experience == "6 years"
        assert pro.audience == "women"
        assert pro.price == 1299.0
        assert pro.img == photo["url"]
    finally:
        app.dependency_overrides.clear()
        db.close()


def test_seller_structured_application_validation_and_persistence():
    client, db = _make_client()
    try:
        buyer_headers = {"Authorization": f"Bearer {create_access_token(11, 'customer')}"}
        logo = _upload_dummy_file(client, buyer_headers, "seller_logo", "brand-logo.png", "image/png")
        assert logo["is_public"] is True
        id_proof = _upload_dummy_file(client, buyer_headers, "seller_id_proof", "pan.pdf", "application/pdf")
        assert id_proof["is_public"] is False
        brand_auth = _upload_dummy_file(client, buyer_headers, "seller_brand_auth", "auth-letter.pdf", "application/pdf")
        assert brand_auth["is_public"] is False

        base_payload = {
            "role": "seller",
            "name": "Lumière Botanicals",
            "phone": "+91 98200 11223",
            "city": "Mumbai",
            "price": 1450,
            "description": "Clean skincare brand distributor.",
            "seller_application": {
                "business_owner": {
                    "brand_name": "Lumière Botanicals",
                    "legal_business_name": "Lumière Botanicals LLP",
                    "business_type": "Partnership / LLP",
                    "contact_name": "Rhea Mehta",
                    "mobile": "+91 98200 11223",
                    "email": "rhea@lumiere.test",
                    "brand_logo": logo,
                    "owner_id_proof": [id_proof],
                },
                "tax_authenticity": {
                    "pan_number": "ABCDE1234F",
                    "gstin": "27ABCDE1234F1Z5",
                    "gst_certificate": [],
                    "seller_type": "Authorised Distributor",
                    "brand_auth_docs": [],
                    "trademark_or_license_docs": [],
                },
                "warehouse_pickup": {
                    "address": "Unit 4B, Lower Parel Industrial Estate",
                    "city": "Mumbai",
                    "state": "Maharashtra",
                    "pin_code": "400013",
                    "pickup_contact_name": "Rhea Mehta",
                    "pickup_contact_phone": "+91 98200 11223",
                    "pan_india_shipping": True,
                },
                "catalog_ops": {
                    "categories": ["Skincare", "Haircare"],
                    "audience": "unisex",
                    "approx_skus": "15-30 SKUs",
                    "avg_price": 1450,
                    "dispatch_lead_time": "24 hours",
                    "sample_photos": [],
                    "website_or_instagram": "https://instagram.com/lumierebotanicals",
                },
                "policies": {
                    "min_shelf_life": "18 months",
                    "accept_7day_returns": True,
                    "shipping_mode": "GlamGo Courier Pickup",
                },
                "payment_details": {
                    "bank_name": "ICICI Bank",
                    "account_holder_name": "Lumière Botanicals LLP",
                    "account_number": "000105012345",
                    "ifsc_code": "ICIC0000001",
                    "upi_id": "lumiere@icici",
                    "bank_proof": [],
                },
                "authenticity_agreement": True,
            },
        }

        # Authorised Distributor without brand_auth_docs MUST fail with 422
        bad = client.post("/api/v1/partners/apply", json=base_payload, headers=buyer_headers)
        assert bad.status_code == 422, bad.text

        # With brand_auth_docs -> succeeds and persists application_data
        base_payload["seller_application"]["tax_authenticity"]["brand_auth_docs"] = [brand_auth]
        ok = client.post("/api/v1/partners/apply", json=base_payload, headers=buyer_headers)
        assert ok.status_code == 200, ok.text
        draft = ok.json()
        assert draft["role"] == "Product Seller"
        assert draft["name"] == "Lumière Botanicals"
        assert draft["price"] == 1450.0
        assert draft["application_data"]["tax_authenticity"]["pan_number"] == "ABCDE1234F"
        assert len(draft["application_data"]["tax_authenticity"]["brand_auth_docs"]) == 1
    finally:
        app.dependency_overrides.clear()
        db.close()


def test_public_product_and_service_image_uploads():
    client, db = _make_client()
    try:
        seller_headers = {"Authorization": f"Bearer {create_access_token(10, 'seller')}"}
        p_up = _upload_dummy_file(client, seller_headers, "product_image", "serum.jpg")
        s_up = _upload_dummy_file(client, seller_headers, "service_image", "facial.jpg")
        assert p_up["is_public"] is True
        assert s_up["is_public"] is True
        # Unauthenticated guest GET must return 200 OK (never 401)
        assert client.get(p_up["url"]).status_code == 200
        assert client.get(s_up["url"]).status_code == 200
    finally:
        app.dependency_overrides.clear()
        db.close()


def test_multivariant_seller_stock_update_distributes_and_targets_variant():
    client, db = _make_client()
    try:
        reconcile_live_catalog_integrity(db)
        seller_headers = {"Authorization": f"Bearer {create_access_token(10, 'seller')}"}
        # Targeted variant update keeps the other variant untouched
        r_var = client.patch(
            "/api/v1/partners/seller/products/b2/stock",
            json={"stock": 25, "variant_name": "50 ml"},
            headers=seller_headers,
        )
        assert r_var.status_code == 200, r_var.text
        listings_after_var = {
            l.variant_name: l.stock
            for l in db.query(SellerListing).filter(SellerListing.product_id == "b2").all()
        }
        assert listings_after_var["50 ml"] == 25
        assert listings_after_var["100 ml"] > 0

        # Unscoped update distributes evenly instead of zeroing idx > 0
        r_all = client.patch(
            "/api/v1/partners/seller/products/b2/stock",
            json={"stock": 40},
            headers=seller_headers,
        )
        assert r_all.status_code == 200, r_all.text
        assert r_all.json()["stock"] == 40
        db.expire_all()
        stocks = sorted(
            l.stock for l in db.query(SellerListing).filter(SellerListing.product_id == "b2").all()
        )
        assert all(st > 0 for st in stocks)
        assert sum(stocks) == 40
    finally:
        app.dependency_overrides.clear()
        db.close()


def test_order_cancel_restocks_claws_back_escrow_and_restores_wallet():
    client, db = _make_client()
    try:
        reconcile_live_catalog_integrity(db)
        lst = db.query(SellerListing).filter(SellerListing.product_id == "b2", SellerListing.variant_name == "50 ml").first()
        before_stock = lst.stock
        lst.stock = before_stock - 2

        buyer = db.query(User).filter(User.id == 11).first()
        buyer.wallet_credits = 100.0
        order = Order(
            id="ORD-CAN1",
            customer_id=11,
            date="2026-12-30",
            subtotal=2980.0,
            discount=0.0,
            shipping_fee=0.0,
            wallet_credit_applied=200.0,
            total=2780.0,
            status=OrderStatus.PLACED,
            payment_method="COD",
            payment_status="pending",
            address_label="Home",
            address_text="Indiranagar, Bengaluru",
        )
        sub = SubOrder(
            id="SUB-CAN1",
            parent_order_id="ORD-CAN1",
            seller_id=10,
            subtotal=2980.0,
            total=2980.0,
            commission_amount=447.0,
            seller_payout=2533.0,
            status=SubOrderStatus.PLACED,
        )
        escrow = SellerEscrowRecord(
            suborder_id="SUB-CAN1",
            seller_id=10,
            gross_amount=2980.0,
            platform_fee=447.0,
            net_settlement=2533.0,
            status=EscrowStatus.HELD_IN_ESCROW,
        )
        oi = OrderItem(
            order_id="ORD-CAN1",
            suborder_id="SUB-CAN1",
            product_id="b2",
            seller_listing_id=lst.id,
            seller_id=10,
            name="Barrier Repair Moisturiser",
            variant_name="50 ml",
            qty=2,
            price=1490.0,
        )
        db.add_all([order, sub, escrow, oi])
        db.commit()

        buyer_headers = {"Authorization": f"Bearer {create_access_token(11, 'customer')}"}
        res = client.post("/api/v1/orders/ORD-CAN1/cancel", headers=buyer_headers)
        assert res.status_code == 200, res.text
        assert res.json()["status"] == "cancelled"

        db.expire_all()
        assert db.query(SellerListing).filter(SellerListing.id == lst.id).first().stock == before_stock
        assert db.query(SellerEscrowRecord).filter(SellerEscrowRecord.suborder_id == "SUB-CAN1").first().status == EscrowStatus.CLAWBACK_REFUND
        assert db.query(User).filter(User.id == 11).first().wallet_credits == 300.0
    finally:
        app.dependency_overrides.clear()
        db.close()


def test_wallet_only_return_approval_credits_wallet_without_400():
    _client, db = _make_client()
    try:
        buyer = db.query(User).filter(User.id == 11).first()
        buyer.wallet_credits = 0.0
        order = Order(
            id="ORD-WAL1",
            customer_id=11,
            date="2026-12-30",
            subtotal=500.0,
            discount=0.0,
            shipping_fee=0.0,
            wallet_credit_applied=500.0,
            total=0.0,
            status=OrderStatus.DELIVERED,
            payment_method="Razorpay",
            payment_status="completed",
            address_label="Home",
            address_text="Bengaluru",
        )
        sub = SubOrder(
            id="SUB-WAL1",
            parent_order_id="ORD-WAL1",
            seller_id=10,
            subtotal=500.0,
            total=500.0,
            commission_amount=75.0,
            seller_payout=425.0,
            status=SubOrderStatus.DELIVERED,
        )
        oi = OrderItem(
            order_id="ORD-WAL1",
            suborder_id="SUB-WAL1",
            product_id="b2",
            seller_id=10,
            name="Barrier Repair Moisturiser",
            qty=1,
            price=500.0,
        )
        db.add_all([order, sub, oi])
        db.flush()
        ret = ReturnRequest(
            id="RET-WAL1",
            suborder_id="SUB-WAL1",
            order_item_id=oi.id,
            customer_id=11,
            seller_id=10,
            return_qty=1,
            reason="Damaged",
            status=ReturnStatus.REQUESTED,
            refund_amount=500.0,
            refund_paise=50000,
            refund_status="NONE",
        )
        db.add(ret)
        db.commit()

        decided = CommerceService.decide_return(
            db, seller_id=10, return_id="RET-WAL1", data=ReturnDecisionRequest(action="APPROVE", restock_inventory=False)
        )
        assert decided.status == ReturnStatus.REFUNDED
        assert decided.refund_status == "WALLET_CREDITED"
        assert db.query(User).filter(User.id == 11).first().wallet_credits == 500.0
    finally:
        app.dependency_overrides.clear()
        db.close()


def test_booking_terminal_guard_salon_dispatch_and_otp_redaction():
    client, db = _make_client()
    try:
        admin = User(id=99, email="admin@bk.test", full_name="Admin", hashed_password="x", role=UserRole.ADMIN, is_active=True)
        pro = ProfessionalProfile(id=50, name="Verified Pro", city="Bengaluru", area="Indiranagar", specialty="Skin", experience="5 yrs", price=1499.0, img="https://example.com/p.jpg", is_verified=True)
        salon = Salon(id="sal-bk1", name="Test Salon", city="Bengaluru", area="Indiranagar", distance="1 km", price=900.0, img="https://example.com/s.jpg", services_list="Hair", hours="10-8", about="Studio", is_active=True)
        sal_svc = Service(id="sal-svc-1", name="Salon Cut", category="Hair", price=900.0, duration="45 min", img="https://example.com/sc.jpg", desc="Cut", salon_id="sal-bk1", is_active=True)
        bk_done = Booking(
            id="BK-DONE",
            customer_id=11,
            type="home",
            title="Signature Facial",
            service_id="s1",
            date="2026-12-20",
            time="11:00 AM",
            location="Indiranagar",
            price=1499.0,
            status=BookingStatus.COMPLETED,
            payment_status="completed",
            arrival_otp="7788",
        )
        db.add_all([admin, pro, salon, sal_svc, bk_done])
        db.commit()

        buyer_headers = {"Authorization": f"Bearer {create_access_token(11, 'customer')}"}
        admin_headers = {"Authorization": f"Bearer {create_access_token(99, 'admin')}"}

        # Cannot cancel an already COMPLETED booking
        r_can = client.patch("/api/v1/bookings/BK-DONE/status", json={"status": "cancelled"}, headers=buyer_headers)
        assert r_can.status_code == 400

        # Salon booking with "Any available expert" must NOT assign an at-home ProfessionalProfile
        r_sal = client.post(
            "/api/v1/bookings/",
            json={"type": "salon", "service_id": "sal-svc-1", "salon_id": "sal-bk1", "date": "2026-12-31", "time": "12:00 PM", "location": "Indiranagar"},
            headers=buyer_headers,
        )
        assert r_sal.status_code == 200, r_sal.text
        db.expire_all()
        sal_bk = db.query(Booking).filter(Booking.id == r_sal.json()["id"]).first()
        assert sal_bk is not None
        assert sal_bk.professional_id is None

        # GET /bookings/{id} redacts arrival_otp for Admin
        r_adm_get = client.get("/api/v1/bookings/BK-DONE", headers=admin_headers)
        assert r_adm_get.status_code == 200
        assert r_adm_get.json()["arrival_otp"] is None
    finally:
        app.dependency_overrides.clear()
        db.close()


def test_professional_review_and_duplicate_upsert():
    client, db = _make_client()
    try:
        pro = ProfessionalProfile(id=77, name="Meera Pro", city="Bengaluru", area="Indiranagar", specialty="Skin", experience="5 yrs", price=1200.0, img="https://example.com/m.jpg", is_verified=True, reviews=0)
        db.add(pro)
        db.commit()

        buyer_headers = {"Authorization": f"Bearer {create_access_token(11, 'customer')}"}
        r1 = client.post("/api/v1/reviews", json={"item_id": "77", "item_type": "professional", "rating": 4, "comment": "Very good"}, headers=buyer_headers)
        assert r1.status_code == 200, r1.text
        r2 = client.post("/api/v1/reviews", json={"item_id": "77", "item_type": "professional", "rating": 5, "comment": "Amazing!"}, headers=buyer_headers)
        assert r2.status_code == 200, r2.text

        pros = client.get("/api/v1/professionals/").json()
        meera = next(p for p in pros if p["id"] == 77)
        assert meera["reviews"] == 1
        assert meera["rating"] == 5.0
    finally:
        app.dependency_overrides.clear()
        db.close()


def test_token_lifetimes_and_refresh_rotation():
    from backend.app.core.config import settings
    from backend.app.core.security import create_refresh_token

    assert settings.ACCESS_TOKEN_EXPIRE_MINUTES >= 1440
    assert settings.REFRESH_TOKEN_EXPIRE_DAYS >= 90

    client, db = _make_client()
    try:
        valid_refresh = create_refresh_token(11, "customer")
        r_ok = client.post("/api/v1/auth/refresh", json={"refresh_token": valid_refresh})
        assert r_ok.status_code == 200, r_ok.text
        data = r_ok.json()
        assert data["access_token"]
        assert data["refresh_token"]

        r_bad = client.post("/api/v1/auth/refresh", json={"refresh_token": "invalid.token.value"})
        assert r_bad.status_code == 401
    finally:
        app.dependency_overrides.clear()
        db.close()
