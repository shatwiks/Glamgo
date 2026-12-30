from __future__ import annotations

from sqlalchemy.orm import Session

from backend.app.models.booking import Booking
from backend.app.models.catalog import PartnerUpload, Product, ProfessionalProfile, Salon, SalonStaff, Service
from backend.app.models.commerce import SellerListing
from backend.app.models.order import OrderItem
from backend.app.models.user import User, UserRole
from backend.app.services.cache_service import cache_service

SEEDED_BENGALURU_SERVICE_IDS = frozenset({
    "s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9",
    "ms1", "ms2", "ms3", "ms4", "ms5", "ms6", "ms7", "ms8",
})

BLOCKED_TEST_PRODUCT_IDS = frozenset({"b1795616802711", "b1795344489468"})
BLOCKED_TEST_SALON_IDS = frozenset({"sal-4cf193", "sal-633f7d", "sal-a074bf"})
BLOCKED_TEST_PROFESSIONAL_IDS = frozenset({4, 204, 205})

_EXACT_BLOCKED_NAMES = frozenset({
    "qa test serum 1795344485541",
    "qa test salon 1795344221704",
    "lumiere neon test studio",
    "glamgo salon",
    "glamgo admin",
})


def is_known_test_catalog_entry(
    *,
    kind: str,
    item_id: str | int | None,
    name: str | None = None,
    brand: str | None = None,
    about: str | None = None,
) -> bool:
    """Return True for verified junk/QA catalog rows without matching normal test fixtures."""
    norm_kind = (kind or "").strip().lower()
    raw_id = "" if item_id is None else str(item_id).strip()

    if norm_kind == "product" and raw_id in BLOCKED_TEST_PRODUCT_IDS:
        return True
    if norm_kind == "salon" and raw_id in BLOCKED_TEST_SALON_IDS:
        return True
    if norm_kind == "professional" and raw_id.isdigit() and int(raw_id) in BLOCKED_TEST_PROFESSIONAL_IDS:
        return True

    norm_name = (name or "").strip().lower()
    norm_brand = (brand or "").strip().lower()
    norm_about = (about or "").strip().lower()

    if norm_kind == "product" and norm_name == "hair oil" and norm_brand == "plum":
        return True
    if norm_name in _EXACT_BLOCKED_NAMES:
        return True
    if "dkjbc" in norm_about:
        return True

    return False


def purge_known_test_catalog_entries(db: Session) -> dict[str, int]:
    """Safely and idempotently deactivate/delete the known live test catalog entries."""
    counts = {"products": 0, "salons": 0, "professionals": 0}
    changed = False

    # Products: deactivate product + seller listings; hard-delete if unreferenced by OrderItem
    products = db.query(Product).filter(Product.id.in_(BLOCKED_TEST_PRODUCT_IDS)).all()
    for product in products:
        row_changed = False
        if product.is_active:
            product.is_active = False
            row_changed = True
        listings = db.query(SellerListing).filter(SellerListing.product_id == product.id).all()
        for listing in listings:
            if listing.is_active:
                listing.is_active = False
                row_changed = True
        has_order_items = (
            db.query(OrderItem.id).filter(OrderItem.product_id == product.id).first() is not None
        )
        if not has_order_items:
            db.delete(product)
            row_changed = True
        if row_changed:
            counts["products"] += 1
            changed = True

    # Salons: hard-delete only when zero bookings reference the salon; else soft-deactivate
    salons = db.query(Salon).filter(Salon.id.in_(BLOCKED_TEST_SALON_IDS)).all()
    for salon in salons:
        has_bookings = (
            db.query(Booking.id).filter(Booking.salon_id == salon.id).first() is not None
        )
        if not has_bookings:
            db.delete(salon)
            counts["salons"] += 1
            changed = True
        elif getattr(salon, "is_active", True):
            salon.is_active = False
            counts["salons"] += 1
            changed = True

    # Professionals: un-verify known test IDs + any profile owned by an Admin user (e.g. "GlamGo Admin")
    admin_user_ids = [
        uid for (uid,) in db.query(User.id).filter(User.role == UserRole.ADMIN).all()
    ]
    blocked_pro_ids = set(BLOCKED_TEST_PROFESSIONAL_IDS)
    pros_q = db.query(ProfessionalProfile).all()
    for pro in pros_q:
        is_blocked = (
            pro.id in blocked_pro_ids
            or (pro.user_id is not None and pro.user_id in admin_user_ids)
            or is_known_test_catalog_entry(kind="professional", item_id=pro.id, name=pro.name)
        )
        if is_blocked:
            blocked_pro_ids.add(pro.id)
            if pro.is_verified:
                pro.is_verified = False
                counts["professionals"] += 1
                changed = True

    # Deactivate custom services attached to blocked/admin test professional profiles (e.g. ps-4-*)
    if blocked_pro_ids:
        test_svcs = (
            db.query(Service)
            .filter(
                Service.professional_id.in_(blocked_pro_ids),
                Service.is_active == True,  # noqa: E712
            )
            .all()
        )
        for tsvc in test_svcs:
            tsvc.is_active = False
            changed = True

    if changed:
        db.commit()
        cache_service.invalidate_catalog()

    return counts


def reconcile_live_catalog_integrity(db: Session) -> dict[str, int]:
    """
    Idempotently enforce Bengaluru-only seeded at-home services and ensure every active
    in-stock product has canonical active SellerListing rows so checkout never throws
    'No active seller listing' for live storefront products (e.g. b2, b3, b6).
    """
    from backend.app.services.commerce_service import CommerceService

    stats = {"services_city_updated": 0, "products_listings_repaired": 0}
    changed = False

    # 1. Restrict ALL active at-home services (salon_id IS NULL) to Bengaluru only
    svcs = db.query(Service).filter(Service.is_active == True, Service.salon_id.is_(None)).all()
    for svc in svcs:
        if (svc.service_cities or "").strip() != "Bengaluru":
            svc.service_cities = "Bengaluru"
            stats["services_city_updated"] += 1
            changed = True

    # 1b. Backfill PartnerUpload.is_public = True for uploads referenced by public catalog images
    import re as _re
    public_upload_ids: set[str] = set()
    catalog_img_urls = (
        [u for (u,) in db.query(Product.img).all() if u]
        + [u for (u,) in db.query(Service.img).all() if u]
        + [u for (u,) in db.query(Salon.img).all() if u]
        + [u for (u,) in db.query(SalonStaff.img).all() if u]
        + [u for (u,) in db.query(ProfessionalProfile.img).all() if u]
    )
    for raw_url in catalog_img_urls:
        m = _re.search(r"/api/v1/partners/uploads/(up_[A-Za-z0-9]+)", str(raw_url))
        if m:
            public_upload_ids.add(m.group(1))
    public_cats = {
        "salon_logo", "interior_exterior_photos", "reception_service_photos",
        "hygiene_photos", "walkthrough_video", "staff_photo", "service_menu_doc",
        "specialist_photo", "specialist_portfolio", "seller_logo", "seller_catalog_sample",
        "product_image", "product_photo", "service_image", "service_photo",
        "profile_photo", "catalog_image",
    }
    private_uploads = db.query(PartnerUpload).filter(PartnerUpload.is_public == False).all()  # noqa: E712
    for upl in private_uploads:
        if upl.id in public_upload_ids or (upl.category or "").strip().lower() in public_cats:
            upl.is_public = True
            changed = True

    # 2. Repair active in-stock products missing active SellerListing rows
    default_seller = (
        db.query(User)
        .filter(User.email == "seller@glamgo.com", User.is_active == True)
        .first()
    ) or (
        db.query(User)
        .filter(User.role == UserRole.SELLER, User.is_active == True)
        .order_by(User.id.asc())
        .first()
    )

    active_products = (
        db.query(Product)
        .filter(Product.is_active == True, Product.stock > 0)
        .all()
    )
    for prod in active_products:
        if is_known_test_catalog_entry(kind="product", item_id=prod.id, name=prod.name, brand=prod.brand):
            continue
        has_active = (
            db.query(SellerListing.id)
            .filter(SellerListing.product_id == prod.id, SellerListing.is_active == True)
            .first()
            is not None
        )
        if not has_active:
            repaired = CommerceService.repair_missing_product_listings(
                db, prod, fallback_seller_id=default_seller.id if default_seller else None
            )
            if repaired:
                stats["products_listings_repaired"] += 1
                changed = True

    if changed:
        db.commit()
        cache_service.invalidate_catalog()

    return stats
