import React, { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Upload,
  Trash2,
  Edit3,
  Save,
  X,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CustomerSidebar } from '../components/CustomerSidebar';
import { readValidatedImageFile } from '../utils/imageUpload';

export const CustomerProfilePage = () => {
  const { currentUser, customers, updateCustomerProfile } = useApp();

  const liveCustomer = customers.find(
    (c) =>
      currentUser?.email &&
      (c.email || '').toLowerCase() === currentUser.email.toLowerCase()
  );

  const profileData = {
    name: liveCustomer?.name || currentUser?.name || '',
    email: liveCustomer?.email || currentUser?.email || '',
    phone: liveCustomer?.phone || currentUser?.phone || '',
    address: liveCustomer?.address || currentUser?.address || '',
    profileImage: liveCustomer?.profileImage ?? currentUser?.profileImage ?? null,
    registeredAt: liveCustomer?.registeredAt || currentUser?.registeredAt || null,
  };

  const [isEditing, setIsEditing] = useState(false);
  const [formState, setFormState] = useState({
    name: profileData.name,
    phone: profileData.phone,
    address: profileData.address,
    profileImage: profileData.profileImage,
  });
  const [imgError, setImgError] = useState('');
  const [formError, setFormError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  const formattedRegisteredDate = profileData.registeredAt
    ? new Date(profileData.registeredAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : 'Not available';

  const startEditing = () => {
    setFormState({
      name: profileData.name,
      phone: profileData.phone,
      address: profileData.address,
      profileImage: profileData.profileImage,
    });
    setImgError('');
    setFormError('');
    setSavedNotice('');
    setIsEditing(true);
  };

  const handleCancel = () => {
    setFormState({
      name: profileData.name,
      phone: profileData.phone,
      address: profileData.address,
      profileImage: profileData.profileImage,
    });
    setImgError('');
    setFormError('');
    setIsEditing(false);
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImgError('');
    setSavedNotice('');

    const allowedJpgPng = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedJpgPng.includes(file.type)) {
      setImgError('Please upload a JPG, JPEG, or PNG image file.');
      e.target.value = '';
      return;
    }

    try {
      const dataUrl = await readValidatedImageFile(file);
      if (isEditing) {
        setFormState((prev) => ({ ...prev, profileImage: dataUrl }));
      } else {
        const res = updateCustomerProfile({
          name: profileData.name,
          phone: profileData.phone,
          address: profileData.address,
          profileImage: dataUrl,
        });
        if (res.success) {
          setFormState((prev) => ({ ...prev, profileImage: dataUrl }));
          setSavedNotice('Profile photo updated.');
        }
      }
    } catch (err) {
      setImgError(err.message);
    }
    e.target.value = '';
  };

  const handleRemovePhoto = () => {
    setImgError('');
    setSavedNotice('');
    if (isEditing) {
      setFormState((prev) => ({ ...prev, profileImage: null }));
    } else {
      const res = updateCustomerProfile({
        name: profileData.name,
        phone: profileData.phone,
        address: profileData.address,
        profileImage: null,
      });
      if (res.success) {
        setFormState((prev) => ({ ...prev, profileImage: null }));
        setSavedNotice('Profile photo removed.');
      }
    }
  };

  const handleSaveChanges = (e) => {
    e.preventDefault();
    setFormError('');
    setSavedNotice('');

    const res = updateCustomerProfile({
      name: formState.name,
      phone: formState.phone,
      address: formState.address,
      profileImage: formState.profileImage,
    });

    if (!res.success) {
      setFormError(res.message);
      return;
    }

    setIsEditing(false);
    setSavedNotice('Profile changes saved successfully.');
  };

  const previewAvatar = isEditing ? formState.profileImage : profileData.profileImage;

  return (
    <div className="flex min-h-screen">
      <CustomerSidebar />
      <div className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-emerald-800 to-green-700 text-white rounded-3xl p-6 sm:p-8 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 bg-emerald-600/60 px-3 py-1 rounded-full text-xs font-semibold text-emerald-100">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-200" />
              <span>Citizen Account Settings</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">My Profile</h1>
            <p className="text-xs sm:text-sm text-emerald-100">
              View and manage your personal details, residential address, and profile photo.
            </p>
          </div>
          {!isEditing && (
            <button
              type="button"
              onClick={startEditing}
              className="px-5 py-2.5 bg-white text-emerald-900 hover:bg-emerald-50 font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto"
            >
              <Edit3 className="w-4 h-4 text-emerald-700" />
              <span>Edit Profile</span>
            </button>
          )}
        </div>

        {/* Feedback Banners */}
        {imgError && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{imgError}</span>
          </div>
        )}
        {formError && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}
        {savedNotice && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{savedNotice}</span>
          </div>
        )}

        {/* Section A: Profile Picture */}
        <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            Profile Picture
          </h2>

          <div className="flex flex-col sm:flex-row sm:items-center gap-5 bg-slate-50 border border-slate-200 rounded-2xl p-4">
            {previewAvatar ? (
              <img
                src={previewAvatar}
                alt={profileData.name || 'Customer'}
                className="w-24 h-24 rounded-2xl object-cover border-2 border-emerald-500 shadow-xs shrink-0"
              />
            ) : (
              <div className="w-24 h-24 rounded-2xl bg-emerald-700 text-white flex items-center justify-center text-3xl font-black shrink-0">
                {(profileData.name || 'C').charAt(0).toUpperCase()}
              </div>
            )}

            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                {isEditing ? 'Image Preview (Click Save Changes to apply)' : 'Current Profile Photo'}
              </p>
              <p className="text-[11px] text-slate-500">
                Supported formats: JPG, JPEG, PNG (max 2 MB).
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl cursor-pointer transition">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{previewAvatar ? 'Change Photo' : 'Upload Profile Photo'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                {previewAvatar && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold rounded-xl cursor-pointer transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove Photo</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Section B & C: Customer Information & Edit Form */}
        <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-5">
            <h2 className="text-base font-bold text-slate-900">Customer Information</h2>
            <span className="text-xs text-slate-500">
              {isEditing ? 'Editing profile details' : 'Registered account details'}
            </span>
          </div>

          {!isEditing ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-emerald-600" />
                  Full Name
                </p>
                <p className="font-bold text-slate-900">{profileData.name || '—'}</p>
              </div>

              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-emerald-600" />
                  Email Address
                </p>
                <p className="font-semibold text-slate-800">{profileData.email || '—'}</p>
              </div>

              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-600" />
                  Mobile Number
                </p>
                <p className="font-semibold text-slate-800">{profileData.phone || '—'}</p>
              </div>

              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                  Account Registration Date
                </p>
                <p className="font-semibold text-slate-800">{formattedRegisteredDate}</p>
              </div>

              <div className="md:col-span-2 bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  Residential Address
                </p>
                <p className="font-semibold text-slate-800">{profileData.address || '—'}</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveChanges} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      className="w-full text-xs sm:text-sm pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Email Address (Read-Only)
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      readOnly
                      disabled
                      value={profileData.email}
                      className="w-full text-xs sm:text-sm pl-9 pr-3 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed font-medium"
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
                      required
                      value={formState.phone}
                      onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                      className="w-full text-xs sm:text-sm pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Account Registration Date
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      readOnly
                      disabled
                      value={formattedRegisteredDate}
                      className="w-full text-xs sm:text-sm pl-9 pr-3 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed font-medium"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Residential Address
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={formState.address}
                    onChange={(e) => setFormState({ ...formState, address: e.target.value })}
                    className="w-full text-xs sm:text-sm pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>Cancel</span>
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-sm transition inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};
