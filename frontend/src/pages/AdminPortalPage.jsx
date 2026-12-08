// Original content restored
import React, { useState, useEffect, useRef } from 'react';
import { AdminSidebar } from '../components/AdminSidebar';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Truck,
  RotateCcw,
  Check,
  Calendar,
  MapPin,
  Clock,
  AlertCircle,
  Eye,
  X,
  CreditCard,
  User,
  Users,
  ArrowRight,
  RefreshCw,
  LogIn,
  LogOut,
  Plus,
  Edit3,
  Power,
  BarChart3,
  Leaf,
  Recycle,
  Download,
  ClipboardList,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';
import { AssignTruckModal } from '../components/AssignTruckModal';
import { formatINR } from '../utils/currency';

export const AdminPortalPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    currentUser,
    bookings,
    customers,
    drivers,
    loginActivity,
    adminProfile,
    websiteSettings,
    verifyDemoPayment,
    approveBooking,
    rejectBooking,
    updatePickupStatus,
    createDriver,
    updateDriver,
    toggleDriverStatus,
    retryBookingEmail,
    clearAllPortalData,
    logoutUser,
  } = useApp();

  // Driver management modal/form states
  const [driverModalOpen, setDriverModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState(null);
  const [driverForm, setDriverForm] = useState({
    name: '',
    registrationNumber: '',
    truckNumber: '',
    phone: '',
    zone: 'Ward 12',
    status: 'Active',
  });
  const [driverFormError, setDriverFormError] = useState('');

  // Search & Filter state (Bookings)
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [wasteFilter, setWasteFilter] = useState('All');

  // Search & Filter state (Customer Login Activity)
  const [activityEmailSearch, setActivityEmailSearch] = useState('');
  const [activityStatusFilter, setActivityStatusFilter] = useState('All');

  // Modal states
  const [assigningBooking, setAssigningBooking] = useState(null);
  const [rejectingBooking, setRejectingBooking] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('Payment reference could not be verified in municipal records.');
  const [viewingBooking, setViewingBooking] = useState(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const logoutRef = useRef(logoutUser);
  logoutRef.current = logoutUser;

  // Auto-logout when admin presses browser Back button while on Admin Dashboard
  // Page refresh does NOT trigger popstate, so refresh keeps the admin session intact.
  useEffect(() => {
    if (currentUser?.role !== 'super_admin') return undefined;

    window.history.pushState({ adminDashboardGuard: true }, '', window.location.pathname);

    const handlePopState = () => {
      logoutRef.current();
      navigate('/admin/login', { replace: true });
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [currentUser?.role, navigate]);

  useEffect(() => {
    if (currentUser?.role !== 'super_admin') return;
    if (location.pathname === '/admin/drivers') {
      document.getElementById('drivers-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (location.pathname === '/admin/bookings') {
      setStatusFilter('All');
      document.getElementById('bookings-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (location.pathname === '/admin/payments') {
      setStatusFilter('Pending Verification');
      document.getElementById('bookings-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (location.pathname === '/admin/activity') {
      document.getElementById('activity-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [currentUser?.role, location.pathname]);

  const handleAdminLogout = () => {
    logoutUser();
    navigate('/admin/login', { replace: true });
  };

  // If user is not currently a verified super_admin, show an admin authentication barrier
  if (currentUser?.role !== 'super_admin') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-800 rounded-3xl flex items-center justify-center mx-auto shadow-inner">
          <ShieldCheck className="w-9 h-9" />
        </div>
        <div className="space-y-2">
          <span className="text-xs font-black uppercase tracking-widest bg-emerald-100 text-emerald-900 px-3 py-1 rounded-full">
            Restricted Municipal Area
          </span>
          <h1 className="text-3xl font-black text-slate-900">Municipal Administrator Portal</h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            This section is designated for authorized Municipal Solid Waste Management officers to manage pickup bookings, verify payments, and dispatch collection trucks.
          </p>
        </div>
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/admin/login"
            className="w-full sm:w-auto px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-300" />
            <span>Sign In to Municipal Admin Portal</span>
          </Link>
          <Link
            to="/login"
            className="w-full sm:w-auto px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm rounded-xl border border-slate-300 transition"
          >
            Back to Customer Login
          </Link>
        </div>
      </div>
    );
  }

  // Admin Dashboard Calculations
  const totalCount = bookings.length;
  const pendingCount = bookings.filter((b) => b.status === 'Pending Verification').length;
  const approvedCount = bookings.filter((b) => b.status === 'Approved').length;
  const onlyAssignedCount = bookings.filter((b) => b.status === 'Assigned').length;
  const onTheWayCount = bookings.filter((b) =>
    ['In Progress', 'On the Way'].includes(b.status)
  ).length;
  const assignedCount = onlyAssignedCount + onTheWayCount;
  const completedBookingsList = bookings.filter((b) =>
    ['Completed', 'Collected'].includes(b.status)
  );
  const completedCount = completedBookingsList.length;
  const collectedWetBags = completedBookingsList.reduce(
    (sum, b) => sum + (Number(b.wetBags) || 0),
    0
  );
  const collectedDryBags = completedBookingsList.reduce(
    (sum, b) => sum + (Number(b.dryBags) || 0),
    0
  );
  const totalWetBags = bookings.reduce((sum, b) => sum + (Number(b.wetBags) || 0), 0);
  const totalDryBags = bookings.reduce((sum, b) => sum + (Number(b.dryBags) || 0), 0);

  const sortedBookingDates = bookings
    .map((b) => b.pickupDate || (b.createdAt ? b.createdAt.slice(0, 10) : ''))
    .filter(Boolean)
    .sort();
  const bookingDateRangeLabel =
    sortedBookingDates.length > 0
      ? `${sortedBookingDates[0]} to ${sortedBookingDates[sortedBookingDates.length - 1]}`
      : 'No booking dates yet';

  // Filter Bookings
  const filteredBookings = bookings.filter((b) => {
    const matchesSearch =
      b.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.demoTransactionId.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'All' ||
      b.status === statusFilter ||
      (statusFilter === 'On the Way' && b.status === 'In Progress') ||
      (statusFilter === 'In Progress' && b.status === 'On the Way') ||
      (statusFilter === 'Collected' && b.status === 'Completed') ||
      (statusFilter === 'Completed' && b.status === 'Collected');
    const matchesWaste =
      wasteFilter === 'All' ||
      (wasteFilter === 'Wet Only' && b.wasteType === 'wet') ||
      (wasteFilter === 'Dry Only' && b.wasteType === 'dry') ||
      (wasteFilter === 'Both' && b.wasteType === 'both');

    return matchesSearch && matchesStatus && matchesWaste;
  });

  // Customer Login Activity Calculations & Formatting
  const totalCustomersCount = customers.length;
  const currentlyOnlineCount = customers.filter((c) => c.status === 'Online').length;
  const currentlyOfflineCount = customers.filter((c) => c.status !== 'Online').length;
  const totalLoginSessionsCount = loginActivity.length;

  const formatActivityDate = (isoString) => {
    if (!isoString) return '—';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatActivityTime = (isoString) => {
    if (!isoString) return '—';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const filteredActivity = loginActivity.filter((item) => {
    const q = activityEmailSearch.trim().toLowerCase();
    const matchedCustomer = customers.find(
      (c) => (c.email || '').toLowerCase() === (item.email || '').toLowerCase()
    );
    const displayName = (matchedCustomer?.name || item.name || '').toLowerCase();
    const matchesQuery =
      !q ||
      (item.email || '').toLowerCase().includes(q) ||
      displayName.includes(q);
    const matchesStatus =
      activityStatusFilter === 'All' || item.status === activityStatusFilter;
    return matchesQuery && matchesStatus;
  });

  const handleConfirmReject = (e) => {
    e.preventDefault();
    if (rejectingBooking) {
      rejectBooking(rejectingBooking.id, rejectionReason);
      setRejectingBooking(null);
    }
  };

  const openCreateDriverModal = () => {
    setEditingDriver(null);
    setDriverForm({
      name: '',
      registrationNumber: '',
      truckNumber: '',
      phone: '',
      zone: 'Ward 12',
      status: 'Active',
    });
    setDriverFormError('');
    setDriverModalOpen(true);
  };

  const openEditDriverModal = (drv) => {
    setEditingDriver(drv);
    setDriverForm({
      name: drv.name,
      registrationNumber: drv.registrationNumber,
      truckNumber: drv.truckNumber,
      phone: drv.phone || '',
      zone: drv.zone || 'Ward 12',
      status: drv.status || 'Active',
    });
    setDriverFormError('');
    setDriverModalOpen(true);
  };

  const handleSaveDriver = async (e) => {
    e.preventDefault();
    setDriverFormError('');
    const result = editingDriver
      ? await updateDriver(editingDriver.id, driverForm)
      : await createDriver(driverForm);

    if (!result.success) {
      setDriverFormError(result.message);
      return;
    }
    setDriverModalOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-[#F0FAF5]">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        {/* Stitch Sticky Top Bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 pl-10 md:pl-0 min-w-0">
            {adminProfile?.profileImage ? (
              <img
                src={adminProfile.profileImage}
                alt={adminProfile.name || 'Admin'}
                className="h-10 w-10 rounded-xl object-cover border border-[#009B68] shrink-0"
              />
            ) : (
              <img
                src={websiteSettings?.logo || '/rbin-logo.png'}
                alt={`${websiteSettings?.siteName || 'Rbin'} Logo`}
                className="h-10 w-10 object-contain bg-white rounded-xl p-1 border border-slate-200 shrink-0"
              />
            )}
            <div className="min-w-0">
              <h1 className="font-headline text-lg sm:text-xl font-semibold text-slate-900 leading-tight truncate">
                Admin Overview
              </h1>
              <p className="hidden sm:block text-xs text-slate-500 truncate">
                Real-time collection, fleet, and verification operations • {adminProfile?.name || currentUser.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/admin/tracking')}
              className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:border-[#009B68] text-slate-800 text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#006B49]" />
              <span className="hidden sm:inline">Export Reports</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-3.5 py-2 bg-[#006B49] hover:bg-[#005237] text-white rounded-lg text-xs font-bold transition hidden sm:inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Customer Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="px-3 py-2 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Clear All Data</span>
            </button>
            <button
              type="button"
              onClick={handleAdminLogout}
              className="px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          {/* 8 Dynamic Statistic Cards (Zero-value ready) */}
          <section aria-label="Municipal key metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-bold text-slate-600">Total Registered Customers</h2>
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#E6F4E9] text-[#006B49]">
                  <Users className="w-5 h-5" />
                </span>
              </div>
              <p className="font-headline text-3xl font-semibold text-slate-900 tabular-nums">
                {totalCustomersCount}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {totalCustomersCount === 0 ? 'No customers registered yet.' : `${currentlyOnlineCount} online now`}
              </p>
            </article>

            <article
              onClick={() => setStatusFilter('All')}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm cursor-pointer hover:border-[#009B68] transition"
            >
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-bold text-slate-600">Total Bookings</h2>
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#E6F4E9] text-[#006B49]">
                  <ClipboardList className="w-5 h-5" />
                </span>
              </div>
              <p className="font-headline text-3xl font-semibold text-slate-900 tabular-nums">
                {totalCount}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {totalCount === 0 ? 'No bookings available yet.' : `${onlyAssignedCount} assigned`}
              </p>
            </article>

            <article
              onClick={() => setStatusFilter('Pending Verification')}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm cursor-pointer hover:border-amber-400 transition"
            >
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-bold text-slate-600">Pending Payment Verification</h2>
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-amber-50 text-amber-600">
                  <Clock className="w-5 h-5" />
                </span>
              </div>
              <p className="font-headline text-3xl font-semibold text-slate-900 tabular-nums">
                {pendingCount}
              </p>
              <p className="text-xs text-slate-500 mt-1">Awaiting payment review</p>
            </article>

            <article
              onClick={() => setStatusFilter('Approved')}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm cursor-pointer hover:border-blue-400 transition"
            >
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-bold text-slate-600">Confirmed Bookings</h2>
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-blue-50 text-blue-600">
                  <CheckCircle2 className="w-5 h-5" />
                </span>
              </div>
              <p className="font-headline text-3xl font-semibold text-slate-900 tabular-nums">
                {approvedCount}
              </p>
              <p className="text-xs text-slate-500 mt-1">Ready for driver assignment</p>
            </article>

            <article
              onClick={() => setStatusFilter('On the Way')}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm cursor-pointer hover:border-cyan-400 transition"
            >
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-bold text-slate-600">Pickups On the Way</h2>
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-cyan-50 text-cyan-700">
                  <Truck className="w-5 h-5" />
                </span>
              </div>
              <p className="font-headline text-3xl font-semibold text-slate-900 tabular-nums">
                {onTheWayCount}
              </p>
              <p className="text-xs text-slate-500 mt-1">Active fleet en route</p>
            </article>

            <article
              onClick={() => setStatusFilter('Collected')}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm cursor-pointer hover:border-[#009B68] transition"
            >
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-bold text-slate-600">Successfully Collected Waste</h2>
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#BFFFDA] text-[#002113]">
                  <CheckCircle2 className="w-5 h-5" />
                </span>
              </div>
              <p className="font-headline text-3xl font-semibold text-slate-900 tabular-nums">
                {completedCount}
              </p>
              <p className="text-xs text-slate-500 mt-1">Confirmed collected pickups</p>
            </article>

            <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-bold text-slate-600">Total Wet Waste Bags</h2>
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#E6F4E9] text-[#009B68]">
                  <Leaf className="w-5 h-5" />
                </span>
              </div>
              <p className="font-headline text-3xl font-semibold text-slate-900 tabular-nums">
                {totalWetBags} <span className="text-sm font-normal text-slate-500">bags</span>
              </p>
              <p className="text-xs text-slate-500 mt-1">{collectedWetBags} bags collected</p>
            </article>

            <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-bold text-slate-600">Total Dry Waste Bags</h2>
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#E6F4E9] text-[#006B49]">
                  <Recycle className="w-5 h-5" />
                </span>
              </div>
              <p className="font-headline text-3xl font-semibold text-slate-900 tabular-nums">
                {totalDryBags} <span className="text-sm font-normal text-slate-500">bags</span>
              </p>
              <p className="text-xs text-slate-500 mt-1">{collectedDryBags} bags collected</p>
            </article>
          </section>

          {/* Waste Collection Analytics + Collection Status Summary */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-headline text-base font-semibold text-slate-900">
                    Waste Collection Analytics
                  </h2>
                  <p className="text-xs text-slate-500">
                    Wet vs. Dry waste bags collected ({bookingDateRangeLabel})
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#009B68]" />
                    Wet Waste
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#B7E36B]" />
                    Dry Waste
                  </span>
                </div>
              </div>

              {collectedWetBags + collectedDryBags === 0 ? (
                <div className="h-48 rounded-lg bg-[#F4FFF5] border border-dashed border-slate-300 flex flex-col items-center justify-center p-6 text-center">
                  <BarChart3 className="w-8 h-8 text-slate-400 mb-1.5" />
                  <p className="text-sm font-bold text-slate-800">No data available to generate reports.</p>
                  <p className="text-xs text-slate-500">
                    Chart data populates automatically as pickups are marked Collected.
                  </p>
                </div>
              ) : (
                <div className="h-48 rounded-lg bg-[#F4FFF5] border border-slate-200 p-5 flex flex-col justify-center gap-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>Wet Waste Collected</span>
                      <span>{collectedWetBags} bags</span>
                    </div>
                    <div className="w-full h-4 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#009B68] rounded-full transition-all"
                        style={{
                          width: `${Math.round(
                            (collectedWetBags / (collectedWetBags + collectedDryBags)) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>Dry Waste Collected</span>
                      <span>{collectedDryBags} bags</span>
                    </div>
                    <div className="w-full h-4 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#B7E36B] rounded-full transition-all"
                        style={{
                          width: `${Math.round(
                            (collectedDryBags / (collectedWetBags + collectedDryBags)) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col gap-3">
              <h2 className="font-headline text-base font-semibold text-slate-900">
                Collection Status Summary
              </h2>
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between p-3 rounded-lg bg-[#F4FFF5] border border-slate-200 text-xs sm:text-sm">
                  <span className="text-slate-700 font-medium">Pending</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{pendingCount}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-[#F4FFF5] border border-slate-200 text-xs sm:text-sm">
                  <span className="text-slate-700 font-medium">Assigned</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{onlyAssignedCount}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-[#F4FFF5] border border-slate-200 text-xs sm:text-sm">
                  <span className="text-slate-700 font-medium">On the Way</span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">{onTheWayCount}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-[#F4FFF5] border border-slate-200 text-xs sm:text-sm">
                  <span className="text-slate-700 font-medium">Collected</span>
                  <span className="font-mono font-bold text-[#006B49] tabular-nums">{completedCount}</span>
                </div>
              </div>
            </div>
          </section>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by Booking ID, Citizen Name, Address, or Demo UTR..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs sm:text-sm pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
          />
        </div>
        {/* Status & Category Selectors */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span className="font-semibold text-slate-600">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">All Statuses</option>
              <option value="Pending Verification">Pending Verification</option>
              <option value="Approved">Approved</option>
              <option value="Assigned">Assigned</option>
              <option value="On the Way">On the Way</option>
              <option value="Collected">Collected</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-semibold text-slate-600">Waste:</span>
            <select
              value={wasteFilter}
              onChange={(e) => setWasteFilter(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">All Categories</option>
              <option value="Wet Only">Wet Waste Only</option>
              <option value="Dry Only">Dry Waste Only</option>
              <option value="Both">Both (Wet + Dry)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bookings Management Table */}
      <div id="bookings-section" className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Customer Bookings Queue ({filteredBookings.length})
          </h2>
          <span className="text-xs text-slate-500">
            Review demo payments, approve requests, and dispatch trucks
          </span>
        </div>
        {filteredBookings.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-sm">
            {statusFilter === 'Pending Verification' || location.pathname === '/admin/payments'
              ? 'No payment records available.'
              : 'No bookings available yet.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-bold">
                <tr>
                  <th className="py-3 px-4">Booking ID</th>
                  <th className="py-3 px-4">Customer Details</th>
                  <th className="py-3 px-4">Pickup Address</th>
                  <th className="py-3 px-4">Waste Bags</th>
                  <th className="py-3 px-4">Demo Payment & UTR</th>
                  <th className="py-3 px-4">Status & Fleet</th>
                  <th className="py-3 px-4 text-right">Municipal Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/80 transition">
                    {/* Booking ID */}
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      <div>
                        <span>{b.id}</span>
                        <p className="text-[10px] text-slate-500 font-sans font-medium mt-0.5">
                          Pickup: {b.pickupDate} ({b.pickupTime})
                        </p>
                        <p className="text-[10px] text-slate-400 font-sans font-normal">
                          Created: {formatActivityDate(b.createdAt)} {formatActivityTime(b.createdAt)}
                        </p>
                      </div>
                    </td>
                    {/* Customer */}
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-900">{b.customerName}</p>
                      {b.customerEmail && (
                        <p className="text-slate-500 text-[11px]">{b.customerEmail}</p>
                      )}
                      <p className="text-slate-500 text-[11px]">{b.customerPhone}</p>
                    </td>
                    {/* Address */}
                    <td className="py-3.5 px-4 max-w-[200px]">
                      <p className="font-medium text-slate-800 line-clamp-2" title={b.address}>
                        {b.address}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{b.area}</p>
                    </td>
                    {/* Bags */}
                    <td className="py-3.5 px-4">
                      <div className="space-y-0.5">
                        {b.wetBags > 0 && (
                          <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 mr-1">
                            {b.wetBags} Wet Bags
                          </span>
                        )}
                        {b.dryBags > 0 && (
                          <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">
                            {b.dryBags} Dry Bags
                          </span>
                        )}
                        <p className="text-[10px] text-slate-500 font-semibold mt-0.5">
                          Fee: {formatINR(b.totalCharge)}
                        </p>
                      </div>
                    </td>
                    {/* Demo Payment */}
                    <td className="py-3.5 px-4">
                      <div className="space-y-1">
                        <span className="font-mono text-[11px] font-bold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                          {b.demoTransactionId}
                        </span>
                        <p className="text-[10px] font-medium text-emerald-700">
                          {b.paymentStatus}
                        </p>
                      </div>
                    </td>
                    {/* Status & Assigned Fleet */}
                    <td className="py-3.5 px-4">
                      <div className="space-y-1.5">
                        <StatusBadge status={b.status} />
                        {b.assignedTruck && (
                          <p className="text-[10px] text-indigo-700 font-semibold truncate max-w-[150px]" title={b.assignedTruck}>
                            🚚 {b.assignedTruck}
                          </p>
                        )}
                      </div>
                    </td>
                    {/* Action Buttons */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Pending Verification -> Verify & Approve */}
                        {b.status === 'Pending Verification' && (
                          <>
                            <button
                              onClick={() => approveBooking(b.id)}
                              title="Verify Demo Payment & Approve Booking"
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition cursor-pointer flex items-center gap-1 shadow-xs"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Verify & Approve</span>
                            </button>
                            <button
                              onClick={() => {
                                setRejectingBooking(b);
                                setRejectionReason('Demo payment reference invalid or incomplete address.');
                              }}
                              title="Reject Booking"
                              className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold rounded-lg transition cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                        {/* Approved -> Assign Truck */}
                        {b.status === 'Approved' && (
                          <button
                            onClick={() => setAssigningBooking(b)}
                            className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition cursor-pointer flex items-center gap-1 shadow-xs"
                          >
                            <Truck className="w-3.5 h-3.5" />
                            <span>Assign Truck</span>
                          </button>
                        )}
                        {/* Assigned -> Start Collection (On the Way) */}
                        {b.status === 'Assigned' && (
                          <button
                            onClick={() => updatePickupStatus(b.id, 'On the Way')}
                            className="px-2.5 py-1 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-lg transition cursor-pointer flex items-center gap-1 shadow-xs"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Start Collection</span>
                          </button>
                        )}
                        {/* On the Way / In Progress -> Collected */}
                        {(b.status === 'In Progress' || b.status === 'On the Way') && (
                          <button
                            onClick={() => updatePickupStatus(b.id, 'Collected')}
                            className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg transition cursor-pointer flex items-center gap-1 shadow-xs"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Mark Collected</span>
                          </button>
                        )}
                        {/* View Details Drawer */}
                        <button
                          onClick={() => setViewingBooking(b)}
                          title="View Full Booking Details"
                          className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Registered Customers Section */}
      <section id="customers-section" className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Registered Customers ({customers.length})
            </h2>
            <p className="text-xs text-slate-500">
              Live customer directory synced from citizen registrations and profile updates
            </p>
          </div>
        </div>
        {customers.length === 0 ? (
          <div className="p-10 text-center text-slate-500 text-sm">
            No customers registered yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px] font-bold">
                <tr>
                  <th className="py-3 px-4">Customer Name</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4">Address</th>
                  <th className="py-3 px-4">Registered</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {customers.map((c) => (
                  <tr key={c.id || c.email} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-bold text-slate-900">{c.name}</td>
                    <td className="py-3 px-4 text-slate-600">{c.email}</td>
                    <td className="py-3 px-4 text-slate-600">{c.phone || '—'}</td>
                    <td className="py-3 px-4 text-slate-600 max-w-[220px] truncate" title={c.address || ''}>
                      {c.address || 'Not set'}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {formatActivityDate(c.registeredAt || c.createdAt || c.lastLogin)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          c.status === 'Online'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {c.status === 'Online' ? 'Online' : 'Offline'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Customer Login Activity Section */}
      <section id="activity-section" className="bg-white border border-slate-200 rounded-3xl shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-200 bg-gradient-to-r from-emerald-50/70 via-white to-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
              <Users className="w-3.5 h-3.5 text-emerald-700" />
              <span>Real-Time Session Tracking</span>
            </div>
            <h2 className="text-xl font-black text-slate-900">Customer Login Activity</h2>
            <p className="text-xs text-slate-500">
              Live customer login and logout history recorded automatically using browser timestamps.
            </p>
          </div>
        </div>
        {/* Summary Cards */}
        <div className="p-6 grid grid-cols-2 lg:grid-cols-4 gap-4 border-b border-slate-100 bg-slate-50/40">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-500">Total Customers</p>
              <Users className="w-4 h-4 text-slate-400" />
            </div>
            <p className="text-2xl font-black text-slate-900 mt-1">{totalCustomersCount}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Registered accounts</p>
          </div>
          <div className="bg-white border border-emerald-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-emerald-700">Currently Online</p>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            </div>
            <p className="text-2xl font-black text-emerald-600 mt-1">{currentlyOnlineCount}</p>
            <p className="text-[11px] text-emerald-700/80 mt-0.5">Active customers</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-600">Currently Offline</p>
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300"></span>
            </div>
            <p className="text-2xl font-black text-slate-700 mt-1">{currentlyOfflineCount}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Signed out accounts</p>
          </div>
          <div className="bg-white border border-emerald-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-emerald-800">Total Login Sessions</p>
              <LogIn className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-black text-emerald-700 mt-1">{totalLoginSessionsCount}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Recorded login events</p>
          </div>
        </div>
        {/* Search & Filter Bar */}
        <div className="p-4 sm:px-6 border-b border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search activity by customer name or email..."
              value={activityEmailSearch}
              onChange={(e) => setActivityEmailSearch(e.target.value)}
              className="w-full text-xs sm:text-sm pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
            />
          </div>
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-semibold self-start sm:self-auto">
            {['All', 'Online', 'Offline'].map((statusOpt) => (
              <button
                key={statusOpt}
                type="button"
                onClick={() => setActivityStatusFilter(statusOpt)}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  activityStatusFilter === statusOpt
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {statusOpt}
              </button>
            ))}
          </div>
        </div>
        {/* Activity Table */}
        {filteredActivity.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <div className="w-11 h-11 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <LogOut className="w-5 h-5" />
            </div>
            <p className="text-sm font-bold text-slate-800">No login activity available.</p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              When a customer signs in or signs out on the Customer Login page, their email and login/logout timestamps will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-3.5">Customer Name</th>
                  <th className="px-6 py-3.5">Email Address</th>
                  <th className="px-6 py-3.5">Registration Date</th>
                  <th className="px-6 py-3.5">Last Login</th>
                  <th className="px-6 py-3.5">Last Logout</th>
                  <th className="px-6 py-3.5">Current Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {filteredActivity.map((session) => {
                  const matchedCustomer = customers.find(
                    (c) => (c.email || '').toLowerCase() === (session.email || '').toLowerCase()
                  );
                  const displayName = matchedCustomer?.name || session.name || '—';
                  const regDate = matchedCustomer?.registeredAt || session.registeredAt;
                  return (
                    <tr key={session.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-6 py-3.5 font-bold text-slate-900">{displayName}</td>
                      <td className="px-6 py-3.5 font-medium text-slate-700">{session.email}</td>
                      <td className="px-6 py-3.5 text-slate-600">
                        {formatActivityDate(regDate)}
                      </td>
                      <td className="px-6 py-3.5 text-slate-700">
                        <span className="font-medium">{formatActivityDate(session.loginTimestamp)}</span>
                        <span className="text-xs text-slate-500 ml-1.5">
                          {formatActivityTime(session.loginTimestamp)}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-slate-600">
                        {session.logoutTimestamp ? (
                          <>
                            <span className="font-medium">{formatActivityDate(session.logoutTimestamp)}</span>
                            <span className="text-xs text-slate-500 ml-1.5">
                              {formatActivityTime(session.logoutTimestamp)}
                            </span>
                          </>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-6 py-3.5">
                        {session.status === 'Online' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                            Online
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                            Offline
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Municipal Drivers Management Section */}
      <section
        id="drivers-section"
        className="bg-white border border-slate-200 rounded-3xl shadow-xs overflow-hidden"
      >
        <div className="p-6 border-b border-slate-200 bg-gradient-to-r from-emerald-50/70 via-white to-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
              <Truck className="w-3.5 h-3.5 text-emerald-700" />
              <span>Admin-Managed Fleet Drivers</span>
            </div>
            <h2 className="text-xl font-black text-slate-900">
              Municipal Drivers ({drivers.length})
            </h2>
            <p className="text-xs text-slate-500">
              Manage municipal fleet drivers and truck registration numbers for booking assignments.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateDriverModal}
            className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add Driver</span>
          </button>
        </div>

        {drivers.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <div className="w-11 h-11 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <Truck className="w-5 h-5" />
            </div>
            <p className="text-sm font-bold text-slate-800">No drivers registered yet.</p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              No vehicles registered yet. Click Add Driver to create an authorized municipal driver and vehicle record.
            </p>
          </div>
        ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-6 py-3.5">Driver Name</th>
                <th className="px-6 py-3.5">Municipal Reg. No</th>
                <th className="px-6 py-3.5">Assigned Truck</th>
                <th className="px-6 py-3.5">Zone / Phone</th>
                <th className="px-6 py-3.5">Account Status</th>
                <th className="px-6 py-3.5 text-right">Admin Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {drivers.map((drv) => (
                <tr key={drv.id} className="hover:bg-slate-50/70 transition">
                  <td className="px-6 py-3.5 font-bold text-slate-900">{drv.name}</td>
                  <td className="px-6 py-3.5">
                    <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      {drv.registrationNumber}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-slate-700 font-medium">{drv.truckNumber}</td>
                  <td className="px-6 py-3.5 text-xs text-slate-600">
                    <p>{drv.zone || 'Assigned Zone'}</p>
                    {drv.phone && <p className="text-slate-400">{drv.phone}</p>}
                  </td>
                  <td className="px-6 py-3.5">
                    {drv.status === 'Active' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                        Inactive
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEditDriverModal(drv)}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleDriverStatus(drv.id)}
                        className={`px-2.5 py-1.5 text-xs font-bold rounded-lg transition inline-flex items-center gap-1 cursor-pointer ${
                          drv.status === 'Active'
                            ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" />
                        <span>{drv.status === 'Active' ? 'Deactivate' : 'Activate'}</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
      </section>

      {/* Create / Edit Driver Modal */}
      {driverModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-emerald-800 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-emerald-200" />
                <h3 className="font-bold text-base">
                  {editingDriver ? 'Edit Municipal Driver' : 'Add Municipal Driver'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDriverModalOpen(false)}
                className="p-1 text-emerald-200 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveDriver} className="p-6 space-y-4">
              {driverFormError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{driverFormError}</span>
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Driver Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter driver full name"
                  value={driverForm.name}
                  onChange={(e) => setDriverForm({ ...driverForm, name: e.target.value })}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Municipal Registration Number
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 240410200022"
                  value={driverForm.registrationNumber}
                  onChange={(e) =>
                    setDriverForm({ ...driverForm, registrationNumber: e.target.value })
                  }
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Assigned Truck Number
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter truck registration number"
                  value={driverForm.truckNumber}
                  onChange={(e) => setDriverForm({ ...driverForm, truckNumber: e.target.value })}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Mobile Number
                  </label>
                  <input
                    type="text"
                    placeholder="Enter mobile number"
                    value={driverForm.phone}
                    onChange={(e) => setDriverForm({ ...driverForm, phone: e.target.value })}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Account Status
                  </label>
                  <select
                    value={driverForm.status}
                    onChange={(e) => setDriverForm({ ...driverForm, status: e.target.value })}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-semibold"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDriverModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg shadow-sm cursor-pointer"
                >
                  {editingDriver ? 'Save Driver Changes' : 'Create Driver'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Truck Modal */}
      {assigningBooking && (
        <AssignTruckModal
          booking={assigningBooking}
          onClose={() => setAssigningBooking(null)}
        />
      )}

      {/* Reject Booking Reason Modal */}
      {rejectingBooking && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-rose-700 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                <h3 className="font-bold text-base">Reject Booking #{rejectingBooking.id}</h3>
              </div>
              <button
                onClick={() => setRejectingBooking(null)}
                className="p-1 text-rose-200 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleConfirmReject} className="p-6 space-y-4">
              <p className="text-xs text-slate-600">
                Please provide the reason for rejecting customer {rejectingBooking.customerName}'s pickup request:
              </p>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Rejection Reason
                </label>
                <textarea
                  required
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="w-full text-xs p-3 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500 font-medium"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectingBooking(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-lg shadow-sm"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Full Booking Details Modal */}
      {viewingBooking && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div>
                <span className="text-xs font-mono font-bold text-emerald-400">
                  BOOKING DOSSIER #{viewingBooking.id}
                </span>
                <h3 className="font-bold text-base text-white">Municipal Dispatch Record</h3>
              </div>
              <button
                onClick={() => setViewingBooking(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs text-slate-700">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div>
                  <p className="text-slate-400">Current Status</p>
                  <div className="mt-1">
                    <StatusBadge status={viewingBooking.status} />
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-slate-400">Total Charge</p>
                  <p className="text-lg font-black text-slate-900">{formatINR(viewingBooking.totalCharge)}</p>
                </div>
              </div>
              {/* Citizen Details */}
              <div className="bg-slate-50 rounded-xl p-3.5 space-y-1.5">
                <p className="font-bold text-slate-800 text-[11px] uppercase tracking-wider">Citizen Information</p>
                <p><strong>Name:</strong> {viewingBooking.customerName}</p>
                <p><strong>Phone:</strong> {viewingBooking.customerPhone}</p>
                <p><strong>Email:</strong> {viewingBooking.customerEmail}</p>
                <p><strong>Address:</strong> {viewingBooking.address}</p>
                <p><strong>Ward / Area:</strong> {viewingBooking.area} (PIN: {viewingBooking.pincode})</p>
              </div>
              {/* Waste Details */}
              <div className="bg-slate-50 rounded-xl p-3.5 space-y-1.5">
                <p className="font-bold text-slate-800 text-[11px] uppercase tracking-wider">Waste Quantities & Scheduled Slot</p>
                <p><strong>Wet Waste (Gila):</strong> {viewingBooking.wetBags} bags ({formatINR(viewingBooking.wetCharge)})</p>
                <p><strong>Dry Waste (Sukha):</strong> {viewingBooking.dryBags} bags ({formatINR(viewingBooking.dryCharge)})</p>
                <p><strong>Pickup Slot:</strong> {viewingBooking.pickupDate} ({viewingBooking.pickupTime})</p>
                <p><strong>Created At:</strong> {formatActivityDate(viewingBooking.createdAt)} {formatActivityTime(viewingBooking.createdAt)}</p>
                {viewingBooking.collectedAt && (
                  <p><strong>Collected At:</strong> {formatActivityDate(viewingBooking.collectedAt)} {formatActivityTime(viewingBooking.collectedAt)}</p>
                )}
                {viewingBooking.instructions && (
                  <p><strong>Instructions:</strong> {viewingBooking.instructions}</p>
                )}
              </div>
              {/* Payment & Verification */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 space-y-1 text-emerald-900">
                <p className="font-bold text-[11px] uppercase tracking-wider text-emerald-800">Demo Payment Verification</p>
                <p><strong>Transaction ID (UTR):</strong> <code className="bg-white px-1 py-0.5 rounded font-mono font-bold">{viewingBooking.demoTransactionId}</code></p>
                <p><strong>Payment Status:</strong> {viewingBooking.paymentStatus}</p>
              </div>
              {/* Email Notification Status */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1.5">
                <p className="font-bold text-slate-800 text-[11px] uppercase tracking-wider">Email Notification Status</p>
                <div className="flex items-center justify-between gap-2">
                  <span><strong>Booking Confirmation:</strong> {viewingBooking.bookingEmailStatus || 'pending'}</span>
                  {(viewingBooking.bookingEmailStatus === 'failed' || viewingBooking.bookingEmailStatus === 'not_configured') && (
                    <button
                      type="button"
                      onClick={() => retryBookingEmail(viewingBooking.id, 'booking')}
                      className="text-[11px] font-bold text-[#006B49] hover:underline cursor-pointer"
                    >
                      Retry
                    </button>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span><strong>Admin Approval Email:</strong> {viewingBooking.approvalEmailStatus || 'pending'}</span>
                  {(viewingBooking.approvalEmailStatus === 'failed' || viewingBooking.approvalEmailStatus === 'not_configured') && viewingBooking.status !== 'Pending Verification' && viewingBooking.status !== 'Rejected' && (
                    <button
                      type="button"
                      onClick={() => retryBookingEmail(viewingBooking.id, 'approval')}
                      className="text-[11px] font-bold text-[#006B49] hover:underline cursor-pointer"
                    >
                      Retry
                    </button>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span><strong>Collection Email:</strong> {viewingBooking.collectionEmailStatus || 'pending'}</span>
                  {(viewingBooking.collectionEmailStatus === 'failed' || viewingBooking.collectionEmailStatus === 'not_configured') && viewingBooking.status === 'Collected' && (
                    <button
                      type="button"
                      onClick={() => retryBookingEmail(viewingBooking.id, 'collection')}
                      className="text-[11px] font-bold text-[#006B49] hover:underline cursor-pointer"
                    >
                      Retry
                    </button>
                  )}
                </div>
              </div>
              {/* Assigned Vehicle */}
              {viewingBooking.assignedTruck && (
                <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3.5 space-y-1 text-indigo-900">
                  <p className="font-bold text-[11px] uppercase tracking-wider text-indigo-800">Assigned Fleet</p>
                  <p><strong>Truck:</strong> {viewingBooking.assignedTruck}</p>
                  <p><strong>Staff Crew:</strong> {viewingBooking.assignedStaff}</p>
                </div>
              )}
              <button
                onClick={() => setViewingBooking(null)}
                className="w-full py-2.5 bg-slate-900 text-white font-bold rounded-xl"
              >
                Close Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Clear All Portal Data Modal */}
      {confirmClearAll && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">Clear All Portal Data?</h3>
                <p className="text-xs text-slate-500">
                  This will remove all bookings, registered customers, drivers, and login activity from this browser so all counts reset to 0.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  clearAllPortalData();
                  setConfirmClearAll(false);
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                Yes, Reset Everything to 0
              </button>
            </div>
          </div>
        </div>
      )}
        </div>
      </div>
    </div>
  );
};
