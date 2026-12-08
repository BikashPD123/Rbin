from fastapi import APIRouter, Depends
from app.auth import AuthenticatedUser, require_admin
from app.database import get_user_supabase

router = APIRouter(prefix="/api/admin/reports", tags=["Reports"])


@router.get("/summary")
def get_reports_summary(admin_user: AuthenticatedUser = Depends(require_admin)) -> dict:
    client = get_user_supabase(admin_user.access_token)
    customers_res = (
        client.table("profiles").select("id", count="exact").eq("role", "customer").execute()
    )
    bookings_res = (
        client.table("bookings")
        .select("status, wet_bags, dry_bags, pickup_date")
        .execute()
    )
    rows = getattr(bookings_res, "data", None) or []
    collected = [r for r in rows if r.get("status") == "Collected"]
    dates = sorted([r["pickup_date"] for r in rows if r.get("pickup_date")])

    return {
        "success": True,
        "summary": {
            "total_customers": getattr(customers_res, "count", 0) or 0,
            "total_bookings": len(rows),
            "pending_verification": sum(
                1 for r in rows if r.get("status") == "Pending Verification"
            ),
            "approved": sum(1 for r in rows if r.get("status") == "Approved"),
            "assigned": sum(1 for r in rows if r.get("status") == "Assigned"),
            "on_the_way": sum(1 for r in rows if r.get("status") == "On the Way"),
            "collected_pickups": len(collected),
            "total_wet_bags": sum(int(r.get("wet_bags") or 0) for r in rows),
            "total_dry_bags": sum(int(r.get("dry_bags") or 0) for r in rows),
            "wet_bags_collected": sum(int(r.get("wet_bags") or 0) for r in collected),
            "dry_bags_collected": sum(int(r.get("dry_bags") or 0) for r in collected),
            "date_range": (
                {"start": dates[0], "end": dates[-1]} if dates else None
            ),
        },
    }
