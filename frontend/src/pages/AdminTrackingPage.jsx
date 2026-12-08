import React, { useState } from 'react';
import {
  Search,
  Calendar,
  Download,
  CheckCircle2,
  Truck,
  Clock,
  Leaf,
  Recycle,
  X,
  Eye,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AdminSidebar } from '../components/AdminSidebar';
import { StatusBadge } from '../components/StatusBadge';

const isCollectedStatus = (status) => status === 'Collected' || status === 'Completed';
const isOnTheWayStatus = (status) => status === 'On the Way' || status === 'In Progress';
const isPendingStatus = (status) =>
  ['Approved', 'Pending Verification'].includes(status);

const normalizeReportStatus = (status) => {
  if (status === 'In Progress') return 'On the Way';
  if (status === 'Completed') return 'Collected';
  if (status === 'Pending Verification' || status === 'Approved') return 'Pending';
  return status;
};

const escapeCsv = (value) => {
  const str = value == null ? '' : String(value);
  if (str.includes('"') || str.includes(',') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export const AdminTrackingPage = () => {
  const { bookings, drivers, updatePickupStatus, deleteBooking, showNotification } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [reportBooking, setReportBooking] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const trackableBookings = bookings.filter((b) => b.status !== 'Rejected');

  const resolveDriverName = (booking) => {
    if (booking.assignedDriverName) return booking.assignedDriverName;
    if (booking.assignedDriverId) {
      const drv = drivers.find((d) => d.id === booking.assignedDriverId);
      if (drv) return drv.name;
    }
    return booking.assignedStaff || 'Unassigned';
  };

  const resolveTruckNumber = (booking) => {
    if (booking.assignedTruck) return booking.assignedTruck;
    if (booking.assignedDriverId) {
      const drv = drivers.find((d) => d.id === booking.assignedDriverId);
      if (drv?.truckNumber) return drv.truckNumber;
    }
    return 'Not Assigned';
  };

  // Stitch 4 Status Summary Counts
  const pendingCount = trackableBookings.filter((b) => isPendingStatus(b.status)).length;
  const assignedCount = trackableBookings.filter((b) => b.status === 'Assigned').length;
  const onTheWayCount = trackableBookings.filter((b) => isOnTheWayStatus(b.status)).length;
  const collectedBookingsAll = trackableBookings.filter((b) => isCollectedStatus(b.status));
  const collectedCount = collectedBookingsAll.length;

  const totalCollectedWetBags = collectedBookingsAll.reduce(
    (sum, b) => sum + (Number(b.wetBags) || 0),
    0
  );
  const totalCollectedDryBags = collectedBookingsAll.reduce(
    (sum, b) => sum + (Number(b.dryBags) || 0),
    0
  );

  // Filtered records
  const filteredRecords = trackableBookings.filter((b) => {
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.id.toLowerCase().includes(q) ||
      (b.customerName || '').toLowerCase().includes(q) ||
      (b.address || '').toLowerCase().includes(q);

    const normalized = normalizeReportStatus(b.status);
    const matchesStatus = statusFilter === 'All' || normalized === statusFilter;

    const matchesDate = !dateFilter || b.pickupDate === dateFilter;

    return matchesSearch && matchesStatus && matchesDate;
  });

  const activeAndPendingFiltered = filteredRecords.filter((b) => !isCollectedStatus(b.status));
  const collectedFiltered = filteredRecords.filter((b) => isCollectedStatus(b.status));

  const handleDownloadCsv = () => {
    if (filteredRecords.length === 0) {
      showNotification('No records match the current filters to export.', 'warning');
      return;
    }

    const headers = [
      'Booking ID',
      'Customer Name',
      'Customer Email',
      'Pickup Address',
      'Wet Waste Bags',
      'Dry Waste Bags',
      'Total Bags',
      'Assigned Driver',
      'Truck Registration Number',
      'Pickup Status',
      'Collection Date & Time',
    ];

    const rows = filteredRecords.map((b) => {
      const wet = Number(b.wetBags) || 0;
      const dry = Number(b.dryBags) || 0;
      const collectionDt = b.collectedTimestampLabel
        ? `${b.pickupDate} (${b.collectedTimestampLabel})`
        : `${b.pickupDate} (${b.pickupTime || 'Scheduled'})`;

      return [
        b.id,
        b.customerName,
        b.customerEmail,
        b.address,
        wet,
        dry,
        wet + dry,
        resolveDriverName(b),
        resolveTruckNumber(b),
        normalizeReportStatus(b.status),
        collectionDt,
      ]
        .map(escapeCsv)
        .join(',');
    });

    const csvContent = [headers.map(escapeCsv).join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rebin-pickup-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showNotification(`Exported CSV report (${filteredRecords.length} records).`, 'success');
  };

  const renderReportTable = (records, emptyMessage) => {
    if (records.length === 0) {
      return (
        <div className="p-10 text-center text-xs sm:text-sm text-slate-500">
          {emptyMessage}
        </div>
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-700 border-collapse">
          <thead className="bg-[#F4FFF5] border-b border-slate-200 text-slate-600 uppercase tracking-wider text-[11px] font-bold">
            <tr>
              <th className="py-3 px-4 whitespace-nowrap">Booking &amp; Customer</th>
              <th className="py-3 px-4 whitespace-nowrap">Pickup Address</th>
              <th className="py-3 px-4 whitespace-nowrap">Waste Bags</th>
              <th className="py-3 px-4 whitespace-nowrap">Driver &amp; Vehicle</th>
              <th className="py-3 px-4 whitespace-nowrap">Status</th>
              <th className="py-3 px-4 whitespace-nowrap">Date &amp; Time</th>
              <th className="py-3 px-4 text-right whitespace-nowrap">Report &amp; Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {records.map((b) => {
              const wet = Number(b.wetBags) || 0;
              const dry = Number(b.dryBags) || 0;
              const total = wet + dry;
              return (
                <tr key={b.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <p className="font-mono font-bold text-[#006B49]">{b.id}</p>
                    <p className="font-bold text-slate-900">{b.customerName}</p>
                    <p className="text-[11px] text-slate-500">{b.customerEmail}</p>
                  </td>
                  <td className="py-3.5 px-4 max-w-[220px]">
                    <p className="font-medium text-slate-800 line-clamp-2" title={b.address}>
                      {b.address}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                        {wet} Wet
                      </span>
                      <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">
                        {dry} Dry
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 font-semibold mt-0.5">
                      Total: {total} bags
                    </p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <p className="font-semibold text-slate-800">{resolveDriverName(b)}</p>
                    <p className="text-[11px] text-indigo-700 font-medium">
                      {resolveTruckNumber(b)}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                    <p className="font-semibold text-slate-800">{b.pickupDate}</p>
                    <p className="text-[11px] text-slate-500">
                      {b.collectedTimestampLabel || b.pickupTime}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      {b.status === 'Assigned' && (
                        <button
                          type="button"
                          onClick={() => updatePickupStatus(b.id, 'On the Way')}
                          className="px-2.5 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-lg transition inline-flex items-center gap-1 cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>On the Way</span>
                        </button>
                      )}
                      {(b.status === 'In Progress' || b.status === 'On the Way') && (
                        <button
                          type="button"
                          onClick={() =>
                            updatePickupStatus(
                              b.id,
                              'Collected',
                              'Municipal Admin (Driver Phone Confirmation)'
                            )
                          }
                          className="px-2.5 py-1.5 bg-[#006B49] hover:bg-[#005237] text-white font-bold rounded-lg transition inline-flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark Collected</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setReportBooking(b)}
                        title="View Customer Pickup Report"
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(b)}
                        title="Delete Record"
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-[#F0FAF5]">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        {/* Stitch Sticky Top Bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <div className="pl-10 md:pl-0 min-w-0">
            <h1 className="font-headline text-lg sm:text-xl font-semibold text-slate-900 leading-tight">
              Pickup Tracking
            </h1>
            <p className="hidden sm:block text-xs text-slate-500">
              Customer addresses, bag counts, collection reports, and record cleanup
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:border-[#009B68] text-slate-800 text-xs font-bold transition cursor-pointer shrink-0"
          >
            <Download className="w-4 h-4 text-[#006B49]" />
            <span>Export Reports</span>
          </button>
        </header>

        <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          {/* 4 Status Summary Cards */}
          <section aria-label="Pickup tracking status summary" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-slate-500">Pending</span>
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
              <p className="font-headline text-2xl font-semibold text-slate-900 tabular-nums">
                {pendingCount}
              </p>
            </article>

            <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-slate-500">Assigned</span>
                <Truck className="w-5 h-5 text-sky-600" />
              </div>
              <p className="font-headline text-2xl font-semibold text-slate-900 tabular-nums">
                {assignedCount}
              </p>
            </article>

            <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-slate-500">On the Way</span>
                <RefreshCw className="w-5 h-5 text-[#009B68]" />
              </div>
              <p className="font-headline text-2xl font-semibold text-slate-900 tabular-nums">
                {onTheWayCount}
              </p>
            </article>

            <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-slate-500">Collected</span>
                <CheckCircle2 className="w-5 h-5 text-[#006B49]" />
              </div>
              <p className="font-headline text-2xl font-semibold text-[#006B49] tabular-nums">
                {collectedCount}
              </p>
            </article>
          </section>

          {/* Collected Waste Bag Totals Banner */}
          <div className="bg-[#E6F4E9] border border-emerald-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Total Collected Garbage Bags Summary
              </h2>
              <p className="text-xs text-slate-600">
                Aggregated from all pickups marked Collected across municipal routes
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 bg-white border border-emerald-200 px-3 py-1.5 rounded-lg font-bold text-emerald-800">
                <Leaf className="w-4 h-4 text-[#009B68]" />
                Wet Waste: {totalCollectedWetBags} Bags
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white border border-blue-200 px-3 py-1.5 rounded-lg font-bold text-blue-800">
                <Recycle className="w-4 h-4 text-blue-600" />
                Dry Waste: {totalCollectedDryBags} Bags
              </span>
              <span className="inline-flex items-center gap-1.5 bg-[#006B49] text-white px-3 py-1.5 rounded-lg font-bold">
                Total: {totalCollectedWetBags + totalCollectedDryBags} Bags
              </span>
            </div>
          </div>

          {/* Stitch Search & Filter Pill Bar */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                placeholder="Search by Booking ID, customer name, or address..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-xs sm:text-sm pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#009B68] font-medium"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {['All', 'Pending', 'Assigned', 'On the Way', 'Collected'].map((statusOpt) => (
                <button
                  key={statusOpt}
                  type="button"
                  onClick={() => setStatusFilter(statusOpt)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    statusFilter === statusOpt
                      ? 'bg-[#006B49] text-white'
                      : 'border border-slate-300 text-slate-600 hover:border-[#009B68]'
                  }`}
                >
                  {statusOpt}
                </button>
              ))}

              <div className="flex items-center gap-1.5 ml-1">
                <Calendar className="w-4 h-4 text-slate-400" />
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#009B68]"
                />
                {dateFilter && (
                  <button
                    type="button"
                    onClick={() => setDateFilter('')}
                    title="Clear date filter"
                    className="p-1 text-slate-500 hover:text-rose-600 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Section 1: Pending & On the Way Pickups */}
          <section className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="font-headline text-base font-semibold text-slate-900">
                  Customer Pickup Records &amp; Active Tracking ({activeAndPendingFiltered.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Update status after driver phone confirmation or inspect customer reports.
                </p>
              </div>
              <span className="text-xs font-bold text-slate-500 tabular-nums">
                {filteredRecords.length} total records
              </span>
            </div>
            {renderReportTable(
              activeAndPendingFiltered,
              trackableBookings.length === 0
                ? 'No pickup activity available.'
                : 'No pending or on-the-way pickups match your filters.'
            )}
          </section>

          {/* Section 2: Collected Garbage Records */}
          <section className="rounded-xl border border-emerald-200 bg-white shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-emerald-200 bg-[#F4FFF5] flex items-center justify-between">
              <div>
                <h2 className="font-headline text-base font-semibold text-slate-900">
                  Collected Garbage Records ({collectedFiltered.length})
                </h2>
                <p className="text-xs text-slate-600">
                  Completed doorstep collections confirmed by municipal administration
                </p>
              </div>
            </div>
            {renderReportTable(
              collectedFiltered,
              trackableBookings.length === 0
                ? 'No pickup activity available.'
                : 'No collected garbage records match your filters.'
            )}
          </section>
        </div>
      </div>

      {/* Customer Report Detail Modal */}
      {reportBooking && (
        <div className="fixed inset-0 z-50 bg-[#111827]/60 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden">
            <header className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="font-headline text-base font-semibold text-slate-900">
                  Customer Pickup Report
                </h2>
                <p className="font-mono text-xs text-[#006B49] font-bold">{reportBooking.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setReportBooking(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </header>
            <div className="p-6 space-y-3 text-xs text-slate-700">
              <div className="flex justify-between">
                <span className="text-slate-500">Customer Name:</span>
                <span className="font-bold text-slate-900">{reportBooking.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Customer Email:</span>
                <span className="font-medium text-slate-800">{reportBooking.customerEmail}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Pickup Address:</span>
                <span className="font-medium text-slate-800 text-right max-w-[260px]">
                  {reportBooking.address}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Waste Bags:</span>
                <span className="font-bold text-emerald-800">
                  {reportBooking.wetBags || 0} Wet • {reportBooking.dryBags || 0} Dry
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Driver &amp; Truck:</span>
                <span className="font-semibold text-slate-900">
                  {resolveDriverName(reportBooking)} • {resolveTruckNumber(reportBooking)}
                </span>
              </div>
              <div className="flex justify-between items-center pt-1">
                <span className="text-slate-500">Status:</span>
                <StatusBadge status={reportBooking.status} />
              </div>
            </div>
            <footer className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex justify-end">
              <button
                type="button"
                onClick={() => setReportBooking(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-800 hover:bg-slate-100 cursor-pointer"
              >
                Close
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* Admin Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-[#111827]/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden">
            <header className="px-6 py-4 border-b border-slate-200 flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-rose-100 text-rose-700">
                <Trash2 className="w-5 h-5" />
              </span>
              <h2 className="font-headline text-base font-semibold text-slate-900">
                Delete Customer Pickup?
              </h2>
            </header>
            <div className="p-6 space-y-2 text-xs text-slate-600">
              <p>
                Are you sure you want to remove{' '}
                <strong className="text-slate-900">{deleteTarget.customerName}</strong> (
                <span className="font-mono font-bold">{deleteTarget.id}</span>) from the tracking
                dashboard?
              </p>
              <p>
                Use this once the customer&apos;s collection work is completed and you want to clear
                their details from the active dashboard.
              </p>
            </div>
            <footer className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteBooking(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                Delete Record
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
};
