import re
from typing import Literal
from typing import List, Optional, Any, Dict
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class UploadedFileRef(BaseModel):
    id: str = Field(..., min_length=3, max_length=40)
    filename: str = Field(..., min_length=1, max_length=255)
    content_type: str = Field(..., min_length=3, max_length=120)
    size_bytes: int = Field(0, ge=0)
    url: str = Field(..., min_length=1, max_length=500)
    category: Optional[str] = None


class SalonOwnerDetails(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    mobile: str = Field(..., min_length=8, max_length=25)
    email: str = Field(..., min_length=5, max_length=160)
    govt_id_type: Literal["Aadhaar", "PAN", "Aadhaar / PAN"] = "Aadhaar"
    govt_id_proof: List[UploadedFileRef] = Field(..., min_length=1)

    @field_validator("email")
    @classmethod
    def validate_email_fmt(cls, v: str) -> str:
        val = (v or "").strip()
        if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", val):
            raise ValueError("Please provide a valid owner email address.")
        return val


class SalonBusinessDocuments(BaseModel):
    """Section 2 (Optional): Business Documents."""
    ownership_certificate: List[UploadedFileRef] = Field(default_factory=list)
    shop_registration: List[UploadedFileRef] = Field(default_factory=list)
    gst_certificate: List[UploadedFileRef] = Field(default_factory=list)
    gst_number: Optional[str] = Field("", max_length=32)


class SalonInformation(BaseModel):
    salon_name: str = Field(..., min_length=2, max_length=160)
    audience: Literal["women", "men", "unisex"] = "unisex"
    logo: UploadedFileRef
    description: str = Field(..., min_length=10, max_length=2000)
    complete_address: str = Field(..., min_length=5, max_length=500)
    city: str = Field(..., min_length=2, max_length=100)
    google_maps_location: str = Field(..., min_length=4, max_length=500)
    contact_number: str = Field(..., min_length=8, max_length=25)
    working_hours: str = Field(..., min_length=3, max_length=160)


class SalonMediaDetails(BaseModel):
    interior_exterior_photos: List[UploadedFileRef] = Field(..., min_length=1)
    reception_service_photos: List[UploadedFileRef] = Field(..., min_length=1)
    walkthrough_video: Optional[UploadedFileRef] = None
    walkthrough_video_url: Optional[str] = Field("", max_length=500)
    hygiene_photos: List[UploadedFileRef] = Field(..., min_length=1)

    @model_validator(mode="after")
    def require_walkthrough_media(self):
        if self.walkthrough_video is None and not (self.walkthrough_video_url or "").strip():
            raise ValueError("Please upload a short salon walkthrough video or provide a valid video link.")
        return self


class SalonApplicationServiceItem(BaseModel):
    name: str = Field(..., min_length=2, max_length=160)
    category: str = Field(..., min_length=2, max_length=80)
    price: float = Field(..., gt=0)
    duration: str = Field(..., min_length=2, max_length=40)
    audience: Literal["women", "men", "unisex"] = "unisex"


class SalonServicesPricing(BaseModel):
    services: List[SalonApplicationServiceItem] = Field(..., min_length=1)
    packages_offers_discounts: str = Field(..., min_length=2, max_length=1000)
    rate_card_files: List[UploadedFileRef] = Field(default_factory=list)


class SalonApplicationStaffItem(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    experience: str = Field(..., min_length=1, max_length=80)
    specialization: str = Field(..., min_length=2, max_length=160)
    photo: UploadedFileRef
    certificates: List[UploadedFileRef] = Field(default_factory=list)


class SalonStaffDetails(BaseModel):
    staff: List[SalonApplicationStaffItem] = Field(..., min_length=1)


class SalonProductsEquipment(BaseModel):
    product_brands: str = Field(..., min_length=2, max_length=1000)
    equipment_tools: str = Field(..., min_length=2, max_length=1000)


class SalonFacilities(BaseModel):
    amenities: List[str] = Field(default_factory=list)
    other_amenities: Optional[str] = Field("", max_length=400)

    @model_validator(mode="after")
    def require_facility(self):
        clean_list = [a.strip() for a in (self.amenities or []) if a and a.strip()]
        if not clean_list and not (self.other_amenities or "").strip():
            raise ValueError("Select at least one facility/amenity or list other amenities.")
        self.amenities = clean_list
        return self


class SalonBookingPolicies(BaseModel):
    available_slots: str = Field(..., min_length=3, max_length=500)
    cancellation_refund_policy: str = Field(..., min_length=5, max_length=1000)
    walkin_availability: str = Field(..., min_length=2, max_length=160)


class SalonPaymentDetails(BaseModel):
    bank_name: str = Field(..., min_length=2, max_length=120)
    account_holder_name: str = Field(..., min_length=2, max_length=120)
    account_number: str = Field(..., min_length=6, max_length=34)
    ifsc_code: str = Field(..., min_length=11, max_length=11)
    upi_id: Optional[str] = Field("", max_length=120)
    bank_proof: List[UploadedFileRef] = Field(default_factory=list)

    @field_validator("account_number")
    @classmethod
    def validate_account_num(cls, v: str) -> str:
        clean = re.sub(r"\s+", "", v or "")
        if not re.match(r"^[A-Za-z0-9]{6,34}$", clean):
            raise ValueError("Account number must be 6 to 34 alphanumeric characters.")
        return clean

    @field_validator("ifsc_code")
    @classmethod
    def validate_ifsc(cls, v: str) -> str:
        clean = re.sub(r"\s+", "", v or "").upper()
        if not re.match(r"^[A-Z]{4}0[A-Z0-9]{6}$", clean):
            raise ValueError("IFSC code must be 11 characters (e.g. HDFC0001234).")
        return clean


class SalonRegistrationPayload(BaseModel):
    owner_details: SalonOwnerDetails
    business_documents: Optional[SalonBusinessDocuments] = Field(default_factory=SalonBusinessDocuments)
    salon_info: SalonInformation
    media: SalonMediaDetails
    services_pricing: SalonServicesPricing
    staff_details: SalonStaffDetails
    products_equipment: SalonProductsEquipment
    facilities: SalonFacilities
    booking_policies: SalonBookingPolicies
    payment_details: SalonPaymentDetails

    @model_validator(mode="after")
    def default_optional_business_docs(self):
        if self.business_documents is None:
            self.business_documents = SalonBusinessDocuments()
        return self


class PartnerProfileUpdate(BaseModel):
    name: str
    email: str
    phone: str
    city: str


class PartnerDraftCreate(BaseModel):
    role: str
    name: str
    price: float
    description: str


class PartnerDraftResponse(BaseModel):
    id: int
    role: str
    name: str
    price: float
    description: str
    application_data: Optional[Dict[str, Any]] = None
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class PartnerApplicationCreate(BaseModel):
    role: str  # professional | salon_owner | seller
    name: str
    phone: Optional[str] = None
    city: Optional[str] = None
    price: Optional[float] = 0.0
    description: str
    documents: Optional[List[str]] = []
    portfolio_links: Optional[List[str]] = []
    salon_application: Optional[SalonRegistrationPayload] = None


class AvailabilityToggle(BaseModel):
    day: str


class AvailabilityResponse(BaseModel):
    days: List[str]


class ProfessionalProfileUpdate(BaseModel):
    audience: Optional[Literal["women", "men", "unisex"]] = None
    name: Optional[str] = None
    specialty: Optional[str] = None
    experience: Optional[str] = None
    price: Optional[float] = None
    img: Optional[str] = None


class ProfessionalServiceAssign(BaseModel):
    service_id: str


class PartnerCustomServiceCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=160)
    category: str = Field(..., min_length=2, max_length=80)
    price: float = Field(..., gt=0)
    duration: str = Field(..., min_length=2, max_length=40)
    audience: Literal["women", "men", "unisex"] = "unisex"
    desc: str = Field("", max_length=800)
    img: Optional[str] = None
    cities: Optional[str] = None


class PartnerCustomServiceUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=160)
    category: Optional[str] = Field(None, min_length=2, max_length=80)
    price: Optional[float] = Field(None, gt=0)
    duration: Optional[str] = Field(None, min_length=2, max_length=40)
    audience: Optional[Literal["women", "men", "unisex"]] = None
    desc: Optional[str] = Field(None, max_length=800)
    img: Optional[str] = None
    cities: Optional[str] = None


class SalonProfileUpdate(BaseModel):
    audience: Optional[Literal["women", "men", "unisex"]] = None
    name: Optional[str] = None
    area: Optional[str] = None
    hours: Optional[str] = None
    about: Optional[str] = None
    price: Optional[float] = None
    img: Optional[str] = None
    services: Optional[List[str]] = None


class SalonStaffCreate(BaseModel):
    name: str
    specialty: str
    img: Optional[str] = None


class SalonStaffResponse(BaseModel):
    id: int
    salon_id: str
    name: str
    specialty: str
    img: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class SellerProductCreate(BaseModel):
    audience: Literal["women", "men", "unisex"] = "unisex"
    brand: str
    name: str
    category: str
    price: float
    old: Optional[float] = 0.0
    img: str
    tag: Optional[str] = ""
    description: str
    ingredients: Optional[str] = None
    stock: Optional[int] = 100
    variants: Optional[List[str]] = []


class SellerProductUpdate(BaseModel):
    audience: Optional[Literal["women", "men", "unisex"]] = None
    brand: Optional[str] = None
    name: Optional[str] = None
    category: Optional[str] = None
    price: Optional[float] = None
    old: Optional[float] = None
    img: Optional[str] = None
    tag: Optional[str] = None
    description: Optional[str] = None
    ingredients: Optional[str] = None


class SellerStockUpdate(BaseModel):
    stock: int


class ProductVariantCreate(BaseModel):
    name: str
    stock: Optional[int] = 50


class PartnerBookingStatusUpdate(BaseModel):
    status: str  # confirmed | completed | cancelled


class SellerOrderStatusUpdate(BaseModel):
    status: str  # placed | packed | in_transit | delivered | cancelled


class PartnerStatementItem(BaseModel):
    transaction_id: str
    type: str  # booking | order
    reference_id: str
    title: str
    date: str
    gross_amount: float
    commission_amount: float
    net_amount: float
    status: str


class PartnerFinancialsResponse(BaseModel):
    gross_sales: float
    platform_commission: float
    commission_rate: float
    refund_deductions: float
    net_earnings: float
    settlement_summary: Dict[str, Any]
    statements: List[PartnerStatementItem]
