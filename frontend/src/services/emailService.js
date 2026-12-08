import emailjs from '@emailjs/browser';
import { formatINR } from '../utils/currency';

const PUBLIC_KEY = (import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '').trim();
const SERVICE_ID = (import.meta.env.VITE_EMAILJS_SERVICE_ID || '').trim();
const BOOKING_TEMPLATE_ID = (
  import.meta.env.VITE_EMAILJS_BOOKING_TEMPLATE_ID || ''
).trim();
const APPROVAL_TEMPLATE_ID = (
  import.meta.env.VITE_EMAILJS_APPROVAL_TEMPLATE_ID || ''
).trim();
const COLLECTION_TEMPLATE_ID = (
  import.meta.env.VITE_EMAILJS_COLLECTION_TEMPLATE_ID || ''
).trim();

export const isEmailJsBookingConfigured = Boolean(
  PUBLIC_KEY && SERVICE_ID && BOOKING_TEMPLATE_ID
);

export const isEmailJsApprovalConfigured = Boolean(
  PUBLIC_KEY && SERVICE_ID && APPROVAL_TEMPLATE_ID
);

export const isEmailJsCollectionConfigured = Boolean(
  PUBLIC_KEY && SERVICE_ID && COLLECTION_TEMPLATE_ID
);

const formatAddress = (booking) =>
  `${booking.address || ''}${booking.area ? `, ${booking.area}` : ''}${
    booking.pincode ? ` - ${booking.pincode}` : ''
  }`;

/**
 * Email 1: Booking Confirmation (sent only after Supabase confirms booking creation).
 * Subject: Rebin - Booking Request Received
 */
export const sendBookingConfirmationEmail = async (booking) => {
  if (!booking?.customerEmail) {
    return {
      sent: false,
      status: 'failed',
      message: 'Customer email address is missing.',
    };
  }

  if (!isEmailJsBookingConfigured) {
    return {
      sent: false,
      status: 'not_configured',
      message:
        'EmailJS booking template is not configured (set VITE_EMAILJS_* in frontend/.env.local).',
    };
  }

  const bookingDate = booking.createdAt
    ? new Date(booking.createdAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });

  const templateParams = {
    to_email: booking.customerEmail,
    subject: 'Rebin - Booking Request Received',
    customer_name: booking.customerName || 'Citizen',
    booking_id: booking.id,
    pickup_address: formatAddress(booking),
    wet_bags: String(booking.wetBags ?? 0),
    dry_bags: String(booking.dryBags ?? 0),
    total_amount: formatINR(booking.totalCharge ?? 0),
    booking_date: bookingDate,
    pickup_date: booking.pickupDate || '',
    pickup_time: booking.pickupTime || '',
    booking_status: 'Pending Approval',
    message:
      'Your Rebin waste pickup booking request has been received and is awaiting Municipal Admin payment verification.',
  };

  try {
    await emailjs.send(SERVICE_ID, BOOKING_TEMPLATE_ID, templateParams, {
      publicKey: PUBLIC_KEY,
    });
    return {
      sent: true,
      status: 'sent',
      message: `Booking confirmation email sent to ${booking.customerEmail}.`,
    };
  } catch (err) {
    return {
      sent: false,
      status: 'failed',
      message:
        err?.text || err?.message || 'Failed to send booking confirmation email.',
    };
  }
};

/**
 * Email 2: Admin Approval Email (sent only after Municipal Admin approves the booking).
 * Subject: Rebin - Your Booking Has Been Approved
 */
export const sendBookingApprovalEmail = async (booking) => {
  if (!booking?.customerEmail) {
    return {
      sent: false,
      status: 'failed',
      message: 'Customer email address is missing.',
    };
  }

  if (!isEmailJsApprovalConfigured) {
    return {
      sent: false,
      status: 'not_configured',
      message:
        'EmailJS approval template is not configured (set VITE_EMAILJS_APPROVAL_TEMPLATE_ID in frontend/.env.local).',
    };
  }

  const templateParams = {
    to_email: booking.customerEmail,
    subject: 'Rebin - Your Booking Has Been Approved',
    customer_name: booking.customerName || 'Citizen',
    booking_id: booking.id,
    pickup_address: formatAddress(booking),
    wet_bags: String(booking.wetBags ?? 0),
    dry_bags: String(booking.dryBags ?? 0),
    total_amount: formatINR(booking.totalCharge ?? 0),
    pickup_date: booking.pickupDate || '',
    pickup_time: booking.pickupTime || '',
    booking_status: 'Approved',
    message:
      'Good news! Rebin Municipal Admin has verified your payment and approved your waste pickup booking.',
  };

  try {
    await emailjs.send(SERVICE_ID, APPROVAL_TEMPLATE_ID, templateParams, {
      publicKey: PUBLIC_KEY,
    });
    return {
      sent: true,
      status: 'sent',
      message: `Approval email sent to ${booking.customerEmail}.`,
    };
  } catch (err) {
    return {
      sent: false,
      status: 'failed',
      message:
        err?.text || err?.message || 'Failed to send booking approval email.',
    };
  }
};

/**
 * Email 3: Garbage Collection Confirmation (sent only after Municipal Admin marks Collected).
 * Subject: Rebin - Waste Successfully Collected
 */
export const sendCollectionConfirmationEmail = async (booking) => {
  if (!booking?.customerEmail) {
    return {
      sent: false,
      status: 'failed',
      message: 'Customer email address is missing.',
    };
  }

  if (!isEmailJsCollectionConfigured) {
    return {
      sent: false,
      status: 'not_configured',
      message:
        'EmailJS collection template is not configured (set VITE_EMAILJS_COLLECTION_TEMPLATE_ID in frontend/.env.local).',
    };
  }

  const collectedDateObj = booking.collectedAt
    ? new Date(booking.collectedAt)
    : new Date();

  const collectionDate = collectedDateObj.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const collectionTime = collectedDateObj.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const templateParams = {
    to_email: booking.customerEmail,
    subject: 'Rebin - Waste Successfully Collected',
    customer_name: booking.customerName || 'Citizen',
    booking_id: booking.id,
    pickup_address: formatAddress(booking),
    collection_date: collectionDate,
    collection_time: collectionTime,
    wet_bags: String(booking.wetBags ?? 0),
    dry_bags: String(booking.dryBags ?? 0),
    collection_status: 'Collected',
    message:
      'The Rebin municipal collection team has successfully collected your waste.',
  };

  try {
    await emailjs.send(SERVICE_ID, COLLECTION_TEMPLATE_ID, templateParams, {
      publicKey: PUBLIC_KEY,
    });
    return {
      sent: true,
      status: 'sent',
      message: `Collection confirmation email sent to ${booking.customerEmail}.`,
    };
  } catch (err) {
    return {
      sent: false,
      status: 'failed',
      message:
        err?.text || err?.message || 'Failed to send collection confirmation email.',
    };
  }
};
