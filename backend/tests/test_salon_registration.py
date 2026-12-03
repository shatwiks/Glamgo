from contextlib import asynccontextmanager
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.app.main import app
from backend.app.core.database import Base, get_db, ensure_phase13_schema_columns
from backend.app.core.security import create_access_token
from backend.app.models.catalog import Salon, SalonStaff, Service
from backend.app.models.user import User, UserRole
from backend.app.services.cache_service import cache_service


@pytest.fixture
def client(monkeypatch):
    engine = create_engine('sqlite://', connect_args={'check_same_thread': False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    ensure_phase13_schema_columns(engine)
    factory = sessionmaker(bind=engine, expire_on_commit=False)
    db = factory()
    db.add_all([
        User(id=1, email='owner_applicant@test.invalid', full_name='Meera Deshmukh', hashed_password='x', role=UserRole.CUSTOMER, is_active=True),
        User(id=2, email='other@test.invalid', full_name='Other User', hashed_password='x', role=UserRole.CUSTOMER, is_active=True),
        User(id=99, email='admin@test.invalid', full_name='Platform Admin', hashed_password='x', role=UserRole.ADMIN, is_active=True),
    ])
    db.commit()
    monkeypatch.setattr(cache_service, 'get', lambda *a, **k: None)
    monkeypatch.setattr(cache_service, 'set', lambda *a, **k: None)
    monkeypatch.setattr(cache_service, 'invalidate_catalog', lambda *a, **k: None)

    def override():
        yield db

    app.dependency_overrides[get_db] = override

    @asynccontextmanager
    async def noop_lifespan(_app):
        yield

    orig_lifespan = app.router.lifespan_context
    app.router.lifespan_context = noop_lifespan
    try:
        with TestClient(app) as c:
            yield c, db
    finally:
        app.router.lifespan_context = orig_lifespan
        app.dependency_overrides.clear()
        db.close()


def _hdr(user_id: int, role: str):
    return {'Authorization': f'Bearer {create_access_token(user_id, role)}'}


def _upload(c: TestClient, headers: dict, category: str, filename: str, content: bytes, mime: str) -> dict:
    res = c.post(
        '/api/v1/partners/uploads',
        headers=headers,
        data={'category': category},
        files={'file': (filename, content, mime)},
    )
    assert res.status_code == 200, res.text
    return res.json()


def test_partner_file_upload_formats_and_access_control(client):
    c, _ = client
    u1 = _hdr(1, 'customer')
    u2 = _hdr(2, 'customer')
    adm = _hdr(99, 'admin')

    # Accept PDF, DOC, DOCX, JPG, MP4
    id_pdf = _upload(c, u1, 'owner_id_proof', 'aadhaar.pdf', b'%PDF-1.4 fake pdf content', 'application/pdf')
    doc_ref = _upload(c, u1, 'ownership_certificate', 'deed.doc', b'DOC-CONTENT', 'application/msword')
    docx_ref = _upload(c, u1, 'shop_registration', 'shop.docx', b'PK\x03\x04docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
    logo_jpg = _upload(c, u1, 'salon_logo', 'logo.jpg', b'\xff\xd8\xff\xe0jpeg', 'image/jpeg')
    video_mp4 = _upload(c, u1, 'walkthrough_video', 'tour.mp4', b'\x00\x00\x00\x18ftypmp42', 'video/mp4')

    assert id_pdf['is_public'] is False
    assert doc_ref['id'].startswith('up_')
    assert docx_ref['url'].endswith(docx_ref['id'])
    assert logo_jpg['is_public'] is True
    assert video_mp4['is_public'] is True

    # Reject disallowed XSS / executable files and empty files
    bad_html = c.post('/api/v1/partners/uploads', headers=u1, data={'category': 'owner_id_proof'}, files={'file': ('xss.html', b'<script>alert(1)</script>', 'text/html')})
    assert bad_html.status_code == 400
    bad_svg = c.post('/api/v1/partners/uploads', headers=u1, data={'category': 'salon_logo'}, files={'file': ('logo.svg', b'<svg></svg>', 'image/svg+xml')})
    assert bad_svg.status_code == 400
    empty_pdf = c.post('/api/v1/partners/uploads', headers=u1, data={'category': 'owner_id_proof'}, files={'file': ('empty.pdf', b'', 'application/pdf')})
    assert empty_pdf.status_code == 400

    # Private document access control: unauthenticated -> 401, other user -> 403, owner -> 200, admin -> 200
    assert c.get(id_pdf['url']).status_code == 401
    assert c.get(id_pdf['url'], headers=u2).status_code == 403
    owner_get = c.get(id_pdf['url'], headers=u1)
    assert owner_get.status_code == 200
    assert owner_get.headers.get('x-content-type-options') == 'nosniff'
    assert c.get(id_pdf['url'], headers=adm).status_code == 200

    # Public media accessible directly for salon cards
    assert c.get(logo_jpg['url']).status_code == 200
    assert c.get(video_mp4['url']).status_code == 200


def test_salon_registration_requires_all_mandatory_fields_except_optional_section_2(client):
    c, _ = client
    u1 = _hdr(1, 'customer')

    # Missing salon_application entirely -> 422
    incomplete = c.post('/api/v1/partners/apply', headers=u1, json={
        'role': 'salon_owner',
        'name': 'Quick Salon',
        'description': 'Legacy minimal payload should fail',
    })
    assert incomplete.status_code == 422


def test_salon_registration_full_flow_optional_sec2_spoof_check_and_admin_hydration(client):
    c, db = client
    u1 = _hdr(1, 'customer')
    u2 = _hdr(2, 'customer')
    adm = _hdr(99, 'admin')

    id_pdf = _upload(c, u1, 'owner_id_proof', 'pan_card.pdf', b'%PDF-1.4 pan', 'application/pdf')
    logo_png = _upload(c, u1, 'salon_logo', 'ivory_logo.png', b'\x89PNG\r\n\x1a\n', 'image/png')
    ext_jpg = _upload(c, u1, 'interior_exterior_photos', 'interior.jpg', b'\xff\xd8\xffext', 'image/jpeg')
    rec_jpg = _upload(c, u1, 'reception_service_photos', 'reception.jpg', b'\xff\xd8\xffrec', 'image/jpeg')
    hyg_jpg = _upload(c, u1, 'hygiene_photos', 'autoclave.jpg', b'\xff\xd8\xffhyg', 'image/jpeg')
    walk_mp4 = _upload(c, u1, 'walkthrough_video', 'walkthrough.mp4', b'\x00\x00\x00\x18ftyp', 'video/mp4')
    staff_jpg = _upload(c, u1, 'staff_photo', 'kabir.jpg', b'\xff\xd8\xffstaff', 'image/jpeg')
    staff_cert = _upload(c, u1, 'staff_certificate', 'diploma.docx', b'DOCX-CERT', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
    other_file = _upload(c, u2, 'owner_id_proof', 'stolen.pdf', b'%PDF-1.4 other', 'application/pdf')

    def build_payload(id_proof_ref):
        return {
            'role': 'salon_owner',
            'name': 'Ivory & Aura Salon',
            'phone': '+91 9876543210',
            'city': 'Bengaluru',
            'price': 1500,
            'description': 'Editorial salon in Indiranagar with sterile botanical care.',
            'salon_application': {
                'owner_details': {
                    'full_name': 'Meera Deshmukh',
                    'mobile': '+91 9876543210',
                    'email': 'meera@ivoryaura.in',
                    'govt_id_type': 'PAN',
                    'govt_id_proof': [id_proof_ref],
                },
                # Section 2 (business_documents) intentionally omitted -> optional!
                'salon_info': {
                    'salon_name': 'Ivory & Aura Salon',
                    'audience': 'unisex',
                    'logo': logo_png,
                    'description': 'Luxury unisex salon offering botanical hair rituals, skincare, and nails.',
                    'complete_address': '100 Feet Road, Indiranagar, Bengaluru 560038',
                    'city': 'Bengaluru',
                    'google_maps_location': 'https://maps.google.com/?q=12.9784,77.6408',
                    'contact_number': '+91 8041234567',
                    'working_hours': '10:00 AM - 8:30 PM',
                },
                'media': {
                    'interior_exterior_photos': [ext_jpg],
                    'reception_service_photos': [rec_jpg],
                    'walkthrough_video': walk_mp4,
                    'walkthrough_video_url': '',
                    'hygiene_photos': [hyg_jpg],
                },
                'services_pricing': {
                    'services': [
                        {'name': 'Keratin Silk Blowout', 'category': 'Hair', 'price': 1800, 'duration': '60 min', 'audience': 'women'},
                        {'name': 'Botanical Glass Facial', 'category': 'Skin', 'price': 2200, 'duration': '75 min', 'audience': 'unisex'},
                    ],
                    'packages_offers_discounts': 'Weekday 15% off Mon-Thu; Bridal Duo Package at ₹5,499.',
                    'rate_card_files': [],
                },
                'staff_details': {
                    'staff': [
                        {
                            'name': 'Kabir Sharma',
                            'experience': '7 years',
                            'specialization': 'Keratin & Colour Director',
                            'photo': staff_jpg,
                            'certificates': [staff_cert],
                        }
                    ]
                },
                'products_equipment': {
                    'product_brands': 'Kerastase, Olaplex, Dermalogica',
                    'equipment_tools': 'Dyson Supersonic, Autoclave Sterilizer, Hydra-Peel unit',
                },
                'facilities': {
                    'amenities': ['Parking', 'Air Conditioning (AC)', 'Waiting Area'],
                    'other_amenities': 'Complimentary herbal tea lounge',
                },
                'booking_policies': {
                    'available_slots': '10:00 AM - 8:00 PM hourly slots',
                    'cancellation_refund_policy': 'Full refund 6+ hours before appointment; free reschedule up to 3 hours prior.',
                    'walkin_availability': 'Walk-ins welcome',
                },
                'payment_details': {
                    'bank_name': 'HDFC Bank',
                    'account_holder_name': 'Meera Deshmukh',
                    'account_number': '50100234567890',
                    'ifsc_code': 'hdfc0001234',
                    'upi_id': 'ivoryaura@okhdfcbank',
                    'bank_proof': [],
                },
            },
        }

    # Spoofed upload owned by user 2 must be rejected with 400
    spoof_res = c.post('/api/v1/partners/apply', headers=u1, json=build_payload(other_file))
    assert spoof_res.status_code == 400

    # Complete submission with optional Section 2 skipped succeeds with 200
    apply_res = c.post('/api/v1/partners/apply', headers=u1, json=build_payload(id_pdf))
    assert apply_res.status_code == 200, apply_res.text
    draft = apply_res.json()
    assert draft['name'] == 'Ivory & Aura Salon'
    assert draft['price'] == 2000.0
    assert draft['application_data']['payment_details']['ifsc_code'] == 'HDFC0001234'
    assert draft['application_data']['business_documents']['gst_certificate'] == []
    assert '50100234567890' not in draft['description']

    # Admin inspects draft with full application_data and approves it
    admin_list = c.get('/api/v1/admin/partners/drafts', headers=adm)
    assert admin_list.status_code == 200
    queued = next(d for d in admin_list.json() if d['id'] == draft['id'])
    assert queued['application_data']['owner_details']['full_name'] == 'Meera Deshmukh'

    approve_res = c.patch(f"/api/v1/admin/partners/drafts/{draft['id']}/approve", headers=adm)
    assert approve_res.status_code == 200, approve_res.text
    assert approve_res.json()['status'] == 'APPROVED'

    # Verify Salon, custom menu Services, and SalonStaff were hydrated in DB
    salon = db.query(Salon).filter(Salon.owner_id == 1).first()
    assert salon is not None
    assert salon.name == 'Ivory & Aura Salon'
    assert salon.city == 'Bengaluru'
    assert 'Hair' in salon.services_list and 'Skin' in salon.services_list
    menu_svcs = db.query(Service).filter(Service.salon_id == salon.id).all()
    assert len(menu_svcs) == 2
    staff_rows = db.query(SalonStaff).filter(SalonStaff.salon_id == salon.id).all()
    assert len(staff_rows) == 1
    assert staff_rows[0].name == 'Kabir Sharma'
