from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from app.auth import AuthenticatedUser, get_current_user, require_admin
from app.database import get_user_supabase

router = APIRouter(tags=["Payments"])


class RejectPaymentRequest(BaseModel):
    reason: str = Field(default="Payment reference could not be verified.", max_length=500)


@router.get("/api/payments/my")
def list_my_payments(current_user: AuthenticatedUser = Depends(get_current_user)) -> dict:
    client = get_user_supabase(current_user.access_token)
    res = (
        client.table("booking_payments")
        .select("*")
        .eq("customer_id", current_user.id)
        .order("created_at", desc=True)
        .execute()
    )
    return {"success": True, "payments": getattr(res, "data", None) or []}


@router.get("/api/admin/payments")
def list_all_payments(admin_user: AuthenticatedUser = Depends(require_admin)) -> dict:
    client = get_user_supabase(admin_user.access_token)
    res = client.table("booking_payments").select("*").order("created_at", desc=True).execute()
    return {"success": True, "payments": getattr(res, "data", None) or []}


@router.patch("/api/admin/payments/{payment_id}/verify")
def verify_payment(
    payment_id: str,
    admin_user: AuthenticatedUser = Depends(require_admin),
) -> dict:
    client = get_user_supabase(admin_user.access_token)
    now = datetime.now(timezone.utc).isoformat()
    res = (
        client.table("booking_payments")
        .update(
            {
                "status": "Verified",
                "verified_by": admin_user.id,
                "verified_at": now,
                "rejection_reason": None,
            }
        )
        .eq("id", payment_id)
        .execute()
    )
    rows = getattr(res, "data", None) or []
    if not rows:
        raise HTTPException(status_code=404, detail="Payment record not found.")

    client.table("activity_logs").insert(
        {
            "user_id": admin_user.id,
            "actor_role": "admin",
            "user_email": admin_user.email,
            "user_name": admin_user.full_name or "Admin",
            "activity_type": "payment_verified",
            "description": f"Verified payment {payment_id}",
        }
    ).execute()
    return {"success": True, "payment": rows[0]}


@router.patch("/api/admin/payments/{payment_id}/reject")
def reject_payment(
    payment_id: str,
    payload: RejectPaymentRequest,
    admin_user: AuthenticatedUser = Depends(require_admin),
) -> dict:
    client = get_user_supabase(admin_user.access_token)
    now = datetime.now(timezone.utc).isoformat()
    res = (
        client.table("booking_payments")
        .update(
            {
                "status": "Rejected",
                "verified_by": admin_user.id,
                "verified_at": now,
                "rejection_reason": payload.reason.strip(),
            }
        )
        .eq("id", payment_id)
        .execute()
    )
    rows = getattr(res, "data", None) or []
    if not rows:
        raise HTTPException(status_code=404, detail="Payment record not found.")

    payment = rows[0]
    client.table("bookings").update(
        {"status": "Rejected", "rejection_reason": payload.reason.strip()}
    ).eq("id", payment["booking_id"]).execute()

    return {"success": True, "payment": payment}
