"""Notification tracking helpers for Rebin (EmailJS sending is handled post-confirmation)."""


def build_notification_metadata(booking_code: str, status: str) -> dict[str, str]:
    return {
        "booking_code": booking_code,
        "status": status,
    }
