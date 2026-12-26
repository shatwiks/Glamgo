from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.app.core.database import Base, get_db
from backend.app.core.security import create_access_token
from backend.app.main import app
from backend.app.models.admin import AdminAuditLog
from backend.app.models.booking import Booking, BookingStatus
from backend.app.models.catalog import Product, ProfessionalProfile, Salon, Service
from backend.app.models.order import Order, OrderStatus
from backend.app.models.user import User, UserRole


def _make_client():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSession = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    db = TestingSession()
    admin1 = User(id=1, email="admin1@gov.test", full_name="Admin One", hashed_password="x", role=UserRole.ADMIN, is_active=True)
    admin2 = User(id=2, email="admin2@gov.test", full_name="Admin Two", hashed_password="x", role=UserRole.ADMIN, is_active=True)
    cust = User(id=3, email="cust@gov.test", full_name="Customer", hashed_password="x", role=UserRole.CUSTOMER, is_active=True)
    db.add_all([admin1, admin2, cust])
    db.add(Service(id="gov-s1", name="Gov Facial", category="Skin", price=999.0, duration="45 min", audience="women", img="https://example.com/s.jpg", desc="Gov facial", is_active=True))
    db.add(Salon(id="gov-sal1", name="Gov Salon", city="Bengaluru", area="Indiranagar", distance="1.0 km away", price=850.0, audience="unisex", img="https://example.com/sal.jpg", services_list="Hair,Skin", hours="10 AM - 8 PM", about="Gov salon"))
    db.add(Product(id="gov-p1", brand="GovBrand", name="Gov Serum", category="Skincare", price=699.0, stock=10, audience="unisex", img="https://example.com/p.jpg", description="Gov serum", is_active=True))
    db.add(ProfessionalProfile(id=10, name="Gov Pro", city="Bengaluru", area="Indiranagar", specialty="Skin", experience="5 yrs", price=1200.0, img="https://example.com/pro.jpg", is_verified=True))
    db.add(Booking(id="BK-GOV1", customer_id=3, type="home", title="Gov Facial", service_id="gov-s1", date="2026-12-30", time="11:00 AM", location="Indiranagar", price=999.0, status=BookingStatus.PENDING, payment_status="pending", arrival_otp="4321"))
    db.add(Booking(id="BK-GOV2", customer_id=3, type="home", title="Done Facial", service_id="gov-s1", date="2026-12-20", time="11:00 AM", location="Indiranagar", price=999.0, status=BookingStatus.COMPLETED, payment_status="completed"))
    db.add(Order(id="ORD-GOV1", customer_id=3, date="2026-12-26", subtotal=699.0, discount=0.0, shipping_fee=100.0, total=799.0, status=OrderStatus.PLACED, payment_method="COD", payment_status="pending", address_label="Home", address_text="100 Feet Rd"))
    db.add(Order(id="ORD-GOV2", customer_id=3, date="2026-12-20", subtotal=699.0, discount=0.0, shipping_fee=100.0, total=799.0, status=OrderStatus.DELIVERED, payment_method="COD", payment_status="completed", address_label="Home", address_text="100 Feet Rd"))
    db.commit()

    def override_get_db():
        s = TestingSession()
        try:
            yield s
        finally:
            s.close()

    app.dependency_overrides[get_db] = override_get_db
    client = TestClient(app)
    return client, TestingSession, db


def _auth(user_id: int, role: str = "admin"):
    return {"Authorization": f"Bearer {create_access_token(user_id, role)}"}


def test_admin_governance_guardrails_and_catalog_ops():
    client, SessionLocal, db = _make_client()
    try:
        adm = _auth(1, "admin")
        cust = _auth(3, "customer")

        # Non-admin blocked
        assert client.get("/api/v1/admin/catalog", headers=cust).status_code == 403
        assert client.get("/api/v1/admin/governance", headers=cust).status_code == 403
        assert client.patch("/api/v1/admin/bookings/BK-GOV1/cancel", headers=cust).status_code == 403
        assert client.patch("/api/v1/admin/orders/ORD-GOV1/cancel", headers=cust).status_code == 403

        # Admin cannot promote customer to admin or modify another admin
        assert client.patch("/api/v1/admin/users/3/role", json={"role": "admin"}, headers=adm).status_code == 403
        assert client.patch("/api/v1/admin/users/2/role", json={"role": "customer"}, headers=adm).status_code == 403
        assert client.patch("/api/v1/admin/users/2/toggle-status", headers=adm).status_code == 400

        # Admin bookings never leak arrival_otp, but include payment_status
        b_list = client.get("/api/v1/admin/bookings", headers=adm).json()
        bk1 = next(b for b in b_list if b["id"] == "BK-GOV1")
        assert "arrival_otp" not in bk1
        assert bk1["payment_status"] == "pending"

        # Unified catalog & governance manifest
        cat = client.get("/api/v1/admin/catalog", headers=adm)
        assert cat.status_code == 200
        body = cat.json()
        assert len(body["services"]) == 1 and len(body["salons"]) == 1
        assert len(body["products"]) == 1 and len(body["professionals"]) == 1

        gov = client.get("/api/v1/admin/governance", headers=adm)
        assert gov.status_code == 200
        assert len(gov.json()["allowed_rights"]) >= 4
        assert len(gov.json()["restricted_guardrails"]) >= 4

        # Safe cancel works for pending booking / placed order, blocked for completed / delivered
        assert client.patch("/api/v1/admin/bookings/BK-GOV1/cancel", json={"reason": "Customer requested"}, headers=adm).status_code == 200
        assert client.patch("/api/v1/admin/bookings/BK-GOV2/cancel", json={"reason": "Oops"}, headers=adm).status_code == 400
        assert client.patch("/api/v1/admin/orders/ORD-GOV1/cancel", json={"reason": "Out of stock"}, headers=adm).status_code == 200
        assert client.patch("/api/v1/admin/orders/ORD-GOV2/cancel", json={"reason": "Oops"}, headers=adm).status_code == 400

        check = SessionLocal()
        try:
            actions = {r.action for r in check.query(AdminAuditLog).all()}
            assert "ADMIN_CANCEL_BOOKING" in actions
            assert "ADMIN_CANCEL_ORDER" in actions
        finally:
            check.close()
    finally:
        db.close()
        app.dependency_overrides.clear()
