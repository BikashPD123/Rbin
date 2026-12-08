import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, AlertTriangle, Phone, Mail, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Footer = () => {
  const { websiteSettings } = useApp();
  const siteLogo = websiteSettings?.logo || '/rbin-logo.png';
  const siteName = websiteSettings?.siteName || 'Rbin';
  const contactPhone = websiteSettings?.contactPhone || '1800-11-RBIN (7246)';
  const contactEmail = websiteSettings?.contactEmail || 'support.cleanliness@rbin.gov.in';
  const siteAddress =
    websiteSettings?.address || 'Municipal Corporation HQ, Ward 12 Solid Waste Division';

  return (
    <footer className="bg-slate-900 text-slate-300 pt-12 pb-8 border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-3">
            <div className="inline-flex items-center bg-white rounded-xl px-2.5 py-1.5">
              <img
                src={siteLogo}
                alt={`${siteName} Logo`}
                className="h-9 w-auto object-contain"
              />
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Official Municipal Door-to-Door Waste Collection & Pickup Booking System. Promoting source segregation of wet and dry waste for cleaner, healthier cities.
            </p>
            <div className="pt-1 text-[11px] text-emerald-400 font-medium">
              🌿 Segregate Wet & Dry Waste at Source
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-2.5">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">Quick Navigation</h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li>
                <Link to="/home" className="hover:text-emerald-400 transition">
                  Home & Overview
                </Link>
              </li>
              <li>
                <Link to="/book" className="hover:text-emerald-400 transition font-semibold text-emerald-300">
                  Book Waste Pickup
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-emerald-400 transition">
                  Customer Dashboard
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-emerald-400 transition">
                  Municipal Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal / Warning Alert Link */}
          <div className="space-y-2.5">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5 text-amber-400">
              <AlertTriangle className="w-4 h-4" />
              Public Advisory
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Dumping solid waste into open roadsides, drains, rivers, or public parks is illegal and punishable under Solid Waste Management Rules.
            </p>
            <Link
              to="/notice"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 bg-amber-950/60 border border-amber-800/80 hover:bg-amber-900/60 px-3 py-1.5 rounded-lg transition"
            >
              Read Dumping Warning Notice & Rules →
            </Link>
          </div>

          {/* Municipal Contacts */}
          <div className="space-y-2.5 text-xs">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">Municipal Helpdesk</h4>
            <p className="flex items-center gap-2 text-slate-400">
              <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Toll-Free Helpline: <strong>{contactPhone}</strong></span>
            </p>
            <p className="flex items-center gap-2 text-slate-400">
              <Mail className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>{contactEmail}</span>
            </p>
            <p className="flex items-start gap-2 text-slate-400">
              <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>{siteAddress}</span>
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col items-center justify-center text-xs text-slate-500 gap-3 text-center">
          <p>© 2026 Rbin — Municipal Solid Waste Management Portal. All rights reserved.</p>
          <p className="text-xs text-slate-400">
            Developed by <span className="text-emerald-400 font-medium">Bikash Prasad</span>
          </p>
        </div>
      </div>
    </footer>
  );
};
