-- ============================================================================
-- REBIN — EmailJS Notification Status Tracking Columns (Non-destructive)
-- Run in Supabase SQL Editor after 001_rebin_core_schema.sql
-- ============================================================================

ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS booking_email_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (booking_email_status IN ('pending', 'sent', 'failed', 'not_configured'));

ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS collection_email_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (collection_email_status IN ('pending', 'sent', 'failed', 'not_configured'));

ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS booking_email_sent_at TIMESTAMPTZ;

ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS collection_email_sent_at TIMESTAMPTZ;
