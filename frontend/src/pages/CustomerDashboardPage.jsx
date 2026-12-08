import React, { useState, useEffect } from 'react';
import { CustomerSidebar } from '../components/CustomerSidebar';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  Truck,
  Leaf,
  Recycle,
  Calendar,
  ArrowRight,
  Trash2,
  FileText,
  X,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';
import { formatINR } from '../utils/currency';

export const CustomerDashboardPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, bookings, PRICING } = useApp();

  const view = new URLSearchParams(location.search).get('view');
  const isBookingsView = view === 'bookings' || view === 'history';

  // Filter bookings strictly for this logged-in customer
  const customerBookings = bookings.filter(
    (b) =>
      currentUser?.email &&
      (b.customerEmail || '').toLowerCase() === currentUser.email.toLowerCase()
  );

  const [activeTab, setActiveTab] = useState('all'); // 'all', 'active', 'completed'
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  useEffect(() => {
    if (view === 'history') {
      setActiveTab('completed');
    } else if (view === 'bookings') {
      setActiveTab('all');
    }
  }, [view]);

  // Derived Metrics (used in My Bookings / Pickup History views)
  const activeBookings = customerBookings.filter((b) =>
    ['Pending Verification', 'Approved', 'Assigned', 'In Progress', 'On the Way'].includes(b.status)
  );
  const completedBookings = customerBookings.filter((b) =>
    ['Completed', 'Collected'].includes(b.status)
  );
  const totalBags = customerBookings.reduce(
    (sum, b) => sum + (b.wetBags || 0) + (b.dryBags || 0),
    0
  );

  const filteredList = customerBookings.filter((b) => {
    if (activeTab === 'active') {
      return ['Pending Verification', 'Approved', 'Assigned', 'In Progress', 'On the Way'].includes(
        b.status
      );
    }
    if (activeTab === 'completed') {
      return ['Completed', 'Collected'].includes(b.status);
    }
    return true;
  });

  return (
    <div className="flex min-h-screen bg-[#F0FAF5]">
      <CustomerSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        {!isBookingsView ? (
          /* Customer Dashboard Overview (First Reference Design) */
          <div className="space-y-12 pb-14 bg-white">
            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-b from-emerald-900 via-emerald-800 to-emerald-900 text-white pt-14 pb-16 px-4 sm:px-6 lg:px-8">
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
              <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl"></div>
              <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-green-500/20 rounded-full blur-3xl"></div>

              <div className="relative max-w-5xl mx-auto text-center space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-700/60 border border-emerald-500/40 text-emerald-200 text-xs font-semibold backdrop-blur-xs">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Official Municipal Door-to-Door Waste Collection Portal</span>
                </div>

                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
                  Clean City, Clean Neighborhoods with{' '}
                  <span className="text-emerald-300 underline decoration-emerald-400">Rbin</span>
                </h1>

                <p className="max-w-2xl mx-auto text-sm sm:text-lg text-emerald-100 font-normal leading-relaxed">
                  Book scheduled municipal collection for{' '}
                  <strong className="text-white font-semibold">Wet Waste (Gila Kachra)</strong> and{' '}
                  <strong className="text-white font-semibold">Dry Waste (Sukha Kachra)</strong>. Transparent pricing, verified demo payments, and municipal truck dispatch.
                </p>

                {/* Action CTAs */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigate('/book');
                      window.scrollTo(0, 0);
                    }}
                    className="w-full sm:w-auto px-8 py-3.5 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-base rounded-xl shadow-lg shadow-emerald-400/20 transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Trash2 className="w-5 h-5 text-slate-950" />
                    <span>Book Garbage Pickup</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      navigate('/dashboard?view=bookings');
                      window.scrollTo(0, 0);
                    }}
                    className="w-full sm:w-auto px-6 py-3.5 bg-emerald-800/80 hover:bg-emerald-700/80 text-white border border-emerald-500/50 font-semibold text-base rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Clock className="w-4 h-4 text-emerald-300" />
                    <span>View Booking Status</span>
                  </button>
                </div>

                {/* Pricing Highlights Ribbon */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-8 text-left">
                  <div className="bg-emerald-800/40 border border-emerald-600/30 rounded-xl p-3.5 backdrop-blur-xs">
                    <p className="text-xs text-emerald-200">Base Pickup Fee</p>
                    <p className="text-2xl font-black text-white">{formatINR(PRICING.baseFee)}</p>
                    <p className="text-[11px] text-emerald-300">Per doorstep visit</p>
                  </div>
                  <div className="bg-emerald-800/40 border border-emerald-600/30 rounded-xl p-3.5 backdrop-blur-xs">
                    <p className="text-xs text-emerald-200">Wet Waste Rate</p>
                    <p className="text-2xl font-black text-white">{formatINR(PRICING.wetBagRate)}</p>
                    <p className="text-[11px] text-emerald-300">Per standard bag</p>
                  </div>
                  <div className="bg-emerald-800/40 border border-emerald-600/30 rounded-xl p-3.5 backdrop-blur-xs">
                    <p className="text-xs text-emerald-200">Dry Waste Rate</p>
                    <p className="text-2xl font-black text-white">{formatINR(PRICING.dryBagRate)}</p>
                    <p className="text-[11px] text-emerald-300">Per recyclable bag</p>
                  </div>
                  <div className="bg-emerald-800/40 border border-emerald-600/30 rounded-xl p-3.5 backdrop-blur-xs">
                    <p className="text-xs text-emerald-200">Doorstep Trucks</p>
                    <p className="text-2xl font-black text-white">100%</p>
                    <p className="text-[11px] text-emerald-300">Municipal fleet</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Public Warning Alert Banner */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-amber-200/70 text-amber-900 rounded-xl shrink-0 mt-1">
                    <AlertTriangle className="w-7 h-7 text-amber-700" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-black uppercase tracking-wider bg-amber-200 text-amber-900 px-2 py-0.5 rounded">
                        Municipal Warning Notice
                      </span>
                      <span className="text-xs font-semibold text-amber-800">
                        Solid Waste Management Rules
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 mt-1">
                      Strict Prohibition Against Dumping Garbage in Public Places &amp; Rivers
                    </h2>
                    <p className="text-sm text-slate-700 mt-0.5 leading-relaxed max-w-2xl">
                      Dumping waste along roadsides, open plots, or water bodies violates municipal regulations and carries severe penalties up to {formatINR(5000)}. Book verified doorstep pickup through Rbin instead.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigate('/notice');
                    window.scrollTo(0, 0);
                  }}
                  className="shrink-0 px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm rounded-xl transition shadow-sm cursor-pointer whitespace-nowrap"
                >
                  Read Legal Notice &amp; Rules →
                </button>
              </div>
            </section>

            {/* Waste Segregation Guide */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
                <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  Source Segregation
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  Wet Waste &amp; Dry Waste Categorization
                </h2>
                <p className="text-slate-600 text-sm">
                  Please segregate your garbage at home before handing it over to municipal collectors.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                {/* Wet Waste Card */}
                <div className="bg-white border-2 border-emerald-300 rounded-2xl p-6 shadow-sm hover:shadow-md transition">
                  <div className="flex items-center justify-between pb-4 border-b border-emerald-100">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700">
                        <Leaf className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-slate-900">Wet Waste (गीला कचरा)</h3>
                        <p className="text-xs text-emerald-700 font-semibold">Biodegradable &amp; Organic</p>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full">
                      Green Bin
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Organic waste that decomposes naturally. Converted by municipal compost plants into organic fertilizer.
                    </p>
                    <div className="bg-emerald-50/60 rounded-xl p-3.5 space-y-1.5 text-xs text-slate-700">
                      <p className="font-bold text-emerald-900">Accepted Items:</p>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-slate-700">
                        <li className="flex items-center gap-1.5">✓ Kitchen vegetable scraps</li>
                        <li className="flex items-center gap-1.5">✓ Fruit peels &amp; seeds</li>
                        <li className="flex items-center gap-1.5">✓ Leftover cooked food</li>
                        <li className="flex items-center gap-1.5">✓ Tea leaves &amp; coffee grounds</li>
                        <li className="flex items-center gap-1.5">✓ Egg shells &amp; garden leaves</li>
                        <li className="flex items-center gap-1.5">✓ Biodegradable tissues</li>
                      </ul>
                    </div>
                    <div className="pt-2 flex items-center justify-between text-xs font-semibold text-emerald-800">
                      <span>Disposal Fee:</span>
                      <span className="text-sm font-bold">{formatINR(PRICING.wetBagRate)} / bag</span>
                    </div>
                  </div>
                </div>

                {/* Dry Waste Card */}
                <div className="bg-white border-2 border-blue-300 rounded-2xl p-6 shadow-sm hover:shadow-md transition">
                  <div className="flex items-center justify-between pb-4 border-b border-blue-100">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700">
                        <Recycle className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-slate-900">Dry Waste (सूखा कचरा)</h3>
                        <p className="text-xs text-blue-700 font-semibold">Recyclable &amp; Non-Biodegradable</p>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-bold rounded-full">
                      Blue Bin
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Non-biodegradable, clean recyclable material sent to municipal material recovery facilities (MRF).
                    </p>
                    <div className="bg-blue-50/60 rounded-xl p-3.5 space-y-1.5 text-xs text-slate-700">
                      <p className="font-bold text-blue-900">Accepted Items:</p>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-slate-700">
                        <li className="flex items-center gap-1.5">✓ Cardboard boxes &amp; cartons</li>
                        <li className="flex items-center gap-1.5">✓ Newspapers, books &amp; paper</li>
                        <li className="flex items-center gap-1.5">✓ Plastic bottles &amp; containers</li>
                        <li className="flex items-center gap-1.5">✓ Metal cans &amp; foil wrappers</li>
                        <li className="flex items-center gap-1.5">✓ Glass bottles &amp; jars</li>
                        <li className="flex items-center gap-1.5">✓ Dry packaging materials</li>
                      </ul>
                    </div>
                    <div className="pt-2 flex items-center justify-between text-xs font-semibold text-blue-800">
                      <span>Disposal Fee:</span>
                      <span className="text-sm font-bold">{formatINR(PRICING.dryBagRate)} / bag</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* How It Works (4 Steps) */}
            <section className="bg-slate-100/80 py-14 px-4 sm:px-6 lg:px-8 border-y border-slate-200">
              <div className="max-w-7xl mx-auto">
                <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
                  <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest bg-white px-3 py-1 rounded-full border border-slate-200">
                    Simple 4-Step Process
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                    How Rbin Waste Pickup Works
                  </h2>
                  <p className="text-slate-600 text-sm">
                    Citizen-friendly, transparent, and verified door-to-door waste management.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 font-black text-lg flex items-center justify-center mb-4">
                      1
                    </div>
                    <h3 className="font-bold text-base text-slate-900 mb-1">Select Bags &amp; Slot</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Choose Wet Waste, Dry Waste, or both. Specify bag quantities, address, and preferred time slot.
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 font-black text-lg flex items-center justify-center mb-4">
                      2
                    </div>
                    <h3 className="font-bold text-base text-slate-900 mb-1">Demo QR Payment</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Pay the nominal collection charge via simulated Demo UPI QR and submit your demo reference ID.
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 font-black text-lg flex items-center justify-center mb-4">
                      3
                    </div>
                    <h3 className="font-bold text-base text-slate-900 mb-1">Admin Verification</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Municipal administrators verify the demo payment and approve the booking for vehicle dispatch.
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 font-black text-lg flex items-center justify-center mb-4">
                      4
                    </div>
                    <h3 className="font-bold text-base text-slate-900 mb-1">Doorstep Pickup</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Assigned municipal truck and staff arrive at your address to collect the bags for proper eco-processing.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Ready to Book CTA Card */}
            <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="bg-emerald-700 text-white rounded-3xl p-8 sm:p-10 text-center shadow-xl shadow-emerald-700/20 space-y-4">
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Ready to book your doorstep waste collection?
                </h2>
                <p className="text-emerald-100 max-w-xl mx-auto text-sm leading-relaxed">
                  Keep your premises clean and help our municipality maintain clean roads, clean drains, and clean waterways.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigate('/book');
                      window.scrollTo(0, 0);
                    }}
                    className="px-8 py-3 bg-white text-emerald-900 hover:bg-emerald-50 font-extrabold text-sm rounded-xl shadow-md transition cursor-pointer"
                  >
                    Start Booking Now →
                  </button>
                </div>
              </div>
            </section>
          </div>
        ) : (
          /* My Bookings & Pickup History Views (Preserved) */
          <>
            <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
              <div className="pl-10 md:pl-0 min-w-0">
                <h1 className="font-headline text-xl font-semibold text-slate-900 leading-tight">
                  {view === 'history' ? 'Pickup History' : 'My Bookings'}
                </h1>
                <p className="hidden sm:block text-xs text-slate-500">
                  Track your household waste collection requests and receipts
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigate('/book');
                  window.scrollTo(0, 0);
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#006B49] hover:bg-[#005237] text-white text-sm font-bold transition cursor-pointer whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-4 h-4" />
                <span>Book Pickup</span>
              </button>
            </header>

            <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
              {/* Quick Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                      Total Pickup Bookings
                    </p>
                    <p className="text-3xl font-black text-slate-900 mt-1">
                      {customerBookings.length}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Lifetime requests placed</p>
                  </div>
                  <div className="w-12 h-12 bg-slate-100 text-slate-700 rounded-2xl flex items-center justify-center">
                    <FileText className="w-6 h-6" />
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center justify-between">
                  <div>
                    <p className="text-xs text-amber-700 font-semibold uppercase tracking-wider">
                      Active / Scheduled
                    </p>
                    <p className="text-3xl font-black text-amber-600 mt-1">
                      {activeBookings.length}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Pending or assigned trucks</p>
                  </div>
                  <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
                    <Clock className="w-6 h-6" />
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center justify-between">
                  <div>
                    <p className="text-xs text-emerald-700 font-semibold uppercase tracking-wider">
                      Total Waste Bags Disposed
                    </p>
                    <p className="text-3xl font-black text-emerald-600 mt-1">{totalBags} Bags</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Eco-processed safely</p>
                  </div>
                  <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                </div>
              </div>

              {/* Bookings Section */}
              <div
                id="customer-bookings"
                className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
              >
                {/* Header & Tabs */}
                <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Your Garbage Pickup History &amp; Status
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Live status tracking from pending demo payment verification to municipal collection.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-semibold self-start sm:self-auto">
                    <button
                      onClick={() => setActiveTab('all')}
                      className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                        activeTab === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      All ({customerBookings.length})
                    </button>
                    <button
                      onClick={() => setActiveTab('active')}
                      className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                        activeTab === 'active'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      Active ({activeBookings.length})
                    </button>
                    <button
                      onClick={() => setActiveTab('completed')}
                      className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                        activeTab === 'completed'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      Completed ({completedBookings.length})
                    </button>
                  </div>
                </div>

                {/* List of Bookings */}
                {filteredList.length === 0 ? (
                  <div className="p-12 text-center space-y-3">
                    <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
                      <Trash2 className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-semibold text-slate-700">
                      No pickup bookings available
                    </p>
                    <p className="text-xs text-slate-500">
                      You have not placed any waste pickup bookings yet.
                    </p>
                    <button
                      onClick={() => {
                        navigate('/book');
                        window.scrollTo(0, 0);
                      }}
                      className="mt-2 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-4 py-2 rounded-xl cursor-pointer"
                    >
                      Book a Pickup Now
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {filteredList.map((booking) => (
                      <div key={booking.id} className="p-6 hover:bg-slate-50/70 transition space-y-4">
                        {/* Row Header */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="font-mono font-bold text-base text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
                              {booking.id}
                            </span>
                            <StatusBadge status={booking.status} />
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500">Fee:</span>
                            <span className="text-sm font-bold text-slate-900">
                              {formatINR(booking.totalCharge)}
                            </span>
                            <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">
                              {booking.demoTransactionId}
                            </span>
                          </div>
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-700">
                          <div className="space-y-1">
                            <span className="text-slate-400 font-medium">
                              Waste Categories &amp; Bags:
                            </span>
                            <div className="flex items-center gap-2">
                              {booking.wetBags > 0 && (
                                <span className="inline-flex items-center gap-1 font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                  <Leaf className="w-3 h-3 text-emerald-600" />
                                  {booking.wetBags} Wet Bags (Gila)
                                </span>
                              )}
                              {booking.dryBags > 0 && (
                                <span className="inline-flex items-center gap-1 font-semibold text-blue-800 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                                  <Recycle className="w-3 h-3 text-blue-600" />
                                  {booking.dryBags} Dry Bags (Sukha)
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="space-y-1">
                            <span className="text-slate-400 font-medium">Pickup Schedule:</span>
                            <p className="font-semibold text-slate-800 flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              {booking.pickupDate} ({booking.pickupTime})
                            </p>
                          </div>

                          <div className="space-y-1">
                            <span className="text-slate-400 font-medium">Pickup Address:</span>
                            <p className="font-medium text-slate-800 truncate" title={booking.address}>
                              {booking.address}
                            </p>
                          </div>
                        </div>

                        {/* Municipal Truck & Crew assignment notice if assigned */}
                        {booking.assignedTruck && (
                          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3 text-xs flex items-center justify-between text-indigo-900">
                            <div className="flex items-center gap-2">
                              <Truck className="w-4 h-4 text-indigo-600 shrink-0" />
                              <span>
                                Assigned Vehicle: <strong>{booking.assignedTruck}</strong> • Crew:{' '}
                                <strong>{booking.assignedStaff}</strong>
                              </span>
                            </div>
                            <span className="text-[11px] bg-indigo-200/70 text-indigo-950 font-bold px-2 py-0.5 rounded">
                              En Route
                            </span>
                          </div>
                        )}

                        {/* Rejection alert if rejected */}
                        {booking.status === 'Rejected' && (
                          <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs text-rose-800 flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                            <div>
                              <p className="font-bold">Booking Not Approved by Municipality</p>
                              <p className="text-rose-700 mt-0.5">
                                {booking.rejectionReason || 'Demo transaction verification failed.'}
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Actions & Stepper Preview */}
                        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100">
                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                            <span>
                              <span className="font-medium">Payment Status:</span>{' '}
                              <span className="font-bold text-slate-800">{booking.paymentStatus}</span>
                            </span>
                            <span>
                              <span className="font-medium">Email Notification:</span>{' '}
                              <span className="font-bold text-slate-800">
                                {booking.status === 'Collected'
                                  ? booking.collectionEmailStatus || 'pending'
                                  : booking.status === 'Approved' || booking.status === 'Assigned' || booking.status === 'On the Way'
                                    ? booking.approvalEmailStatus || 'pending'
                                    : booking.bookingEmailStatus || 'pending'}
                              </span>
                            </span>
                          </div>
                          <button
                            onClick={() => setSelectedReceipt(booking)}
                            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer self-start sm:self-auto"
                          >
                            <span>View Tracking Timeline &amp; Receipt</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Tracking & Receipt Modal */}
              {selectedReceipt && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
                  <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
                    {/* Header */}
                    <div className="bg-slate-900 text-white p-6 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-mono font-bold text-emerald-400">
                          RECEIPT #{selectedReceipt.id}
                        </span>
                        <h3 className="text-lg font-black text-white mt-0.5">
                          Municipal Waste Pickup Tracking
                        </h3>
                      </div>
                      <button
                        onClick={() => setSelectedReceipt(null)}
                        className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
                      {/* Status Header */}
                      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                        <div>
                          <p className="text-xs text-slate-500">Current Status</p>
                          <div className="mt-1">
                            <StatusBadge status={selectedReceipt.status} />
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-slate-500">Total Fee</p>
                          <p className="text-xl font-black text-slate-900">
                            {formatINR(selectedReceipt.totalCharge)}
                          </p>
                        </div>
                      </div>

                      {/* Step-by-Step Progress Bar */}
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
                          Pickup Lifecycle
                        </h4>
                        <div className="space-y-3">
                          {[
                            {
                              label: '1. Booking Placed & Demo Paid',
                              completed: true,
                              subtext: `UTR: ${selectedReceipt.demoTransactionId}`,
                            },
                            {
                              label: '2. Admin Payment Verification',
                              completed:
                                selectedReceipt.status !== 'Pending Verification' &&
                                selectedReceipt.status !== 'Rejected',
                              subtext: selectedReceipt.paymentStatus,
                            },
                            {
                              label: '3. Municipal Vehicle & Crew Assigned',
                              completed: [
                                'Assigned',
                                'In Progress',
                                'On the Way',
                                'Completed',
                                'Collected',
                              ].includes(selectedReceipt.status),
                              subtext:
                                selectedReceipt.assignedTruck || 'Awaiting supervisor assignment',
                            },
                            {
                              label: '4. Waste Collected & Processed',
                              completed: ['Completed', 'Collected'].includes(
                                selectedReceipt.status
                              ),
                              subtext: ['Completed', 'Collected'].includes(selectedReceipt.status)
                                ? 'Successfully transported to recycling/compost plant'
                                : 'Pending doorstep collection',
                            },
                          ].map((step, idx) => (
                            <div key={idx} className="flex items-start gap-3">
                              <div
                                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs ${
                                  step.completed
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-slate-200 text-slate-500'
                                }`}
                              >
                                {step.completed ? '✓' : idx + 1}
                              </div>
                              <div className="text-xs">
                                <p
                                  className={`font-bold ${
                                    step.completed ? 'text-slate-900' : 'text-slate-400'
                                  }`}
                                >
                                  {step.label}
                                </p>
                                <p className="text-slate-500 text-[11px]">{step.subtext}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* History Timeline */}
                      {selectedReceipt.history && selectedReceipt.history.length > 0 && (
                        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                            Activity Log
                          </h4>
                          <div className="space-y-2">
                            {selectedReceipt.history.map((h, i) => (
                              <div
                                key={i}
                                className="text-xs text-slate-600 pb-1.5 border-b border-slate-200 last:border-0 last:pb-0"
                              >
                                <div className="flex justify-between font-semibold text-slate-800">
                                  <span>{h.step}</span>
                                  <span className="text-[10px] text-slate-400">{h.timestamp}</span>
                                </div>
                                {h.note && (
                                  <p className="text-[11px] text-slate-500 mt-0.5">{h.note}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Address & Items Box */}
                      <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs space-y-1.5 text-slate-700">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Citizen Name:</span>
                          <span className="font-semibold text-slate-900">
                            {selectedReceipt.customerName}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Contact:</span>
                          <span className="font-semibold text-slate-900">
                            {selectedReceipt.customerPhone}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Address:</span>
                          <span className="font-medium text-slate-900 text-right max-w-[260px]">
                            {selectedReceipt.address}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Waste Bags:</span>
                          <span className="font-bold text-emerald-800">
                            {selectedReceipt.wetBags} Wet Bags • {selectedReceipt.dryBags} Dry Bags
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => setSelectedReceipt(null)}
                        className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition cursor-pointer"
                      >
                        Close Receipt
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
