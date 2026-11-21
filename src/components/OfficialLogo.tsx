import React from 'react';

interface OfficialLogoProps {
  className?: string;
  size?: number;
  showShadow?: boolean;
}

export const OfficialLogo: React.FC<OfficialLogoProps> = ({
  className = 'w-12 h-12',
  size = 120,
  showShadow = true
}) => {
  return (
    <svg
      viewBox="0 0 240 240"
      className={`${className} ${showShadow ? 'drop-shadow-sm' : ''}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Bangladesh Legal & Human Rights Services Foundation Official Logo"
    >
      <defs>
        {/* Outer and Inner Gradients */}
        <linearGradient id="blhrsf-blue-ring" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#003366" />
          <stop offset="50%" stopColor="#004b87" />
          <stop offset="100%" stopColor="#002244" />
        </linearGradient>

        <radialGradient id="blhrsf-globe-bg" cx="40%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#0077b6" />
          <stop offset="45%" stopColor="#023e8a" />
          <stop offset="85%" stopColor="#03045e" />
          <stop offset="100%" stopColor="#010e28" />
        </radialGradient>

        <linearGradient id="blhrsf-grid-glow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#90e0ef" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#00b4d8" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#0077b6" stopOpacity="0.5" />
        </linearGradient>

        {/* Circular text paths */}
        {/* Upper path: Clockwise arc from 210deg to -30deg (radius 88) */}
        <path
          id="upper-arc-path"
          d="M 33 120 A 87 87 0 1 1 207 120"
          fill="none"
        />

        {/* Lower path: Clockwise arc along bottom for Bengali motto */}
        <path
          id="lower-arc-path"
          d="M 200 135 A 86 86 0 0 1 40 135"
          fill="none"
        />

        {/* Filter for subtle 3D lighting */}
        <radialGradient id="globe-highlight" cx="35%" cy="30%" r="55%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="40%" stopColor="#ffffff" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.5" />
        </radialGradient>
      </defs>

      {/* 1. Outer Dark Blue Edge Circle */}
      <circle cx="120" cy="120" r="118" fill="#ffffff" stroke="#003366" strokeWidth="3" />
      <circle cx="120" cy="120" r="114" fill="none" stroke="#004b87" strokeWidth="1" />

      {/* 2. Text Band Ring (White) */}
      <circle cx="120" cy="120" r="113" fill="#ffffff" />

      {/* 3. Inner Ring Borders */}
      <circle cx="120" cy="120" r="68" fill="none" stroke="#004b87" strokeWidth="2" />
      <circle cx="120" cy="120" r="66" fill="none" stroke="#003366" strokeWidth="0.8" />

      {/* 4. Upper English Text along circular arc */}
      <text
        fill="#003366"
        fontSize="9.8"
        fontWeight="800"
        fontFamily="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
        letterSpacing="0.08em"
      >
        <textPath
          href="#upper-arc-path"
          startOffset="50%"
          textAnchor="middle"
        >
          BANGLADESH LEGAL &amp; HUMAN RIGHTS SERVICES FOUNDATION
        </textPath>
      </text>

      {/* 5. Left and Right 5-pointed Stars (★) */}
      <g fill="#004b87">
        {/* Left Star */}
        <path d="M 26 120 l 2.5 1.5 l -0.7 -2.9 l 2.2 -1.9 l -2.9 -0.2 l -1.1 -2.7 l -1.1 2.7 l -2.9 0.2 l 2.2 1.9 l -0.7 2.9 z" transform="scale(1.1) translate(-2, -12)" />
        {/* Right Star */}
        <path d="M 192 120 l 2.5 1.5 l -0.7 -2.9 l 2.2 -1.9 l -2.9 -0.2 l -1.1 -2.7 l -1.1 2.7 l -2.9 0.2 l 2.2 1.9 l -0.7 2.9 z" transform="scale(1.1) translate(-2, -12)" />
      </g>

      {/* 6. Lower Bengali Motto along circular arc: ন্যায়বিচার • মানবাধিকার • বিশ্ব শান্তি */}
      <text
        fill="#003366"
        fontSize="10.5"
        fontWeight="700"
        fontFamily="'Hind Siliguri', 'Tiro Bangla', sans-serif"
        letterSpacing="0.05em"
      >
        <textPath
          href="#lower-arc-path"
          startOffset="50%"
          textAnchor="middle"
        >
          ন্যায়বিচার • মানবাধিকার • বিশ্ব শান্তি
        </textPath>
      </text>

      {/* 7. Central 3D Globe */}
      <g>
        {/* Globe Base Sphere with Radial Gradient */}
        <circle cx="120" cy="120" r="64" fill="url(#blhrsf-globe-bg)" />

        {/* Latitude Lines (Horizontal Ellipses) */}
        <g stroke="url(#blhrsf-grid-glow)" strokeWidth="1.2" fill="none" opacity="0.85">
          {/* Equator */}
          <line x1="56" y1="120" x2="184" y2="120" strokeWidth="1.4" />
          
          {/* Parallels (North and South) */}
          <ellipse cx="120" cy="100" rx="60.5" ry="14" />
          <ellipse cx="120" cy="80" rx="50" ry="11" />
          <ellipse cx="120" cy="67" rx="35" ry="7.5" />
          
          <ellipse cx="120" cy="140" rx="60.5" ry="14" />
          <ellipse cx="120" cy="160" rx="50" ry="11" />
          <ellipse cx="120" cy="173" rx="35" ry="7.5" />

          {/* Longitude Lines (Vertical Meridians) */}
          {/* Prime Meridian */}
          <line x1="120" y1="56" x2="120" y2="184" strokeWidth="1.4" />

          {/* Curved Meridians */}
          <ellipse cx="120" cy="120" rx="20" ry="64" />
          <ellipse cx="120" cy="120" rx="42" ry="64" />
          <ellipse cx="120" cy="120" rx="57" ry="64" />
        </g>

        {/* Center Coordinate Crosshair Accent */}
        <circle cx="120" cy="120" r="2.5" fill="#90e0ef" opacity="0.9" />

        {/* 3D Sphere Highlight / Specular Reflection */}
        <circle cx="120" cy="120" r="64" fill="url(#globe-highlight)" pointerEvents="none" />
      </g>
    </svg>
  );
};
