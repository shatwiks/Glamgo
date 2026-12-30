import json
import re
import secrets
from datetime import datetime, timezone
from typing import List, Optional, Literal
from pydantic import BaseModel, Field
from fastapi import APIRouter, Depends, HTTPException, Query, status, Request
from sqlalchemy.orm import Session
from sqlalchemy import func

from backend.app.core.database import get_db
from backend.app.api.deps import require_admin
from backend.app.models.user import User, UserRole, Notification
from backend.app.models.catalog import Availability, Service, Salon, SalonStaff, Product, ProfessionalProfile, PartnerDraft
from backend.app.models.booking import Booking, BookingStatus
from backend.app.models.order import Order, OrderStatus, OrderItem
from backend.app.models.commerce import SellerListing, SubOrderStatus
from backend.app.models.payment import PaymentTransaction
from backend.app.models.admin import AdminAuditLog
from backend.app.models.telemetry import DevicePushToken
from backend.app.services.push_service import PushService
from backend.app.schemas.user import UserResponse
from backend.app.schemas.admin import (
    AdminStatsEnhancedResponse,
    AdminAuditLogResponse,
    PartnerDraftModerationResponse,
    PartnerDraftRejectRequest,
    UserRoleUpdateRequest
)
from backend.app.services.audit_service import log_admin_action
from backend.app.services.cache_service import cache_service

router = APIRouter()


class AudienceUpdate(BaseModel):
    audience: Literal["women", "men", "unisex"]


@router.put("/catalog/{kind}/{item_id}/audience")
def update_catalog_audience(kind: Literal["service", "salon", "product", "professional"], item_id: str, payload: AudienceUpdate, request: Request, db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    model = {"service": Service, "salon": Salon, "product": Product, "professional": ProfessionalProfile}[kind]
    if kind == "professional" and not item_id.isdigit():
        raise HTTPException(status_code=404, detail="Listing not found")
    row = db.query(model).filter(model.id == (int(item_id) if kind == "professional" else item_id)).first()
    if not row:
        raise HTTPException(status_code=404, detail="Listing not found")
    previous = row.audience
    row.audience = payload.audience
    log_admin_action(db, admin.id, "catalog_audience_updated", kind, item_id,
                     {"previous": previous, "audience": payload.audience},
                     request.client.host if request.client else None, commit=False)
    db.commit()
    cache_service.invalidate_catalog()
    return {"id": item_id, "audience": row.audience}


@router.delete("/catalog/{kind}/{item_id}")
def delete_catalog_item(
    kind: Literal["service", "salon", "product", "professional"],
    item_id: str,
    request: Request,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    model = {"service": Service, "salon": Salon, "product": Product, "professional": ProfessionalProfile}[kind]
    if kind == "professional" and not item_id.isdigit():
        raise HTTPException(status_code=404, detail="Listing not found")
    pk = int(item_id) if kind == "professional" else item_id
    row = db.query(model).filter(model.id == pk).first()
    if not row:
        raise HTTPException(status_code=404, detail="Listing not found")

    action_taken = "deactivated"
    if kind == "product":
        row.is_active = False
        for listing in db.query(SellerListing).filter(SellerListing.product_id == row.id).all():
            listing.is_active = False
        has_refs = db.query(OrderItem.id).filter(OrderItem.product_id == row.id).first() is not None
        if not has_refs:
            db.delete(row)
            action_taken = "deleted"
    elif kind == "service":
        row.is_active = False
        has_refs = db.query(Booking.id).filter(Booking.service_id == row.id).first() is not None
        if not has_refs:
            db.delete(row)
            action_taken = "deleted"
    elif kind == "professional":
        row.is_verified = False
        action_taken = "unverified"
    elif kind == "salon":
        has_refs = db.query(Booking.id).filter(Booking.salon_id == row.id).first() is not None
        if has_refs:
            row.is_active = False
            action_taken = "deactivated"
        else:
            db.delete(row)
            action_taken = "deleted"

    log_admin_action(
        db=db,
        admin_id=admin.id,
        action="catalog_item_removed",
        target_type=kind,
        target_id=str(item_id),
        details={"action": action_taken},
        ip_address=request.client.host if request.client else None,
        commit=False,
    )
    db.commit()
    cache_service.invalidate_catalog()
    return {"id": str(item_id), "kind": kind, "status": action_taken}


@router.get("/stats", response_model=AdminStatsEnhancedResponse)
def get_admin_stats(db: Session = Depends(get_db), _admin=Depends(require_admin)):
    customers_count = db.query(User).filter(User.role == UserRole.CUSTOMER).count()
    pros_count = db.query(ProfessionalProfile).count()
    salons_count = db.query(Salon).count()
    products_count = db.query(Product).count()

    booking_revenue = db.query(func.coalesce(func.sum(Booking.price), 0.0)).filter(
        Booking.status != BookingStatus.CANCELLED
    ).scalar() or 0.0

    order_revenue = db.query(func.coalesce(func.sum(Order.total), 0.0)).filter(
        Order.status != OrderStatus.CANCELLED
    ).scalar() or 0.0

    # Vertical breakdowns
    services_gmv = db.query(func.coalesce(func.sum(Booking.price), 0.0)).filter(
        Booking.type == "home",
        Booking.status != BookingStatus.CANCELLED
    ).scalar() or 0.0

    salons_gmv = db.query(func.coalesce(func.sum(Booking.price), 0.0)).filter(
        Booking.type == "salon",
        Booking.status != BookingStatus.CANCELLED
    ).scalar() or 0.0

    ecommerce_gmv = order_revenue

    total_bookings = db.query(func.count(Booking.id)).scalar() or 0
    total_orders = db.query(func.count(Order.id)).scalar() or 0

    active_bookings_count = db.query(func.count(Booking.id)).filter(
        Booking.status != BookingStatus.CANCELLED
    ).scalar() or 0

    active_orders_count = db.query(func.count(Order.id)).filter(
        Order.status != OrderStatus.CANCELLED
    ).scalar() or 0

    gmv = round(booking_revenue + order_revenue, 2)
    platform_commission = round(gmv * 0.15, 2)  # 15% marketplace commission

    avg_booking_val = round(booking_revenue / active_bookings_count, 2) if active_bookings_count > 0 else 0.0
    avg_order_val = round(order_revenue / active_orders_count, 2) if active_orders_count > 0 else 0.0

    return {
        "customers_count": customers_count,
        "professionals_count": pros_count,
        "salons_count": salons_count,
        "products_count": products_count,
        "total_bookings": total_bookings,
        "total_orders": total_orders,
        "booking_revenue": booking_revenue,
        "order_revenue": order_revenue,
        "gross_merchandise_value": gmv,
        "platform_commission": platform_commission,
        "services_gmv": round(services_gmv, 2),
        "salons_gmv": round(salons_gmv, 2),
        "ecommerce_gmv": round(ecommerce_gmv, 2),
        "average_booking_value": avg_booking_val,
        "average_order_value": avg_order_val
    }


@router.get("/users", response_model=List[UserResponse])
def get_admin_users(
    role: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    _admin=Depends(require_admin)
):
    q = db.query(User)
    if role:
        try:
            r_enum = UserRole(role.lower())
            q = q.filter(User.role == r_enum)
        except ValueError:
            pass

    if search:
        s_term = f"%{search.strip()}%"
        q = q.filter((User.full_name.ilike(s_term)) | (User.email.ilike(s_term)))

    return q.order_by(User.created_at.desc()).all()


@router.patch("/users/{user_id}/toggle-status", response_model=UserResponse)
def toggle_user_status(
    user_id: int,
    request: Request,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin)
):
    if admin_user.id == user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Administrators cannot deactivate their own active account."
        )

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    if user.role == UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Administrators cannot deactivate administrative accounts."
        )

    try:
        user.is_active = not user.is_active
        if not user.is_active:
            _deactivate_partner_assets(db, user.id, revoke_roles=None)
        client_ip = request.client.host if request.client else None
        log_admin_action(
            db=db,
            admin_id=admin_user.id,
            action="TOGGLE_USER_STATUS",
            target_type="USER",
            target_id=str(user.id),
            details={"email": user.email, "is_active": user.is_active},
            ip_address=client_ip,
            commit=False
        )
        db.commit()
        db.refresh(user)
        if not user.is_active:
            cache_service.invalidate_catalog()
    except Exception:
        db.rollback()
        raise

    return user


def _deactivate_partner_assets(db: Session, user_id: int, revoke_roles: Optional[set] = None) -> None:
    """Deactivate live catalog assets when a partner is suspended or loses a partner role."""
    if revoke_roles is None or "professional" in revoke_roles:
        pros = db.query(ProfessionalProfile).filter(ProfessionalProfile.user_id == user_id).all()
        for pro in pros:
            pro.is_verified = False
            for svc in db.query(Service).filter(Service.professional_id == pro.id).all():
                svc.is_active = False
    if revoke_roles is None or "salon_owner" in revoke_roles:
        salons = db.query(Salon).filter(Salon.owner_id == user_id).all()
        for sal in salons:
            sal.is_active = False
            for svc in db.query(Service).filter(Service.salon_id == sal.id).all():
                svc.is_active = False
    if revoke_roles is None or "seller" in revoke_roles:
        for prod in db.query(Product).filter(Product.seller_id == user_id).all():
            prod.is_active = False
        for lst in db.query(SellerListing).filter(SellerListing.seller_id == user_id).all():
            lst.is_active = False


@router.patch("/users/{user_id}/role", response_model=UserResponse)
def update_user_role(
    user_id: int,
    payload: UserRoleUpdateRequest,
    request: Request,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin)
):
    if admin_user.id == user_id and payload.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Administrators cannot revoke their own administrative privileges."
        )

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    if user.role == UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Other administrator accounts are protected and cannot be modified."
        )

    if payload.role == UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator privileges can only be provisioned via server governance, not the dashboard."
        )

    try:
        old_role = user.role.value
        user.role = payload.role
        if old_role != user.role.value and old_role in ("professional", "salon_owner", "seller"):
            _deactivate_partner_assets(db, user.id, revoke_roles={old_role})
        client_ip = request.client.host if request.client else None
        log_admin_action(
            db=db,
            admin_id=admin_user.id,
            action="UPDATE_USER_ROLE",
            target_type="USER",
            target_id=str(user.id),
            details={"old_role": old_role, "new_role": user.role.value},
            ip_address=client_ip,
            commit=False
        )
        db.commit()
        db.refresh(user)
        if old_role != user.role.value:
            cache_service.invalidate_catalog()
    except Exception:
        db.rollback()
        raise

    return user


def _parse_draft_app_data(draft: PartnerDraft) -> Optional[dict]:
    raw = getattr(draft, "application_data_json", None)
    if not raw:
        return None
    try:
        data = json.loads(raw)
        return data if isinstance(data, dict) else None
    except Exception:
        return None


def _pick_image_url(app_data: dict) -> str:
    s_info = app_data.get("salon_info") or {}
    logo = s_info.get("logo") or {}
    if isinstance(logo, dict) and str(logo.get("content_type") or "").startswith("image/") and logo.get("url"):
        return str(logo["url"])
    media = app_data.get("media") or {}
    for bucket in ("interior_exterior_photos", "reception_service_photos", "hygiene_photos"):
        for item in (media.get(bucket) or []):
            if isinstance(item, dict) and str(item.get("content_type") or "").startswith("image/") and item.get("url"):
                return str(item["url"])
    return "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=500&auto=format&fit=crop&q=80"


@router.get("/partners/drafts", response_model=List[PartnerDraftModerationResponse])
def get_admin_partner_drafts(
    status_filter: Optional[str] = Query(None, alias="status"),
    db: Session = Depends(get_db),
    _admin=Depends(require_admin)
):
    q = db.query(PartnerDraft)
    if status_filter:
        q = q.filter(PartnerDraft.status == status_filter.upper())

    drafts = q.order_by(PartnerDraft.created_at.desc()).all()
    results = []
    for d in drafts:
        applicant_name = d.user.full_name if d.user else "Applicant"
        applicant_email = d.user.email if d.user else "N/A"
        results.append(PartnerDraftModerationResponse(
            id=d.id,
            user_id=d.user_id,
            applicant_name=applicant_name,
            applicant_email=applicant_email,
            role=d.role,
            name=d.name,
            price=d.price,
            description=d.description,
            application_data=_parse_draft_app_data(d),
            status=d.status,
            reviewed_by=d.reviewed_by,
            reviewed_at=d.reviewed_at,
            rejection_reason=d.rejection_reason,
            created_at=d.created_at
        ))
    return results


def _parse_partner_city_coords(description: Optional[str]) -> tuple[str, str, float, float]:
    m = re.search(r"City:\s*([^\]|]+)", description or "", re.IGNORECASE)
    raw_city = (m.group(1) if m else "").strip()
    low = raw_city.lower()
    if "bengaluru" in low or "bangalore" in low:
        return ("Bengaluru", "Indiranagar, Bengaluru", 12.9784, 77.6408)
    if "delhi" in low or "ncr" in low:
        return ("Delhi", "Hauz Khas, South Delhi", 28.5494, 77.2001)
    if "pune" in low:
        return ("Pune", "Koregaon Park, Pune", 18.5362, 73.8940)
    if "hyderabad" in low:
        return ("Hyderabad", "Jubilee Hills, Hyderabad", 17.4326, 78.4071)
    if "chennai" in low:
        return ("Chennai", "Nungambakkam, Chennai", 13.0569, 80.2425)
    if "kolkata" in low:
        return ("Kolkata", "Park Street, Kolkata", 22.5535, 88.3526)
    city_name = raw_city or "Mumbai"
    area_name = "Bandra West, Mumbai" if city_name.lower() == "mumbai" else f"{city_name} Central, {city_name}"
    return (city_name, area_name, 19.0596, 72.8295)


@router.patch("/partners/drafts/{draft_id}/approve", response_model=PartnerDraftModerationResponse)
def approve_partner_draft(
    draft_id: int,
    request: Request,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin)
):
    draft = db.query(PartnerDraft).filter(PartnerDraft.id == draft_id).first()
    if not draft:
        raise HTTPException(status_code=404, detail="Partner draft not found.")

    if draft.status == "APPROVED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Partner application is already approved."
        )
    if draft.status == "REJECTED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot approve an application that has been rejected."
        )
    if draft.status != "PENDING":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot approve application with status '{draft.status}'."
        )

    try:
        draft.status = "APPROVED"
        draft.reviewed_by = admin_user.id
        draft.reviewed_at = datetime.now(timezone.utc)

        # Promote user role & seed profile if needed
        if draft.user_id:
            user = db.query(User).filter(User.id == draft.user_id).first()
            if user:
                parsed_city, parsed_area, city_lat, city_lng = _parse_partner_city_coords(draft.description)
                role_lower = draft.role.lower()
                workspace_label = "Partner Studio"
                if "professional" in role_lower:
                    if user.role != UserRole.ADMIN:
                        user.role = UserRole.PROFESSIONAL
                    workspace_label = "Specialist Studio"
                    existing_pro = db.query(ProfessionalProfile).filter(ProfessionalProfile.user_id == user.id).first()
                    if not existing_pro:
                        app_data = _parse_draft_app_data(draft)
                        if app_data and (app_data.get("personal_kyc") or app_data.get("skills_experience")):
                            p_kyc = app_data.get("personal_kyc") or {}
                            p_skills = app_data.get("skills_experience") or {}
                            p_avail = app_data.get("availability_areas") or {}
                            raw_city = (p_avail.get("city") or p_kyc.get("city") or "Bengaluru").strip()
                            pro_city, pro_default_area, pro_lat, pro_lng = _parse_partner_city_coords(
                                f"City: {raw_city}"
                            )
                            pro_cats = [str(c).strip() for c in (p_skills.get("categories") or []) if str(c).strip()]
                            photo_obj = p_kyc.get("profile_photo") or {}
                            pro_img = (photo_obj.get("url") if isinstance(photo_obj, dict) else None) or "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=500&auto=format&fit=crop&q=80"
                            pro = ProfessionalProfile(
                                user_id=user.id,
                                audience=p_skills.get("audience") or "women",
                                name=(p_kyc.get("full_name") or draft.name or user.full_name).strip(),
                                city=pro_city,
                                area=(p_avail.get("service_areas") or pro_default_area).strip()[:255],
                                lat=pro_lat,
                                lng=pro_lng,
                                specialty=", ".join(pro_cats) or "Beauty Specialist",
                                experience=(p_skills.get("experience_years") or "Certified Specialist").strip(),
                                price=float(p_skills.get("visit_fee") or draft.price or 799.0),
                                rating=5.0,
                                reviews=0,
                                img=pro_img,
                                is_verified=True
                            )
                            db.add(pro)
                            working_days = [str(d).strip() for d in (p_avail.get("working_days") or []) if str(d).strip()]
                            if working_days and not db.query(Availability).filter(Availability.user_id == user.id).first():
                                for wday in working_days:
                                    db.add(Availability(user_id=user.id, day=wday, is_available=True))
                        else:
                            pro = ProfessionalProfile(
                                user_id=user.id,
                                name=user.full_name,
                                city=parsed_city,
                                area=parsed_area,
                                lat=city_lat,
                                lng=city_lng,
                                specialty="Beauty Specialist",
                                experience="Certified Specialist",
                                price=float(draft.price or 1500.0),
                                rating=5.0,
                                reviews=0,
                                img="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=500&auto=format&fit=crop&q=80",
                                is_verified=True
                            )
                            db.add(pro)
                elif "salon" in role_lower:
                    if user.role != UserRole.ADMIN:
                        user.role = UserRole.SALON_OWNER
                    workspace_label = "Salon Owner Hub"
                    existing_salon = db.query(Salon).filter(Salon.owner_id == user.id).first()
                    if not existing_salon:
                        app_data = _parse_draft_app_data(draft)
                        if app_data:
                            s_info = app_data.get("salon_info") or {}
                            svc_cfg = app_data.get("services_pricing") or {}
                            staff_cfg = app_data.get("staff_details") or {}
                            raw_city = (s_info.get("city") or "").strip()
                            s_city, s_default_area, s_lat, s_lng = _parse_partner_city_coords(
                                f"City: {raw_city}" if raw_city else draft.description
                            )
                            s_area = (s_info.get("complete_address") or s_default_area).strip()[:255]
                            s_img = _pick_image_url(app_data)
                            app_services = svc_cfg.get("services") or []
                            cat_list: List[str] = []
                            seen_cats = set()
                            for sv in app_services:
                                c = str(sv.get("category") or "").strip()
                                if c and c.lower() not in seen_cats:
                                    seen_cats.add(c.lower())
                                    cat_list.append(c)
                            salon = Salon(
                                id=f"sal-{secrets.token_hex(3)}",
                                owner_id=user.id,
                                audience=s_info.get("audience") or "unisex",
                                name=(s_info.get("salon_name") or draft.name).strip(),
                                city=s_city,
                                area=s_area,
                                lat=s_lat,
                                lng=s_lng,
                                distance="1.0 km away",
                                price=float(draft.price or 800.0),
                                rating=4.9,
                                reviews=0,
                                img=s_img,
                                tag="New Partner",
                                services_list=",".join(cat_list) if cat_list else "Hair,Skin,Nails",
                                hours=(s_info.get("working_hours") or "10:00 AM - 8:00 PM").strip(),
                                about=(s_info.get("description") or draft.description).strip(),
                            )
                            db.add(salon)
                            db.flush()

                            for sv in app_services:
                                sv_name = str(sv.get("name") or "").strip()
                                if not sv_name:
                                    continue
                                db.add(Service(
                                    id=f"svc-{salon.id}-{secrets.token_hex(3)}",
                                    name=sv_name,
                                    category=str(sv.get("category") or "Hair").strip(),
                                    price=float(sv.get("price") or draft.price or 800.0),
                                    duration=str(sv.get("duration") or "45 min").strip(),
                                    audience=sv.get("audience") or (s_info.get("audience") or "unisex"),
                                    img=s_img,
                                    desc=f"{sv_name} at {salon.name} ({salon.city}).",
                                    service_cities=s_city,
                                    salon_id=salon.id,
                                    is_active=True,
                                ))

                            for st in (staff_cfg.get("staff") or []):
                                st_name = str(st.get("name") or "").strip()
                                if not st_name:
                                    continue
                                st_spec = str(st.get("specialization") or "Stylist").strip()
                                st_exp = str(st.get("experience") or "").strip()
                                st_photo = st.get("photo") or {}
                                st_img = (
                                    str(st_photo.get("url"))
                                    if isinstance(st_photo, dict) and str(st_photo.get("content_type") or "").startswith("image/") and st_photo.get("url")
                                    else None
                                )
                                db.add(SalonStaff(
                                    salon_id=salon.id,
                                    name=st_name,
                                    specialty=f"{st_spec} ({st_exp})" if st_exp else st_spec,
                                    img=st_img,
                                ))
                        else:
                            desc_low = (draft.description or "").lower()
                            parsed_cats = [c for c in ("Hair", "Skin", "Nails", "Makeup", "Spa", "Beard") if c.lower() in desc_low]
                            salon = Salon(
                                id=f"sal-{secrets.token_hex(3)}",
                                owner_id=user.id,
                                name=draft.name,
                                city=parsed_city,
                                area=parsed_area,
                                lat=city_lat,
                                lng=city_lng,
                                distance="1.0 km away",
                                price=float(draft.price or 800.0),
                                rating=4.9,
                                reviews=0,
                                img="https://images.unsplash.com/photo-1560066984-138dadb4c035?w=500&auto=format&fit=crop&q=80",
                                tag="New Partner",
                                services_list=",".join(parsed_cats) if parsed_cats else "Hair,Skin,Nails",
                                hours="10:00 AM - 8:00 PM",
                                about=draft.description,
                            )
                            db.add(salon)
                elif "seller" in role_lower:
                    if user.role != UserRole.ADMIN:
                        user.role = UserRole.SELLER
                    workspace_label = "Product Seller Hub"

                db.add(Notification(
                    user_id=user.id,
                    type="partner",
                    text=(
                        f"Congratulations! Your {draft.role} application '{draft.name}' has been approved "
                        f"and your {workspace_label} is now active. Sign in with your registered email "
                        f"({user.email}) to access your studio."
                    )
                ))

        client_ip = request.client.host if request.client else None
        log_admin_action(
            db=db,
            admin_id=admin_user.id,
            action="APPROVE_PARTNER_DRAFT",
            target_type="PARTNER_DRAFT",
            target_id=str(draft.id),
            details={"role": draft.role, "user_id": draft.user_id, "name": draft.name},
            ip_address=client_ip,
            commit=False
        )
        db.commit()
        db.refresh(draft)
        cache_service.invalidate_catalog()
        if draft.user_id:
            PushService.notify_user_async(
                db,
                draft.user_id,
                "Application Approved!",
                f"Your {draft.role} application '{draft.name}' is approved. Open Partner Studio to get started.",
                {"type": "partner", "id": str(draft.id)},
            )
    except Exception:
        db.rollback()
        raise

    return PartnerDraftModerationResponse(
        id=draft.id,
        user_id=draft.user_id,
        applicant_name=draft.user.full_name if draft.user else "Applicant",
        applicant_email=draft.user.email if draft.user else "N/A",
        role=draft.role,
        name=draft.name,
        price=draft.price,
        description=draft.description,
        application_data=_parse_draft_app_data(draft),
        status=draft.status,
        reviewed_by=draft.reviewed_by,
        reviewed_at=draft.reviewed_at,
        rejection_reason=draft.rejection_reason,
        created_at=draft.created_at
    )


@router.patch("/partners/drafts/{draft_id}/reject", response_model=PartnerDraftModerationResponse)
def reject_partner_draft(
    draft_id: int,
    payload: PartnerDraftRejectRequest,
    request: Request,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin)
):
    draft = db.query(PartnerDraft).filter(PartnerDraft.id == draft_id).first()
    if not draft:
        raise HTTPException(status_code=404, detail="Partner draft not found.")

    if draft.status == "APPROVED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot reject an application that has already been approved."
        )
    if draft.status == "REJECTED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Partner application is already rejected."
        )
    if draft.status != "PENDING":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot reject application with status '{draft.status}'."
        )

    try:
        draft.status = "REJECTED"
        draft.rejection_reason = payload.rejection_reason.strip()
        draft.reviewed_by = admin_user.id
        draft.reviewed_at = datetime.now(timezone.utc)

        if draft.user_id:
            db.add(Notification(
                user_id=draft.user_id,
                type="partner",
                text=f"Your partner application for {draft.role} was not approved. Reason: {draft.rejection_reason}"
            ))

        client_ip = request.client.host if request.client else None
        log_admin_action(
            db=db,
            admin_id=admin_user.id,
            action="REJECT_PARTNER_DRAFT",
            target_type="PARTNER_DRAFT",
            target_id=str(draft.id),
            details={"rejection_reason": draft.rejection_reason, "user_id": draft.user_id},
            ip_address=client_ip,
            commit=False
        )
        db.commit()
        db.refresh(draft)
        cache_service.invalidate_catalog()
        if draft.user_id:
            PushService.notify_user_async(
                db,
                draft.user_id,
                "Application Update",
                f"Your {draft.role} application needs updates: {draft.rejection_reason}",
                {"type": "partner", "id": str(draft.id)},
            )
    except Exception:
        db.rollback()
        raise

    return PartnerDraftModerationResponse(
        id=draft.id,
        user_id=draft.user_id,
        applicant_name=draft.user.full_name if draft.user else "Applicant",
        applicant_email=draft.user.email if draft.user else "N/A",
        role=draft.role,
        name=draft.name,
        price=draft.price,
        description=draft.description,
        application_data=_parse_draft_app_data(draft),
        status=draft.status,
        reviewed_by=draft.reviewed_by,
        reviewed_at=draft.reviewed_at,
        rejection_reason=draft.rejection_reason,
        created_at=draft.created_at
    )


@router.get("/audit-logs", response_model=List[AdminAuditLogResponse])
def get_admin_audit_logs(
    action: Optional[str] = Query(None),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
    _admin=Depends(require_admin)
):
    q = db.query(AdminAuditLog)
    if action:
        q = q.filter(AdminAuditLog.action == action.upper())

    logs = q.order_by(AdminAuditLog.created_at.desc()).offset(offset).limit(limit).all()
    results = []
    for l in logs:
        admin_name = l.admin.full_name if l.admin else "Administrator"
        admin_email = l.admin.email if l.admin else "N/A"
        results.append(AdminAuditLogResponse(
            id=l.id,
            admin_id=l.admin_id,
            admin_name=admin_name,
            admin_email=admin_email,
            action=l.action,
            target_type=l.target_type,
            target_id=l.target_id,
            ip_address=l.ip_address,
            details=l.details,
            created_at=l.created_at
        ))
    return results


@router.get("/bookings")
def get_admin_bookings(
    db: Session = Depends(get_db),
    _admin=Depends(require_admin)
):
    bookings = db.query(Booking).order_by(Booking.created_at.desc()).limit(100).all()
    return [
        {
            "id": b.id,
            "customer_id": b.customer_id,
            "customer_name": b.customer.full_name if b.customer else f"User #{b.customer_id}",
            "customer_email": b.customer.email if b.customer else "",
            "title": b.title,
            "type": b.type,
            "professional": b.professional,
            "date": b.date,
            "time": b.time,
            "location": b.location,
            "price": b.price,
            "status": b.status.value,
            "payment_status": b.payment_status,
            "created_at": b.created_at
        }
        for b in bookings
    ]


@router.get("/orders")
def get_admin_orders(
    db: Session = Depends(get_db),
    _admin=Depends(require_admin)
):
    orders = db.query(Order).order_by(Order.created_at.desc()).limit(100).all()
    return [
        {
            "id": o.id,
            "customer_id": o.customer_id,
            "user_id": o.customer_id,
            "customer_name": o.customer.full_name if o.customer else f"User #{o.customer_id}",
            "customer_email": o.customer.email if o.customer else "",
            "total": o.total,
            "subtotal": o.subtotal,
            "discount": o.discount,
            "status": o.status.value,
            "payment_method": o.payment_method,
            "payment_status": o.payment_status,
            "address_label": o.address_label,
            "address_text": o.address_text,
            "items": [
                {
                    "name": item.name,
                    "qty": item.qty,
                    "price": item.price
                }
                for item in o.items
            ],
            "items_count": len(o.items),
            "date": o.date,
            "created_at": o.created_at
        }
        for o in orders
    ]


class AdminBroadcastRequest(BaseModel):
    title: str = Field(..., min_length=1, max_length=120)
    body: str = Field(..., min_length=1, max_length=400)
    target: Literal["all", "customers", "partners", "email"] = "all"
    target_email: Optional[str] = None
    type: str = Field(default="system", max_length=32)


@router.get("/notifications/stats")
def get_push_notification_stats(
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    registered_devices = (
        db.query(func.count(DevicePushToken.id))
        .filter(DevicePushToken.is_active == True)
        .scalar()
        or 0
    )
    signed_in_devices = (
        db.query(func.count(DevicePushToken.id))
        .filter(DevicePushToken.is_active == True, DevicePushToken.user_id.isnot(None))
        .scalar()
        or 0
    )
    guest_devices = (
        db.query(func.count(DevicePushToken.id))
        .filter(DevicePushToken.is_active == True, DevicePushToken.user_id.is_(None))
        .scalar()
        or 0
    )
    active_users = (
        db.query(func.count(User.id))
        .filter(User.is_active == True)
        .scalar()
        or 0
    )
    return {
        "registered_devices": int(registered_devices),
        "signed_in_devices": int(signed_in_devices),
        "guest_devices": int(guest_devices),
        "active_users": int(active_users),
    }


@router.post("/notifications/broadcast")
def broadcast_notification(
    payload: AdminBroadcastRequest,
    request: Request,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    title = payload.title.strip()
    body = payload.body.strip()
    notif_type = (payload.type or "system").strip()[:32]

    user_q = db.query(User).filter(User.is_active == True)
    if payload.target == "customers":
        user_q = user_q.filter(User.role == UserRole.CUSTOMER)
    elif payload.target == "partners":
        user_q = user_q.filter(
            User.role.in_([UserRole.PROFESSIONAL, UserRole.SALON_OWNER, UserRole.SELLER])
        )
    elif payload.target == "email":
        email_clean = (payload.target_email or "").strip().lower()
        if not email_clean or "@" not in email_clean:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Please enter a valid recipient email address.",
            )
        user_q = user_q.filter(func.lower(User.email) == email_clean)

    users = user_q.all()
    if payload.target == "email" and not users:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No active user found with email '{payload.target_email}'.",
        )

    for u in users:
        db.add(
            Notification(
                user_id=u.id,
                type=notif_type,
                text=f"{title}: {body}",
                is_read=False,
            )
        )

    if payload.target == "all":
        token_rows = (
            db.query(DevicePushToken.token)
            .filter(DevicePushToken.is_active == True)
            .all()
        )
    else:
        user_ids = [u.id for u in users]
        token_rows = (
            db.query(DevicePushToken.token)
            .filter(
                DevicePushToken.is_active == True,
                DevicePushToken.user_id.in_(user_ids),
            )
            .all()
            if user_ids
            else []
        )
    tokens = [str(r[0]).strip() for r in token_rows if r and r[0]]

    log_admin_action(
        db=db,
        admin_id=admin_user.id,
        action="BROADCAST_NOTIFICATION",
        target_type="notification",
        target_id=payload.target,
        details={"title": title[:60], "users": len(users), "devices": len(tokens)},
        ip_address=request.client.host if request.client else None,
        commit=False,
    )
    db.commit()

    push_res = PushService.send_tokens_sync(
        tokens=tokens,
        title=title,
        body=body,
        data={"type": notif_type, "broadcast": True},
    )
    return {
        "users_notified": len(users),
        "devices_targeted": push_res["attempted"],
        "push_accepted": push_res["accepted"],
        "push_failed": push_res["failed"],
    }


class AdminCancelReasonRequest(BaseModel):
    reason: Optional[str] = Field(default=None, max_length=300)


@router.get("/catalog")
def get_admin_catalog(
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    services = db.query(Service).order_by(Service.name.asc()).all()
    salons = db.query(Salon).order_by(Salon.name.asc()).all()
    products = db.query(Product).order_by(Product.name.asc()).all()
    pros = db.query(ProfessionalProfile).order_by(ProfessionalProfile.name.asc()).all()
    return {
        "services": [
            {
                "id": s.id,
                "name": s.name,
                "category": s.category,
                "duration": s.duration,
                "price": float(s.price or 0.0),
                "rating": float(s.rating or 0.0),
                "reviews": int(s.reviews or 0),
                "audience": s.audience or "unisex",
                "is_active": bool(s.is_active),
                "salon_id": s.salon_id,
                "img": s.img,
            }
            for s in services
        ],
        "salons": [
            {
                "id": sal.id,
                "name": sal.name,
                "city": sal.city,
                "area": sal.area,
                "price": float(sal.price or 0.0),
                "rating": float(sal.rating or 0.0),
                "reviews": int(sal.reviews or 0),
                "audience": sal.audience or "unisex",
                "tag": sal.tag,
                "img": sal.img,
            }
            for sal in salons
        ],
        "products": [
            {
                "id": p.id,
                "brand": p.brand,
                "name": p.name,
                "category": p.category,
                "price": float(p.price or 0.0),
                "stock": int(p.stock or 0),
                "tag": p.tag,
                "audience": p.audience or "unisex",
                "is_active": bool(p.is_active),
                "img": p.img,
            }
            for p in products
        ],
        "professionals": [
            {
                "id": str(pr.id),
                "name": pr.name,
                "city": pr.city,
                "area": pr.area,
                "specialty": pr.specialty,
                "experience": pr.experience,
                "price": float(pr.price or 0.0),
                "rating": float(pr.rating or 0.0),
                "audience": pr.audience or "unisex",
                "is_verified": bool(pr.is_verified),
                "img": pr.img,
            }
            for pr in pros
        ],
    }


@router.patch("/bookings/{booking_id}/cancel")
def admin_cancel_booking(
    booking_id: str,
    request: Request,
    payload: Optional[AdminCancelReasonRequest] = None,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    booking = db.query(Booking).filter(Booking.id == booking_id).with_for_update().first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found.")
    if booking.status in (BookingStatus.CANCELLED, BookingStatus.COMPLETED):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot cancel a {booking.status.value} booking.",
        )
    if (
        booking.payment_status == "pending"
        and db.query(PaymentTransaction).filter(PaymentTransaction.booking_id == booking.id).first()
    ):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A payment attempt is awaiting reconciliation; this booking cannot be cancelled yet.",
        )

    reason = (payload.reason.strip() if payload and payload.reason else "") or "Cancelled by GlamGo Admin"
    booking.status = BookingStatus.CANCELLED
    txn = db.query(PaymentTransaction).filter(
        PaymentTransaction.booking_id == booking.id,
        PaymentTransaction.status == "captured",
    ).first()
    if txn:
        txn.status = "refund_pending"

    db.add(Notification(
        user_id=booking.customer_id,
        type="booking",
        text=f"Your {booking.title} appointment on {booking.date} at {booking.time} was cancelled. Reason: {reason}",
    ))
    log_admin_action(
        db=db,
        admin_id=admin_user.id,
        action="ADMIN_CANCEL_BOOKING",
        target_type="BOOKING",
        target_id=str(booking.id),
        details={"reason": reason, "previous_payment_status": booking.payment_status},
        ip_address=request.client.host if request.client else None,
        commit=False,
    )
    db.commit()
    db.refresh(booking)
    PushService.notify_user_async(
        db,
        booking.customer_id,
        "Booking Cancelled",
        f"{booking.title} on {booking.date} at {booking.time} was cancelled.",
        {"type": "booking", "id": booking.id},
    )
    return {"id": booking.id, "status": booking.status.value, "payment_status": booking.payment_status}


@router.patch("/orders/{order_id}/cancel")
def admin_cancel_order(
    order_id: str,
    request: Request,
    payload: Optional[AdminCancelReasonRequest] = None,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    from backend.app.services.commerce_service import CommerceService

    reason = (payload.reason.strip() if payload and payload.reason else "") or "Cancelled by GlamGo Admin"
    client_ip = request.client.host if request.client else None

    def _audit(ord_obj, prev_payment_status):
        log_admin_action(
            db=db,
            admin_id=admin_user.id,
            action="ADMIN_CANCEL_ORDER",
            target_type="ORDER",
            target_id=str(ord_obj.id),
            details={"reason": reason, "previous_payment_status": prev_payment_status},
            ip_address=client_ip,
            commit=False,
        )

    order = CommerceService.cancel_order(
        db,
        order_id=order_id,
        actor_user=admin_user,
        reason=reason,
        audit_callback=_audit,
        commit=True,
    )
    return {"id": order.id, "status": order.status.value, "payment_status": order.payment_status}


@router.get("/governance")
def get_admin_governance(_admin: User = Depends(require_admin)):
    return {
        "allowed_rights": [
            {"id": "moderation", "title": "Partner Application Moderation", "desc": "Inspect full KYC/salon submissions, approve new partners, or reject with mandatory feedback."},
            {"id": "catalog", "title": "Full Catalog Governance", "desc": "View active & inactive listings across Services, Salons, Products, and Specialists; update audience tags or safely remove/deactivate items."},
            {"id": "users", "title": "Customer & Partner Access", "desc": "Search accounts, assign non-admin roles (customer, professional, salon owner, seller), and suspend or reactivate accounts."},
            {"id": "operations", "title": "Safe Order & Booking Cancellation", "desc": "Cancel active bookings or placed/packed orders with automatic customer notifications and audit trails."},
            {"id": "broadcast", "title": "Broadcast & Push Alerts", "desc": "Send announcements to all app users, customers, partners, or a single email via in-app + Firebase FCM."},
            {"id": "diagnostics", "title": "Diagnostics & Audit Oversight", "desc": "Inspect 7-day client crashes, funnel metrics, and the append-only admin audit log."},
        ],
        "restricted_guardrails": [
            {"id": "no_admin_escalation", "title": "No Admin Creation or Modification", "desc": "Admins cannot promote accounts to admin, demote themselves, or suspend/modify other admin accounts via the dashboard."},
            {"id": "no_credentials", "title": "No Passwords, OTPs or Tokens", "desc": "Password hashes, login OTPs, Arrival PINs, and JWT secrets are strictly never returned to admin endpoints."},
            {"id": "no_impersonation", "title": "No User Impersonation", "desc": "Admins cannot silently sign in as customers or partners or place orders/bookings on their behalf."},
            {"id": "no_audit_tampering", "title": "Immutable Audit Log", "desc": "Audit entries are append-only; admins cannot edit or delete historical governance records."},
            {"id": "no_payment_forgery", "title": "No Manual Payment Forgery", "desc": "Admins cannot mark unpaid bookings/orders as paid, override completed deliveries, or mint wallet credits directly."},
            {"id": "no_in_transit_cancel", "title": "No Mid-Transit or Completed Cancellations", "desc": "Orders already in transit/delivered, completed bookings, and payments awaiting reconciliation are protected from accidental cancellation."},
        ],
    }
