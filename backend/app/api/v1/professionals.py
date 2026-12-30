from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.catalog import ProfessionalProfile, Availability
from backend.app.models.review import Review
from backend.app.schemas.catalog import ProfessionalResponse
from backend.app.services.cache_service import cache_service
from backend.app.services.catalog_hygiene import is_known_test_catalog_entry

router = APIRouter()


def _load_pro_review_stats(db: Session, pro_id: Optional[int] = None) -> dict[str, tuple[int, float]]:
    q = db.query(Review.item_id, func.count(Review.id), func.avg(Review.rating)).filter(
        func.lower(Review.item_type) == "professional"
    )
    if pro_id is not None:
        q = q.filter(Review.item_id == str(pro_id))
    rows = q.group_by(Review.item_id).all()
    return {str(iid): (int(cnt), round(float(avg), 1)) for iid, cnt, avg in rows if iid is not None}


@router.get("/", response_model=List[ProfessionalResponse])
def get_professionals(
    specialty: Optional[str] = Query(None),
    city: Optional[str] = Query(None),
    audience: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    cache_key = f"glamgo:catalog:professionals:v4:{specialty}:{city}:{audience}"
    cached = cache_service.get(cache_key)
    if cached is not None:
        return cached

    q = db.query(ProfessionalProfile).filter(ProfessionalProfile.is_verified == True)  # noqa: E712
    if specialty:
        q = q.filter(ProfessionalProfile.specialty.ilike(f"%{specialty}%"))
    if city and city.strip():
        q = q.filter(ProfessionalProfile.city.ilike(city.strip()))
    if audience:
        aud = audience.strip().lower()
        if aud == "men":
            q = q.filter(ProfessionalProfile.audience.in_(["men", "unisex"]))
        elif aud == "women":
            q = q.filter(ProfessionalProfile.audience.in_(["women", "unisex", "unspecified"]))
        elif aud == "unisex":
            q = q.filter(ProfessionalProfile.audience == "unisex")
        elif aud not in ("all", "*"):
            q = q.filter(ProfessionalProfile.audience == aud)
    stats = _load_pro_review_stats(db)
    result = []
    for p in q.all():
        if is_known_test_catalog_entry(kind="professional", item_id=p.id, name=p.name):
            continue
        item = ProfessionalResponse.model_validate(p).model_dump()
        st = stats.get(str(p.id))
        item["reviews"] = st[0] if st is not None else 0
        if st is not None and st[0] > 0:
            item["rating"] = st[1]
        result.append(item)
    cache_service.set(cache_key, result, ttl=300)
    return result


@router.get("/{professional_id}", response_model=ProfessionalResponse)
def get_professional(professional_id: int, db: Session = Depends(get_db)):
    pro = db.query(ProfessionalProfile).filter(
        ProfessionalProfile.id == professional_id,
        ProfessionalProfile.is_verified == True,  # noqa: E712
    ).first()
    if not pro:
        raise HTTPException(status_code=404, detail="Professional not found")
    item = ProfessionalResponse.model_validate(pro).model_dump()
    st = _load_pro_review_stats(db, pro_id=pro.id).get(str(pro.id))
    item["reviews"] = st[0] if st is not None else 0
    if st is not None and st[0] > 0:
        item["rating"] = st[1]
    return item


@router.get("/{professional_id}/availability", response_model=List[str])
def get_professional_availability(professional_id: int, db: Session = Depends(get_db)):
    pro = db.query(ProfessionalProfile).filter(ProfessionalProfile.id == professional_id).first()
    if not pro:
        raise HTTPException(status_code=404, detail="Professional not found")
    if pro.user_id:
        avails = db.query(Availability).filter(Availability.user_id == pro.user_id, Availability.is_available == True).all()
        if avails:
            return [a.day for a in avails]
    return ["Mon", "Tue", "Wed", "Thu", "Fri"]
