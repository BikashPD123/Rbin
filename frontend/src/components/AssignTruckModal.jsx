import React, { useState } from 'react';
import { X, Truck, Check, Shield, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AssignTruckModal = ({ booking, onClose }) => {
  const { drivers, assignTruckAndStaff } = useApp();

  const activeDrivers = drivers.filter((d) => d.status === 'Active');
  const [selectedDriverId, setSelectedDriverId] = useState(activeDrivers[0]?.id || '');
  const [truckNumber, setTruckNumber] = useState(activeDrivers[0]?.truckNumber || '');

  if (!booking) return null;

  const selectedDriver = activeDrivers.find((d) => d.id === selectedDriverId) || null;

  const handleDriverChange = (driverId) => {
    setSelectedDriverId(driverId);
    const drv = activeDrivers.find((d) => d.id === driverId);
    if (drv?.truckNumber) {
      setTruckNumber(drv.truckNumber);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDriver) return;
    const assignedTruckValue = truckNumber.trim() || selectedDriver.truckNumber;
    const staffLabel = `${selectedDriver.name} (Reg: ${selectedDriver.registrationNumber})`;
    const result = await assignTruckAndStaff(booking.id, assignedTruckValue, staffLabel, selectedDriver);
    if (result?.success !== false) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-emerald-800 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-700 rounded-lg">
              <Truck className="w-5 h-5 text-emerald-200" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight">Assign Driver &amp; Truck</h3>
              <p className="text-xs text-emerald-200">
                Booking #{booking.id} • {booking.customerName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-700/50 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Booking Summary Box */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-700 space-y-1.5">
            <div className="flex justify-between items-center pb-1.5 border-b border-slate-200">
              <span className="font-semibold text-slate-800">Pickup Location:</span>
              <span className="text-slate-600 font-medium truncate max-w-[220px]" title={booking.address}>
                {booking.address}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <div>
                <span className="text-slate-500">Waste Details:</span>
                <p className="font-semibold text-emerald-800">
                  {booking.wetBags} Wet Bags • {booking.dryBags} Dry Bags
                </p>
              </div>
              <div>
                <span className="text-slate-500">Slot Scheduled:</span>
                <p className="font-medium text-slate-800">
                  {booking.pickupDate} ({booking.pickupTime})
                </p>
              </div>
            </div>
          </div>

          {activeDrivers.length === 0 ? (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">No active drivers added yet</p>
                <p className="mt-0.5">
                  Please add an active driver in the Municipal Drivers section before assigning pickups.
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Select Active Municipal Driver */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-emerald-600" />
                  Select Active Driver
                </label>
                <select
                  value={selectedDriverId}
                  onChange={(e) => handleDriverChange(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 font-medium"
                >
                  {activeDrivers.map((drv) => (
                    <option key={drv.id} value={drv.id}>
                      {drv.name} — Reg: {drv.registrationNumber} ({drv.truckNumber})
                    </option>
                  ))}
                </select>
              </div>

              {/* Assigned Truck Registration Number */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-emerald-600" />
                  Truck Registration Number
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter truck registration number"
                  value={truckNumber}
                  onChange={(e) => setTruckNumber(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                />
              </div>
            </>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={activeDrivers.length === 0}
              className="px-5 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-xl shadow-md shadow-emerald-600/20 transition flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Confirm Assignment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
