import React, { useState } from 'react';
import {
  Settings,
  User,
  Globe,
  Upload,
  Trash2,
  Save,
  Mail,
  Phone,
  MapPin,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AdminSidebar } from '../components/AdminSidebar';
import { readValidatedImageFile } from '../utils/imageUpload';

export const AdminSettingsPage = () => {
  const {
    adminProfile,
    updateAdminProfile,
    websiteSettings,
    updateWebsiteSettings,
  } = useApp();

  // Section A: Admin Profile state
  const [adminForm, setAdminForm] = useState({
    name: adminProfile?.name || 'Master Admin Bikash',
    email: adminProfile?.email || 'bikashRebin@gmail.com',
    phone: adminProfile?.phone || '+91 98000 12345',
    profileImage: adminProfile?.profileImage || null,
  });
  const [adminImgError, setAdminImgError] = useState('');
  const [adminSavedMsg, setAdminSavedMsg] = useState('');

  // Section B: Website Profile state
  const [siteForm, setSiteForm] = useState({
    siteName: websiteSettings?.siteName || 'Rebin',
    logo: websiteSettings?.logo || '/rbin-logo.png',
    contactEmail: websiteSettings?.contactEmail || 'support.cleanliness@rbin.gov.in',
    contactPhone: websiteSettings?.contactPhone || '1800-11-RBIN (7246)',
    address:
      websiteSettings?.address || 'Municipal Corporation HQ, Ward 12 Solid Waste Division',
  });
  const [siteImgError, setSiteImgError] = useState('');
  const [siteSavedMsg, setSiteSavedMsg] = useState('');

  const handleAdminImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAdminImgError('');
    try {
      const dataUrl = await readValidatedImageFile(file);
      setAdminForm((prev) => ({ ...prev, profileImage: dataUrl }));
    } catch (err) {
      setAdminImgError(err.message);
    }
    e.target.value = '';
  };

  const handleWebsiteLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSiteImgError('');
    try {
      const dataUrl = await readValidatedImageFile(file);
      setSiteForm((prev) => ({ ...prev, logo: dataUrl }));
    } catch (err) {
      setSiteImgError(err.message);
    }
    e.target.value = '';
  };

  const handleSaveAdminProfile = (e) => {
    e.preventDefault();
    setAdminSavedMsg('');
    const res = updateAdminProfile(adminForm);
    if (res.success) {
      setAdminSavedMsg('Admin profile changes saved.');
    }
  };

  const handleSaveWebsiteProfile = (e) => {
    e.preventDefault();
    setSiteSavedMsg('');
    const res = updateWebsiteSettings(siteForm);
    if (res.success) {
      setSiteSavedMsg('Website profile changes saved.');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <div className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Page Banner */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-md flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 bg-emerald-950 border border-emerald-500/40 px-3 py-1 rounded-full text-xs font-semibold text-emerald-300">
              <Settings className="w-3.5 h-3.5 text-emerald-400" />
              <span>System &amp; Profile Configuration</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Admin &amp; Website Settings
            </h1>
            <p className="text-xs text-slate-300">
              Manage your municipal administrator profile and official website branding details.
            </p>
          </div>
        </div>

        {/* Section A: Admin Profile */}
        <section className="bg-white border border-slate-200 rounded-3xl shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-200 bg-gradient-to-r from-emerald-50/70 via-white to-white flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900">A. Admin Profile</h2>
              <p className="text-xs text-slate-500">
                Update your administrator contact details and profile picture
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveAdminProfile} className="p-6 space-y-6">
            {adminImgError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{adminImgError}</span>
              </div>
            )}
            {adminSavedMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{adminSavedMsg}</span>
              </div>
            )}

            {/* Profile Picture Preview & Upload */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 bg-slate-50 border border-slate-200 rounded-2xl p-4">
              {adminForm.profileImage ? (
                <img
                  src={adminForm.profileImage}
                  alt="Admin Profile"
                  className="w-20 h-20 rounded-2xl object-cover border-2 border-emerald-500 shadow-xs shrink-0"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-emerald-700 text-white flex items-center justify-center text-2xl font-black shrink-0">
                  {(adminForm.name || 'A').charAt(0)}
                </div>
              )}

              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Admin Profile Picture
                </p>
                <p className="text-[11px] text-slate-500">
                  PNG, JPG, WEBP or GIF up to 2 MB. Stored locally for your admin profile.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl cursor-pointer transition">
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {adminForm.profileImage ? 'Change Profile Picture' : 'Upload Profile Picture'}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handleAdminImageUpload}
                      className="hidden"
                    />
                  </label>
                  {adminForm.profileImage && (
                    <button
                      type="button"
                      onClick={() => setAdminForm((prev) => ({ ...prev, profileImage: null }))}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold rounded-xl cursor-pointer transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Admin Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Admin Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={adminForm.name}
                    onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })}
                    className="w-full text-xs sm:text-sm pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Admin Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={adminForm.email}
                    onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                    className="w-full text-xs sm:text-sm pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Mobile Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="tel"
                    value={adminForm.phone}
                    onChange={(e) => setAdminForm({ ...adminForm, phone: e.target.value })}
                    className="w-full text-xs sm:text-sm pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-sm transition inline-flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </section>

        {/* Section B: Website Profile */}
        <section className="bg-white border border-slate-200 rounded-3xl shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-200 bg-gradient-to-r from-slate-50 via-white to-white flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-slate-900 text-emerald-400 flex items-center justify-center">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900">B. Website Profile</h2>
              <p className="text-xs text-slate-500">
                Configure portal branding, website logo, and official municipal contact details
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveWebsiteProfile} className="p-6 space-y-6">
            {siteImgError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{siteImgError}</span>
              </div>
            )}
            {siteSavedMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{siteSavedMsg}</span>
              </div>
            )}

            {/* Website Logo Preview & Upload */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <div className="w-24 h-20 rounded-2xl bg-white border border-slate-200 flex items-center justify-center p-2 shrink-0">
                <img
                  src={siteForm.logo || '/rbin-logo.png'}
                  alt="Website Logo"
                  className="max-h-full max-w-full object-contain"
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Website Logo
                </p>
                <p className="text-[11px] text-slate-500">
                  Displayed across the portal sidebars, headers, and footer.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl cursor-pointer transition">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload / Change Logo</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handleWebsiteLogoUpload}
                      className="hidden"
                    />
                  </label>
                  {siteForm.logo !== '/rbin-logo.png' && (
                    <button
                      type="button"
                      onClick={() => setSiteForm((prev) => ({ ...prev, logo: '/rbin-logo.png' }))}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl cursor-pointer transition"
                    >
                      <span>Reset Default Logo</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Website Name
                </label>
                <input
                  type="text"
                  required
                  value={siteForm.siteName}
                  onChange={(e) => setSiteForm({ ...siteForm, siteName: e.target.value })}
                  className="w-full text-xs sm:text-sm px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Website Contact Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={siteForm.contactEmail}
                    onChange={(e) => setSiteForm({ ...siteForm, contactEmail: e.target.value })}
                    className="w-full text-xs sm:text-sm pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Website Contact Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={siteForm.contactPhone}
                    onChange={(e) => setSiteForm({ ...siteForm, contactPhone: e.target.value })}
                    className="w-full text-xs sm:text-sm pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Website Address
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={siteForm.address}
                  onChange={(e) => setSiteForm({ ...siteForm, address: e.target.value })}
                  className="w-full text-xs sm:text-sm pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-sm transition inline-flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Website Changes</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
};
