import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Truck,
  MapPin,
  LogIn,
  CreditCard,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SidebarThemeToggle } from './SidebarThemeToggle';

const navItems = [
  { name: 'Overview', path: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Pickup Bookings', path: '/admin/bookings', icon: ClipboardList },
  { name: 'Drivers', path: '/admin/drivers', icon: Truck },
  { name: 'Pickup Tracking', path: '/admin/tracking', icon: MapPin },
  { name: 'Login Activity', path: '/admin/activity', icon: LogIn },
  { name: 'Payment Verification', path: '/admin/payments', icon: CreditCard },
  { name: 'Settings', path: '/admin/settings', icon: Settings },
];

export const AdminSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, adminProfile, websiteSettings, logoutUser } = useApp();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logoutUser();
    navigate('/admin/login', { replace: true });
  };

  const displayName = adminProfile?.name || currentUser?.name || 'Admin';
  const displayAvatar = adminProfile?.profileImage || currentUser?.profileImage;
  const siteLogo = websiteSettings?.logo || '/rbin-logo.png';
  const siteName = websiteSettings?.siteName || 'REBIN';

  const SidebarContent = (
    <nav className="flex flex-col h-full bg-[#111827] text-white">
      {/* Brand Header */}
      <div className="p-6 flex items-center justify-between border-b border-slate-800/80">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={siteLogo}
            alt={`${siteName} Logo`}
            className="h-9 w-9 object-contain bg-white rounded-lg p-1 shrink-0"
          />
          <div className="min-w-0">
            <span className="font-headline text-base font-bold tracking-tight text-white block leading-tight truncate uppercase">
              {siteName}
            </span>
            <span className="text-[11px] font-bold text-[#B7E36B] block leading-tight">
              Municipal Admin
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close navigation menu"
          className="md:hidden text-slate-400 hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Admin Navigation */}
      <ul className="flex-1 px-4 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <li key={item.name}>
              <Link
                to={item.path}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold transition-colors ${
                  isActive
                    ? 'bg-[#006B49] text-white ring-1 ring-[#009B68]'
                    : 'text-slate-300 hover:bg-[#1E2638] hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Bottom Controls */}
      <div className="p-4 border-t border-slate-800 space-y-3">
        <div className="flex items-center gap-3 px-2 py-1">
          {displayAvatar ? (
            <img
              src={displayAvatar}
              alt={displayName}
              className="h-9 w-9 rounded-full object-cover border border-[#009B68] shrink-0"
            />
          ) : (
            <div className="h-9 w-9 rounded-full bg-[#006B49] flex items-center justify-center text-xs font-bold text-white shrink-0">
              {displayName.charAt(0)}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-white truncate">{displayName}</p>
            <p className="text-[11px] text-slate-400">Master Admin</p>
          </div>
        </div>

        <SidebarThemeToggle />

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#FFB4AB] hover:bg-[#1E2638] text-sm font-bold transition cursor-pointer"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </nav>
  );

  return (
    <>
      <aside className="hidden md:block w-64 flex-shrink-0 bg-[#111827] border-r border-slate-800 min-h-screen">
        {SidebarContent}
      </aside>

      <div className={`md:hidden fixed inset-0 z-40 ${open ? '' : 'pointer-events-none'}`}>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="Toggle Admin Menu"
          className="pointer-events-auto absolute top-3 left-3 p-2 rounded-lg bg-[#111827] text-white border border-slate-700 shadow-md cursor-pointer"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
        {open && <div className="fixed inset-0 bg-black/50" onClick={() => setOpen(false)} />}
        <div
          className={`fixed top-0 left-0 h-full w-64 bg-[#111827] transform transition-transform duration-200 ${
            open ? 'translate-x-0' : '-translate-x-full'
          } shadow-xl`}
        >
          {SidebarContent}
        </div>
      </div>
    </>
  );
};
