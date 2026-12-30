from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.core.rate_limit import RateLimiter
from backend.app.api.deps import get_current_user
from backend.app.models.catalog import Product, ProfessionalProfile, Salon, Service
from backend.app.models.user import User
from backend.app.models.review import Review
from backend.app.schemas.review import ReviewCreate, ReviewResponse
from backend.app.services.cache_service import cache_service

router = APIRouter()
review_post_limiter = RateLimiter(requests=10, window_seconds=300, prefix="reviews_post")


@router.post("", response_model=ReviewResponse, dependencies=[Depends(review_post_limiter)])
def create_review(
    r_in: ReviewCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    valid_types = {"service", "salon", "product", "professional"}
    norm_type = (r_in.item_type or "").strip().lower()
    if norm_type not in valid_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid item_type '{r_in.item_type}'. Must be one of: {sorted(valid_types)}"
        )

    item_id_str = str(r_in.item_id).strip()
    target = None
    if norm_type == "professional":
        if not item_id_str.isdigit():
            raise HTTPException(status_code=404, detail="Professional not found.")
        target = db.query(ProfessionalProfile).filter(ProfessionalProfile.id == int(item_id_str)).first()
    else:
        model_cls = {"salon": Salon, "service": Service, "product": Product}[norm_type]
        target = db.query(model_cls).filter(model_cls.id == item_id_str).first()

    if target is None:
        raise HTTPException(status_code=404, detail=f"{norm_type.title()} not found.")

    # Enforce 1 review per (user_id, item_type, item_id): upsert in-place
    review = (
        db.query(Review)
        .filter(
            Review.user_id == user.id,
            func.lower(Review.item_type) == norm_type,
            Review.item_id == item_id_str,
        )
        .first()
    )
    if review is not None:
        review.rating = r_in.rating
        review.comment = r_in.comment
    else:
        review = Review(
            user_id=user.id,
            item_id=item_id_str,
            item_type=norm_type,
            rating=r_in.rating,
            comment=r_in.comment,
        )
        db.add(review)
    db.commit()
    db.refresh(review)

    # Recompute & persist live review aggregates on the target catalog entity
    agg = (
        db.query(func.count(Review.id), func.avg(Review.rating))
        .filter(func.lower(Review.item_type) == norm_type, Review.item_id == item_id_str)
        .first()
    )
    cnt = int(agg[0] or 0) if agg else 0
    avg_rating = round(float(agg[1]), 1) if (agg and agg[1] is not None and cnt > 0) else None
    target.reviews = cnt
    if avg_rating is not None:
        target.rating = avg_rating
    db.commit()
    cache_service.invalidate_catalog()

    return ReviewResponse(
        id=review.id,
        user_id=review.user_id,
        user_name=user.full_name,
        item_id=review.item_id,
        item_type=review.item_type,
        rating=review.rating,
        comment=review.comment,
        created_at=review.created_at
    )


@router.get("", response_model=List[ReviewResponse])
def get_reviews(
    item_id: Optional[str] = Query(None),
    item_type: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    q = db.query(Review)
    if item_id:
        q = q.filter(Review.item_id == item_id)
    if item_type:
        q = q.filter(Review.item_type == item_type.lower())

    reviews = q.order_by(Review.created_at.desc()).all()
    results = []
    for r in reviews:
        results.append(ReviewResponse(
            id=r.id,
            user_id=r.user_id,
            user_name=r.user.full_name if r.user else "Anonymous Customer",
            item_id=r.item_id,
            item_type=r.item_type,
            rating=r.rating,
            comment=r.comment,
            created_at=r.created_at
        ))
    return results


@router.get("/my", response_model=List[ReviewResponse])
def get_my_reviews(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    reviews = db.query(Review).filter(Review.user_id == user.id).order_by(Review.created_at.desc()).all()
    return [
        ReviewResponse(
            id=r.id,
            user_id=r.user_id,
            user_name=user.full_name,
            item_id=r.item_id,
            item_type=r.item_type,
            rating=r.rating,
            comment=r.comment,
            created_at=r.created_at
        )
        for r in reviews
    ]
