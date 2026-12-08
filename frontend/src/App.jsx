import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CustomerLoginPage } from './pages/CustomerLoginPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { HomePage } from './pages/HomePage';
import { BookPickupPage } from './pages/BookPickupPage';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage';
import { CustomerProfilePage } from './pages/CustomerProfilePage';
import { AdminPortalPage } from './pages/AdminPortalPage';
import { AdminTrackingPage } from './pages/AdminTrackingPage';
import { AdminSettingsPage } from './pages/AdminSettingsPage';
import { DumpingNoticePage } from './pages/DumpingNoticePage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminRoute } from './components/AdminRoute';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import './App.css';

// Toast Notification Banner
const NotificationBanner = () => {
  const { notification, showNotification } = useApp();

  if (!notification) return null;

  const getStyle = () => {
    switch (notification.type) {
      case 'success':
        return 'bg-emerald-600 text-white border-emerald-700';
      case 'warning':
        return 'bg-amber-600 text-white border-amber-700';
      case 'info':
        return 'bg-slate-900 text-white border-slate-800';
      default:
        return 'bg-emerald-600 text-white border-emerald-700';
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm w-full animate-in slide-in-from-bottom-5 duration-200">
      <div className={`p-4 rounded-2xl shadow-xl border flex items-center justify-between gap-3 text-xs font-semibold ${getStyle()}`}>
        <div className="flex items-center gap-2">
          {notification.type === 'success' && <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-200" />}
          {notification.type === 'warning' && <AlertCircle className="w-5 h-5 shrink-0 text-amber-200" />}
          {notification.type === 'info' && <Info className="w-5 h-5 shrink-0 text-slate-300" />}
          <span>{notification.message}</span>
        </div>
        <button
          onClick={() => showNotification(null)}
          className="text-white/80 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// Standard App Shell Layout with Navbar & Footer
const AppLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">

      <NotificationBanner />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <NotificationBanner />
        <Routes>
          {/* Opening / redirects to /login */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* 1. Customer Login Page (Reference design from uploaded image) */}
          <Route path="/login" element={<CustomerLoginPage />} />

          {/* 2. Admin Login Page (Green and white municipal admin theme) */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Main App Routes wrapped in AppLayout */}
          <Route element={<AppLayout />}>
            {/* Customer Dashboard - destination of customer login */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <CustomerDashboardPage />
                </ProtectedRoute>
              }
            />

            {/* Book Waste Pickup */}
            <Route
              path="/book"
              element={
                <ProtectedRoute>
                  <BookPickupPage />
                </ProtectedRoute>
              }
            />

            {/* Customer Profile Management */}
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <CustomerProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Home / Overview */}
            <Route path="/home" element={<HomePage />} />

            {/* Illegal Dumping Statutory Warning Notice */}
            <Route path="/notice" element={<DumpingNoticePage />} />

            {/* Municipal Admin Dashboard - destination of admin login (protected) */}
            <Route
              path="/admin/dashboard"
              element={
                <AdminRoute>
                  <AdminPortalPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/drivers"
              element={
                <AdminRoute>
                  <AdminPortalPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/bookings"
              element={
                <AdminRoute>
                  <AdminPortalPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/activity"
              element={
                <AdminRoute>
                  <AdminPortalPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/payments"
              element={
                <AdminRoute>
                  <AdminPortalPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/tracking"
              element={
                <AdminRoute>
                  <AdminTrackingPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <AdminRoute>
                  <AdminSettingsPage />
                </AdminRoute>
              }
            />

            {/* Admin shortcut */}
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          </Route>

          {/* Catch-all redirects to /login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
