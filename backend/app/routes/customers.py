from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from app.auth import AuthenticatedUser, get_current_user
from app.database import get_anon_supabase, get_user_supabase

router = APIRouter(tags=["Customers"])


class CustomerRegisterRequest(BaseModel):
    name: str | None = None
    full_name: str | None = None
    email: str = Field(..., min_length=3, max_length=254)
    password: str = Field(..., min_length=6)
    phone: str = Field(..., min_length=5, max_length=20)
    address: str = Field(..., min_length=3, max_length=500)


class CustomerLoginRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=254)
    password: str = Field(..., min_length=1)


class CustomerProfileUpdateRequest(BaseModel):
    name: str | None = None
    full_name: str | None = None
    phone: str = Field(..., min_length=5, max_length=20)
    address: str = Field(..., min_length=3, max_length=500)
    pincode: str = ""


@router.post("/api/auth/customer/register", status_code=status.HTTP_201_CREATED)
def register_customer(payload: CustomerRegisterRequest) -> dict:
    clean_name = (payload.full_name or payload.name or "").strip()
    clean_email = payload.email.strip().lower()
    if not clean_name:
        raise HTTPException(status_code=400, detail="Full name is required.")

    client = get_anon_supabase()
    try:
        res = client.auth.sign_up(
            {
                "email": clean_email,
                "password": payload.password,
                "options": {
                    "data": {
                        "full_name": clean_name,
                        "phone": payload.phone.strip(),
                        "address": payload.address.strip(),
                        "role": "customer",
                    }
                },
            }
        )
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    auth_user = getattr(res, "user", None)
    session = getattr(res, "session", None)
    if not auth_user:
        raise HTTPException(status_code=400, detail="Unable to register customer account.")

    return {
        "success": True,
        "requiresEmailVerification": session is None,
        "message": (
            "Customer account registered and signed in."
            if session
            else "Registration successful! Please check your email to confirm your account before signing in."
        ),
        "user": {
            "id": str(auth_user.id),
            "email": getattr(auth_user, "email", clean_email),
            "full_name": clean_name,
            "phone": payload.phone.strip(),
            "address": payload.address.strip(),
            "role": "customer",
        },
        "access_token": getattr(session, "access_token", None) if session else None,
    }


@router.post("/api/auth/customer/login")
def login_customer(payload: CustomerLoginRequest) -> dict:
    clean_email = payload.email.strip().lower()
    client = get_anon_supabase()
    try:
        res = client.auth.sign_in_with_password(
            {"email": clean_email, "password": payload.password}
        )
    except Exception as exc:
        raise HTTPException(status_code=401, detail=str(exc) or "Invalid email or password.") from exc

    auth_user = getattr(res, "user", None)
    session = getattr(res, "session", None)
    if not auth_user or not session:
        raise HTTPException(status_code=401, detail="Invalid email or password.")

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
    now = datetime.now(timezone.utc).isoformat()

    user_client.table("activity_logs").insert(
        {
            "user_id": str(auth_user.id),
            "actor_role": "customer",
            "user_email": profile.get("email") or clean_email,
            "user_name": profile.get("full_name") or clean_email.split("@")[0],
            "activity_type": "login",
            "description": "Customer signed in",
            "session_status": "Online",
            "login_at": now,
        }
    ).execute()

    return {
        "success": True,
        "message": "Customer signed in successfully.",
        "access_token": token,
        "refresh_token": getattr(session, "refresh_token", None),
        "user": {
            "id": str(auth_user.id),
            "email": profile.get("email") or clean_email,
            "full_name": profile.get("full_name") or "",
            "phone": profile.get("phone") or "",
            "address": profile.get("address") or "",
            "role": "customer",
        },
    }


@router.post("/api/auth/customer/logout")
def logout_customer(current_user: AuthenticatedUser = Depends(get_current_user)) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    user_client = get_user_supabase(current_user.access_token)
    user_client.table("activity_logs").update(
        {"session_status": "Offline", "logout_at": now}
    ).eq("user_id", current_user.id).eq("session_status", "Online").execute()

    try:
        get_anon_supabase().auth.sign_out()
    except Exception:
        pass

    return {"success": True, "message": "Signed out successfully."}


@router.get("/api/customer/profile")
def get_customer_profile(current_user: AuthenticatedUser = Depends(get_current_user)) -> dict:
    return {
        "success": True,
        "profile": {
            "id": current_user.id,
            "email": current_user.email,
            "full_name": current_user.full_name,
            "phone": current_user.phone,
            "address": current_user.address,
            "role": current_user.role,
        },
    }


@router.put("/api/customer/profile")
def update_customer_profile(
    payload: CustomerProfileUpdateRequest,
    current_user: AuthenticatedUser = Depends(get_current_user),
) -> dict:
    clean_name = (payload.full_name or payload.name or "").strip()
    if not clean_name:
        raise HTTPException(status_code=400, detail="Full name is required.")

    user_client = get_user_supabase(current_user.access_token)
    res = (
        user_client.table("profiles")
        .update(
            {
                "full_name": clean_name,
                "phone": payload.phone.strip(),
                "address": payload.address.strip(),
                "pincode": payload.pincode.strip(),
            }
        )
        .eq("id", current_user.id)
        .execute()
    )
    rows = getattr(res, "data", None) or []
    updated = rows[0] if rows else {}
    return {
        "success": True,
        "message": "Profile updated successfully.",
        "profile": {
            "id": current_user.id,
            "email": updated.get("email") or current_user.email,
            "full_name": updated.get("full_name") or clean_name,
            "phone": updated.get("phone") or payload.phone.strip(),
            "address": updated.get("address") or payload.address.strip(),
            "role": current_user.role,
        },
    }
