from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from app.auth import AuthenticatedUser, require_admin
from app.database import get_user_supabase

router = APIRouter(prefix="/api/admin/drivers", tags=["Drivers"])


class DriverPayload(BaseModel):
    name: str = Field(..., min_length=1, max_length=150)
    registration_number: str = Field(..., min_length=2, max_length=80)
    truck_number: str = Field(..., min_length=2, max_length=80)
    phone: str = Field(default="", max_length=25)
    zone: str = Field(default="", max_length=120)
    status: str = Field(default="Active", pattern="^(Active|Inactive)$")


@router.get("")
def list_drivers(admin_user: AuthenticatedUser = Depends(require_admin)) -> dict:
    client = get_user_supabase(admin_user.access_token)
    res = client.table("drivers").select("*").order("created_at", desc=True).execute()
    return {"success": True, "drivers": getattr(res, "data", None) or []}


@router.post("", status_code=status.HTTP_201_CREATED)
def create_driver(
    payload: DriverPayload,
    admin_user: AuthenticatedUser = Depends(require_admin),
) -> dict:
    client = get_user_supabase(admin_user.access_token)
    try:
        res = (
            client.table("drivers")
            .insert(
                {
                    "name": payload.name.strip(),
                    "registration_number": payload.registration_number.strip(),
                    "truck_number": payload.truck_number.strip(),
                    "phone": payload.phone.strip(),
                    "zone": payload.zone.strip(),
                    "status": payload.status,
                    "created_by": admin_user.id,
                }
            )
            .execute()
        )
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    rows = getattr(res, "data", None) or []
    return {"success": True, "driver": rows[0] if rows else None}


@router.put("/{driver_id}")
def update_driver(
    driver_id: str,
    payload: DriverPayload,
    admin_user: AuthenticatedUser = Depends(require_admin),
) -> dict:
    client = get_user_supabase(admin_user.access_token)
    res = (
        client.table("drivers")
        .update(
            {
                "name": payload.name.strip(),
                "registration_number": payload.registration_number.strip(),
                "truck_number": payload.truck_number.strip(),
                "phone": payload.phone.strip(),
                "zone": payload.zone.strip(),
                "status": payload.status,
            }
        )
        .eq("id", driver_id)
        .execute()
    )
    rows = getattr(res, "data", None) or []
    if not rows:
        raise HTTPException(status_code=404, detail="Driver record not found.")
    return {"success": True, "driver": rows[0]}


@router.patch("/{driver_id}/status")
def toggle_driver_status(
    driver_id: str,
    admin_user: AuthenticatedUser = Depends(require_admin),
) -> dict:
    client = get_user_supabase(admin_user.access_token)
    existing = (
        client.table("drivers")
        .select("id, status")
        .eq("id", driver_id)
        .maybe_single()
        .execute()
    )
    row = getattr(existing, "data", None)
    if not row:
        raise HTTPException(status_code=404, detail="Driver record not found.")

    next_status = "Inactive" if row.get("status") == "Active" else "Active"
    res = client.table("drivers").update({"status": next_status}).eq("id", driver_id).execute()
    rows = getattr(res, "data", None) or []
    return {"success": True, "driver": rows[0] if rows else None}
