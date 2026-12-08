import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Trash2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  Leaf,
  Recycle,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const HomePage = () => {
  const navigate = useNavigate();
  const { PRICING, bookings } = useApp();

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-900 via-emerald-800 to-emerald-900 text-white pt-16 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-500/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-green-500/20 rounded-full blur-3xl"></div>

        <div className="relative max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-700/60 border border-emerald-500/40 text-emerald-200 text-xs font-semibold backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
            <span>Official Municipal Door-to-Door Waste Collection Portal</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
            Clean City, Clean Neighborhoods with <span className="text-emerald-300 underline decoration-emerald-400">Rbin</span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-emerald-100 font-normal leading-relaxed">
            Book scheduled municipal collection for <strong className="text-white font-semibold">Wet Waste (Gila Kachra)</strong> and{' '}
            <strong className="text-white font-semibold">Dry Waste (Sukha Kachra)</strong>. Transparent pricing, verified demo payments, and municipal truck dispatch.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <button
              onClick={() => {
                navigate('/book');
                window.scrollTo(0, 0);
              }}
              className="w-full sm:w-auto px-8 py-3.5 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-base rounded-xl shadow-lg shadow-emerald-400/20 transition flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
            >
              <Trash2 className="w-5 h-5 text-slate-950" />
              <span>Book Garbage Pickup</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>

            <button
              onClick={() => {
                navigate('/dashboard');
                window.scrollTo(0, 0);
              }}
              className="w-full sm:w-auto px-6 py-3.5 bg-emerald-800/80 hover:bg-emerald-700/80 text-white border border-emerald-500/50 font-semibold text-base rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Clock className="w-4 h-4 text-emerald-300" />
              <span>View Booking Status</span>
            </button>
          </div>

          {/* Highlights ribbon */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-10 text-left">
            <div className="bg-emerald-800/40 border border-emerald-600/30 rounded-xl p-3.5 backdrop-blur-xs">
              <p className="text-xs text-emerald-200">Base Pickup Fee</p>
              <p className="text-2xl font-black text-white">₹{PRICING.baseFee}</p>
              <p className="text-[11px] text-emerald-300">Per doorstep visit</p>
            </div>
            <div className="bg-emerald-800/40 border border-emerald-600/30 rounded-xl p-3.5 backdrop-blur-xs">
              <p className="text-xs text-emerald-200">Wet Waste Rate</p>
              <p className="text-2xl font-black text-white">₹{PRICING.wetBagRate}</p>
              <p className="text-[11px] text-emerald-300">Per standard bag</p>
            </div>
            <div className="bg-emerald-800/40 border border-emerald-600/30 rounded-xl p-3.5 backdrop-blur-xs">
              <p className="text-xs text-emerald-200">Dry Waste Rate</p>
              <p className="text-2xl font-black text-white">₹{PRICING.dryBagRate}</p>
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
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider bg-amber-200 text-amber-900 px-2 py-0.5 rounded">
                  Municipal Warning Notice
                </span>
                <span className="text-xs font-semibold text-amber-800">Solid Waste Management Rules</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 mt-1">
                Strict Prohibition Against Dumping Garbage in Public Places & Rivers
              </h3>
              <p className="text-sm text-slate-700 mt-0.5 leading-relaxed max-w-2xl">
                Dumping waste along roadsides, open plots, or water bodies violates municipal regulations and carries severe penalties up to ₹5,000. Book verified doorstep pickup through Rbin instead.
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              navigate('/notice');
              window.scrollTo(0, 0);
            }}
            className="shrink-0 px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm rounded-xl transition shadow-sm cursor-pointer whitespace-nowrap"
          >
            Read Legal Notice & Rules →
          </button>
        </div>
      </section>

      {/* Waste Segregation Guide */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            Source Segregation
          </span>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">
            Wet Waste & Dry Waste Categorization
          </h2>
          <p className="text-slate-600 text-sm">
            Please segregate your garbage at home before handing it over to municipal collectors.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Wet Waste Card */}
          <div className="bg-white border-2 border-emerald-300 rounded-2xl p-6 shadow-sm hover:shadow-md transition">
            <div className="flex items-center justify-between pb-4 border-b border-emerald-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700">
                  <Leaf className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Wet Waste (गीला कचरा)</h3>
                  <p className="text-xs text-emerald-700 font-semibold">Biodegradable & Organic</p>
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
                <ul className="grid grid-cols-2 gap-1 text-slate-700">
                  <li className="flex items-center gap-1.5">✓ Kitchen vegetable scraps</li>
                  <li className="flex items-center gap-1.5">✓ Fruit peels & seeds</li>
                  <li className="flex items-center gap-1.5">✓ Leftover cooked food</li>
                  <li className="flex items-center gap-1.5">✓ Tea leaves & coffee grounds</li>
                  <li className="flex items-center gap-1.5">✓ Egg shells & garden leaves</li>
                  <li className="flex items-center gap-1.5">✓ Biodegradable tissues</li>
                </ul>
              </div>
              <div className="pt-2 flex items-center justify-between text-xs font-semibold text-emerald-800">
                <span>Disposal Fee:</span>
                <span className="text-sm font-bold">₹{PRICING.wetBagRate} / bag</span>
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
                  <p className="text-xs text-blue-700 font-semibold">Recyclable & Non-Biodegradable</p>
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
                <ul className="grid grid-cols-2 gap-1 text-slate-700">
                  <li className="flex items-center gap-1.5">✓ Cardboard boxes & cartons</li>
                  <li className="flex items-center gap-1.5">✓ Newspapers, books & paper</li>
                  <li className="flex items-center gap-1.5">✓ Plastic bottles & containers</li>
                  <li className="flex items-center gap-1.5">✓ Metal cans & foil wrappers</li>
                  <li className="flex items-center gap-1.5">✓ Glass bottles & jars</li>
                  <li className="flex items-center gap-1.5">✓ Dry packaging materials</li>
                </ul>
              </div>
              <div className="pt-2 flex items-center justify-between text-xs font-semibold text-blue-800">
                <span>Disposal Fee:</span>
                <span className="text-sm font-bold">₹{PRICING.dryBagRate} / bag</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-slate-100/80 py-16 px-4 sm:px-6 lg:px-8 border-y border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest bg-white px-3 py-1 rounded-full border border-slate-200">
              Simple 4-Step Process
            </span>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">
              How Rbin Waste Pickup Works
            </h2>
            <p className="text-slate-600 text-sm">
              Citizen-friendly, transparent, and verified door-to-door waste management.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 font-black text-lg flex items-center justify-center mb-4">
                1
              </div>
              <h3 className="font-bold text-base text-slate-900 mb-1">Select Bags & Slot</h3>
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
  );
};
