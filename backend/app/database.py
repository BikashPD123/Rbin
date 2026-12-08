from fastapi import HTTPException, status
from supabase import Client, create_client
from app.config import settings


def _require_supabase_config() -> None:
    if not settings.is_supabase_configured:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Supabase configuration is missing on the server.",
        )


def get_anon_supabase() -> Client:
    """Return a public/anon Supabase client for auth operations."""
    _require_supabase_config()
    return create_client(settings.supabase_url, settings.supabase_publishable_key)


def get_user_supabase(access_token: str) -> Client:
    """Return a user-scoped Supabase client so PostgreSQL RLS policies are enforced."""
    _require_supabase_config()
    client = create_client(settings.supabase_url, settings.supabase_publishable_key)
    client.postgrest.auth(access_token)
    return client
