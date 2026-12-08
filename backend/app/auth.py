from dataclasses import dataclass
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from app.database import get_anon_supabase, get_user_supabase

bearer_scheme = HTTPBearer(auto_error=False)


@dataclass(frozen=True)
class AuthenticatedUser:
    id: str
    email: str
    role: str
    full_name: str
    phone: str
    address: str
    access_token: str


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> AuthenticatedUser:
    """Verify the Supabase JWT access token and load the user's profile under RLS."""
    if not credentials or credentials.scheme.lower() != "bearer" or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing Bearer access token.",
        )

    token = credentials.credentials.strip()
    anon_client = get_anon_supabase()

    try:
        user_response = anon_client.auth.get_user(token)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired access token.",
        ) from exc

    auth_user = getattr(user_response, "user", None)
    if not auth_user or not getattr(auth_user, "id", None):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired access token.",
        )

    user_client = get_user_supabase(token)
    profile_res = (
        user_client.table("profiles")
        .select("id, full_name, email, phone, address, role")
        .eq("id", auth_user.id)
        .maybe_single()
        .execute()
    )
    profile = getattr(profile_res, "data", None) or {}
    role = profile.get("role") if profile.get("role") in ("customer", "admin") else "customer"

    return AuthenticatedUser(
        id=str(auth_user.id),
        email=profile.get("email") or getattr(auth_user, "email", "") or "",
        role=role,
        full_name=profile.get("full_name") or "",
        phone=profile.get("phone") or "",
        address=profile.get("address") or "",
        access_token=token,
    )


def require_admin(
    current_user: AuthenticatedUser = Depends(get_current_user),
) -> AuthenticatedUser:
    """Restrict access strictly to Municipal Admin accounts."""
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Municipal Admin privileges required.",
        )
    return current_user
