from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from app.auth import AuthenticatedUser, require_admin
from app.database import get_anon_supabase, get_user_supabase

router = APIRouter(tags=["Admin"])


class AdminLoginRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=254)
    password: str = Field(..., min_length=1)


class RejectBookingRequest(BaseModel):
    reason: str = Field(default="Payment verification failed.", max_length=500)


class AssignDriverRequest(BaseModel):
    driver_id: str
    truck_number: str = ""
    staff_label: str = ""


class UpdateStatusRequest(BaseModel):
    status: str = Field(..., pattern="^(Approved|Assigned|On the Way|Collected|Rejected)$")


@router.post("/api/auth/admin/login")
def admin_login(payload: AdminLoginRequest) -> dict:
    clean_email = payload.email.strip().lower()
    anon_client = get_anon_supabase()
    try:
        res = anon_client.auth.sign_in_with_password(
            {"email": clean_email, "password": payload.password}
        )
    except Exception as exc:
        raise HTTPException(status_code=401, detail="Invalid admin email or password.") from exc

    auth_user = getattr(res, "user", None)
    session = getattr(res, "session", None)
    if not auth_user or not session:
        raise HTTPException(status_code=401, detail="Invalid admin email or password.")

    token = session.access_token
    user_client = get_user_supabase(token)
    profile_res = (
        user_client.table("profiles")
        .select("*")
        .eq("id", str(auth_user.id))
        .maybe_single()
        .execute()
    )
    profile = getattr(profile_res, "data", None) or {}
    if profile.get("role") != "admin":
        try:
            anon_client.auth.sign_out()
        except Exception:
            pass
        raise HTTPException(
            status_code=403,
            detail="Access denied: Not an authorized Municipal Admin account.",
        )

    now = datetime.now(timezone.utc).isoformat()
    user_client.table("activity_logs").insert(
        {
            "user_id": str(auth_user.id),
            "actor_role": "admin",
            "user_email": profile.get("email") or clean_email,
            "user_name": profile.get("full_name") or "Municipal Admin",
            "activity_type": "admin_login",
            "description": "Municipal Admin signed in",
            "session_status": "Online",
            "login_at": now,
        }
    ).execute()

    return {
        "success": True,
        "message": "You are an Admin, Sir!",
        "token": token,
        "user": {
            "id": str(auth_user.id),
            "email": profile.get("email") or clean_email,
            "full_name": profile.get("full_name") or "Municipal Admin",
            "role": "admin",
        },
    }


@router.get("/api/auth/admin/verify")
def verify_admin_session(admin_user: AuthenticatedUser = Depends(require_admin)) -> dict:
    return {
        "valid": True,
        "user": {
            "id": admin_user.id,
            "email": admin_user.email,
            "full_name": admin_user.full_name,
            "role": admin_user.role,
        },
    }


@router.get("/api/admin/customers")
def list_customers(admin_user: AuthenticatedUser = Depends(require_admin)) -> dict:
    client = get_user_supabase(admin_user.access_token)
    res = (
        client.table("profiles")
        .select("id, full_name, email, phone, address, pincode, role, created_at")
        .eq("role", "customer")
        .order("created_at", desc=True)
        .execute()
    )
    return {"success": True, "customers": getattr(res, "data", None) or []}


@router.get("/api/admin/bookings")
def list_all_bookings(admin_user: AuthenticatedUser = Depends(require_admin)) -> dict:
    client = get_user_supabase(admin_user.access_token)
    res = client.table("bookings").select("*").order("created_at", desc=True).execute()
    return {"success": True, "bookings": getattr(res, "data", None) or []}


@router.patch("/api/admin/bookings/{booking_id}/approve")
def approve_booking(
    booking_id: str,
    admin_user: AuthenticatedUser = Depends(require_admin),
) -> dict:
    client = get_user_supabase(admin_user.access_token)
    now = datetime.now(timezone.utc).isoformat()
    client.table("booking_payments").update(
        {
            "status": "Verified",
            "verified_by": admin_user.id,
            "verified_at": now,
            "rejection_reason": None,
        }
    ).eq("booking_id", booking_id).execute()

    res = (
        client.table("bookings")
        .update({"status": "Approved", "rejection_reason": None})
        .eq("id", booking_id)
        .execute()
    )
    rows = getattr(res, "data", None) or []
    if not rows:
        raise HTTPException(status_code=404, detail="Booking not found.")
    return {"success": True, "booking": rows[0]}


@router.patch("/api/admin/bookings/{booking_id}/reject")
def reject_booking(
    booking_id: str,
    payload: RejectBookingRequest,
    admin_user: AuthenticatedUser = Depends(require_admin),
) -> dict:
    client = get_user_supabase(admin_user.access_token)
    now = datetime.now(timezone.utc).isoformat()
    client.table("booking_payments").update(
        {
            "status": "Rejected",
            "verified_by": admin_user.id,
            "verified_at": now,
            "rejection_reason": payload.reason.strip(),
        }
    ).eq("booking_id", booking_id).execute()

    res = (
        client.table("bookings")
        .update({"status": "Rejected", "rejection_reason": payload.reason.strip()})
        .eq("id", booking_id)
        .execute()
    )
    rows = getattr(res, "data", None) or []
    if not rows:
        raise HTTPException(status_code=404, detail="Booking not found.")
    return {"success": True, "booking": rows[0]}


@router.patch("/api/admin/bookings/{booking_id}/assign")
def assign_driver(
    booking_id: str,
    payload: AssignDriverRequest,
    admin_user: AuthenticatedUser = Depends(require_admin),
) -> dict:
    client = get_user_supabase(admin_user.access_token)
    drv_res = (
        client.table("drivers")
        .select("*")
        .eq("id", payload.driver_id)
        .maybe_single()
        .execute()
    )
    drv = getattr(drv_res, "data", None)
    if not drv:
        raise HTTPException(status_code=404, detail="Driver not found.")

    truck = payload.truck_number.strip() or drv["truck_number"]
    staff = payload.staff_label.strip() or f"{drv['name']} (Reg: {drv['registration_number']})"

    res = (
        client.table("bookings")
        .update(
            {
                "status": "Assigned",
                "assigned_driver_id": drv["id"],
                "assigned_truck": truck,
                "assigned_staff": staff,
            }
        )
        .eq("id", booking_id)
        .execute()
    )
    rows = getattr(res, "data", None) or []
    if not rows:
        raise HTTPException(status_code=404, detail="Booking not found.")
    return {"success": True, "booking": rows[0]}


@router.patch("/api/admin/bookings/{booking_id}/collected")
def mark_booking_collected(
    booking_id: str,
    admin_user: AuthenticatedUser = Depends(require_admin),
) -> dict:
    client = get_user_supabase(admin_user.access_token)
    now = datetime.now(timezone.utc).isoformat()
    res = (
        client.table("bookings")
        .update({"status": "Collected", "collected_at": now})
        .eq("id", booking_id)
        .execute()
    )
    rows = getattr(res, "data", None) or []
    if not rows:
        raise HTTPException(status_code=404, detail="Booking not found.")
    return {"success": True, "booking": rows[0]}


@router.patch("/api/admin/bookings/{booking_id}/status")
def update_booking_status(
    booking_id: str,
    payload: UpdateStatusRequest,
    admin_user: AuthenticatedUser = Depends(require_admin),
) -> dict:
    client = get_user_supabase(admin_user.access_token)
    updates: dict = {"status": payload.status}
    if payload.status == "Collected":
        updates["collected_at"] = datetime.now(timezone.utc).isoformat()

    res = client.table("bookings").update(updates).eq("id", booking_id).execute()
    rows = getattr(res, "data", None) or []
    if not rows:
        raise HTTPException(status_code=404, detail="Booking not found.")
    return {"success": True, "booking": rows[0]}


@router.get("/api/admin/activity")
def list_activity_logs(admin_user: AuthenticatedUser = Depends(require_admin)) -> dict:
    client = get_user_supabase(admin_user.access_token)
    res = client.table("activity_logs").select("*").order("created_at", desc=True).execute()
    return {"success": True, "activity": getattr(res, "data", None) or []}
