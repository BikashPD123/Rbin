import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ShieldAlert,
  Flame,
  Droplets,
  Scale,
  Ban,
  MapPin,
  CheckCircle2,
  Trash2,
  ArrowRight,
  Shield,
  FileText,
  AlertOctagon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const DumpingNoticePage = () => {
  const navigate = useNavigate();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Official Government / Municipal Warning Banner */}
      <div className="bg-gradient-to-r from-red-700 via-rose-800 to-red-900 text-white rounded-3xl p-8 sm:p-10 shadow-xl relative overflow-hidden border-2 border-red-500">
        <div className="absolute -right-10 -bottom-10 opacity-10">
          <AlertOctagon className="w-80 h-80 text-white" />
        </div>

        <div className="relative space-y-4 max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-black/40 border border-white/20 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest text-amber-300">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            <span>Official Statutory Public Notice • Municipal Corporation</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
            Strict Prohibition Against Illegal Garbage Dumping
          </h1>

          <p className="text-sm sm:text-base text-red-100 leading-relaxed font-medium">
            Under the <strong>Solid Waste Management Rules, 2016</strong> and applicable Municipal Public Health Bylaws, disposing or dumping unsegregated waste in non-designated public places, roadsides, vacant plots, and water bodies is strictly prohibited and subject to legal prosecution.
          </p>
        </div>
      </div>

      {/* Prohibited Locations Section */}
      <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
            <Ban className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">
              Strictly Prohibited Dumping Locations
            </h2>
            <p className="text-xs text-slate-500">
              Zero-tolerance zones monitored under municipal environmental surveillance
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-5 space-y-2">
            <div className="flex items-center gap-2 text-rose-800 font-bold text-sm">
              <MapPin className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Roadsides & Street Corners</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Dumping waste on footpaths, highways, flyover underpasses, street corners, or near residential boundary walls.
            </p>
          </div>

          <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-5 space-y-2">
            <div className="flex items-center gap-2 text-rose-800 font-bold text-sm">
              <Droplets className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Rivers, Lakes & Drains</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Throwing plastic, toxic materials, or organic sludge into rivers, stormwater drains, canals, and community ponds.
            </p>
          </div>

          <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-5 space-y-2">
            <div className="flex items-center gap-2 text-rose-800 font-bold text-sm">
              <Flame className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Vacant Plots & Open Burning</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Dumping rubbish on unoccupied land plots or setting fire to dry leaves, plastics, and municipal refuse.
            </p>
          </div>
        </div>
      </div>

      {/* Legal Penalties & Municipal Provisions */}
      <div className="bg-white border-2 border-amber-300 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
            <Scale className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">
              Applicable Municipal Rules & Statutory Penalties
            </h2>
            <p className="text-xs text-slate-500">
              Legal consequences under Environment Protection Act & Municipal Corporation Regulations
            </p>
          </div>
        </div>

        <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
          <div className="p-4 bg-amber-50/80 rounded-2xl border border-amber-200 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm text-slate-900">
                Monetary Fines for Illegal Dumping & Littering
              </p>
              <p className="mt-1">
                Under the Municipal Solid Waste Bylaws, any individual, commercial establishment, or contractor caught disposing of waste in unauthorized areas is liable for on-the-spot penalties ranging from <strong>₹500 to ₹5,000</strong> per violation, with compound interest on repeat offenses.
              </p>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-start gap-3">
            <FileText className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm text-slate-900">
                Sections 268 & 269 of the Indian Penal Code (IPC)
              </p>
              <p className="mt-1">
                Uncontrolled dumping that creates public nuisance, breeds harmful insects, or contaminates local water bodies constitutes a criminal offense under statutory public health provisions. Repeat violators face legal summons and confiscation of unauthorized transport vehicles.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Hazards Breakdown */}
      <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6">
        <h2 className="text-lg font-black text-slate-900">
          Why Open Dumping Threatens Our City
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-600">
          <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1">
            <p className="font-bold text-slate-900">🦟 Vector-Borne Epidemics</p>
            <p>Accumulated wet garbage creates stagnant water pockets that foster dengue, malaria, and chikungunya mosquitoes.</p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1">
            <p className="font-bold text-slate-900">🌊 Severe Monsoon Flooding</p>
            <p>Plastic bags and discarded debris choke stormwater pipelines and drains, resulting in road flooding during rainy months.</p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1">
            <p className="font-bold text-slate-900">🚰 Drinking Water Contamination</p>
            <p>Leachate from unsegregated garbage seeps deep into ground aquifers and urban rivers, poisoning municipal drinking sources.</p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-1">
            <p className="font-bold text-slate-900">🐄 Stray Animal Hazards</p>
            <p>Stray cows and animals ingest toxic plastic films from roadside dumps, causing agonizing internal blockages and fatal disease.</p>
          </div>
        </div>
      </div>

      {/* Correct Civic Action: Book Doorstep Pickup on Rbin */}
      <div className="bg-emerald-800 text-white rounded-3xl p-8 sm:p-10 shadow-lg text-center space-y-5">
        <div className="w-14 h-14 bg-emerald-700 text-emerald-200 rounded-2xl flex items-center justify-center mx-auto">
          <Trash2 className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            Follow the Law: Book Authorized Doorstep Collection
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100 max-w-xl mx-auto leading-relaxed">
            Do not risk penalties or harm your neighborhood. Segregate your wet and dry waste, and schedule verified municipal pickup using Rbin.
          </p>
        </div>

        <div>
          <button
            onClick={() => {
              navigate('/book');
              window.scrollTo(0, 0);
            }}
            className="px-8 py-3.5 bg-white text-emerald-950 hover:bg-emerald-50 font-black text-sm rounded-xl shadow-lg transition inline-flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
          >
            <span>Book Rbin Doorstep Garbage Pickup Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

