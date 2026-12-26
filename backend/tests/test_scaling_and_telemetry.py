from fastapi.testclient import TestClient
from sqlalchemy import inspect

from backend.app.core.database import SessionLocal, engine, ensure_performance_indexes, ensure_phase13_schema_columns
from backend.app.core.rate_limit import _in_memory_windows
from backend.app.core.security import create_access_token, hash_password
from backend.app.main import app
from backend.app.models.catalog import PartnerUpload
from backend.app.models.user import Notification, User, UserRole


def _make_auth_header(user: User) -> dict:
    token = create_access_token(subject=user.id, role=user.role.value)
    return {"Authorization": f"Bearer {token}"}


def _ensure_user(db, email: str, role: UserRole, full_name: str) -> User:
    user = db.query(User).filter(User.email == email).first()
    if not user:
        user = User(
            email=email,
            full_name=full_name,
            hashed_password=hash_password("TestPass123!"),
            role=role,
            is_active=True,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    return user


def test_phase13_schema_is_migrated():
    inspector = inspect(engine)
    columns_by_table = {
        table: {column["name"] for column in inspector.get_columns(table)}
        for table in (
            "users",
            "salons",
            "professional_profiles",
            "services",
            "bookings",
            "orders",
            "products",
            "partner_drafts",
        )
    }

    assert {
        "reset_token_hash",
        "reset_token_expires_at",
        "reset_attempts",
        "otp_code_hash",
        "otp_expires_at",
        "otp_attempts",
        "referral_code",
        "wallet_credits",
    } <= columns_by_table["users"]
    assert {"city", "audience", "lat", "lng"} <= columns_by_table["salons"]
    assert {"audience", "city", "area", "lat", "lng"} <= columns_by_table["professional_profiles"]
    assert {"audience", "service_cities", "salon_id", "professional_id"} <= columns_by_table["services"]
    assert {"arrival_otp", "addons_json"} <= columns_by_table["bookings"]
    assert "wallet_credit_applied" in columns_by_table["orders"]
    assert "audience" in columns_by_table["products"]
    assert "application_data_json" in columns_by_table["partner_drafts"]
    assert {"partner_uploads", "device_push_tokens", "app_telemetry_events"} <= set(
        inspector.get_table_names()
    )


def test_performance_indexes_idempotent():
    first = ensure_performance_indexes(engine)
    second = ensure_performance_indexes(engine)
    assert isinstance(first, list) and len(first) >= 8
    assert first == second

    inspector = inspect(engine)
    if "bookings" in inspector.get_table_names():
        booking_idx = {i["name"] for i in inspector.get_indexes("bookings")}
        assert "idx_bookings_customer_created" in booking_idx


def test_partner_upload_etag_and_304_caching():
    client = TestClient(app)
    db = SessionLocal()
    try:
        owner = _ensure_user(db, "upload_cache_owner@glamgo.test", UserRole.SALON_OWNER, "Cache Owner")
        upload_id = "upl_cache_test_01"
        existing = db.query(PartnerUpload).filter(PartnerUpload.id == upload_id).first()
        if not existing:
            db.add(
                PartnerUpload(
                    id=upload_id,
                    user_id=owner.id,
                    category="salon_logo",
                    filename="logo.png",
                    content_type="image/png",
                    size_bytes=8,
                    is_public=True,
                    data=b"\x89PNG\r\n\x1a\n",
                )
            )
            db.commit()
    finally:
        db.close()

    resp = client.get("/api/v1/partners/uploads/upl_cache_test_01")
    assert resp.status_code == 200
    assert resp.headers.get("etag") == '"upl_cache_test_01-8"'
    assert "immutable" in (resp.headers.get("cache-control") or "")

    not_mod = client.get(
        "/api/v1/partners/uploads/upl_cache_test_01",
        headers={"If-None-Match": '"upl_cache_test_01-8"'},
    )
    assert not_mod.status_code == 304
    assert not_mod.headers.get("etag") == '"upl_cache_test_01-8"'


def test_otp_strict_rate_limit():
    client = TestClient(app)
    _in_memory_windows.clear()

    headers = {"x-test-rate-limit": "true"}
    statuses = []
    for _ in range(6):
        r = client.post(
            "/api/v1/auth/password-reset/request",
            json={"email": "ratelimit_probe@example.com"},
            headers=headers,
        )
        statuses.append(r.status_code)

    assert all(s == 200 for s in statuses[:5]), f"Expected first 5 to pass, got {statuses}"
    assert statuses[5] == 429, f"Expected 6th OTP request to be 429, got {statuses}"


def test_push_tokens_and_mark_all_notifications_read():
    ensure_phase13_schema_columns(engine)
    client = TestClient(app)
    db = SessionLocal()
    try:
        user = _ensure_user(db, "push_notif_user@glamgo.test", UserRole.CUSTOMER, "Push User")
        db.add(Notification(user_id=user.id, type="booking", text="Test unread 1", is_read=False))
        db.add(Notification(user_id=user.id, type="order", text="Test unread 2", is_read=False))
        db.commit()
        headers = _make_auth_header(user)
    finally:
        db.close()

    token = "ExponentPushToken[test_scale_device_123]"
    reg = client.post(
        "/api/v1/users/push-tokens",
        json={"token": token, "platform": "android", "device_name": "Pixel Test"},
        headers=headers,
    )
    assert reg.status_code == 200
    assert reg.json()["registered"] is True

    mark = client.patch("/api/v1/users/notifications/read-all", headers=headers)
    assert mark.status_code == 200
    assert mark.json()["updated"] >= 2

    notifs = client.get("/api/v1/users/notifications", headers=headers)
    assert notifs.status_code == 200
    assert all(n["is_read"] is True for n in notifs.json())

    rem = client.request("DELETE", "/api/v1/users/push-tokens", json={"token": token}, headers=headers)
    assert rem.status_code == 200
    assert rem.json()["removed"] is True


def test_telemetry_sanitization_and_admin_summary():
    ensure_phase13_schema_columns(engine)
    client = TestClient(app)
    db = SessionLocal()
    try:
        cust = _ensure_user(db, "telemetry_cust@glamgo.test", UserRole.CUSTOMER, "Tele Customer")
        admin = _ensure_user(db, "telemetry_admin@glamgo.test", UserRole.ADMIN, "Tele Admin")
        cust_headers = _make_auth_header(cust)
        admin_headers = _make_auth_header(admin)
    finally:
        db.close()

    ev1 = client.post(
        "/api/v1/telemetry/events",
        json={
            "event_type": "funnel",
            "event_name": "booking_completed_test",
            "platform": "rn_android",
            "screen": "Bookings",
            "metadata": {"service": "HydraGlo", "api_key": "SECRET_SHOULD_DROP"},
        },
        headers=cust_headers,
    )
    assert ev1.status_code == 200
    assert ev1.json()["recorded"] is True

    ev2 = client.post(
        "/api/v1/telemetry/events",
        json={
            "event_type": "client_error",
            "event_name": "RenderErrorTest",
            "platform": "web",
            "screen": "Shop",
            "metadata": {"message": "boom", "access_token": "DO_NOT_STORE"},
        },
    )
    assert ev2.status_code == 200

    forbidden = client.get("/api/v1/telemetry/summary", headers=cust_headers)
    assert forbidden.status_code == 403

    summary = client.get("/api/v1/telemetry/summary?days=7", headers=admin_headers)
    assert summary.status_code == 200
    body = summary.json()
    assert body["funnel_counts"].get("booking_completed_test", 0) >= 1
    assert body["error_count"] >= 1
    matching_err = [e for e in body["recent_errors"] if e["event_name"] == "RenderErrorTest"]
    assert matching_err
    assert "access_token" not in (matching_err[0]["metadata"] or {})
