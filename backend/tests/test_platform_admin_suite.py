from datetime import datetime, timedelta, timezone
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.app.core.database import Base, get_db, ensure_phase13_schema_columns
from backend.app.core.security import create_access_token
from backend.app.main import app
from backend.app.models.admin import BroadcastCampaign, DeletedUserAudit, SupportInquiry
from backend.app.models.booking import Booking, BookingStatus
from backend.app.models.catalog import Salon, Service
from backend.app.models.commerce import EscrowStatus, SellerEscrowRecord, SubOrder, SubOrderStatus
from backend.app.models.order import Order, OrderStatus
from backend.app.models.user import Notification, User, UserRole


def _make_suite_client():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSession = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)
    ensure_phase13_schema_columns(engine)

    db = TestingSession()
    now = datetime.now(timezone.utc)
    db.add_all([
        User(id=1, email="admin@suite.test", full_name="Suite Admin", hashed_password="x", role=UserRole.ADMIN, is_active=True, created_at=now),
        User(id=2, email="cust@suite.test", full_name="=EVIL Customer", phone="9876543210", hashed_password="x", role=UserRole.CUSTOMER, is_active=True, created_at=now),
        User(id=3, email="cust2@suite.test", full_name="Second Customer", phone="9876500001", hashed_password="x", role=UserRole.CUSTOMER, is_active=True, created_at=now),
        User(id=4, email="seller@suite.test", full_name="Glow Seller", phone="9876500002", hashed_password="x", role=UserRole.SELLER, is_active=True, created_at=now),
        Salon(id="sal-s1", owner_id=4, name="Atelier BLR", city="Bengaluru", area="Indiranagar", distance="1 km", price=999.0, img="https://example.com/s.jpg", services_list="Skin", hours="10-8", about="Studio", is_active=True),
        Service(id="svc-s1", name="Hydra Facial", category="Skin", price=1499.0, duration="60 min", img="https://example.com/f.jpg", desc="Facial", is_active=True),
        Booking(id="BK-S1", customer_id=2, type="home", title="Hydra Facial", service_id="svc-s1", date="2027-01-10", time="11:00 AM", location="Bengaluru", price=1499.0, status=BookingStatus.CONFIRMED, payment_status="completed", created_at=now),
        Order(id="ORD-S1", customer_id=2, date="2027-01-01", subtotal=1200.0, discount=0.0, shipping_fee=0.0, total=1200.0, status=OrderStatus.DELIVERED, payment_method="Razorpay", payment_status="completed", address_label="Home", address_text="Bengaluru", coupon_code="GLAM10", created_at=now),
        SubOrder(id="SUB-S1", parent_order_id="ORD-S1", seller_id=4, subtotal=1200.0, total=1200.0, commission_amount=180.0, seller_payout=1020.0, status=SubOrderStatus.DELIVERED),
        SellerEscrowRecord(
            seller_id=4,
            suborder_id="SUB-S1",
            gross_amount=1200.0,
            platform_fee=180.0,
            net_settlement=1020.0,
            status=EscrowStatus.HELD_IN_ESCROW,
            delivered_at=now - timedelta(days=10),
            matures_at=now - timedelta(days=1),
        ),
    ])
    db.commit()

    def override_get_db():
        s = TestingSession()
        try:
            yield s
        finally:
            s.close()

    app.dependency_overrides[get_db] = override_get_db
    return TestClient(app), db


def _hdr(uid: int, role: str) -> dict:
    return {"Authorization": f"Bearer {create_access_token(uid, role)}"}


def test_self_delete_admin_delete_and_csv_export():
    client, db = _make_suite_client()
    try:
        # Admin cannot self-delete
        assert client.post("/api/v1/users/me/delete-account", json={"confirmation": "DELETE"}, headers=_hdr(1, "admin")).status_code == 400
        # Wrong confirmation word blocked
        assert client.post("/api/v1/users/me/delete-account", json={"confirmation": "YES"}, headers=_hdr(2, "customer")).status_code == 400

        # Active CSV neutralizes Excel formula injection
        csv_res = client.get("/api/v1/admin/users/export?scope=active", headers=_hdr(1, "admin"))
        assert csv_res.status_code == 200
        assert "'=EVIL Customer" in csv_res.text

        # Self delete succeeds and logs DeletedUserAudit
        r_self = client.post("/api/v1/users/me/delete-account", json={"confirmation": "DELETE", "reason": "Testing", "source_panel": "web_profile"}, headers=_hdr(2, "customer"))
        assert r_self.status_code == 200, r_self.text
        assert r_self.json()["deleted"] is True

        # Admin delete customer 3
        r_adm = client.delete("/api/v1/admin/users/3?reason=Duplicate", headers=_hdr(1, "admin"))
        assert r_adm.status_code == 200, r_adm.text

        del_list = client.get("/api/v1/admin/users/deleted", headers=_hdr(1, "admin"))
        assert del_list.status_code == 200
        summary = del_list.json()["summary"]
        assert summary["total_deleted"] == 2
        assert summary["self_deleted"] == 1
        assert summary["admin_deleted"] == 1

        db.expire_all()
        assert db.query(User).filter(User.id == 2).first().is_active is False
        assert db.query(DeletedUserAudit).count() == 2
    finally:
        app.dependency_overrides.clear()
        db.close()


def test_admin_analytics_and_multichannel_broadcast():
    client, db = _make_suite_client()
    try:
        an = client.get("/api/v1/admin/analytics?days=14", headers=_hdr(1, "admin"))
        assert an.status_code == 200, an.text
        body = an.json()
        assert len(body["daily"]) == 14
        assert body["kpis"]["bookings_window"] == 1
        assert body["kpis"]["orders_window"] == 1
        assert body["kpis"]["revenue_window"] == 2699.0

        bc = client.post(
            "/api/v1/admin/notifications/broadcast",
            json={
                "title": "Welcome Glow",
                "body": "Hi {name}, welcome to GlamGo!",
                "target": "selected",
                "recipient_ids": [2, 3],
                "channels": ["in_app", "email"],
            },
            headers=_hdr(1, "admin"),
        )
        assert bc.status_code == 200, bc.text
        bres = bc.json()
        assert bres["users_notified"] == 2
        assert bres["in_app_sent"] == 2
        assert bres["email_sent"] == 2

        hist = client.get("/api/v1/admin/notifications/history", headers=_hdr(1, "admin"))
        assert hist.status_code == 200
        assert len(hist.json()) == 1
        assert hist.json()[0]["title"] == "Welcome Glow"
        assert db.query(BroadcastCampaign).count() == 1
    finally:
        app.dependency_overrides.clear()
        db.close()


def test_coupons_crud_and_payouts_lifecycle():
    client, db = _make_suite_client()
    try:
        # Coupons CRUD
        r_c = client.post(
            "/api/v1/admin/coupons",
            json={"code": "glam10", "discount_percent": 10, "max_discount": 300, "min_order_amount": 500, "description": "Welcome"},
            headers=_hdr(1, "admin"),
        )
        assert r_c.status_code == 200, r_c.text
        cid = r_c.json()["id"]
        assert r_c.json()["code"] == "GLAM10"

        r_list = client.get("/api/v1/admin/coupons", headers=_hdr(1, "admin"))
        assert r_list.status_code == 200
        assert r_list.json()[0]["usage_count"] == 1

        r_patch = client.patch(f"/api/v1/admin/coupons/{cid}", json={"is_active": False}, headers=_hdr(1, "admin"))
        assert r_patch.status_code == 200 and r_patch.json()["is_active"] is False
        assert client.delete(f"/api/v1/admin/coupons/{cid}", headers=_hdr(1, "admin")).status_code == 200

        # Payouts maturity + disburse
        r_mat = client.post("/api/v1/admin/payouts/mature", headers=_hdr(1, "admin"))
        assert r_mat.status_code == 200 and r_mat.json()["matured_count"] == 1

        p_list = client.get("/api/v1/admin/payouts", headers=_hdr(1, "admin"))
        assert p_list.status_code == 200
        eid = p_list.json()["items"][0]["id"]
        assert p_list.json()["summary"]["matured_count"] == 1

        r_dis = client.post(f"/api/v1/admin/payouts/{eid}/disburse", json={"payout_reference": "UTR99887766"}, headers=_hdr(1, "admin"))
        assert r_dis.status_code == 200, r_dis.text
        assert r_dis.json()["status"] == "DISBURSED"
        assert db.query(Notification).filter(Notification.user_id == 4, Notification.type == "payout").count() == 1
    finally:
        app.dependency_overrides.clear()
        db.close()


def test_support_inquiries_and_site_cms():
    client, db = _make_suite_client()
    try:
        r_inq = client.post(
            "/api/v1/support/inquiries",
            json={"name": "Aanya", "email": "cust@suite.test", "category": "booking", "subject": "Reschedule help", "message": "Need help moving my slot."},
            headers=_hdr(2, "customer"),
        )
        assert r_inq.status_code == 200, r_inq.text
        iid = r_inq.json()["id"]

        my_t = client.get("/api/v1/support/inquiries/my", headers=_hdr(2, "customer"))
        assert my_t.status_code == 200 and len(my_t.json()) == 1

        r_adm = client.patch(
            f"/api/v1/admin/inquiries/{iid}",
            json={"status": "resolved", "admin_reply": "We updated your slot to 4 PM!"},
            headers=_hdr(1, "admin"),
        )
        assert r_adm.status_code == 200 and r_adm.json()["status"] == "resolved"
        assert db.query(SupportInquiry).filter(SupportInquiry.id == iid).first().admin_reply == "We updated your slot to 4 PM!"

        # CMS update + public read
        r_cms = client.put(
            "/api/v1/admin/cms",
            json={"announcement_enabled": "true", "announcement_text": "Festive Sale Live", "featured_coupon": "GLOW20"},
            headers=_hdr(1, "admin"),
        )
        assert r_cms.status_code == 200
        pub = client.get("/api/v1/cms/public").json()
        assert pub["announcement_enabled"] == "true"
        assert pub["announcement_text"] == "Festive Sale Live"
        assert pub["featured_coupon"] == "GLOW20"
    finally:
        app.dependency_overrides.clear()
        db.close()
