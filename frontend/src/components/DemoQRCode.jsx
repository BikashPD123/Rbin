import React, { useState } from 'react';
import { Copy, Check, ShieldAlert, Sparkles } from 'lucide-react';
import { formatINR } from '../utils/currency';

export const DemoQRCode = ({ amount, transactionId, setTransactionId }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (transactionId) {
      navigator.clipboard.writeText(transactionId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const generateNewDemoId = () => {
    const randomUTR = `DEMO-UPI-${Math.floor(100000 + Math.random() * 900000)}`;
    setTransactionId(randomUTR);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm text-center space-y-4">
      {/* Demo Warning Banner */}
      <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3 text-left flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs">
          <p className="font-bold text-amber-800 uppercase tracking-wide">
            Simulated Demo Payment Only
          </p>
          <p className="text-amber-700 mt-0.5 leading-relaxed">
            This QR code is strictly for <strong>demonstration purposes</strong>. Do not scan with actual bank apps. Booking remains <strong>Pending Payment Verification</strong> until verified by Municipal Admin.
          </p>
        </div>
      </div>

      {/* QR Code Container */}
      <div className="inline-block p-4 bg-emerald-50 rounded-2xl border border-emerald-200">
        <div className="w-44 h-44 bg-white rounded-xl p-2 mx-auto flex flex-col items-center justify-center relative shadow-sm border border-slate-200">
          {/* Simulated QR Code SVG Graphic */}
          <svg
            className="w-full h-full text-slate-800"
            viewBox="0 0 100 100"
            fill="currentColor"
          >
            {/* Corner Markers */}
            <rect x="5" y="5" width="28" height="28" rx="4" fill="#0f172a" />
            <rect x="9" y="9" width="20" height="20" rx="2" fill="#ffffff" />
            <rect x="13" y="13" width="12" height="12" rx="1" fill="#059669" />

            <rect x="67" y="5" width="28" height="28" rx="4" fill="#0f172a" />
            <rect x="71" y="9" width="20" height="20" rx="2" fill="#ffffff" />
            <rect x="75" y="13" width="12" height="12" rx="1" fill="#059669" />

            <rect x="5" y="67" width="28" height="28" rx="4" fill="#0f172a" />
            <rect x="9" y="71" width="20" height="20" rx="2" fill="#ffffff" />
            <rect x="13" y="75" width="12" height="12" rx="1" fill="#059669" />

            {/* Pattern Dots */}
            <rect x="38" y="8" width="5" height="5" />
            <rect x="48" y="14" width="5" height="5" />
            <rect x="58" y="8" width="5" height="5" />
            <rect x="40" y="24" width="6" height="6" fill="#059669" />
            <rect x="54" y="22" width="5" height="5" />

            <rect x="8" y="38" width="6" height="6" />
            <rect x="18" y="46" width="5" height="5" />
            <rect x="26" y="38" width="5" height="5" />
            <rect x="12" y="54" width="6" height="6" />

            {/* Center Rbin Stamp */}
            <rect x="38" y="38" width="24" height="24" rx="4" fill="#10b981" />
            <text
              x="50"
              y="53"
              fill="white"
              fontSize="9"
              fontWeight="bold"
              textAnchor="middle"
              dominantBaseline="middle"
            >
              Rbin
            </text>

            <rect x="68" y="40" width="5" height="5" />
            <rect x="78" y="48" width="6" height="6" />
            <rect x="86" y="38" width="6" height="6" fill="#059669" />
            <rect x="72" y="56" width="5" height="5" />

            <rect x="38" y="68" width="6" height="6" />
            <rect x="50" y="74" width="6" height="6" fill="#059669" />
            <rect x="42" y="84" width="5" height="5" />
            <rect x="54" y="86" width="5" height="5" />
            <rect x="68" y="72" width="6" height="6" />
            <rect x="78" y="82" width="6" height="6" />
            <rect x="86" y="70" width="6" height="6" />
          </svg>
        </div>
        <p className="text-xs font-mono font-medium text-emerald-800 mt-2">
          UPI ID: <span className="font-bold">rbin.municipal.demo@gov</span>
        </p>
      </div>

      {/* Amount info */}
      <div className="mt-2 mb-4">
        <span className="text-xs text-slate-500 font-medium">Payable Pickup Fee</span>
        <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
          {formatINR(amount)}
        </div>
      </div>

      {/* Auto-filled Demo Transaction Reference Input */}
      <div className="text-left bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-700">
            Demo Transaction Reference (UTR)
          </label>
          <button
            type="button"
            onClick={generateNewDemoId}
            className="text-[11px] text-[#006B49] hover:text-[#005237] font-bold flex items-center gap-1 cursor-pointer"
          >
            <Sparkles className="w-3 h-3" />
            Generate New
          </button>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={transactionId}
            onChange={(e) => setTransactionId(e.target.value)}
            placeholder="Enter or generate Demo UTR"
            className="w-full text-xs font-mono bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#009B68] font-bold"
          />
          <button
            type="button"
            onClick={handleCopy}
            title="Copy Reference"
            className="p-2 border border-slate-300 rounded-lg bg-white hover:bg-slate-100 text-slate-600 transition"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
        <p className="text-[11px] text-slate-500 leading-tight">
          Keep this reference ID. The municipal administrator will verify this demo reference before approving your pickup.
        </p>
      </div>
    </div>
  );
};

