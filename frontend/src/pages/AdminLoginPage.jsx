import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowLeft,
  Trash2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ThemeToggle } from '../components/ThemeToggle';

export const AdminLoginPage = () => {
  const navigate = useNavigate();
  const { loginAdmin, showNotification } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAdminSignIn = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email.trim() || !password.trim()) {
      setErrorMsg('Invalid admin email or password.');
      return;
    }

    setIsSubmitting(true);
    const result = await loginAdmin({ email, password });
    setIsSubmitting(false);

    if (!result.success) {
      setErrorMsg(result.message || 'Invalid admin email or password.');
      showNotification(result.message || 'Invalid admin email or password.', 'warning');
      return;
    }

    const okMessage = result.message || 'You are an Admin, Sir!';
    setSuccessMsg(okMessage);
    showNotification(okMessage, 'success');

    setTimeout(() => {
      navigate('/admin/dashboard', { replace: true });
    }, 600);
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 flex flex-col justify-between p-4 sm:p-6 text-slate-800">
      {/* Top Header Bar */}
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between py-3">
        <Link to="/login" className="flex items-center hover:opacity-90 transition">
          <img
            src="/rbin-logo.png"
            alt="Rbin Logo"
            className="h-10 sm:h-12 w-auto object-contain"
          />
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            to="/login"
            className="text-xs font-semibold text-slate-600 hover:text-emerald-700 flex items-center gap-1.5 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Customer Login</span>
          </Link>
        </div>
      </header>

      {/* Main Admin Card */}
      <div className="max-w-md w-full mx-auto my-8">
        <div className="bg-white border border-slate-100 rounded-3xl p-8 sm:p-10 shadow-lg shadow-slate-200/50 relative overflow-hidden">
          {/* Top Emerald Color Accent Ribbon */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-600 via-green-500 to-emerald-700"></div>

          {/* Municipal Insignia Icon */}
          <div className="text-center space-y-3 mb-8">
            <img
              src="/rbin-logo.png"
              alt="Rbin Official Logo"
              className="h-16 sm:h-20 w-auto object-contain mx-auto"
            />

            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Rbin Municipal Admin
              </h1>
              <p className="text-xs text-slate-500 font-medium mt-1">
                Master Admin Authentication & Solid Waste Control
              </p>
            </div>

            <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-900 text-[11px] font-bold rounded-full uppercase tracking-wider">
              Authorized Personnel Only
            </span>
          </div>

          {successMsg && (
            <div
              role="status"
              className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm font-bold flex items-center gap-2.5"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-bold flex items-center gap-2.5"
            >
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleAdminSignIn} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
              >
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="Enter authorized admin email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-sm pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium text-slate-900"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-sm pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 font-medium text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Admin Sign In Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 py-3 px-4 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-bold text-sm rounded-xl shadow-md shadow-emerald-700/20 transition flex items-center justify-center gap-2 cursor-pointer active:scale-98"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-200" />
              <span>{isSubmitting ? 'Verifying...' : 'Sign In as Municipal Admin'}</span>
            </button>
          </form>

          {/* Back to Customer Login Link */}
          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-emerald-700 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Customer Login</span>
            </Link>
          </div>
        </div>

        {/* Security Notice */}
        <p className="text-center text-[11px] text-slate-400 mt-4">
          All administrative sessions are verified and logged for compliance & audit.
        </p>
      </div>

      {/* Footer */}
      <footer className="max-w-6xl w-full mx-auto text-center py-4 text-xs text-slate-500">
        © 2026 Rbin — Municipal Corporation Solid Waste Management System
      </footer>
    </div>
  );
};
