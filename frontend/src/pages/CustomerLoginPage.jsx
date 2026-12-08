import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
  User,
  Phone,
  MapPin,
  AlertCircle,
  X,
  CheckCircle2,
  Leaf,
  Recycle,
  Truck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { formatINR } from '../utils/currency';

export const CustomerLoginPage = () => {
  const navigate = useNavigate();
  const { loginCustomer, registerCustomer, showNotification, websiteSettings } = useApp();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const siteLogo = websiteSettings?.logo || '/rbin-logo.png';
  const siteName = websiteSettings?.siteName || 'REBIN';

  const handleSignIn = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    setIsSubmitting(true);
    const result = await loginCustomer({
      email,
      password,
    });
    setIsSubmitting(false);

    if (!result.success) {
      setErrorMsg(result.message || 'Invalid email or password.');
      return;
    }

    setSuccessMsg('Signed in successfully! Redirecting to your dashboard...');
    showNotification('Welcome back to Rbin!', 'success');
    navigate('/dashboard');
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!email.trim() || !password.trim() || !fullName.trim() || !phone.trim() || !address.trim()) {
      setErrorMsg('All fields are required.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    const result = await registerCustomer({
      name: fullName,
      email,
      password,
      phone,
      address,
    });
    setIsSubmitting(false);

    if (!result.success) {
      setErrorMsg(result.message || 'Unable to create account.');
      return;
    }

    if (result.requiresEmailVerification) {
      setSuccessMsg(
        result.message ||
          'Registration successful! Please check your email to confirm your account before signing in.'
      );
      showNotification('Account created! Please verify your email.', 'success');
      setIsRegisterMode(false);
      setPassword('');
      setConfirmPassword('');
      return;
    }

    setSuccessMsg('Registration successful! Redirecting to your dashboard...');
    showNotification('Registration successful! Welcome to Rbin.', 'success');
    navigate('/dashboard');
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    setForgotModalOpen(false);
    showNotification(
      `Password reset instructions sent to ${forgotEmail || email || 'your email'}.`,
      'info'
    );
  };

  return (
    <div className="min-h-screen w-full bg-white flex flex-col text-slate-800 overflow-x-hidden">
      {/* Clean Full-Width Header */}
      <header className="w-full bg-white/95 backdrop-blur-xs px-4 sm:px-8 py-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Left: Existing Rebin Logo + Website Name + Developer Credit */}
          <div className="flex items-center gap-3 flex-wrap">
            <Link to="/home" className="flex items-center gap-3 hover:opacity-90 transition">
              <img
                src={siteLogo}
                alt="Rbin Logo"
                className="h-10 sm:h-11 w-auto object-contain shrink-0"
              />
              <div className="leading-tight">
                <span className="block text-base sm:text-lg font-black tracking-tight text-slate-900 uppercase">
                  {siteName}
                </span>
                <span className="block text-[11px] font-medium text-slate-500">
                  Municipal Solid Waste Portal
                </span>
              </div>
            </Link>
            <span className="text-xs font-semibold text-teal-500">
              Developed by Bikash Prasad
            </span>
          </div>

          {/* Right: Theme Toggle + Municipal Admin Login */}
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              to="/admin/login"
              className="text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-2 rounded-xl transition flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span className="hidden sm:inline">Municipal Admin Login</span>
              <span className="sm:hidden">Admin Login</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Two-Column Layout (Soft Background Transition, No Hard Dividing Line) */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-2">
        {/* LEFT SECTION – Rebin Introduction (Soft Mint-Green Background) */}
        <section className="bg-gradient-to-br from-emerald-50/80 via-emerald-50/50 to-white px-6 sm:px-10 lg:px-14 py-10 lg:py-14 flex items-center justify-center">
          <div className="max-w-xl w-full space-y-6">
            {/* Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/80 text-emerald-800 text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              <span>Official Municipal Collection Service</span>
            </div>

            {/* Heading & Description */}
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
                Clean neighborhoods start at your doorstep.
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                Schedule wet and dry household garbage pickups, track municipal collection vehicles, and keep your city clean and organized.
              </p>
            </div>

            {/* Original Rebin Logo Showcase */}
            <div className="w-full rounded-2xl bg-white shadow-md shadow-emerald-950/5 p-8 sm:p-10 flex items-center justify-center">
              <img
                src="/rbin-logo.png"
                alt="Rebin Official Logo"
                className="w-auto max-w-full h-40 sm:h-48 lg:h-52 object-contain mx-auto"
              />
            </div>

            {/* Three Small Info Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="bg-white rounded-2xl p-4 shadow-sm shadow-slate-200/60 space-y-1.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <Leaf className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-slate-900">Wet Waste</p>
                <p className="text-xs text-slate-500 font-medium">{formatINR(30)} per bag</p>
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-sm shadow-slate-200/60 space-y-1.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <Recycle className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-slate-900">Dry Waste</p>
                <p className="text-xs text-slate-500 font-medium">{formatINR(50)} per bag</p>
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-sm shadow-slate-200/60 space-y-1.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <Truck className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-slate-900">Verified Fleet</p>
                <p className="text-xs text-slate-500 font-medium">Live status updates</p>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT SECTION – Customer Login & Sign Up (Clean White Background) */}
        <section className="bg-white px-6 sm:px-10 lg:px-14 py-10 lg:py-14 flex items-center justify-center">
          <div className="max-w-[430px] w-full space-y-5">
            {/* Tab Switcher */}
            <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl text-xs font-bold text-slate-600">
              <button
                type="button"
                onClick={() => {
                  setIsRegisterMode(false);
                  setErrorMsg('');
                }}
                className={`py-2.5 rounded-lg transition cursor-pointer text-center ${
                  !isRegisterMode
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'hover:text-slate-900'
                }`}
              >
                Customer Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsRegisterMode(true);
                  setErrorMsg('');
                }}
                className={`py-2.5 rounded-lg transition cursor-pointer text-center ${
                  isRegisterMode
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'hover:text-slate-900'
                }`}
              >
                Citizen Sign Up
              </button>
            </div>

            {/* Clean White Login / Sign Up Card */}
            <div className="bg-white border border-slate-100 rounded-2xl p-6 sm:p-8 shadow-lg shadow-slate-200/50">
              <div className="space-y-1 mb-5">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                  {isRegisterMode ? 'Citizen Sign Up' : 'Customer Login'}
                </h2>
                <p className="text-xs text-slate-500">
                  {isRegisterMode
                    ? 'Create your citizen account to schedule wet & dry waste pickups.'
                    : 'Sign in to book pickups and view your collection history.'}
                </p>
              </div>

              {successMsg && (
                <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{successMsg}</span>
                </div>
              )}

              {errorMsg && (
                <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {!isRegisterMode ? (
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type="email"
                        required
                        placeholder="Enter your email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full text-sm pl-10 pr-3 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium text-slate-900 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-slate-700">Password</label>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotEmail(email);
                          setForgotModalOpen(true);
                        }}
                        className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 transition cursor-pointer"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full text-sm pl-10 pr-10 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium text-slate-900 transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full mt-2 py-3 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-bold text-sm rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                  >
                    <span>{isSubmitting ? 'Signing In...' : 'Sign In as Customer'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        required
                        placeholder="Enter your full name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full text-sm pl-10 pr-3 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium text-slate-900 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type="email"
                        required
                        placeholder="Enter your email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full text-sm pl-10 pr-3 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium text-slate-900 transition"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          placeholder="Password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full text-sm pl-9 pr-9 py-2 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium text-slate-900 transition"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          placeholder="Confirm"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full text-sm pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium text-slate-900 transition"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Number</label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="tel"
                        required
                        placeholder="Enter mobile number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full text-sm pl-10 pr-3 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium text-slate-900 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Full Address</label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        required
                        placeholder="Enter full pickup address"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full text-sm pl-10 pr-3 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium text-slate-900 transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full mt-2 py-3 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-bold text-sm rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{isSubmitting ? 'Creating Account...' : 'Create Citizen Account'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>

            {/* Footer Information Below Login Card */}
            <p className="text-center text-[11px] text-slate-500 leading-relaxed px-2">
              Two official portals only: Citizen Portal and Municipal Admin Portal. Drivers are managed directly by Municipal Administration.
            </p>
          </div>
        </section>
      </main>

      {/* Forgot Password Modal */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-slate-900">Reset Password</h3>
              <button
                type="button"
                onClick={() => setForgotModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleForgotSubmit} className="space-y-3">
              <p className="text-xs text-slate-600">
                Enter your registered email address to receive password reset instructions.
              </p>
              <input
                type="email"
                required
                placeholder="Enter your email address"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                className="w-full text-sm px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(false)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg cursor-pointer"
                >
                  Send Reset Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
