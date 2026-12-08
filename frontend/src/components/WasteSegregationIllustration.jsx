import React from 'react';

export const WasteSegregationIllustration = () => {
  return (
    <div className="w-full rounded-2xl overflow-hidden border border-emerald-200/80 bg-white shadow-sm">
      <svg
        viewBox="0 0 640 320"
        className="w-full h-auto block"
        role="img"
        aria-label="Citizens separating wet and dry waste into municipal recycling bins"
      >
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ecfdf5" />
            <stop offset="100%" stopColor="#f8fafc" />
          </linearGradient>
          <linearGradient id="lawnGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#bbf7d0" />
            <stop offset="100%" stopColor="#86efac" />
          </linearGradient>
        </defs>

        {/* Background Sky & House Facade */}
        <rect width="640" height="320" fill="url(#skyGrad)" />
        <rect x="40" y="34" width="220" height="210" rx="8" fill="#e2e8f0" />
        <rect x="58" y="54" width="70" height="175" rx="4" fill="#cbd5e1" />
        <rect x="66" y="64" width="54" height="72" rx="3" fill="#f8fafc" />
        <rect x="148" y="62" width="90" height="86" rx="4" fill="#94a3b8" />
        <rect x="155" y="69" width="76" height="72" rx="2" fill="#e0f2fe" />
        <line x1="193" y1="69" x2="193" y2="141" stroke="#cbd5e1" strokeWidth="3" />

        {/* Trees & Greenery */}
        <rect x="468" y="128" width="12" height="115" rx="4" fill="#78350f" />
        <circle cx="474" cy="96" r="54" fill="#4ade80" opacity="0.85" />
        <circle cx="436" cy="114" r="36" fill="#22c55e" opacity="0.85" />
        <circle cx="514" cy="112" r="38" fill="#16a34a" opacity="0.8" />
        <circle cx="568" cy="148" r="34" fill="#4ade80" opacity="0.7" />
        <circle cx="540" cy="164" r="28" fill="#22c55e" opacity="0.75" />

        {/* Lawn & Pathway */}
        <rect x="0" y="242" width="640" height="78" fill="url(#lawnGrad)" />
        <rect x="0" y="238" width="640" height="8" fill="#cbd5e1" />

        {/* Left Potted Plant */}
        <polygon points="34,205 64,205 58,242 40,242" fill="#d97706" />
        <ellipse cx="49" cy="194" rx="18" ry="14" fill="#16a34a" />
        <ellipse cx="40" cy="186" rx="9" ry="14" fill="#22c55e" transform="rotate(-18 40 186)" />
        <ellipse cx="58" cy="186" rx="9" ry="14" fill="#22c55e" transform="rotate(18 58 186)" />

        {/* Woman on Left (Wet Waste) */}
        <g>
          {/* Legs */}
          <rect x="175" y="206" width="10" height="76" rx="5" fill="#1e293b" />
          <rect x="193" y="206" width="10" height="76" rx="5" fill="#0f172a" />
          <ellipse cx="180" cy="285" rx="9" ry="4" fill="#334155" />
          <ellipse cx="198" cy="285" rx="9" ry="4" fill="#334155" />
          {/* Skirt/Pants & Top */}
          <path d="M168 164 L210 164 L214 212 L164 212 Z" fill="#1e293b" />
          <path d="M170 116 C170 108 208 108 208 116 L212 164 L166 164 Z" fill="#10b981" />
          {/* Stripes */}
          <line x1="170" y1="128" x2="208" y2="128" stroke="#ecfdf5" strokeWidth="2.5" />
          <line x1="168" y1="140" x2="210" y2="140" stroke="#ecfdf5" strokeWidth="2.5" />
          <line x1="167" y1="152" x2="211" y2="152" stroke="#ecfdf5" strokeWidth="2.5" />
          {/* Arms reaching to bin */}
          <path d="M206 122 L236 136 L232 145 L202 134 Z" fill="#f1c27d" />
          <path d="M170 122 L152 146 L160 152 L176 132 Z" fill="#f1c27d" />
          {/* Head & Hair */}
          <circle cx="189" cy="92" r="14" fill="#f1c27d" />
          <path d="M174 90 C174 74 204 74 204 90 C200 82 178 82 174 90 Z" fill="#7c2d12" />
          <circle cx="174" cy="88" r="7" fill="#7c2d12" />
          {/* Organic peel being dropped */}
          <path d="M236 136 Q246 130 250 144 Q242 146 236 136 Z" fill="#facc15" />
          <circle cx="244" cy="152" r="4" fill="#ef4444" />
        </g>

        {/* Green Wet Waste Bin */}
        <g>
          {/* Open Lid */}
          <rect x="234" y="156" width="76" height="10" rx="4" fill="#15803d" />
          {/* Bin Body */}
          <path d="M238 172 L306 172 L298 282 L246 282 Z" fill="#16a34a" />
          <rect x="234" y="168" width="76" height="10" rx="3" fill="#15803d" />
          {/* Wheels */}
          <circle cx="250" cy="285" r="7" fill="#1e293b" />
          <circle cx="294" cy="285" r="7" fill="#1e293b" />
          {/* Recycle Symbol */}
          <circle cx="272" cy="224" r="16" fill="#dcfce7" opacity="0.95" />
          <path
            d="M272 214 L278 224 L266 224 Z"
            fill="none"
            stroke="#15803d"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <text
            x="272"
            y="256"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="9"
            fontWeight="bold"
          >
            WET
          </text>
        </g>

        {/* Blue-Grey Dry Waste Bin */}
        <g>
          {/* Open Lid */}
          <rect x="332" y="158" width="76" height="10" rx="4" fill="#334155" />
          {/* Items visible in bin */}
          <rect x="344" y="148" width="16" height="22" rx="2" fill="#e2e8f0" transform="rotate(-10 344 148)" />
          <rect x="368" y="144" width="18" height="24" rx="2" fill="#bfdbfe" transform="rotate(8 368 144)" />
          {/* Bin Body */}
          <path d="M336 172 L404 172 L396 282 L344 282 Z" fill="#475569" />
          <rect x="332" y="168" width="76" height="10" rx="3" fill="#334155" />
          {/* Wheels */}
          <circle cx="348" cy="285" r="7" fill="#0f172a" />
          <circle cx="392" cy="285" r="7" fill="#0f172a" />
          {/* Recycle Symbol */}
          <circle cx="370" cy="224" r="16" fill="#e2e8f0" opacity="0.95" />
          <path
            d="M370 214 L376 224 L364 224 Z"
            fill="none"
            stroke="#334155"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <text
            x="370"
            y="256"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="9"
            fontWeight="bold"
          >
            DRY
          </text>
        </g>

        {/* Man on Right (Dry Waste) */}
        <g>
          {/* Legs */}
          <rect x="444" y="198" width="12" height="84" rx="5" fill="#1d4ed8" />
          <rect x="462" y="198" width="12" height="84" rx="5" fill="#1e40af" />
          <ellipse cx="450" cy="285" rx="10" ry="4" fill="#334155" />
          <ellipse cx="468" cy="285" rx="10" ry="4" fill="#334155" />
          {/* Shirt */}
          <path d="M438 118 C438 108 480 108 480 118 L484 198 L434 198 Z" fill="#a3e635" />
          {/* Arms reaching to Dry bin */}
          <path d="M438 126 L402 138 L406 148 L442 138 Z" fill="#f1c27d" />
          <path d="M478 128 L492 162 L482 166 L470 136 Z" fill="#f1c27d" />
          {/* Plastic Bottle in hand */}
          <rect x="388" y="126" width="12" height="24" rx="4" fill="#60a5fa" transform="rotate(-24 388 126)" />
          {/* Head & Hair */}
          <circle cx="459" cy="92" r="14" fill="#f1c27d" />
          <path d="M444 90 C444 74 474 74 474 88 C466 82 452 82 444 90 Z" fill="#78350f" />
        </g>

        {/* Small Bushes */}
        <ellipse cx="320" cy="240" rx="22" ry="10" fill="#15803d" opacity="0.7" />
        <ellipse cx="520" cy="242" rx="34" ry="14" fill="#16a34a" opacity="0.6" />
      </svg>
    </div>
  );
};
