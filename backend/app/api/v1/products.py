from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func
from sqlalchemy.orm import Session, selectinload
from backend.app.core.database import get_db
from backend.app.models.catalog import Product, ProductVariant
from backend.app.models.review import Review
from backend.app.schemas.catalog import ProductResponse, ProductCreate
from backend.app.schemas.commerce import ProductOffersResponse
from backend.app.services.commerce_service import CommerceService
from backend.app.services.cache_service import cache_service
from backend.app.services.catalog_hygiene import is_known_test_catalog_entry
from backend.app.api.deps import require_seller

router = APIRouter()


def _load_product_review_stats(db: Session, product_id: Optional[str] = None) -> dict[str, tuple[int, float]]:
    q = db.query(Review.item_id, func.count(Review.id), func.avg(Review.rating)).filter(
        func.lower(Review.item_type) == "product"
    )
    if product_id is not None:
        q = q.filter(Review.item_id == product_id)
    rows = q.group_by(Review.item_id).all()
    return {str(iid): (int(cnt), round(float(avg), 1)) for iid, cnt, avg in rows if iid is not None}


def format_product(
    p: Product,
    review_stats: Optional[dict[str, tuple[int, float]]] = None,
) -> dict:
    variants = list(p.variants or [])
    active_listings = sorted(
        [l for l in (getattr(p, "seller_listings", None) or []) if l.is_active],
        key=lambda l: (0 if l.seller_id == p.seller_id else 1, float(l.price or 0.0), l.id),
    )
    default_listing_id = active_listings[0].id if active_listings else None

    variant_listings = {}
    variant_stocks = {}
    for v in variants:
        matching = [l for l in active_listings if (l.variant_name or "").strip() == v.name]
        if matching:
            variant_listings[v.name] = matching[0].id
            variant_stocks[v.name] = sum(max(0, int(l.stock or 0)) for l in matching)
        else:
            unscoped = [l for l in active_listings if not (l.variant_name or "").strip()]
            if unscoped:
                variant_listings[v.name] = unscoped[0].id
            variant_stocks[v.name] = max(0, int(v.stock or 0))

    computed_stock = (
        sum(max(0, int(l.stock or 0)) for l in active_listings)
        if active_listings
        else max(0, int(p.stock or 0))
    )

    stat = review_stats.get(str(p.id)) if review_stats is not None else None
    live_count = stat[0] if stat is not None else (0 if review_stats is not None else int(p.reviews or 0))
    live_rating = stat[1] if (stat is not None and stat[0] > 0) else p.rating

    return {
        "audience": p.audience,
        "id": p.id,
        "brand": p.brand,
        "name": p.name,
        "category": p.category,
        "price": p.price,
        "old": p.old or 0.0,
        "rating": live_rating,
        "reviews": live_count,
        "img": p.img,
        "tag": p.tag or "",
        "description": p.description,
        "ingredients": p.ingredients or "",
        "variants": [v.name for v in variants],
        "stock": computed_stock,
        "variant_stocks": variant_stocks,
        "default_listing_id": default_listing_id,
        "variant_listings": variant_listings,
    }


@router.get("/", response_model=List[ProductResponse])
def get_products(
    category: Optional[str] = Query(None),
    sort: Optional[str] = Query("featured"),
    tag: Optional[str] = Query(None),
    query: Optional[str] = Query(None),
    audience: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    cache_key = f"glamgo:catalog:products:v4:{category}:{sort}:{tag}:{query}:{audience}"
    cached = cache_service.get(cache_key)
    if cached is not None:
        return cached

    q = db.query(Product).filter(Product.is_active == True)
    if category and category.lower() != "all":
        q = q.filter(Product.category.ilike(category))
    if tag:
        q = q.filter(Product.tag == tag)
    if audience:
        aud = audience.strip().lower()
        if aud == "men":
            q = q.filter(Product.audience.in_(["men", "unisex"]))
        elif aud == "women":
            q = q.filter(Product.audience.in_(["women", "unisex", "unspecified"]))
        elif aud == "unisex":
            q = q.filter(Product.audience == "unisex")
        elif aud not in ("all", "*"):
            q = q.filter(Product.audience == aud)
    if query:
        q_term = f"%{query}%"
        q = q.filter(
            (Product.name.ilike(q_term))
            | (Product.brand.ilike(q_term))
            | (Product.category.ilike(q_term))
            | (Product.ingredients.ilike(q_term))
            | (Product.description.ilike(q_term))
        )

    if sort == "price":
        q = q.order_by(Product.price.asc())
    elif sort == "price_desc":
        q = q.order_by(Product.price.desc())
    elif sort == "rating":
        q = q.order_by(Product.rating.desc())
    elif sort == "reviews":
        q = q.order_by(Product.reviews.desc())

    products = q.options(selectinload(Product.variants), selectinload(Product.seller_listings)).all()
    review_stats = _load_product_review_stats(db)
    result = [
        format_product(p, review_stats=review_stats)
        for p in products
        if not is_known_test_catalog_entry(kind="product", item_id=p.id, name=p.name, brand=p.brand)
    ]
    cache_service.set(cache_key, result, ttl=300)
    return result


@router.get("/categories", response_model=List[str])
def get_product_categories(db: Session = Depends(get_db)):
    categories = db.query(Product.category).filter(Product.is_active == True).distinct().all()  # noqa: E712
    return ["All"] + [c[0] for c in categories if c[0]]


@router.get("/{product_id}", response_model=ProductResponse)
def get_product(product_id: str, db: Session = Depends(get_db)):
    product = (
        db.query(Product)
        .options(selectinload(Product.variants), selectinload(Product.seller_listings))
        .filter(Product.id == product_id, Product.is_active == True)  # noqa: E712
        .first()
    )
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    review_stats = _load_product_review_stats(db, product_id=product.id)
    return format_product(product, review_stats=review_stats)


@router.post("/", response_model=ProductResponse)
def create_product(
    prod_in: ProductCreate,
    db: Session = Depends(get_db),
    user=Depends(require_seller)
):
    import time
    pid = prod_in.id or f"b{int(time.time()*1000)}"
    variants_list = [v.strip() for v in (prod_in.variants or []) if v and v.strip()]
    initial_stock = (50 * len(variants_list)) if variants_list else 100
    product = Product(
        id=pid,
        seller_id=user.id,
        audience=prod_in.audience,
        brand=prod_in.brand,
        name=prod_in.name,
        category=prod_in.category,
        price=prod_in.price,
        old=prod_in.old or 0.0,
        img=prod_in.img,
        tag=prod_in.tag or "",
        description=prod_in.description,
        ingredients=prod_in.ingredients,
        stock=initial_stock
    )
    db.add(product)
    db.commit()
    db.refresh(product)

    for v in variants_list:
        variant = ProductVariant(product_id=product.id, name=v, stock=50)
        db.add(variant)
    db.commit()
    db.refresh(product)

    CommerceService.ensure_product_listings(db, product)
    CommerceService.sync_product_stock(db, product.id)
    db.commit()
    db.refresh(product)

    cache_service.invalidate_catalog()

    return format_product(product)


@router.get("/{product_id}/offers", response_model=ProductOffersResponse)
def get_product_offers_endpoint(product_id: str, db: Session = Depends(get_db)):
    return CommerceService.get_product_offers(db, product_id)
