import hashlib
import hmac
import json

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.app.core.config import settings
from backend.app.core.database import Base, get_db
from backend.app.main import app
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
    admin = User(
        email="admin@wa.test",
        full_name="Admin User",
        phone="+919999900001",
        hashed_password="x",
        role=UserRole.ADMIN,
        is_active=True,
    )
    db.add(admin)
    db.commit()

    def override_get_db():
        s = TestingSession()
        try:
            yield s
        finally:
            s.close()

    app.dependency_overrides[get_db] = override_get_db
    return TestClient(app), TestingSession, db


def _sign(body: bytes, secret: str) -> str:
    return "sha256=" + hmac.new(secret.encode("utf-8"), body, hashlib.sha256).hexdigest()


def _wa_payload(from_phone: str, text: str, profile_name: str = "Aanya Mehta") -> bytes:
    return json.dumps({
        "object": "whatsapp_business_account",
        "entry": [{
            "id": "123",
            "changes": [{
                "field": "messages",
                "value": {
                    "contacts": [{"wa_id": from_phone, "profile": {"name": profile_name}}],
                    "messages": [{"from": from_phone, "type": "text", "text": {"body": text}}],
                },
            }],
        }],
    }).encode("utf-8")


def test_whatsapp_login_unconfigured_and_full_flow(monkeypatch):
    client, SessionLocal, db = _make_client()
    try:
        # 1. Unconfigured -> disabled & 503
        monkeypatch.setattr(settings, "WHATSAPP_LOGIN_NUMBER", "")
        monkeypatch.setattr(settings, "WHATSAPP_VERIFY_TOKEN", "")
        monkeypatch.setattr(settings, "WHATSAPP_APP_SECRET", "")

        cfg = client.get("/api/v1/auth/whatsapp/config")
        assert cfg.status_code == 200
        assert cfg.json() == {"enabled": False, "display_number": ""}

        start_off = client.post("/api/v1/auth/whatsapp/start")
        assert start_off.status_code == 503

        # 2. Configure WhatsApp Cloud API settings
        monkeypatch.setattr(settings, "WHATSAPP_LOGIN_NUMBER", "+91 98765 43210")
        monkeypatch.setattr(settings, "WHATSAPP_VERIFY_TOKEN", "verify-secret-123")
        monkeypatch.setattr(settings, "WHATSAPP_APP_SECRET", "meta-app-secret-xyz")

        cfg_on = client.get("/api/v1/auth/whatsapp/config")
        assert cfg_on.status_code == 200
        assert cfg_on.json() == {"enabled": True, "display_number": "+919876543210"}

        # 3. Webhook GET verification
        bad_verify = client.get(
            "/api/v1/auth/whatsapp/webhook",
            params={"hub.mode": "subscribe", "hub.verify_token": "wrong", "hub.challenge": "CHALL1"},
        )
        assert bad_verify.status_code == 403

        ok_verify = client.get(
            "/api/v1/auth/whatsapp/webhook",
            params={"hub.mode": "subscribe", "hub.verify_token": "verify-secret-123", "hub.challenge": "CHALL1"},
        )
        assert ok_verify.status_code == 200
        assert ok_verify.text == "CHALL1"

        # 4. Start challenge
        start = client.post("/api/v1/auth/whatsapp/start")
        assert start.status_code == 200
        sdata = start.json()
        assert sdata["code"].startswith("GLAM-")
        assert sdata["wa_url"].startswith("https://wa.me/919876543210?text=")
        assert sdata["expires_in"] == 300
        session_id = sdata["session_id"]
        code = sdata["code"]

        # Status is pending initially
        st0 = client.get(f"/api/v1/auth/whatsapp/status/{session_id}")
        assert st0.status_code == 200
        assert st0.json()["status"] == "pending"

        # 5. Invalid signature rejected
        body = _wa_payload("919811122233", f"Verify my GlamGo login: {code}", "Riya Sharma")
        bad_hook = client.post(
            "/api/v1/auth/whatsapp/webhook",
            content=body,
            headers={"Content-Type": "application/json", "X-Hub-Signature-256": "sha256=deadbeef"},
        )
        assert bad_hook.status_code == 403

        # 6. Valid webhook verifies challenge & provisions customer with WA profile name
        ok_hook = client.post(
            "/api/v1/auth/whatsapp/webhook",
            content=body,
            headers={"Content-Type": "application/json", "X-Hub-Signature-256": _sign(body, "meta-app-secret-xyz")},
        )
        assert ok_hook.status_code == 200
        assert ok_hook.json() == {"status": "ok"}

        st1 = client.get(f"/api/v1/auth/whatsapp/status/{session_id}")
        assert st1.status_code == 200
        st1_json = st1.json()
        assert st1_json["status"] == "verified"
        auth = st1_json["auth"]
        assert auth["name"] == "Riya Sharma"
        assert auth["role"] == "customer"
        assert auth["access_token"]
        assert auth["refresh_token"]

        # Issued JWT works on /auth/me
        me = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {auth['access_token']}"})
        assert me.status_code == 200
        assert me.json()["name"] == "Riya Sharma"

        # 7. Single-use enforcement: second poll returns expired
        st2 = client.get(f"/api/v1/auth/whatsapp/status/{session_id}")
        assert st2.status_code == 200
        assert st2.json() == {"status": "expired"}

        # 8. Admin phone number is rejected cleanly (never left hanging in pending)
        start_adm = client.post("/api/v1/auth/whatsapp/start").json()
        adm_body = _wa_payload("919999900001", f"Verify my GlamGo login: {start_adm['code']}", "Admin Spoof")
        adm_hook = client.post(
            "/api/v1/auth/whatsapp/webhook",
            content=adm_body,
            headers={"Content-Type": "application/json", "X-Hub-Signature-256": _sign(adm_body, "meta-app-secret-xyz")},
        )
        assert adm_hook.status_code == 200
        st_adm = client.get(f"/api/v1/auth/whatsapp/status/{start_adm['session_id']}")
        assert st_adm.status_code == 200
        assert st_adm.json()["status"] == "rejected"

        # 9. Deactivated user phone number is rejected and NEVER auto-creates a new account
        banned = User(
            email="banned@wa.test",
            full_name="Banned User",
            phone="+919822233344",
            hashed_password="x",
            role=UserRole.CUSTOMER,
            is_active=False,
        )
        db.add(banned)
        db.commit()
        user_count_before = db.query(User).count()

        start_ban = client.post("/api/v1/auth/whatsapp/start").json()
        ban_body = _wa_payload("919822233344", f"Verify my GlamGo login: {start_ban['code']}", "Banned Bypass")
        ban_hook = client.post(
            "/api/v1/auth/whatsapp/webhook",
            content=ban_body,
            headers={"Content-Type": "application/json", "X-Hub-Signature-256": _sign(ban_body, "meta-app-secret-xyz")},
        )
        assert ban_hook.status_code == 200
        st_ban = client.get(f"/api/v1/auth/whatsapp/status/{start_ban['session_id']}")
        assert st_ban.status_code == 200
        assert st_ban.json()["status"] == "rejected"
        assert db.query(User).count() == user_count_before
    finally:
        app.dependency_overrides.clear()
        db.close()
