import React, { useState } from 'react';
import { X, ShieldCheck, User, Lock, Mail, Phone, MapPin, CheckCircle, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AuthModal = () => {
  const { authModalOpen, setAuthModalOpen, authDefaultTab, loginUser } = useApp();

  const [activeTab, setActiveTab] = useState(authDefaultTab || 'customer'); // 'customer' or 'admin'
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  // Customer Form State
  const [customerForm, setCustomerForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    password: '',
  });

  // Admin Form State
  const [adminForm, setAdminForm] = useState({
    officerId: '',
    email: '',
    password: '',
  });

  if (!authModalOpen) return null;

  const handleCustomerSubmit = (e) => {
    e.preventDefault();
    loginUser({
      role: 'customer',
      name: customerForm.name || 'Citizen Customer',
      email: customerForm.email,
      phone: customerForm.phone,
      address: customerForm.address,
      pincode: '',
    });
  };

  const handleAdminSubmit = (e) => {
    e.preventDefault();
    loginUser({
      role: 'admin',
      name: 'Municipal Admin',
      badge: adminForm.officerId || 'ADMIN',
      email: adminForm.email,
      department: 'Solid Waste Management Dept',
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-emerald-700 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center font-black text-lg text-emerald-100 shadow-inner">
              R
            </div>
            <div>
              <h3 className="font-bold text-lg leading-snug">Rbin Portal Access</h3>
              <p className="text-xs text-emerald-100">Municipal Garbage Pickup System</p>
            </div>
          </div>
          <button
            onClick={() => setAuthModalOpen(false)}
            className="p-1 rounded-lg text-emerald-100 hover:text-white hover:bg-emerald-600/50 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 p-1.5 bg-slate-100 border-b border-slate-200 text-sm font-semibold">
          <button
            type="button"
            onClick={() => {
              setActiveTab('customer');
              setIsRegisterMode(false);
            }}
            className={`py-2 text-center rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'customer'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-4 h-4 text-emerald-600" />
            Customer Portal
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('admin')}
            className={`py-2 text-center rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'admin'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Municipal Admin
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6">
          {activeTab === 'customer' ? (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-bold text-slate-800 text-base">
                  {isRegisterMode ? 'Customer Registration' : 'Customer Login'}
                </h4>
                <button
                  type="button"
                  onClick={() => setIsRegisterMode(!isRegisterMode)}
                  className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 underline cursor-pointer"
                >
                  {isRegisterMode ? 'Already registered? Login' : 'New citizen? Register'}
                </button>
              </div>

              <form onSubmit={handleCustomerSubmit} className="space-y-3.5">
                {isRegisterMode && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        required
                        placeholder="Enter full name"
                        value={customerForm.name}
                        onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
                        className="w-full text-sm pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      placeholder="Enter email address"
                      value={customerForm.email}
                      onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })}
                      className="w-full text-sm pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                {isRegisterMode && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="tel"
                          required
                          placeholder="+91 98765 43210"
                          value={customerForm.phone}
                          onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
                          className="w-full text-sm pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Default Pickup Address</label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type="text"
                          required
                          placeholder="Flat No, Society, Ward Number"
                          value={customerForm.address}
                          onChange={(e) => setCustomerForm({ ...customerForm, address: e.target.value })}
                          className="w-full text-sm pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={customerForm.password}
                      onChange={(e) => setCustomerForm({ ...customerForm, password: e.target.value })}
                      className="w-full text-sm pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full mt-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition shadow-md shadow-emerald-600/20 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>{isRegisterMode ? 'Complete Registration' : 'Sign In as Customer'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>
          ) : (
            <div>
              <div className="mb-4">
                <h4 className="font-bold text-slate-800 text-base">Municipal Officer Secure Sign In</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Restricted portal for authorized Municipal Solid Waste Management personnel.
                </p>
              </div>

              <form onSubmit={handleAdminSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Municipal Officer ID</label>
                  <div className="relative">
                    <ShieldCheck className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. MC-OFFICER-772"
                      value={adminForm.officerId}
                      onChange={(e) => setAdminForm({ ...adminForm, officerId: e.target.value })}
                      className="w-full text-sm pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Official Municipal Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      placeholder="supervisor.ward12@rbin.gov.in"
                      value={adminForm.email}
                      onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                      className="w-full text-sm pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Security Passkey</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="password"
                      required
                      placeholder="••••••••••••"
                      value={adminForm.password}
                      onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
                      className="w-full text-sm pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full mt-2 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-semibold rounded-xl transition shadow-md shadow-emerald-900/20 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-300" />
                  <span>Verify Credentials & Enter Admin Portal</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

