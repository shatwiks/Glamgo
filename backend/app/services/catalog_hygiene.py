from __future__ import annotations

from sqlalchemy.orm import Session

from backend.app.models.booking import Booking
from backend.app.models.catalog import Product, ProfessionalProfile, Salon
from backend.app.models.commerce import SellerListing
from backend.app.models.order import OrderItem
from backend.app.services.cache_service import cache_service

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

    # Salons: hard-delete only when zero bookings reference the salon
    salons = db.query(Salon).filter(Salon.id.in_(BLOCKED_TEST_SALON_IDS)).all()
    for salon in salons:
        has_bookings = (
            db.query(Booking.id).filter(Booking.salon_id == salon.id).first() is not None
        )
        if not has_bookings:
            db.delete(salon)
            counts["salons"] += 1
            changed = True

    # Professionals: un-verify to hide from public catalog while preserving User & booking FKs
    pros = (
        db.query(ProfessionalProfile)
        .filter(
            ProfessionalProfile.id.in_(BLOCKED_TEST_PROFESSIONAL_IDS),
            ProfessionalProfile.is_verified == True,  # noqa: E712
        )
        .all()
    )
    for pro in pros:
        pro.is_verified = False
        counts["professionals"] += 1
        changed = True

    if changed:
        db.commit()
        cache_service.invalidate_catalog()

    return counts
