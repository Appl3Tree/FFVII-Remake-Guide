import { memo } from 'react';

/**
 * Lightweight zero-inline-style Midgar 8-Sector Reactor Plate tactical HUD radar emblem.
 */
export const MidgarSectorPlateSvg = memo(function MidgarSectorPlateSvg({
  size = 86,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 96 96"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {/* Outer Midgar upper-plate steel perimeter */}
      <circle
        cx="48"
        cy="48"
        r="44"
        fill="var(--bg-inset)"
        fillOpacity="0.65"
        stroke="var(--border-steel)"
        strokeWidth="1.5"
      />
      <circle
        cx="48"
        cy="48"
        r="37"
        fill="none"
        stroke="var(--border-silver)"
        strokeOpacity="0.55"
        strokeWidth="1"
        strokeDasharray="6 3"
      />
      {/* Highlighted Sector 7 pizza-slice wedge (lower-left quadrant) */}
      <path
        d="M48 48 L15 71 A40 40 0 0 1 9 48 Z"
        fill="var(--accent-mako)"
        fillOpacity="0.22"
        stroke="var(--accent-mako)"
        strokeWidth="1.25"
      />
      {/* 8 Sector radial dividing struts */}
      <line x1="48" y1="6" x2="48" y2="90" stroke="var(--border-subtle)" strokeWidth="1" />
      <line x1="6" y1="48" x2="90" y2="48" stroke="var(--border-subtle)" strokeWidth="1" />
      <line x1="18" y1="18" x2="78" y2="78" stroke="var(--border-subtle)" strokeWidth="1" />
      <line x1="78" y1="18" x2="18" y2="78" stroke="var(--border-subtle)" strokeWidth="1" />

      {/* 8 Outer Mako Reactor nodes */}
      <circle cx="48" cy="11" r="2.6" fill="var(--accent-cyan)" />
      <circle cx="74" cy="22" r="2.6" fill="var(--accent-cyan)" />
      <circle cx="85" cy="48" r="2.6" fill="var(--accent-cyan)" />
      <circle cx="74" cy="74" r="2.6" fill="var(--accent-cyan)" />
      <circle cx="48" cy="85" r="2.6" fill="var(--accent-cyan)" />
      <circle cx="22" cy="74" r="2.6" fill="var(--accent-mako)" />
      <circle cx="11" cy="48" r="3.2" fill="var(--accent-mako)" stroke="var(--border-silver)" strokeWidth="1" />
      <circle cx="22" cy="22" r="2.6" fill="var(--accent-cyan)" />

      {/* Central Shinra Building hub */}
      <polygon
        points="48,34 59,41 59,55 48,62 37,55 37,41"
        fill="var(--bg-elevated)"
        stroke="var(--border-silver)"
        strokeWidth="1.5"
      />
      <circle cx="48" cy="48" r="5.5" fill="var(--accent-mako)" />
      <circle cx="46.3" cy="46.2" r="1.6" fill="#ffffff" fillOpacity="0.85" />
    </svg>
  );
});
