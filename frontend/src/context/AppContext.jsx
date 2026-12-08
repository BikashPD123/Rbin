import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { INITIAL_BOOKINGS, INITIAL_CUSTOMERS, INITIAL_DRIVERS, PRICING, MUNICIPAL_TRUCKS, MUNICIPAL_STAFF } from '../data/mockData';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import {
  sendBookingConfirmationEmail,
  sendBookingApprovalEmail,
  sendCollectionConfirmationEmail,
} from '../services/emailService';

const AppContext = createContext();

// Exact seeded demo records to strip from legacy localStorage without removing user-created data
const SEEDED_DEMO_BOOKING_MAP = {
  'RB-8491': 'priya.sharma@example.com',
  'RB-8488': 'rajesh.patel@example.com',
  'RB-8472': 'ananya.v@example.com',
  'RB-8450': 'vikram.singh@example.com',
  'RB-8441': 'deepak.j@example.com',
};

const SEEDED_DEMO_CUSTOMER_MAP = {
  'CUS-1001': 'priya.sharma@example.com',
  'CUS-1002': 'rajesh.patel@example.com',
  'CUS-1003': 'ananya.v@example.com',
  'CUS-1004': 'vikram.singh@example.com',
  'CUS-1005': 'deepak.j@example.com',
};

const SEEDED_DEMO_DRIVER_MAP = {
  'DRV-101': 'ramesh kumar',
  'DRV-102': 'amit verma',
  'DRV-103': 'mukesh yadav',
};

const isSeededBooking = (b) =>
  Boolean(
    b &&
      SEEDED_DEMO_BOOKING_MAP[b.id] &&
      (b.customerEmail || '').toLowerCase() === SEEDED_DEMO_BOOKING_MAP[b.id]
  );

const isSeededCustomer = (c) =>
  Boolean(
    c &&
      SEEDED_DEMO_CUSTOMER_MAP[c.id] &&
      (c.email || '').toLowerCase() === SEEDED_DEMO_CUSTOMER_MAP[c.id]
  );

const isSeededDriver = (d) =>
  Boolean(
    d &&
      SEEDED_DEMO_DRIVER_MAP[d.id] &&
      (d.name || '').trim().toLowerCase() === SEEDED_DEMO_DRIVER_MAP[d.id]
  );

export const AppProvider = ({ children }) => {
  // One-time clean reset so existing browsers start with 0 portal data
  const ZERO_RESET_KEY = 'rbin_zero_reset_v1';
  if (typeof window !== 'undefined' && localStorage.getItem(ZERO_RESET_KEY) !== 'true') {
    localStorage.removeItem('rbin_bookings');
    localStorage.removeItem('rbin_customers');
    localStorage.removeItem('rbin_drivers');
    localStorage.removeItem('rbin_login_activity');
    try {
      const savedUser = JSON.parse(localStorage.getItem('rbin_user') || 'null');
      if (savedUser && savedUser.role !== 'super_admin') {
        localStorage.removeItem('rbin_user');
      }
    } catch {
      localStorage.removeItem('rbin_user');
    }
    localStorage.setItem(ZERO_RESET_KEY, 'true');
  }

  // User state: customer, admin, or null (unauthenticated)
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('rbin_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (
          parsed &&
          ((parsed.email === 'priya.sharma@example.com' && parsed.role === 'customer') ||
            parsed.role === 'driver')
        ) {
          localStorage.removeItem('rbin_user');
          return null;
        }
        if (parsed && parsed.email) {
          return parsed;
        }
      } catch (e) {
        /* ignore */
      }
    }
    return null;
  });

  // Bookings state initialized from localStorage (excluding seeded demo records)
  const [bookings, setBookings] = useState(() => {
    const saved = localStorage.getItem('rbin_bookings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.filter((b) => !isSeededBooking(b));
      } catch (e) { /* ignore */ }
    }
    return INITIAL_BOOKINGS;
  });

  // Registered customers list (excluding seeded demo records)
  const [customers, setCustomers] = useState(() => {
    const saved = localStorage.getItem('rbin_customers');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.filter((c) => !isSeededCustomer(c));
      } catch (e) { /* ignore */ }
    }
    return INITIAL_CUSTOMERS;
  });

  // Municipal Admin-managed Drivers list (excluding seeded demo records)
  const [drivers, setDrivers] = useState(() => {
    const saved = localStorage.getItem('rbin_drivers');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.filter((d) => !isSeededDriver(d));
      } catch (e) { /* ignore */ }
    }
    return INITIAL_DRIVERS;
  });

  // Customer Login & Logout Activity (real browser timestamps, latest first)
  const [loginActivity, setLoginActivity] = useState(() => {
    const saved = localStorage.getItem('rbin_login_activity');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return [];
  });

  // Admin Profile state (persisted in localStorage)
  const [adminProfile, setAdminProfile] = useState(() => {
    const saved = localStorage.getItem('rbin_admin_profile');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.name) return parsed;
      } catch (e) { /* ignore */ }
    }
    return {
      name: 'Master Admin Bikash',
      email: 'bikashRebin@gmail.com',
      phone: '+91 98000 12345',
      profileImage: null,
    };
  });

  // Website Profile Settings state (persisted in localStorage)
  const [websiteSettings, setWebsiteSettings] = useState(() => {
    const saved = localStorage.getItem('rbin_website_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.siteName) return parsed;
      } catch (e) { /* ignore */ }
    }
    return {
      siteName: 'Rebin',
      logo: '/rbin-logo.png',
      contactEmail: 'support.cleanliness@rbin.gov.in',
      contactPhone: '1800-11-RBIN (7246)',
      address: 'Municipal Corporation HQ, Ward 12 Solid Waste Division',
    };
  });

  // Active selected booking for modal or detail view
  const [selectedBookingId, setSelectedBookingId] = useState(null);

  // Theme state: 'light' or 'dark'
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('rbin_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    localStorage.setItem('rbin_theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Toast notifications
  const [notification, setNotification] = useState(null);

  // Persist bookings to localStorage
  useEffect(() => {
    localStorage.setItem('rbin_bookings', JSON.stringify(bookings));
  }, [bookings]);

  // Persist user to localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('rbin_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('rbin_user');
    }
  }, [currentUser]);

  // Persist customers to localStorage
  useEffect(() => {
    localStorage.setItem('rbin_customers', JSON.stringify(customers));
  }, [customers]);

  // Persist drivers to localStorage
  useEffect(() => {
    localStorage.setItem('rbin_drivers', JSON.stringify(drivers));
  }, [drivers]);

  // Persist login activity to localStorage
  useEffect(() => {
    localStorage.setItem('rbin_login_activity', JSON.stringify(loginActivity));
  }, [loginActivity]);

  // Persist admin profile & website settings to localStorage
  useEffect(() => {
    localStorage.setItem('rbin_admin_profile', JSON.stringify(adminProfile));
  }, [adminProfile]);

  useEffect(() => {
    localStorage.setItem('rbin_website_settings', JSON.stringify(websiteSettings));
  }, [websiteSettings]);

  // Synchronize shared localStorage keys across tabs/windows
  useEffect(() => {
    const safeParse = (raw, fallback) => {
      try {
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    };

    const handleStorageSync = (e) => {
      if (!e.key) return;
      if (e.key === 'rbin_bookings') {
        const next = safeParse(e.newValue, []);
        if (Array.isArray(next)) setBookings(next);
      } else if (e.key === 'rbin_customers') {
        const next = safeParse(e.newValue, []);
        if (Array.isArray(next)) setCustomers(next);
      } else if (e.key === 'rbin_drivers') {
        const next = safeParse(e.newValue, []);
        if (Array.isArray(next)) setDrivers(next);
      } else if (e.key === 'rbin_login_activity') {
        const next = safeParse(e.newValue, []);
        if (Array.isArray(next)) setLoginActivity(next);
      } else if (e.key === 'rbin_admin_profile') {
        const next = safeParse(e.newValue, null);
        if (next) setAdminProfile(next);
      } else if (e.key === 'rbin_website_settings') {
        const next = safeParse(e.newValue, null);
        if (next) setWebsiteSettings(next);
      } else if (e.key === 'rbin_theme' && (e.newValue === 'light' || e.newValue === 'dark')) {
        setTheme(e.newValue);
      }
    };

    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  const mapBookingRow = useCallback((b, paymentRow = null) => {
    const paymentStatusText =
      paymentRow?.status === 'Verified'
        ? 'Verified by Admin'
        : paymentRow?.status === 'Rejected'
          ? 'Verification Rejected'
          : b.status === 'Approved' || b.status === 'Assigned' || b.status === 'On the Way' || b.status === 'Collected'
            ? 'Verified by Admin'
            : b.status === 'Rejected'
              ? 'Verification Rejected'
              : 'Submitted (Pending Admin Verification)';

    return {
      id: b.booking_code || b.id,
      dbId: b.id,
      customerId: b.customer_id,
      customerName: b.customer_name,
      customerEmail: b.customer_email,
      customerPhone: b.customer_phone,
      wasteType: b.waste_type,
      wetBags: Number(b.wet_bags) || 0,
      dryBags: Number(b.dry_bags) || 0,
      address: b.pickup_address,
      area: b.area || '',
      pincode: b.pincode || '',
      pickupDate: b.pickup_date,
      pickupTime: b.pickup_time,
      instructions: b.instructions || '',
      baseCharge: Number(b.base_fee) || PRICING.baseFee,
      wetCharge: Number(b.wet_charge) || 0,
      dryCharge: Number(b.dry_charge) || 0,
      totalCharge: Number(b.total_charge) || 0,
      paymentMethod: paymentRow?.payment_method || 'UPI QR',
      demoTransactionId: paymentRow?.utr_reference || '',
      paymentId: paymentRow?.id || null,
      paymentStatus: paymentStatusText,
      status: b.status,
      createdAt: b.created_at,
      collectedAt: b.collected_at || null,
      assignedDriverId: b.assigned_driver_id || null,
      assignedTruck: b.assigned_truck || null,
      assignedStaff: b.assigned_staff || null,
      rejectionReason: b.rejection_reason || null,
      bookingEmailStatus: b.booking_email_status || 'pending',
      approvalEmailStatus: b.approval_email_status || 'pending',
      collectionEmailStatus: b.collection_email_status || 'pending',
      bookingEmailSentAt: b.booking_email_sent_at || null,
      approvalEmailSentAt: b.approval_email_sent_at || null,
      collectionEmailSentAt: b.collection_email_sent_at || null,
      history: [],
    };
  }, []);

  const mapDriverRow = useCallback((d) => ({
    id: d.id,
    name: d.name,
    registrationNumber: d.registration_number,
    truckNumber: d.truck_number,
    phone: d.phone || '',
    zone: d.zone || '',
    status: d.status || 'Active',
    createdAt: d.created_at,
  }), []);

  const loadPortalData = useCallback(async (role, userId) => {
    if (!isSupabaseConfigured || !supabase || !userId) return;

    try {
      if (role === 'super_admin') {
        const [profilesRes, bookingsRes, paymentsRes, driversRes, logsRes] = await Promise.all([
          supabase.from('profiles').select('*').eq('role', 'customer').order('created_at', { ascending: false }),
          supabase.from('bookings').select('*').order('created_at', { ascending: false }),
          supabase.from('booking_payments').select('*').order('created_at', { ascending: false }),
          supabase.from('drivers').select('*').order('created_at', { ascending: false }),
          supabase.from('activity_logs').select('*').order('created_at', { ascending: false }),
        ]);

        if (profilesRes.error) console.error('[Supabase] Admin profiles load error:', profilesRes.error.message);
        if (bookingsRes.error) console.error('[Supabase] Admin bookings load error:', bookingsRes.error.message);
        if (paymentsRes.error) console.error('[Supabase] Admin payments load error:', paymentsRes.error.message);
        if (driversRes.error) console.error('[Supabase] Admin drivers load error:', driversRes.error.message);
        if (logsRes.error) console.error('[Supabase] Admin activity load error:', logsRes.error.message);

        const logs = logsRes.data || [];
        if (Array.isArray(profilesRes.data)) {
          setCustomers(
            profilesRes.data.map((p) => {
              const latestLog = logs.find(
                (l) => l.user_id === p.id && l.session_status
              );
              return {
                id: p.id,
                name: p.full_name || p.email,
                email: p.email,
                phone: p.phone || '',
                address: p.address || '',
                registeredAt: p.created_at,
                status: latestLog?.session_status || 'Offline',
                lastLogin: latestLog?.login_at || null,
                lastLogout: latestLog?.logout_at || null,
              };
            })
          );
        }

        if (Array.isArray(bookingsRes.data)) {
          const paymentsByBooking = new Map(
            (paymentsRes.data || []).map((pay) => [pay.booking_id, pay])
          );
          setBookings(
            bookingsRes.data.map((b) => mapBookingRow(b, paymentsByBooking.get(b.id) || null))
          );
        }

        if (Array.isArray(driversRes.data)) {
          setDrivers(driversRes.data.map(mapDriverRow));
        }

        if (Array.isArray(logsRes.data)) {
          setLoginActivity(
            logs
              .filter((l) => l.login_at || l.activity_type === 'login' || l.activity_type === 'admin_login')
              .map((l) => ({
                id: l.id,
                email: l.user_email,
                name: l.user_name,
                loginTimestamp: l.login_at || l.created_at,
                logoutTimestamp: l.logout_at || null,
                status: l.session_status || 'Offline',
                actorRole: l.actor_role,
              }))
          );
        }
      } else {
        const [bookingsRes, paymentsRes] = await Promise.all([
          supabase.from('bookings').select('*').eq('customer_id', userId).order('created_at', { ascending: false }),
          supabase.from('booking_payments').select('*').eq('customer_id', userId).order('created_at', { ascending: false }),
        ]);

        if (bookingsRes.error) console.error('[Supabase] Customer bookings load error:', bookingsRes.error.message);
        if (paymentsRes.error) console.error('[Supabase] Customer payments load error:', paymentsRes.error.message);

        if (Array.isArray(bookingsRes.data)) {
          const paymentsByBooking = new Map(
            (paymentsRes.data || []).map((pay) => [pay.booking_id, pay])
          );
          setBookings(
            bookingsRes.data.map((b) => mapBookingRow(b, paymentsByBooking.get(b.id) || null))
          );
        }
      }
    } catch (err) {
      console.error('[Supabase] Failed loading portal data:', err?.message || err);
    }
  }, [mapBookingRow, mapDriverRow]);

  // Hydrate & sync Customer or Municipal Admin authentication state with Supabase Auth session
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;

    let isMounted = true;

    const syncSupabaseSession = async (session) => {
      if (!isMounted) return;

      if (!session?.user) {
        setCurrentUser(null);
        return;
      }

      const authUser = session.user;
      const meta = authUser.user_metadata || {};

      let profileRow = null;
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .maybeSingle();
        if (error) {
          console.error('[Supabase] Failed to fetch profile:', error.message);
        }
        profileRow = data || null;
      } catch {
        profileRow = null;
      }

      if (!isMounted) return;

      const isAdminRole = profileRow?.role === 'admin';
      const hydratedUser = isAdminRole
        ? {
            role: 'super_admin',
            id: authUser.id,
            name: profileRow?.full_name || adminProfile.name || 'Municipal Admin',
            badge: 'RB-ADMIN',
            email: profileRow?.email || authUser.email || '',
            phone: profileRow?.phone || '',
            profileImage: profileRow?.profile_image || adminProfile.profileImage || null,
            department: 'Rbin Municipal Administration',
          }
        : {
            role: 'customer',
            id: authUser.id,
            name:
              profileRow?.full_name ||
              meta.full_name ||
              (authUser.email ? authUser.email.split('@')[0] : 'Citizen'),
            email: profileRow?.email || authUser.email || '',
            phone: profileRow?.phone || meta.phone || '',
            address: profileRow?.address || meta.address || '',
            pincode: profileRow?.pincode || meta.pincode || '',
            profileImage: profileRow?.profile_image || null,
            registeredAt: profileRow?.created_at || authUser.created_at || new Date().toISOString(),
          };

      setCurrentUser(hydratedUser);
      await loadPortalData(hydratedUser.role, hydratedUser.id);
    };

    supabase.auth.getSession().then(({ data }) => {
      syncSupabaseSession(data?.session || null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
        setBookings([]);
        return;
      }
      if (session?.user) {
        syncSupabaseSession(session);
      }
    });

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, [adminProfile.name, adminProfile.profileImage, loadPortalData]);

  // Real-time Supabase Postgres subscription for bookings & payments
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !currentUser?.id) return undefined;

    const filterClause =
      currentUser.role === 'super_admin'
        ? undefined
        : `customer_id=eq.${currentUser.id}`;

    const channel = supabase
      .channel(`rebin-realtime-${currentUser.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
          ...(filterClause ? { filter: filterClause } : {}),
        },
        () => {
          loadPortalData(currentUser.role, currentUser.id);
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'booking_payments',
          ...(filterClause ? { filter: filterClause } : {}),
        },
        () => {
          loadPortalData(currentUser.role, currentUser.id);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser?.id, currentUser?.role, loadPortalData]);

  const persistEmailStatus = useCallback(async (dbBookingId, stage, status) => {
    if (!isSupabaseConfigured || !supabase || !dbBookingId) return;
    try {
      const { error } = await supabase.rpc('record_booking_email_status', {
        p_booking_id: dbBookingId,
        p_stage: stage,
        p_status: status,
      });
      if (error) {
        console.error(`[Supabase] Failed to record ${stage} email status:`, error.message);
      }
    } catch (err) {
      console.error(`[Supabase] Email status RPC error:`, err?.message || err);
    }
  }, []);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type, id: Date.now() });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Register a new customer via Supabase Auth + profiles table
  const registerCustomer = async (data) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        message: 'Supabase is not configured. Please check frontend/.env.',
      };
    }

    const cleanName = (data.name || '').trim();
    const cleanEmail = (data.email || '').trim().toLowerCase();
    const cleanPhone = (data.phone || '').trim();
    const cleanAddress = (data.address || '').trim();
    const password = data.password || '';

    if (!cleanName || !cleanEmail || !password || !cleanPhone || !cleanAddress) {
      return { success: false, message: 'All registration fields are required.' };
    }

    const { data: authData, error: signUpError } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          full_name: cleanName,
          phone: cleanPhone,
          address: cleanAddress,
          role: 'customer',
        },
      },
    });

    if (signUpError) {
      return {
        success: false,
        message: signUpError.message || 'Unable to create customer account.',
      };
    }

    const authUser = authData?.user;
    if (!authUser) {
      return {
        success: false,
        message: 'Registration could not be completed. Please try again.',
      };
    }

    // Profile row in `profiles` is created automatically by the Supabase DB trigger using options.data
    const now = new Date().toISOString();
    const hasSession = Boolean(authData?.session);

    const newCustomer = {
      id: authUser.id,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      address: cleanAddress,
      registeredAt: authUser.created_at || now,
      status: hasSession ? 'Online' : 'Offline',
      lastLogin: hasSession ? now : null,
      lastLogout: null,
    };

    setCustomers((prev) => {
      const exists = prev.some((c) => (c.email || '').toLowerCase() === cleanEmail);
      if (exists) {
        return prev.map((c) =>
          (c.email || '').toLowerCase() === cleanEmail ? { ...c, ...newCustomer } : c
        );
      }
      return [newCustomer, ...prev];
    });

    if (hasSession) {
      const user = {
        role: 'customer',
        id: authUser.id,
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        address: cleanAddress,
        pincode: '',
        profileImage: null,
        registeredAt: newCustomer.registeredAt,
      };
      setLoginActivity((prev) => [
        {
          id: `SES-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
          email: cleanEmail,
          name: cleanName,
          registeredAt: newCustomer.registeredAt,
          loginTimestamp: now,
          logoutTimestamp: null,
          status: 'Online',
        },
        ...prev,
      ]);
      setCurrentUser(user);
      return { success: true, customer: newCustomer, user, requiresEmailVerification: false };
    }

    return {
      success: true,
      customer: newCustomer,
      requiresEmailVerification: true,
      message:
        'Registration successful! Please check your email inbox to confirm your account, then sign in.',
    };
  };

  // Login Customer via Supabase Auth (signInWithPassword) + profiles table
  const loginCustomer = async (customerData) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        message: 'Supabase is not configured. Please check frontend/.env.',
      };
    }

    const now = new Date().toISOString();
    const email = (customerData.email || '').trim().toLowerCase();
    const password = customerData.password || '';

    if (!email || !password) {
      return {
        success: false,
        message: 'Please enter both email and password.',
      };
    }

    const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError || !authData?.user) {
      return {
        success: false,
        message: signInError?.message || 'Invalid email or password.',
      };
    }

    const authUser = authData.user;
    const meta = authUser.user_metadata || {};

    let profileRow = null;
    const { data: fetchedProfile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (profileError) {
      console.error('[Supabase] Failed to load customer profile:', profileError.message);
    } else {
      profileRow = fetchedProfile;
    }

    const user = {
      role: 'customer', // Enforce customer role only
      id: authUser.id,
      name:
        profileRow?.full_name ||
        profileRow?.name ||
        meta.full_name ||
        meta.name ||
        email.split('@')[0],
      email: profileRow?.email || authUser.email || email,
      phone: profileRow?.phone || meta.phone || '',
      address: profileRow?.address || meta.address || '',
      pincode: profileRow?.pincode || meta.pincode || '',
      profileImage: profileRow?.profile_image || null,
      registeredAt: profileRow?.created_at || authUser.created_at || now,
    };

    // Update customer status to Online + lastLogin
    setCustomers((prev) => {
      const exists = prev.some((c) => (c.email || '').toLowerCase() === user.email.toLowerCase());
      if (!exists) {
        return [
          {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            address: user.address,
            registeredAt: user.registeredAt,
            status: 'Online',
            lastLogin: now,
            lastLogout: null,
          },
          ...prev,
        ];
      }
      return prev.map((c) =>
        (c.email || '').toLowerCase() === user.email.toLowerCase()
          ? {
              ...c,
              id: user.id,
              name: user.name,
              phone: user.phone,
              address: user.address,
              status: 'Online',
              lastLogin: now,
            }
          : c
      );
    });

    // Append a new login activity record at the top (do not overwrite previous history)
    const newSession = {
      id: `SES-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      email: user.email,
      name: user.name,
      registeredAt: user.registeredAt,
      loginTimestamp: now,
      logoutTimestamp: null,
      status: 'Online',
    };
    setLoginActivity((prev) => [newSession, ...prev]);

    // Record login activity in Supabase (RLS: user_id = auth.uid())
    await supabase.from('activity_logs').insert({
      user_id: user.id,
      actor_role: 'customer',
      user_email: user.email,
      user_name: user.name,
      activity_type: 'login',
      description: 'Customer signed in',
      session_status: 'Online',
      login_at: now,
    });

    setCurrentUser(user);
    await loadPortalData('customer', user.id);
    return { success: true, user };
  };

  // Update logged-in Customer's own profile (strictly scoped to currentUser.email; email & registeredAt remain read-only)
  const updateCustomerProfile = ({ name, phone, address, profileImage }) => {
    if (!currentUser || currentUser.role !== 'customer' || !currentUser.email) {
      return { success: false, message: 'Unauthorized: Please sign in as a customer.' };
    }

    const cleanName = (name ?? currentUser.name ?? '').trim();
    const cleanPhone = (phone ?? currentUser.phone ?? '').trim();
    const cleanAddress = (address ?? currentUser.address ?? '').trim();

    if (!cleanName || !cleanPhone || !cleanAddress) {
      return {
        success: false,
        message: 'Full Name, Mobile Number, and Residential Address are required.',
      };
    }

    const nextImage =
      profileImage !== undefined ? profileImage : currentUser.profileImage || null;
    const targetEmail = currentUser.email.toLowerCase();

    setCustomers((prev) =>
      prev.map((c) =>
        (c.email || '').toLowerCase() === targetEmail
          ? {
              ...c,
              name: cleanName,
              phone: cleanPhone,
              address: cleanAddress,
              profileImage: nextImage,
            }
          : c
      )
    );

    setCurrentUser((prev) =>
      prev && prev.role === 'customer'
        ? {
            ...prev,
            name: cleanName,
            phone: cleanPhone,
            address: cleanAddress,
            profileImage: nextImage,
          }
        : prev
    );

    if (isSupabaseConfigured && supabase && currentUser.id) {
      supabase
        .from('profiles')
        .update({
          full_name: cleanName,
          phone: cleanPhone,
          address: cleanAddress,
        })
        .eq('id', currentUser.id)
        .then(({ error }) => {
          if (error) {
            console.error('[Supabase] Failed to update profile:', error.message);
          }
        });
    }

    showNotification('Your profile has been updated.', 'success');
    return { success: true };
  };

  // Municipal Admin Login via Supabase Auth + profiles.role === 'admin' verification
  const loginAdmin = async ({ email, password }) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        message: 'Supabase is not configured. Please check frontend/.env.local.',
      };
    }

    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const rawPassword = typeof password === 'string' ? password : '';

    if (!normalizedEmail || !rawPassword) {
      return {
        success: false,
        message: 'Please enter both admin email and password.',
      };
    }

    const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password: rawPassword,
    });

    if (signInError || !authData?.user) {
      return {
        success: false,
        message: signInError?.message || 'Invalid admin email or password.',
      };
    }

    const authUser = authData.user;
    const { data: profileRow, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (profileError) {
      await supabase.auth.signOut();
      return {
        success: false,
        message: `Unable to verify admin role: ${profileError.message}`,
      };
    }

    if (profileRow?.role !== 'admin') {
      await supabase.auth.signOut();
      return {
        success: false,
        message: 'Access denied: This account does not have Municipal Admin privileges.',
      };
    }

    const now = new Date().toISOString();
    const admin = {
      role: 'super_admin',
      id: authUser.id,
      name: profileRow.full_name || adminProfile.name || 'Municipal Admin',
      badge: 'RB-ADMIN',
      email: profileRow.email || authUser.email || normalizedEmail,
      phone: profileRow.phone || '',
      profileImage: profileRow.profile_image || adminProfile.profileImage || null,
      department: 'Rbin Municipal Administration',
    };

    await supabase.from('activity_logs').insert({
      user_id: authUser.id,
      actor_role: 'admin',
      user_email: admin.email,
      user_name: admin.name,
      activity_type: 'admin_login',
      description: 'Municipal Admin signed in',
      session_status: 'Online',
      login_at: now,
    });

    setCurrentUser(admin);
    await loadPortalData('super_admin', authUser.id);
    return {
      success: true,
      message: 'You are an Admin, Sir!',
      user: admin,
    };
  };

  // Admin-only Driver Management: Create Driver (Supabase drivers table)
  const createDriver = async ({ name, registrationNumber, truckNumber, phone = '', zone = '', status = 'Active' }) => {
    const cleanName = (name || '').trim();
    const cleanReg = (registrationNumber || '').trim();
    const cleanTruck = (truckNumber || '').trim();

    if (!cleanName || !cleanReg || !cleanTruck) {
      return { success: false, message: 'Driver Name, Municipal Registration Number, and Assigned Truck Number are required.' };
    }

    if (!isSupabaseConfigured || !supabase) {
      return { success: false, message: 'Supabase is not configured.' };
    }

    const { data, error } = await supabase
      .from('drivers')
      .insert({
        name: cleanName,
        registration_number: cleanReg,
        truck_number: cleanTruck,
        phone: (phone || '').trim(),
        zone: (zone || '').trim(),
        status: status === 'Inactive' ? 'Inactive' : 'Active',
        created_by: currentUser?.id || null,
      })
      .select('*')
      .single();

    if (error) {
      return { success: false, message: error.message || 'Unable to create driver record.' };
    }

    const newDriver = mapDriverRow(data);
    setDrivers((prev) => [newDriver, ...prev]);
    showNotification(`Driver ${cleanName} (${cleanReg}) created successfully.`, 'success');
    return { success: true, driver: newDriver };
  };

  // Admin-only Driver Management: Update Driver
  const updateDriver = async (driverId, updates) => {
    const cleanName = (updates.name || '').trim();
    const cleanReg = (updates.registrationNumber || '').trim();
    const cleanTruck = (updates.truckNumber || '').trim();

    if (!cleanName || !cleanReg || !cleanTruck) {
      return { success: false, message: 'Driver Name, Municipal Registration Number, and Assigned Truck Number are required.' };
    }

    if (!isSupabaseConfigured || !supabase) {
      return { success: false, message: 'Supabase is not configured.' };
    }

    const { data, error } = await supabase
      .from('drivers')
      .update({
        name: cleanName,
        registration_number: cleanReg,
        truck_number: cleanTruck,
        phone: (updates.phone || '').trim(),
        zone: (updates.zone || '').trim(),
        status: updates.status === 'Inactive' ? 'Inactive' : 'Active',
      })
      .eq('id', driverId)
      .select('*')
      .single();

    if (error) {
      return { success: false, message: error.message || 'Unable to update driver record.' };
    }

    const updatedDriver = mapDriverRow(data);
    setDrivers((prev) => prev.map((d) => (d.id === driverId ? updatedDriver : d)));
    showNotification(`Driver record updated for ${cleanName}.`, 'success');
    return { success: true };
  };

  // Admin-only Driver Management: Toggle Active / Inactive
  const toggleDriverStatus = async (driverId) => {
    const target = drivers.find((d) => d.id === driverId);
    if (!target || !isSupabaseConfigured || !supabase) return;

    const nextStatus = target.status === 'Active' ? 'Inactive' : 'Active';
    const { error } = await supabase
      .from('drivers')
      .update({ status: nextStatus })
      .eq('id', driverId);

    if (error) {
      showNotification(`Failed to update driver status: ${error.message}`, 'warning');
      return;
    }

    setDrivers((prev) =>
      prev.map((d) => (d.id === driverId ? { ...d, status: nextStatus } : d))
    );
    showNotification(`Driver ${target.name} marked as ${nextStatus}.`, nextStatus === 'Active' ? 'success' : 'warning');
  };

  // Logout
  const logoutUser = async () => {
    const now = new Date().toISOString();

    if (currentUser && isSupabaseConfigured && supabase) {
      if (currentUser.id) {
        await supabase
          .from('activity_logs')
          .update({ session_status: 'Offline', logout_at: now })
          .eq('user_id', currentUser.id)
          .eq('session_status', 'Online');
      }

      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) {
        console.error('[Supabase] Sign out error:', signOutError.message);
      }
    }

    if (currentUser && currentUser.role === 'customer') {
      const userEmail = currentUser.email.toLowerCase();

      setCustomers((prev) =>
        prev.map((c) => {
          if (c.email.toLowerCase() === userEmail) {
            return { ...c, status: 'Offline', lastLogout: now };
          }
          return c;
        })
      );

      setLoginActivity((prev) => {
        let updatedLatest = false;
        return prev.map((session) => {
          if (!updatedLatest && session.email.toLowerCase() === userEmail && session.status === 'Online') {
            updatedLatest = true;
            return { ...session, status: 'Offline', logoutTimestamp: now };
          }
          return session;
        });
      });
    }

    setCurrentUser(null);
    setBookings([]);
    localStorage.removeItem('rbin_user');
    localStorage.removeItem('rbin_admin_token');
    showNotification('Signed out successfully.', 'info');
  };

  // Create new booking from Customer portal (persisted to Supabase bookings + booking_payments)
  const createBooking = async (bookingData) => {
    if (!isSupabaseConfigured || !supabase) {
      showNotification('Supabase is not configured. Please check frontend/.env.local.', 'warning');
      return { success: false, message: 'Supabase is not configured.' };
    }

    const { data: sessionData } = await supabase.auth.getUser();
    const authUser = sessionData?.user;
    if (!authUser) {
      showNotification('Please sign in again before booking a pickup.', 'warning');
      return { success: false, message: 'Authentication required to book a pickup.' };
    }

    const newCode = `RB-${Math.floor(1000 + Math.random() * 9000)}`;
    const wetBagsCount = Number(bookingData.wetBags) || 0;
    const dryBagsCount = Number(bookingData.dryBags) || 0;
    const wetCharge = wetBagsCount * PRICING.wetBagRate;
    const dryCharge = dryBagsCount * PRICING.dryBagRate;
    const baseFee = PRICING.baseFee;
    const computedTotal = baseFee + wetCharge + dryCharge;

    const { data: insertedBooking, error: bookingError } = await supabase
      .from('bookings')
      .insert({
        booking_code: newCode,
        customer_id: authUser.id,
        customer_name: bookingData.customerName || currentUser?.name || '',
        customer_email: authUser.email || bookingData.customerEmail || '',
        customer_phone: bookingData.customerPhone || currentUser?.phone || '',
        waste_type: bookingData.wasteType,
        wet_bags: wetBagsCount,
        dry_bags: dryBagsCount,
        base_fee: baseFee,
        wet_charge: wetCharge,
        dry_charge: dryCharge,
        total_charge: computedTotal,
        pickup_address: bookingData.address,
        area: bookingData.area || '',
        pincode: bookingData.pincode || '',
        pickup_date: bookingData.pickupDate,
        pickup_time: bookingData.pickupTime,
        instructions: bookingData.instructions || '',
        status: 'Pending Verification',
      })
      .select('*')
      .single();

    if (bookingError || !insertedBooking) {
      const msg = bookingError?.message || 'Unable to save booking in Supabase.';
      showNotification(msg, 'warning');
      return { success: false, message: msg };
    }

    const { data: insertedPayment, error: paymentError } = await supabase
      .from('booking_payments')
      .insert({
        booking_id: insertedBooking.id,
        customer_id: authUser.id,
        amount: computedTotal,
        payment_method: 'UPI QR',
        utr_reference: bookingData.demoTransactionId || '',
        status: 'Pending Verification',
      })
      .select('*')
      .single();

    if (paymentError) {
      const msg = `Booking created, but payment record failed: ${paymentError.message}`;
      showNotification(msg, 'warning');
      return { success: false, message: msg };
    }

    await supabase.from('activity_logs').insert({
      user_id: authUser.id,
      actor_role: 'customer',
      user_email: authUser.email || '',
      user_name: insertedBooking.customer_name,
      activity_type: 'booking_created',
      description: `Created booking #${newCode} with UTR ${bookingData.demoTransactionId || ''}`,
    });

    const newBooking = mapBookingRow(insertedBooking, insertedPayment);

    // Send Email 1: Booking Confirmation (only after backend/Supabase confirms creation)
    const emailResult = await sendBookingConfirmationEmail(newBooking);
    await persistEmailStatus(newBooking.dbId, 'booking', emailResult.status);
    const enrichedBooking = {
      ...newBooking,
      bookingEmailStatus: emailResult.status,
      bookingEmailSentAt: emailResult.sent ? new Date().toISOString() : null,
      bookingEmailMessage: emailResult.message,
    };

    setBookings((prev) => [enrichedBooking, ...prev]);
    if (emailResult.sent) {
      showNotification(`Booking #${newCode} submitted! Confirmation email sent.`, 'success');
    } else {
      showNotification(`Booking #${newCode} submitted. ${emailResult.message}`, 'info');
    }
    return { success: true, booking: enrichedBooking };
  };

  // Admin action: Verify Demo Payment
  const verifyDemoPayment = async (bookingId) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target || !isSupabaseConfigured || !supabase) return;

    const now = new Date().toISOString();
    const { error } = await supabase
      .from('booking_payments')
      .update({
        status: 'Verified',
        verified_by: currentUser?.id || null,
        verified_at: now,
        rejection_reason: null,
      })
      .eq('booking_id', target.dbId);

    if (error) {
      showNotification(`Payment verification failed: ${error.message}`, 'warning');
      return;
    }

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, paymentStatus: 'Verified by Admin' } : b
      )
    );
    showNotification(`Demo payment verified for booking #${bookingId}`, 'success');
  };

  // Admin action: Approve Booking (verifies payment + updates booking status)
  const approveBooking = async (bookingId) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target || !isSupabaseConfigured || !supabase) return;

    const now = new Date().toISOString();
    const { error: payError } = await supabase
      .from('booking_payments')
      .update({
        status: 'Verified',
        verified_by: currentUser?.id || null,
        verified_at: now,
        rejection_reason: null,
      })
      .eq('booking_id', target.dbId);

    if (payError) {
      showNotification(`Payment verification failed: ${payError.message}`, 'warning');
      return;
    }

    const { error: bookError } = await supabase
      .from('bookings')
      .update({ status: 'Approved', rejection_reason: null })
      .eq('id', target.dbId);

    if (bookError) {
      showNotification(`Booking approval failed: ${bookError.message}`, 'warning');
      return;
    }

    await supabase.from('activity_logs').insert({
      user_id: currentUser?.id || null,
      actor_role: 'admin',
      user_email: currentUser?.email || '',
      user_name: currentUser?.name || 'Admin',
      activity_type: 'booking_approved',
      description: `Approved booking #${bookingId}`,
    });

    // Send Email 2: Admin Approval Email (duplicate-guarded)
    let nextApprovalEmailStatus = target.approvalEmailStatus || 'pending';
    let nextApprovalEmailMessage = '';
    if (target.approvalEmailStatus !== 'sent') {
      const emailResult = await sendBookingApprovalEmail({
        ...target,
        status: 'Approved',
      });
      nextApprovalEmailStatus = emailResult.status;
      nextApprovalEmailMessage = emailResult.message;
      await persistEmailStatus(target.dbId, 'approval', emailResult.status);
    }

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'Approved',
              paymentStatus: 'Verified by Admin',
              rejectionReason: null,
              approvalEmailStatus: nextApprovalEmailStatus,
              approvalEmailSentAt:
                nextApprovalEmailStatus === 'sent'
                  ? new Date().toISOString()
                  : b.approvalEmailSentAt,
              approvalEmailMessage: nextApprovalEmailMessage || b.approvalEmailMessage,
            }
          : b
      )
    );
    showNotification(
      nextApprovalEmailMessage
        ? `Booking #${bookingId} approved! ${nextApprovalEmailMessage}`
        : `Booking #${bookingId} has been approved! Ready for truck dispatch.`,
      'success'
    );
  };

  // Admin action: Reject Booking
  const rejectBooking = async (bookingId, reason = 'Payment verification failed or invalid address.') => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target || !isSupabaseConfigured || !supabase) return;

    const now = new Date().toISOString();
    const { error: payError } = await supabase
      .from('booking_payments')
      .update({
        status: 'Rejected',
        verified_by: currentUser?.id || null,
        verified_at: now,
        rejection_reason: reason,
      })
      .eq('booking_id', target.dbId);

    if (payError) {
      showNotification(`Failed to reject payment: ${payError.message}`, 'warning');
      return;
    }

    const { error: bookError } = await supabase
      .from('bookings')
      .update({ status: 'Rejected', rejection_reason: reason })
      .eq('id', target.dbId);

    if (bookError) {
      showNotification(`Failed to reject booking: ${bookError.message}`, 'warning');
      return;
    }

    await supabase.from('activity_logs').insert({
      user_id: currentUser?.id || null,
      actor_role: 'admin',
      user_email: currentUser?.email || '',
      user_name: currentUser?.name || 'Admin',
      activity_type: 'booking_rejected',
      description: `Rejected booking #${bookingId}: ${reason}`,
    });

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'Rejected',
              paymentStatus: 'Verification Rejected',
              rejectionReason: reason,
            }
          : b
      )
    );
    showNotification(`Booking #${bookingId} has been rejected.`, 'warning');
  };

  // Admin action: Assign Municipal Truck & Collection Staff (and optional Driver record)
  const assignTruckAndStaff = async (bookingId, truckName, staffName, driverRecord = null) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target || !isSupabaseConfigured || !supabase) return { success: false };

    const resolvedDriver =
      driverRecord ||
      drivers.find(
        (d) =>
          (staffName && staffName.toLowerCase().includes(d.name.toLowerCase())) ||
          (truckName && d.truckNumber && truckName.includes(d.truckNumber))
      ) ||
      null;

    const nextTruck = truckName || resolvedDriver?.truckNumber || target.assignedTruck;
    const nextStaff =
      staffName ||
      (resolvedDriver
        ? `${resolvedDriver.name} (Reg: ${resolvedDriver.registrationNumber})`
        : target.assignedStaff);

    const { error } = await supabase
      .from('bookings')
      .update({
        status: 'Assigned',
        assigned_driver_id: resolvedDriver?.id || null,
        assigned_truck: nextTruck,
        assigned_staff: nextStaff,
      })
      .eq('id', target.dbId);

    if (error) {
      showNotification(`Failed to assign truck & driver: ${error.message}`, 'warning');
      return { success: false, message: error.message };
    }

    await supabase.from('activity_logs').insert({
      user_id: currentUser?.id || null,
      actor_role: 'admin',
      user_email: currentUser?.email || '',
      user_name: currentUser?.name || 'Admin',
      activity_type: 'driver_assigned',
      description: `Assigned ${nextTruck} to booking #${bookingId}`,
    });

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'Assigned',
              assignedTruck: nextTruck,
              assignedStaff: nextStaff,
              assignedDriverId: resolvedDriver?.id || null,
            }
          : b
      )
    );
    showNotification(`Assigned ${nextTruck} to booking #${bookingId}`, 'success');
    return { success: true };
  };

  // Admin action: Update pickup lifecycle status (including Mark as Collected)
  const updatePickupStatus = async (bookingId, newStatus) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target || !isSupabaseConfigured || !supabase) return;

    const now = new Date().toISOString();
    const isCollected = newStatus === 'Collected' || newStatus === 'Completed';
    const dbStatus = newStatus === 'Completed' ? 'Collected' : newStatus;

    const { error } = await supabase
      .from('bookings')
      .update({
        status: dbStatus,
        collected_at: isCollected ? now : target.collectedAt || null,
      })
      .eq('id', target.dbId);

    if (error) {
      showNotification(`Failed to update pickup status: ${error.message}`, 'warning');
      return;
    }

    await supabase.from('activity_logs').insert({
      user_id: currentUser?.id || null,
      actor_role: 'admin',
      user_email: currentUser?.email || '',
      user_name: currentUser?.name || 'Admin',
      activity_type: isCollected ? 'pickup_collected' : 'pickup_status_updated',
      description: `Booking #${bookingId} marked as ${dbStatus}`,
    });

    let nextCollectionEmailStatus = target.collectionEmailStatus || 'pending';
    let nextCollectionEmailMessage = '';
    if (isCollected && target.collectionEmailStatus !== 'sent') {
      const emailResult = await sendCollectionConfirmationEmail({
        ...target,
        status: dbStatus,
        collectedAt: now,
      });
      nextCollectionEmailStatus = emailResult.status;
      nextCollectionEmailMessage = emailResult.message;
      await persistEmailStatus(target.dbId, 'collection', emailResult.status);
    }

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: dbStatus,
              collectedAt: isCollected ? now : b.collectedAt || null,
              collectionEmailStatus: nextCollectionEmailStatus,
              collectionEmailSentAt:
                nextCollectionEmailStatus === 'sent'
                  ? now
                  : b.collectionEmailSentAt,
              collectionEmailMessage: nextCollectionEmailMessage || b.collectionEmailMessage,
            }
          : b
      )
    );
    showNotification(
      isCollected && nextCollectionEmailMessage
        ? `Booking #${bookingId} marked Collected. ${nextCollectionEmailMessage}`
        : `Booking #${bookingId} status updated to: ${dbStatus}`,
      'success'
    );
  };

  // Admin action: Delete a completed/tracking booking record
  const deleteBooking = async (bookingId) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target || !isSupabaseConfigured || !supabase) return;

    const { error } = await supabase.from('bookings').delete().eq('id', target.dbId);
    if (error) {
      showNotification(`Failed to delete booking: ${error.message}`, 'warning');
      return;
    }

    setBookings((prev) => prev.filter((b) => b.id !== bookingId));
    showNotification(`Booking #${bookingId} removed from tracking records.`, 'info');
  };

  // Safe manual retry for failed/unconfigured booking emails (never duplicates 'sent' emails)
  const retryBookingEmail = async (bookingId, stage) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return { sent: false, message: 'Booking not found.' };

    if (
      (stage === 'booking' && target.bookingEmailStatus === 'sent') ||
      (stage === 'approval' && target.approvalEmailStatus === 'sent') ||
      (stage === 'collection' && target.collectionEmailStatus === 'sent')
    ) {
      return { sent: true, message: 'Email was already sent for this stage.' };
    }

    let result;
    if (stage === 'booking') {
      result = await sendBookingConfirmationEmail(target);
    } else if (stage === 'approval') {
      result = await sendBookingApprovalEmail(target);
    } else {
      result = await sendCollectionConfirmationEmail(target);
    }

    await persistEmailStatus(target.dbId, stage, result.status);
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id !== bookingId) return b;
        if (stage === 'booking') {
          return { ...b, bookingEmailStatus: result.status };
        }
        if (stage === 'approval') {
          return { ...b, approvalEmailStatus: result.status };
        }
        return { ...b, collectionEmailStatus: result.status };
      })
    );

    showNotification(result.message, result.sent ? 'success' : 'warning');
    return result;
  };

  // Admin action: Clear all portal data back to 0
  const clearAllPortalData = () => {
    setBookings([]);
    setCustomers([]);
    setDrivers([]);
    setLoginActivity([]);
    localStorage.removeItem('rbin_bookings');
    localStorage.removeItem('rbin_customers');
    localStorage.removeItem('rbin_drivers');
    localStorage.removeItem('rbin_login_activity');
    showNotification('All customer, booking, driver, and activity data cleared to 0.', 'info');
  };

  // Admin Profile Settings Update (Admin only)
  const updateAdminProfile = (updates) => {
    if (currentUser?.role !== 'super_admin') {
      return { success: false, message: 'Only Municipal Admin can edit the Admin profile.' };
    }
    const nextProfile = {
      name: (updates.name ?? adminProfile.name).trim() || 'Master Admin Bikash',
      email: (updates.email ?? adminProfile.email).trim() || 'bikashRebin@gmail.com',
      phone: (updates.phone ?? adminProfile.phone).trim(),
      profileImage: updates.profileImage !== undefined ? updates.profileImage : adminProfile.profileImage,
    };
    setAdminProfile(nextProfile);
    setCurrentUser((prev) =>
      prev?.role === 'super_admin'
        ? {
            ...prev,
            name: nextProfile.name,
            email: nextProfile.email,
            phone: nextProfile.phone,
            profileImage: nextProfile.profileImage,
          }
        : prev
    );
    showNotification('Admin profile updated successfully.', 'success');
    return { success: true, profile: nextProfile };
  };

  // Website Profile Settings Update (Admin only)
  const updateWebsiteSettings = (updates) => {
    if (currentUser?.role !== 'super_admin') {
      return { success: false, message: 'Only Municipal Admin can edit website settings.' };
    }
    const nextSettings = {
      siteName: (updates.siteName ?? websiteSettings.siteName).trim() || 'Rebin',
      logo: updates.logo !== undefined ? updates.logo || '/rbin-logo.png' : websiteSettings.logo,
      contactEmail: (updates.contactEmail ?? websiteSettings.contactEmail).trim(),
      contactPhone: (updates.contactPhone ?? websiteSettings.contactPhone).trim(),
      address: (updates.address ?? websiteSettings.address).trim(),
    };
    setWebsiteSettings(nextSettings);
    showNotification('Website profile settings updated successfully.', 'success');
    return { success: true, settings: nextSettings };
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        loginCustomer,
        loginAdmin,
        logoutUser,
        bookings,
        createBooking,
        verifyDemoPayment,
        approveBooking,
        rejectBooking,
        assignTruckAndStaff,
        updatePickupStatus,
        deleteBooking,
        retryBookingEmail,
        clearAllPortalData,
        adminProfile,
        updateAdminProfile,
        websiteSettings,
        updateWebsiteSettings,
        selectedBookingId,
        setSelectedBookingId,
        notification,
        showNotification,
        customers,
        registerCustomer,
        updateCustomerProfile,
        drivers,
        createDriver,
        updateDriver,
        toggleDriverStatus,
        loginActivity,
        theme,
        setTheme,
        toggleTheme,
        PRICING,
        MUNICIPAL_TRUCKS,
        MUNICIPAL_STAFF,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
