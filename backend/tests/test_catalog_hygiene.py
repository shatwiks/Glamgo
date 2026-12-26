from contextlib import asynccontextmanager
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.app.main import app
from backend.app.core.database import Base, get_db
from backend.app.core.security import create_access_token
from backend.app.models.catalog import Product, ProfessionalProfile, Salon, Service
from backend.app.models.commerce import SellerListing
from backend.app.models.user import User, UserRole
from backend.app.services.cache_service import cache_service
from backend.app.services.catalog_hygiene import (
    is_known_test_catalog_entry,
    purge_known_test_catalog_entries,
)


def _auth_headers(uid: int, role: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {create_access_token(uid, role)}"}


@pytest.fixture
def hygiene_env(monkeypatch):
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    factory = sessionmaker(bind=engine, expire_on_commit=False)
    db = factory()

    db.add_all([
        User(id=1, email="admin@glamgo.test", full_name="Admin", hashed_password="x", role=UserRole.ADMIN, is_active=True),
        User(id=2, email="seller@glamgo.test", full_name="Seller", hashed_password="x", role=UserRole.SELLER, is_active=True),
        Product(id="b1795616802711", seller_id=2, brand="plum", name="hair oil", category="hair care", price=2400.0, img="x", description="x", is_active=True),
        Product(id="b1795344489468", seller_id=2, brand="QA LABS", name="QA Test Serum 1795344485541", category="Skincare", price=2099.0, img="x", description="x", is_active=True),
        Product(id="b4", seller_id=2, brand="NOURISH & CO.", name="Restorative Hair Oil", category="Haircare", price=1190.0, img="x", description="x", is_active=True),
        SellerListing(id=10, product_id="b1795616802711", seller_id=2, variant_name="", sku="SKU-OIL", price=2400.0, stock=5, is_active=True),
        Salon(id="sal-4cf193", name="QA Test Salon 1795344221704", city="Mumbai", area="Bandra", distance="1 km", price=1200.0, img="x", services_list="Hair", hours="10-8", about="E2E"),
        Salon(id="sal-633f7d", name="Lumiere Neon Test Studio", city="Mumbai", area="Bandra", distance="1 km", price=950.0, img="x", services_list="Hair", hours="10-8", about="Test"),
        Salon(id="sal-a074bf", name="glamgo salon", city="Mumbai", area="bengaluru", distance="1 km", price=1500.0, img="x", services_list="Hair", hours="10-8", about="dkjbcjshxvchj"),
        Salon(id="l5", name="Saffron & Silk Atelier", city="Bengaluru", area="Indiranagar", distance="1 km", price=850.0, img="x", services_list="Hair,Skin", hours="10-8", about="Flagship"),
        ProfessionalProfile(id=4, name="GlamGo Admin", city="Mumbai", experience="5 yrs", price=1500.0, img="x", specialty="Beauty", is_verified=True),
        ProfessionalProfile(id=204, name="Meghana K B", city="Mumbai", experience="3 yrs", price=799.0, img="x", specialty="Beauty", is_verified=True),
        ProfessionalProfile(id=205, name="Meghana K B", city="Mumbai", experience="3 yrs", price=799.0, img="x", specialty="Beauty", is_verified=True),
        ProfessionalProfile(id=101, name="Ananya Rao", city="Bengaluru", experience="7 yrs", price=749.0, img="x", specialty="Glass skin", is_verified=True),
        Service(id="s_clean", name="The Signature Facial", category="Skin", price=1499.0, duration="75 min", img="x", desc="Signature"),
    ])
    db.commit()

    monkeypatch.setattr(cache_service, "get", lambda *a, **k: None)
    monkeypatch.setattr(cache_service, "set", lambda *a, **k: None)
    monkeypatch.setattr(cache_service, "invalidate_catalog", lambda *a, **k: None)

    def override():
        yield db

    app.dependency_overrides[get_db] = override

    @asynccontextmanager
    async def no_lifespan(app):
        yield

    monkeypatch.setattr(app.router, "lifespan_context", no_lifespan)

    with TestClient(app, raise_server_exceptions=True) as client:
        yield client, db

    app.dependency_overrides.clear()
    db.close()
    engine.dispose()


def test_is_known_test_catalog_entry_flags_junk_and_preserves_curated():
    assert is_known_test_catalog_entry(kind="product", item_id="b1795616802711", name="hair oil", brand="plum") is True
    assert is_known_test_catalog_entry(kind="product", item_id="b1795344489468", name="QA Test Serum 1795344485541", brand="QA LABS") is True
    assert is_known_test_catalog_entry(kind="salon", item_id="sal-4cf193", name="QA Test Salon 1795344221704") is True
    assert is_known_test_catalog_entry(kind="salon", item_id="sal-633f7d", name="Lumiere Neon Test Studio") is True
    assert is_known_test_catalog_entry(kind="salon", item_id="sal-a074bf", name="glamgo salon", about="dkjbcjshxvchj") is True
    assert is_known_test_catalog_entry(kind="professional", item_id=4, name="GlamGo Admin") is True
    assert is_known_test_catalog_entry(kind="professional", item_id=204, name="Meghana K B") is True
    assert is_known_test_catalog_entry(kind="professional", item_id=205, name="Meghana K B") is True

    # Real curated items & ordinary pytest fixtures remain untouched
    assert is_known_test_catalog_entry(kind="product", item_id="b4", name="Restorative Hair Oil", brand="NOURISH & CO.") is False
    assert is_known_test_catalog_entry(kind="salon", item_id="l5", name="Saffron & Silk Atelier") is False
    assert is_known_test_catalog_entry(kind="professional", item_id=101, name="Ananya Rao") is False
    assert is_known_test_catalog_entry(kind="salon", item_id="l_fixture", name="Test Salon") is False


def test_purge_known_test_catalog_entries_is_safe_and_idempotent(hygiene_env):
    _, db = hygiene_env
    first = purge_known_test_catalog_entries(db)
    assert first == {"products": 2, "salons": 3, "professionals": 3}

    assert db.query(Product).filter(Product.id == "b4").first() is not None
    assert db.query(Product).filter(Product.id == "b1795616802711").first() is None
    assert db.query(Salon).filter(Salon.id == "l5").first() is not None
    assert db.query(Salon).filter(Salon.id == "sal-4cf193").first() is None
    assert db.query(ProfessionalProfile).filter(ProfessionalProfile.id == 4).first().is_verified is False
    assert db.query(ProfessionalProfile).filter(ProfessionalProfile.id == 101).first().is_verified is True

    second = purge_known_test_catalog_entries(db)
    assert second == {"products": 0, "salons": 0, "professionals": 0}


def test_public_catalog_filters_and_admin_delete_endpoint(hygiene_env):
    client, _ = hygiene_env
    # Even before purge, GET catalog endpoints filter out all known test rows
    prods = client.get("/api/v1/products/").json()
    assert [p["id"] for p in prods] == ["b4"]
    salons = client.get("/api/v1/catalog/salons").json()
    assert [s["id"] for s in salons] == ["l5"]
    pros = client.get("/api/v1/catalog/professionals").json()
    assert [p["id"] for p in pros] == [101]

    # Admin DELETE endpoint auth & functionality
    del_url = "/api/v1/admin/catalog/service/s_clean"
    assert client.delete(del_url).status_code == 401
    assert client.delete(del_url, headers=_auth_headers(2, "seller")).status_code == 403
    res = client.delete(del_url, headers=_auth_headers(1, "admin"))
    assert res.status_code == 200
    assert res.json()["status"] == "deleted"
    assert client.get("/api/v1/catalog/services").json() == []
