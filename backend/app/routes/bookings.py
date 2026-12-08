import random
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from app.auth import AuthenticatedUser, get_current_user
from app.config import settings
from app.database import get_user_supabase

router = APIRouter(prefix="/api/bookings", tags=["Bookings"])


class CreateBookingRequest(BaseModel):
    customer_name: str = Field(..., min_length=1, max_length=150)
    customer_phone: str = Field(..., min_length=5, max_length=25)
    waste_type: str = Field(..., pattern="^(wet|dry|both)$")
    wet_bags: int = Field(default=0, ge=0, le=500)
    dry_bags: int = Field(default=0, ge=0, le=500)
    pickup_address: str = Field(..., min_length=3, max_length=500)
    area: str = Field(default="", max_length=150)
    pincode: str = Field(default="", max_length=15)
    pickup_date: date
    pickup_time: str = Field(..., min_length=3, max_length=100)
    instructions: str = Field(default="", max_length=500)
    utr_reference: str = Field(..., min_length=3, max_length=120)


@router.post("", status_code=status.HTTP_201_CREATED)
def create_booking(
    payload: CreateBookingRequest,
    current_user: AuthenticatedUser = Depends(get_current_user),
) -> dict:
    active_wet = 0 if payload.waste_type == "dry" else payload.wet_bags
    active_dry = 0 if payload.waste_type == "wet" else payload.dry_bags

    if active_wet == 0 and active_dry == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please select at least 1 bag of wet or dry waste.",
        )

    if payload.pickup_date < date.today():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Pickup date cannot be in the past.",
        )

    # Server-side pricing calculation (₹30/wet bag, ₹50/dry bag, no extra base fee)
    wet_charge = active_wet * settings.wet_bag_rate
    dry_charge = active_dry * settings.dry_bag_rate
    total_charge = wet_charge + dry_charge
    booking_code = f"RB-{random.randint(1000, 9999)}"

    client = get_user_supabase(current_user.access_token)
    booking_res = (
        client.table("bookings")
        .insert(
            {
                "booking_code": booking_code,
                "customer_id": current_user.id,
                "customer_name": payload.customer_name.strip(),
                "customer_email": current_user.email,
                "customer_phone": payload.customer_phone.strip(),
                "waste_type": payload.waste_type,
                "wet_bags": active_wet,
                "dry_bags": active_dry,
                "base_fee": 0,
                "wet_charge": wet_charge,
                "dry_charge": dry_charge,
                "total_charge": total_charge,
                "pickup_address": payload.pickup_address.strip(),
                "area": payload.area.strip(),
                "pincode": payload.pincode.strip(),
                "pickup_date": payload.pickup_date.isoformat(),
                "pickup_time": payload.pickup_time.strip(),
                "instructions": payload.instructions.strip(),
                "status": "Pending Verification",
            }
        )
        .execute()
    )

    booking_rows = getattr(booking_res, "data", None) or []
    if not booking_rows:
        raise HTTPException(status_code=400, detail="Unable to create booking.")
    created_booking = booking_rows[0]

    payment_res = (
        client.table("booking_payments")
        .insert(
            {
                "booking_id": created_booking["id"],
                "customer_id": current_user.id,
                "amount": total_charge,
                "payment_method": "UPI QR",
                "utr_reference": payload.utr_reference.strip(),
                "status": "Pending Verification",
            }
        )
        .execute()
    )
    payment_rows = getattr(payment_res, "data", None) or []

    client.table("activity_logs").insert(
        {
            "user_id": current_user.id,
            "actor_role": "customer",
            "user_email": current_user.email,
            "user_name": payload.customer_name.strip(),
            "activity_type": "booking_created",
            "description": f"Created booking #{booking_code}",
        }
    ).execute()

    return {
        "success": True,
        "booking": created_booking,
        "payment": payment_rows[0] if payment_rows else None,
    }


@router.get("/my")
def list_my_bookings(current_user: AuthenticatedUser = Depends(get_current_user)) -> dict:
    client = get_user_supabase(current_user.access_token)
    res = (
        client.table("bookings")
        .select("*")
        .eq("customer_id", current_user.id)
        .order("created_at", desc=True)
        .execute()
    )
    return {"success": True, "bookings": getattr(res, "data", None) or []}


@router.get("/{booking_id}")
def get_booking_detail(
    booking_id: str,
    current_user: AuthenticatedUser = Depends(get_current_user),
) -> dict:
    client = get_user_supabase(current_user.access_token)
    res = (
        client.table("bookings")
        .select("*")
        .eq("id", booking_id)
        .eq("customer_id", current_user.id)
        .maybe_single()
        .execute()
    )
    row = getattr(res, "data", None)
    if not row:
        raise HTTPException(status_code=404, detail="Booking not found.")
    return {"success": True, "booking": row}
