import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Trash2,
  AlertTriangle,
  User,
  ShieldCheck,
  Menu,
  X,
  LogOut,
  LogIn,
  Calendar,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ThemeToggle } from './ThemeToggle';

export const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, logoutUser } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;
  const hideCustomerNav = location.pathname === '/dashboard';

  const handleLogout = () => {
    const isAdmin = currentUser?.role === 'super_admin';
    logoutUser();
    navigate(isAdmin ? '/admin/login' : '/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-emerald-100 shadow-xs">
      {/* Top Municipal Ribbon */}
      <div className="bg-emerald-800 text-white text-[11px] py-1 px-4 text-center font-medium flex items-center justify-between">
        <span className="hidden sm:inline">🌱 Swachh Bharat Urban Cleanliness Initiative • Municipal Solid Waste Management</span>
        <span className="sm:hidden mx-auto">🌱 Municipal Solid Waste Management</span>
        <div className="flex items-center gap-3 ml-auto">
          <span className="opacity-90">Helpline: <strong>1800-11-RBIN</strong> (Toll-Free)</span>
          <Link
            to="/notice"
            className="hidden md:inline-flex items-center gap-1 bg-amber-400 text-slate-950 font-bold px-2 py-0.5 rounded text-[10px] hover:bg-amber-300 transition cursor-pointer"
          >
            <AlertTriangle className="w-3 h-3 text-slate-900" />
            No Dumping Rule
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link
            to={currentUser?.role === 'super_admin' ? '/admin/dashboard' : '/dashboard'}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <img
              src="/rbin-logo.png"
              alt="Rbin Logo"
              className="h-10 sm:h-11 w-auto object-contain group-hover:scale-105 transition"
            />
            <div className="hidden sm:block">
              <span className="text-[10px] uppercase font-bold tracking-widest bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">
                Municipal
              </span>
              <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                Wet & Dry Waste Collection Service
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          {!hideCustomerNav && (<nav className="hidden md:flex items-center gap-1">
            <Link
              to="/home"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                isActive('/home')
                  ? 'text-emerald-700 bg-emerald-50 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Home
            </Link>

            <Link
              to="/book"
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition ${
                isActive('/book')
                  ? 'text-white bg-emerald-600 shadow-sm shadow-emerald-600/30'
                  : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
              }`}
            >
              + Book Pickup
            </Link>

            <Link
              to="/dashboard"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                isActive('/dashboard')
                  ? 'text-emerald-700 bg-emerald-50 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Customer Dashboard
            </Link>

            {currentUser?.role === 'super_admin' ? (
              <Link
                to="/admin/dashboard"
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition flex items-center gap-1.5 ${
                  isActive('/admin/dashboard')
                    ? 'text-emerald-800 bg-emerald-100/70 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                Admin Console
              </Link>
            ) : (
              <Link
                to="/admin/login"
                className="px-3 py-1.5 rounded-lg text-sm font-medium transition flex items-center gap-1.5 text-slate-600 hover:text-emerald-800 hover:bg-slate-50"
              >
                <ShieldCheck className="w-4 h-4 text-slate-500" />
                Admin Portal
              </Link>
            )}

            <Link
              to="/notice"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition flex items-center gap-1 ${
                isActive('/notice')
                  ? 'text-amber-800 bg-amber-50 font-bold border border-amber-200'
                  : 'text-amber-700 hover:text-amber-800 hover:bg-amber-50/60'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              Dumping Warning
            </Link>
          </nav>) }

          {/* Right Actions: Theme Toggle, Current User Info & Sign Out */}
          <div className="hidden lg:flex items-center gap-3">
            <ThemeToggle />
            {currentUser && currentUser.email ? (
              <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-800 leading-tight">
                    {currentUser.name}
                  </p>
                  <p className="text-[10px] text-emerald-700 font-semibold capitalize">
                    {currentUser.role === 'super_admin' ? 'Master Admin' : 'Resident Citizen'}
                  </p>
                </div>
                <button
                  onClick={handleLogout}
                  title="Sign Out"
                  className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-3.5 py-1.5 rounded-xl transition cursor-pointer shadow-sm"
              >
                <LogIn className="w-3.5 h-3.5" />
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            {currentUser && (
              <button
                onClick={handleLogout}
                className="p-1.5 text-rose-600 bg-rose-50 rounded-lg text-xs font-semibold"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2 animate-in slide-in-from-top-2 duration-150">
          <Link
            to="/home"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 rounded-lg"
          >
            Home
          </Link>
          <Link
            to="/book"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-sm font-bold text-emerald-700 bg-emerald-50 rounded-lg"
          >
            + Book Garbage Pickup (Wet/Dry)
          </Link>
          <Link
            to="/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 rounded-lg"
          >
            Customer Dashboard
          </Link>
          <Link
            to="/admin/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 rounded-lg"
          >
            Municipal Admin Console
          </Link>
          <Link
            to="/notice"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-sm font-bold text-amber-800 bg-amber-50 rounded-lg"
          >
            Illegal Garbage Dumping Warning
          </Link>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
            {currentUser ? (
              <>
                <div>
                  <p className="text-xs font-bold text-slate-800">{currentUser.name}</p>
                  <p className="text-[10px] text-emerald-700 capitalize">{currentUser.role}</p>
                </div>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="text-xs font-bold text-rose-600 underline"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 text-xs font-bold bg-emerald-600 text-white rounded-lg"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
