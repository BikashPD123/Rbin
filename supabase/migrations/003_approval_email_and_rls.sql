-- ============================================================================
-- REBIN — Approval Email Tracking, Admin Delete Policy & Email Status RPC
-- Run in Supabase SQL Editor after 002_email_notification_columns.sql
-- ============================================================================

ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS approval_email_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (approval_email_status IN ('pending', 'sent', 'failed', 'not_configured'));

ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS approval_email_sent_at TIMESTAMPTZ;

-- Allow Municipal Admin to delete bookings under RLS
DROP POLICY IF EXISTS "bookings_admin_delete" ON public.bookings;
CREATE POLICY "bookings_admin_delete"
  ON public.bookings FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Narrow RPC to persist email delivery status & timestamp safely under RLS
CREATE OR REPLACE FUNCTION public.record_booking_email_status(
  p_booking_id UUID,
  p_stage TEXT,
  p_status TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_owner UUID;
  v_now TIMESTAMPTZ := NOW();
BEGIN
  IF p_status NOT IN ('pending', 'sent', 'failed', 'not_configured') THEN
    RAISE EXCEPTION 'Invalid email status: %', p_status;
  END IF;

  SELECT customer_id INTO v_owner FROM public.bookings WHERE id = p_booking_id;
  IF v_owner IS NULL THEN
    RAISE EXCEPTION 'Booking not found';
  END IF;

  IF NOT (public.is_admin() OR (v_owner = auth.uid() AND p_stage = 'booking')) THEN
    RAISE EXCEPTION 'Not authorized to update email status for this booking';
  END IF;

  IF p_stage = 'booking' THEN
    UPDATE public.bookings
    SET booking_email_status = p_status,
        booking_email_sent_at = CASE WHEN p_status = 'sent' THEN v_now ELSE booking_email_sent_at END
    WHERE id = p_booking_id;
  ELSIF p_stage = 'approval' THEN
    UPDATE public.bookings
    SET approval_email_status = p_status,
        approval_email_sent_at = CASE WHEN p_status = 'sent' THEN v_now ELSE approval_email_sent_at END
    WHERE id = p_booking_id;
  ELSIF p_stage = 'collection' THEN
    UPDATE public.bookings
    SET collection_email_status = p_status,
        collection_email_sent_at = CASE WHEN p_status = 'sent' THEN v_now ELSE collection_email_sent_at END
    WHERE id = p_booking_id;
  ELSE
    RAISE EXCEPTION 'Invalid email stage: %', p_stage;
  END IF;
END;
$$;
