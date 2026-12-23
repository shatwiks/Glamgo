from concurrent.futures import ThreadPoolExecutor
from datetime import date, timedelta
from threading import Barrier
import secrets
import time

import pytest
from fastapi import HTTPException

from backend.app.api.v1.bookings import create_booking, reschedule_booking
from backend.app.core.database import SessionLocal
from backend.app.models.booking import Booking
from backend.app.models.user import User
from backend.app.schemas.booking import BookingCreate, BookingRescheduleRequest


def test_booking_workflow_and_conflict_prevention(client, customer_auth_headers):
    # Unique future date and time slot for idempotent test runs
    unique_date = f"203{(int(time.time() * 1000) % 8) + 1}-{(int(time.time() * 10) % 11) + 1:02d}-{(int(time.time() * 7) % 27) + 1:02d}"
    unique_time = f"{(int(time.time() * 13) % 11) + 1:02d}:45 AM"

    # 1. Create a home service booking
    booking_payload = {
        "type": "home",
        "service_id": "s1",  # The Signature Facial
        "professional": "Nisha Kapoor",
        "date": unique_date,
        "time": unique_time,
        "location": "24 Sea View Road, Bandra West, Mumbai"
    }

    create_resp = client.post("/api/v1/bookings/", json=booking_payload, headers=customer_auth_headers)
    assert create_resp.status_code == 200, create_resp.text
    booking = create_resp.json()
    assert booking["id"].startswith("BK")
    assert booking["title"] == "The Signature Facial"
    assert booking["professional"] == "Nisha Kapoor"
    assert booking["status"] == "pending"
    assert booking["arrival_otp"] is None

    # 2. Duplicate booking for the same professional, date and time should be blocked with 409 Conflict
    conflict_resp = client.post("/api/v1/bookings/", json=booking_payload, headers=customer_auth_headers)
    assert conflict_resp.status_code == 409
    assert "already booked" in conflict_resp.json()["detail"]

    # 3. Retrieve user's bookings
    my_bookings_resp = client.get("/api/v1/bookings/my", headers=customer_auth_headers)
    assert my_bookings_resp.status_code == 200
    my_list = my_bookings_resp.json()
    assert any(b["id"] == booking["id"] for b in my_list)

    # 4. Create salon appointment with 'Any available expert' (no blocking conflict)
    salon_booking = {
        "type": "salon",
        "service_id": "s2",
        "salon_id": "l1",
        "professional": "Any available expert",
        "date": unique_date,
        "time": "10:30 AM",
        "location": "The Ivory Room, Bandra West"
    }
    salon_resp = client.post("/api/v1/bookings/", json=salon_booking, headers=customer_auth_headers)
    assert salon_resp.status_code == 200
    assert salon_resp.json()["status"] == "pending"
    b_id = salon_resp.json()["id"]

    # 4. MAJ-01 verification: Customer cannot complete their own booking (403 Forbidden)
    complete_resp = client.patch(f"/api/v1/bookings/{b_id}/status", json={
        "status": "completed"
    }, headers=customer_auth_headers)
    assert complete_resp.status_code == 403

    # 5. Customer can cancel their booking
    cancel_resp = client.patch(f"/api/v1/bookings/{b_id}/status", json={
        "status": "cancelled"
    }, headers=customer_auth_headers)
    assert cancel_resp.status_code == 200
    assert cancel_resp.json()["status"] == "cancelled"


@pytest.mark.parametrize("retry", [False, True])
def test_concurrent_booking_create(db, retry):
    appointment_date = (date.today() + timedelta(days=30)).isoformat()
    professional = f"Concurrent booking test {secrets.token_hex(5)}"
    customer_id = db.query(User.id).filter(User.email == "aanya@example.com").scalar()
    requests = 6
    start = Barrier(requests)

    def book(index):
        with SessionLocal() as session:
            customer = session.get(User, customer_id)
            payload = BookingCreate(
                type="home", service_id="s1", professional=professional,
                date=appointment_date, time="10:30 AM", location="Bandra West, Mumbai",
                idempotency_key=f"{professional}-{0 if retry else index}",
            )
            start.wait(timeout=10)
            try:
                return 200, create_booking(payload, customer, session).id
            except HTTPException as exc:
                return exc.status_code, None

    with ThreadPoolExecutor(max_workers=requests) as workers:
        results = list(workers.map(book, range(requests)))

    expected = [200] * requests if retry else [200] + [409] * (requests - 1)
    assert sorted(code for code, _ in results) == expected
    assert len({booking_id for code, booking_id in results if code == 200}) == 1
    assert db.query(Booking).filter(Booking.professional == professional).count() == 1


def test_concurrent_reschedule_to_same_slot(db):
    appointment_date = (date.today() + timedelta(days=31)).isoformat()
    professional = f"Concurrent reschedule test {secrets.token_hex(5)}"
    customer = db.query(User).filter(User.email == "aanya@example.com").one()
    customer_id = customer.id
    booking_ids = [create_booking(BookingCreate(
        type="home", service_id="s1", professional=professional,
        date=appointment_date, time=slot, location="Bandra West, Mumbai",
    ), customer, db).id for slot in ("10:30 AM", "11:30 AM")]
    target = BookingRescheduleRequest(date=appointment_date, time="12:30 PM")
    start = Barrier(2)

    def reschedule(booking_id):
        with SessionLocal() as session:
            user = session.get(User, customer_id)
            start.wait(timeout=10)
            try:
                reschedule_booking(booking_id, target, user, session)
                return 200
            except HTTPException as exc:
                return exc.status_code

    with ThreadPoolExecutor(max_workers=2) as workers:
        assert sorted(workers.map(reschedule, booking_ids)) == [200, 409]

    assert db.query(Booking).filter(
        Booking.professional == professional, Booking.time == target.time,
    ).count() == 1
