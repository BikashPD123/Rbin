import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Trash2,
  Leaf,
  Recycle,
  Calendar,
  Clock,
  MapPin,
  User,
  Phone,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  Sparkles,
  FileText,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CustomerSidebar } from '../components/CustomerSidebar';
import { DemoQRCode } from '../components/DemoQRCode';
import { formatINR } from '../utils/currency';

export const BookPickupPage = () => {
  const navigate = useNavigate();
  const { currentUser, customers, createBooking, PRICING } = useApp();

  const liveCustomer = customers.find(
    (c) =>
      currentUser?.email &&
      (c.email || '').toLowerCase() === currentUser.email.toLowerCase()
  );

  // Date helpers (local YYYY-MM-DD)
  const getLocalDateStr = (dateObj) => {
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const today = new Date();
  const todayStr = getLocalDateStr(today);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultDateStr = getLocalDateStr(tomorrow);

  // Form State (start empty with zero dummy quantities)
  const [wasteType, setWasteType] = useState(''); // '', 'wet', 'dry', or 'both'
  const [wetBags, setWetBags] = useState(0);
  const [dryBags, setDryBags] = useState(0);

  const [customerName, setCustomerName] = useState(
    liveCustomer?.name || currentUser?.name || ''
  );
  const [customerPhone, setCustomerPhone] = useState(
    liveCustomer?.phone || currentUser?.phone || ''
  );
  const customerEmail = liveCustomer?.email || currentUser?.email || '';

  const [address, setAddress] = useState(
    liveCustomer?.address || currentUser?.address || ''
  );
  const [area, setArea] = useState(
    liveCustomer?.area || liveCustomer?.ward || currentUser?.area || ''
  );
  const [pincode, setPincode] = useState(
    liveCustomer?.pincode || currentUser?.pincode || ''
  );

  const [pickupDate, setPickupDate] = useState(defaultDateStr);
  const [pickupTime, setPickupTime] = useState('07:00 AM - 09:00 AM');
  const [instructions, setInstructions] = useState('');

  // Payment Reference & Validation
  const [demoTransactionId, setDemoTransactionId] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState(null);

  // Dynamic Price Calculation
  const activeWetBags = wasteType === 'wet' || wasteType === 'both' ? Math.max(0, wetBags) : 0;
  const activeDryBags = wasteType === 'dry' || wasteType === 'both' ? Math.max(0, dryBags) : 0;
  const hasSelectedBags = activeWetBags > 0 || activeDryBags > 0;
  const wetCost = activeWetBags * PRICING.wetBagRate;
  const dryCost = activeDryBags * PRICING.dryBagRate;
  const municipalFee = hasSelectedBags ? PRICING.baseFee : 0;
  const totalAmount = hasSelectedBags ? wetCost + dryCost + municipalFee : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (activeWetBags === 0 && activeDryBags === 0) {
      setFormError('Please select at least 1 bag of wet or dry waste.');
      return;
    }

    if (
      !customerName.trim() ||
      !customerPhone.trim() ||
      !address.trim() ||
      !area.trim() ||
      !pincode.trim()
    ) {
      setFormError('Please fill in all required pickup address and contact details.');
      return;
    }

    if (!pickupDate || pickupDate < todayStr) {
      setFormError('Please select today or a future pickup date.');
      return;
    }

    if (!demoTransactionId.trim()) {
      setFormError(
        'Please enter or generate a Demo Transaction Reference (UTR) before submitting.'
      );
      return;
    }

    setIsSubmitting(true);
    const result = await createBooking({
      customerId: liveCustomer?.id || currentUser?.id || '',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail,
      wasteType,
      wetBags: activeWetBags,
      dryBags: activeDryBags,
      address: address.trim(),
      area: area.trim(),
      pincode: pincode.trim(),
      pickupDate,
      pickupTime,
      instructions: instructions.trim(),
      totalCharge: totalAmount,
      demoTransactionId: demoTransactionId.trim(),
    });
    setIsSubmitting(false);

    if (!result?.success || !result?.booking) {
      setFormError(result?.message || 'Unable to submit booking. Please try again.');
      return;
    }

    setSubmittedBooking(result.booking);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetForNewBooking = () => {
    setSubmittedBooking(null);
    setWasteType('');
    setWetBags(0);
    setDryBags(0);
    setDemoTransactionId('');
    setInstructions('');
    setFormError('');
  };

  return (
    <div className="flex min-h-screen bg-[#F0FAF5]">
      <CustomerSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <div className="pl-10 md:pl-0 min-w-0">
            <h1 className="font-headline text-xl font-semibold text-slate-900 leading-tight">
              Book Garbage Pickup
            </h1>
            <p className="hidden sm:block text-xs text-slate-500">
              Door-to-Door Municipal Collection • {customerName || 'Citizen'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Overview</span>
          </button>
        </header>

        <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {submittedBooking ? (
            /* Booking Confirmation Card */
            <div className="bg-white border border-emerald-200 rounded-2xl p-8 shadow-sm max-w-2xl mx-auto text-center space-y-6">
              <div className="w-16 h-16 bg-emerald-100 text-[#006B49] rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div className="space-y-2">
                <span className="inline-block text-xs font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1 rounded-full">
                  Pending Payment Verification
                </span>
                <h2 className="font-headline text-2xl font-bold text-slate-900">
                  Booking #{submittedBooking.id} Submitted!
                </h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                  Your pickup request has been recorded. Municipal administrators will verify your demo payment (UTR:{' '}
                  <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-xs font-bold text-slate-800">
                    {submittedBooking.demoTransactionId}
                  </code>
                  ) and assign a collection truck.
                </p>
              </div>

              {/* Booking Summary Box */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-left space-y-2.5 max-w-lg mx-auto">
                <div className="flex justify-between border-b border-slate-200 pb-2">
                  <span className="text-slate-500">Booking ID:</span>
                  <span className="font-mono font-bold text-slate-900">#{submittedBooking.id}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 pb-2">
                  <span className="text-slate-500">Scheduled Date & Slot:</span>
                  <span className="font-semibold text-slate-900">
                    {submittedBooking.pickupDate} ({submittedBooking.pickupTime})
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-200 pb-2 gap-4">
                  <span className="text-slate-500 shrink-0">Pickup Address:</span>
                  <span className="text-slate-900 font-medium text-right">
                    {submittedBooking.address}, {submittedBooking.area} - {submittedBooking.pincode}
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-200 pb-2">
                  <span className="text-slate-500">Waste Bags:</span>
                  <span className="text-[#006B49] font-bold">
                    {submittedBooking.wetBags} Wet Bags • {submittedBooking.dryBags} Dry Bags
                  </span>
                </div>
                <div className="flex justify-between pt-1 text-sm font-bold">
                  <span className="text-slate-700">Total Payable (Demo):</span>
                  <span className="text-[#006B49]">{formatINR(submittedBooking.totalCharge)}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    navigate('/dashboard?view=bookings');
                    window.scrollTo(0, 0);
                  }}
                  className="w-full sm:w-auto px-6 py-3 bg-[#006B49] hover:bg-[#005237] text-white font-bold text-sm rounded-xl transition cursor-pointer"
                >
                  View My Bookings & Track Status
                </button>
                <button
                  type="button"
                  onClick={handleResetForNewBooking}
                  className="w-full sm:w-auto px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm rounded-xl border border-slate-200 transition cursor-pointer"
                >
                  Book Another Pickup
                </button>
              </div>
            </div>
          ) : (
            /* Booking Form */
            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Form Details (7 Cols) */}
              <div className="lg:col-span-7 space-y-6">
                {formError && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-4 flex items-start gap-3 text-sm font-medium">
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Section A & B: Waste Category & Bag Quantities */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
                  <div className="flex items-center gap-2.5 text-slate-900 font-bold text-base">
                    <span className="w-7 h-7 rounded-full bg-[#BFFFDA] text-[#005136] text-xs font-bold flex items-center justify-center">
                      1
                    </span>
                    <div>
                      <h2 className="font-headline text-base font-bold text-slate-900">
                        Select Waste Category
                      </h2>
                      <p className="text-xs font-normal text-slate-500">
                        Choose household waste type and specify standard bag quantities
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* Wet Waste Only */}
                    <button
                      type="button"
                      onClick={() => setWasteType('wet')}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition text-left ${
                        wasteType === 'wet'
                          ? 'border-[#006B49] bg-emerald-50/70'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 text-[#006B49] flex items-center justify-center mb-2">
                        <Leaf className="w-4 h-4" />
                      </div>
                      <h3 className="font-bold text-sm text-slate-900">Wet Waste Only</h3>
                      <p className="text-[11px] text-[#006B49] font-semibold mt-0.5">
                        {formatINR(PRICING.wetBagRate)} / bag
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1 leading-tight">
                        Food, fruit peels & organic kitchen scraps
                      </p>
                    </button>

                    {/* Dry Waste Only */}
                    <button
                      type="button"
                      onClick={() => setWasteType('dry')}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition text-left ${
                        wasteType === 'dry'
                          ? 'border-[#006B49] bg-emerald-50/70'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center mb-2">
                        <Recycle className="w-4 h-4" />
                      </div>
                      <h3 className="font-bold text-sm text-slate-900">Dry Waste Only</h3>
                      <p className="text-[11px] text-blue-700 font-semibold mt-0.5">
                        {formatINR(PRICING.dryBagRate)} / bag
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1 leading-tight">
                        Cardboard, plastic, glass & paper
                      </p>
                    </button>

                    {/* Both Wet & Dry */}
                    <button
                      type="button"
                      onClick={() => setWasteType('both')}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition text-left ${
                        wasteType === 'both'
                          ? 'border-[#006B49] bg-emerald-50/70'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-lg bg-[#BFFFDA] text-[#005136] flex items-center justify-center mb-2">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <h3 className="font-bold text-sm text-slate-900">Both Wet & Dry</h3>
                      <p className="text-[11px] text-[#006B49] font-semibold mt-0.5">
                        Dual Collection
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1 leading-tight">
                        Combined segregated municipal pickup
                      </p>
                    </button>
                  </div>

                  {/* Section B: Specify Number of Bags */}
                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Specify Number of Bags
                    </h3>

                    {!wasteType ? (
                      <p className="text-xs text-slate-500 py-2">
                        Select a waste category above to enter bag quantities.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {(wasteType === 'wet' || wasteType === 'both') && (
                        <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4 flex items-center justify-between">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <Leaf className="w-4 h-4 text-[#006B49]" />
                              <span className="font-bold text-sm text-slate-900">Wet Waste</span>
                            </div>
                            <span className="text-xs text-[#006B49] font-semibold">
                              {formatINR(PRICING.wetBagRate)} per bag
                            </span>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              aria-label="Decrease wet waste bags"
                              onClick={() => setWetBags((prev) => Math.max(0, prev - 1))}
                              className="w-8 h-8 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 font-bold text-base flex items-center justify-center text-slate-700 cursor-pointer"
                            >
                              -
                            </button>
                            <span className="font-mono font-bold text-lg text-slate-900 w-7 text-center">
                              {wetBags}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase wet waste bags"
                              onClick={() => setWetBags((prev) => prev + 1)}
                              className="w-8 h-8 rounded-lg bg-[#006B49] hover:bg-[#005237] text-white font-bold text-base flex items-center justify-center cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      )}

                      {(wasteType === 'dry' || wasteType === 'both') && (
                        <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-4 flex items-center justify-between">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <Recycle className="w-4 h-4 text-blue-600" />
                              <span className="font-bold text-sm text-slate-900">Dry Waste</span>
                            </div>
                            <span className="text-xs text-blue-700 font-semibold">
                              {formatINR(PRICING.dryBagRate)} per bag
                            </span>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              aria-label="Decrease dry waste bags"
                              onClick={() => setDryBags((prev) => Math.max(0, prev - 1))}
                              className="w-8 h-8 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 font-bold text-base flex items-center justify-center text-slate-700 cursor-pointer"
                            >
                              -
                            </button>
                            <span className="font-mono font-bold text-lg text-slate-900 w-7 text-center">
                              {dryBags}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase dry waste bags"
                              onClick={() => setDryBags((prev) => prev + 1)}
                              className="w-8 h-8 rounded-lg bg-[#006B49] hover:bg-[#005237] text-white font-bold text-base flex items-center justify-center cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Section C: Pickup Address & Contact Details */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 text-slate-900 font-bold text-base">
                    <span className="w-7 h-7 rounded-full bg-[#BFFFDA] text-[#005136] text-xs font-bold flex items-center justify-center">
                      2
                    </span>
                    <div>
                      <h2 className="font-headline text-base font-bold text-slate-900">
                        Pickup Address & Contact Details
                      </h2>
                      <p className="text-xs font-normal text-slate-500">
                        Loaded from your profile — edit if this pickup is at another doorstep
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Customer Name
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Full name"
                          className="w-full text-sm pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#009B68] font-medium"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Contact Phone Number
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="tel"
                          required
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="10-digit mobile number"
                          className="w-full text-sm pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#009B68] font-medium"
                        />
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Complete Doorstep Address / House No. / Landmark
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          required
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="House No, Apartment, Street name, Landmark"
                          className="w-full text-sm pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#009B68] font-medium"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Municipal Ward / Locality
                      </label>
                      <input
                        type="text"
                        required
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        placeholder="Ward or locality name"
                        className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#009B68] font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Pincode
                      </label>
                      <input
                        type="text"
                        required
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        placeholder="6-digit pincode"
                        className="w-full text-sm px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#009B68] font-medium"
                      />
                    </div>
                  </div>
                </div>

                {/* Section D: Select Pickup Date & Time Slot */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 text-slate-900 font-bold text-base">
                    <span className="w-7 h-7 rounded-full bg-[#BFFFDA] text-[#005136] text-xs font-bold flex items-center justify-center">
                      3
                    </span>
                    <div>
                      <h2 className="font-headline text-base font-bold text-slate-900">
                        Select Pickup Date & Time Slot
                      </h2>
                      <p className="text-xs font-normal text-slate-500">
                        Choose your preferred collection window
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Pickup Date
                      </label>
                      <div className="relative">
                        <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="date"
                          required
                          min={todayStr}
                          value={pickupDate}
                          onChange={(e) => setPickupDate(e.target.value)}
                          className="w-full text-sm pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#009B68] font-medium"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Preferred Collection Time Slot
                      </label>
                      <div className="relative">
                        <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <select
                          value={pickupTime}
                          onChange={(e) => setPickupTime(e.target.value)}
                          className="w-full text-sm pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#009B68] font-medium"
                        >
                          <option value="07:00 AM - 09:00 AM">Morning Slot 1: 07:00 AM - 09:00 AM</option>
                          <option value="09:00 AM - 11:00 AM">Morning Slot 2: 09:00 AM - 11:00 AM</option>
                          <option value="02:00 PM - 04:00 PM">Afternoon Slot: 02:00 PM - 04:00 PM</option>
                          <option value="04:00 PM - 06:00 PM">Evening Slot: 04:00 PM - 06:00 PM</option>
                        </select>
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Special Pickup Instructions (Optional)
                      </label>
                      <div className="relative">
                        <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          value={instructions}
                          onChange={(e) => setInstructions(e.target.value)}
                          placeholder="Gate details, bell number, or bin placement notes"
                          className="w-full text-sm pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#009B68]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Live Charges Breakdown & Demo Payment (5 Cols) */}
              <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
                {/* Pickup Charges Breakdown */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h2 className="font-headline font-bold text-base text-slate-900">
                      Pickup Charges Breakdown
                    </h2>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#006B49] bg-emerald-50 px-2.5 py-0.5 rounded-full">
                      <Trash2 className="w-3 h-3" />
                      Live Estimate
                    </span>
                  </div>

                  {!hasSelectedBags ? (
                    <div className="py-6 text-center">
                      <p className="text-sm text-slate-500">
                        Enter your pickup details to see the estimated charges.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3 text-xs">
                      {activeWetBags > 0 && (
                        <div className="flex justify-between items-center text-slate-600">
                          <span>
                            Wet Waste ({activeWetBags} {activeWetBags === 1 ? 'bag' : 'bags'} × {formatINR(PRICING.wetBagRate)})
                          </span>
                          <span className="font-sans tabular-nums font-semibold text-slate-900">{formatINR(wetCost)}</span>
                        </div>
                      )}

                      {activeDryBags > 0 && (
                        <div className="flex justify-between items-center text-slate-600">
                          <span>
                            Dry Waste ({activeDryBags} {activeDryBags === 1 ? 'bag' : 'bags'} × {formatINR(PRICING.dryBagRate)})
                          </span>
                          <span className="font-sans tabular-nums font-semibold text-slate-900">{formatINR(dryCost)}</span>
                        </div>
                      )}

                      {municipalFee > 0 && (
                        <div className="flex justify-between items-center text-slate-600">
                          <span>Municipal Processing Fee</span>
                          <span className="font-sans tabular-nums font-semibold text-slate-900">{formatINR(municipalFee)}</span>
                        </div>
                      )}

                      <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                        <span className="text-sm font-bold text-slate-900">Total Payable</span>
                        <span className="font-sans tabular-nums text-2xl font-black text-[#006B49]">
                          {formatINR(totalAmount)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Demo QR Code Payment Simulator */}
                <DemoQRCode
                  amount={totalAmount}
                  transactionId={demoTransactionId}
                  setTransactionId={setDemoTransactionId}
                />

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 bg-[#006B49] hover:bg-[#005237] disabled:opacity-60 text-white font-bold text-sm sm:text-base rounded-2xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>{isSubmitting ? 'Submitting Booking...' : 'Confirm Booking & Submit for Verification'}</span>
                </button>

                <p className="text-[11px] text-center text-slate-500 leading-relaxed">
                  After submission, your booking remains in{' '}
                  <strong className="text-slate-700">Pending Payment Verification</strong> until manually verified by the Municipal Admin.
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
