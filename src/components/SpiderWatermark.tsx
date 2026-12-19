import React from 'react';

export const SpiderWatermark: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      data-testid="spider-bg-watermark"
      className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden select-none"
    >
      {/* Custom-made symmetrical Spider-Man emblem (White spider + Black crest/details) at exact 20% opacity */}
      <svg
        viewBox="0 0 800 800"
        fill="none"
        className="h-[min(90vh,800px)] w-[min(94vw,800px)] opacity-20"
        style={{ opacity: 0.2 }}
      >
        <defs>
          <radialGradient id="sp-black-medallion" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.95" />
            <stop offset="72%" stopColor="#000000" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>

          <filter id="sp-crisp-shadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#000000" floodOpacity="0.95" />
          </filter>
        </defs>

        {/* Black Backing Medallion & Web Frame */}
        <circle cx="400" cy="400" r="370" fill="url(#sp-black-medallion)" />

        <g stroke="#000000" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
          <line x1="400" y1="45" x2="400" y2="755" />
          <line x1="45" y1="400" x2="755" y2="400" />
          <line x1="138" y1="138" x2="662" y2="662" />
          <line x1="662" y1="138" x2="138" y2="662" />
          <line x1="215" y1="78" x2="585" y2="722" />
          <line x1="585" y1="78" x2="215" y2="722" />
          <line x1="78" y1="215" x2="722" y2="585" />
          <line x1="722" y1="215" x2="78" y2="585" />

          <polygon
            points="400,220 527,273 580,400 527,527 400,580 273,527 220,400 273,273"
            fill="none"
          />
          <polygon
            points="400,130 591,209 670,400 591,591 400,670 209,591 130,400 209,209"
            fill="none"
          />
          <circle cx="400" cy="400" r="335" strokeWidth="5" fill="none" />
        </g>

        {/* Crisp White Spider-Man Emblem with Black Outline & Suit Panel Cuts */}
        <g
          filter="url(#sp-crisp-shadow)"
          stroke="#000000"
          strokeWidth="3.5"
          strokeLinejoin="round"
        >
          {/* === LEFT 4 LEGS === */}
          {/* Leg 1 (Upper Inner) */}
          <path
            d="M376 322 L308 242 L286 106 L326 226 L382 308 Z"
            fill="#FFFFFF"
          />
          {/* Leg 2 (Upper Outer) */}
          <path
            d="M368 340 L254 276 L202 156 L266 254 L372 326 Z"
            fill="#FFFFFF"
          />
          {/* Leg 3 (Lower Outer) */}
          <path
            d="M366 364 L222 414 L168 584 L240 434 L370 380 Z"
            fill="#FFFFFF"
          />
          {/* Leg 4 (Lower Inner) */}
          <path
            d="M376 386 L282 486 L260 682 L306 504 L384 404 Z"
            fill="#FFFFFF"
          />

          {/* === RIGHT 4 LEGS (Exact Mirror about x=400) === */}
          {/* Leg 1 (Upper Inner) */}
          <path
            d="M424 322 L492 242 L514 106 L474 226 L418 308 Z"
            fill="#FFFFFF"
          />
          {/* Leg 2 (Upper Outer) */}
          <path
            d="M432 340 L546 276 L598 156 L534 254 L428 326 Z"
            fill="#FFFFFF"
          />
          {/* Leg 3 (Lower Outer) */}
          <path
            d="M434 364 L578 414 L632 584 L560 434 L430 380 Z"
            fill="#FFFFFF"
          />
          {/* Leg 4 (Lower Inner) */}
          <path
            d="M424 386 L518 486 L540 682 L494 504 L416 404 Z"
            fill="#FFFFFF"
          />

          {/* === HEAD & MANDIBLES === */}
          <polygon
            points="400,256 420,280 415,314 400,322 385,314 380,280"
            fill="#FFFFFF"
          />
          {/* Sharp Twin Mandible Pincers */}
          <polygon points="384,264 374,234 393,254" fill="#FFFFFF" />
          <polygon points="416,264 426,234 407,254" fill="#FFFFFF" />

          {/* === ANGULAR THORAX === */}
          <polygon
            points="400,320 432,340 422,386 400,396 378,386 368,340"
            fill="#FFFFFF"
          />

          {/* === TAPERED CHEVRON ABDOMEN === */}
          <polygon
            points="400,398 434,432 422,524 400,594 378,524 366,432"
            fill="#FFFFFF"
          />
        </g>

        {/* Crisp Black Suit-Panel Cutouts Inside the White Spider */}
        <g stroke="#000000" strokeLinecap="round" fill="#000000">
          {/* Neck separation gap */}
          <line x1="382" y1="318" x2="418" y2="318" strokeWidth="4" />
          {/* Waist pinch separation */}
          <line x1="376" y1="395" x2="424" y2="395" strokeWidth="4.5" />
          {/* Center vertical thorax & abdomen ridge line */}
          <line x1="400" y1="326" x2="400" y2="390" strokeWidth="2.5" />
          <line x1="400" y1="404" x2="400" y2="578" strokeWidth="2.5" />
          {/* Angular chevron abdomen armor cuts */}
          <path d="M372 454 L400 472 L428 454" fill="none" strokeWidth="2.8" />
          <path d="M378 498 L400 514 L422 498" fill="none" strokeWidth="2.5" />
          {/* Black eye-like angular glint on head */}
          <polygon points="390,278 397,288 389,290" />
          <polygon points="410,278 403,288 411,290" />
        </g>
      </svg>
    </div>
  );
};
