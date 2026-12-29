import { memo, useId } from 'react';

interface MakoCrestSvgProps {
  size?: number;
  className?: string;
}

export const MakoCrestSvg = memo(function MakoCrestSvg({
  size = 32,
  className,
}: MakoCrestSvgProps) {
  const uid = useId();
  const coreGradId = `${uid}-mako-core`;
  const chamberGradId = `${uid}-cobalt-chamber`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <defs>
        <linearGradient id={chamberGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--bg-elevated)" />
          <stop offset="100%" stopColor="var(--bg-inset)" />
        </linearGradient>
        <radialGradient id={coreGradId} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#c6ffef" />
          <stop offset="50%" stopColor="var(--accent-mako)" />
          <stop offset="100%" stopColor="var(--accent-mako-soft)" />
        </radialGradient>
      </defs>

      {/* Outer beveled Shinra silver-steel octagon */}
      <polygon
        points="12,2 28,2 38,12 38,28 28,38 12,38 2,28 2,12"
        fill={`url(#${chamberGradId})`}
        stroke="var(--border-silver)"
        strokeWidth="2"
        strokeLinejoin="miter"
      />
      {/* Inner tactical Mako conduit octagon */}
      <polygon
        points="14,6 26,6 34,14 34,26 26,34 14,34 6,26 6,14"
        fill="none"
        stroke="var(--accent-mako)"
        strokeWidth="1.1"
        strokeDasharray="3.5 2"
      />
      {/* Cardinal reactor brackets */}
      <line x1="20" y1="2.5" x2="20" y2="9.5" stroke="var(--accent-mako)" strokeWidth="1.75" />
      <line x1="20" y1="30.5" x2="20" y2="37.5" stroke="var(--accent-mako)" strokeWidth="1.75" />
      <line x1="2.5" y1="20" x2="9.5" y2="20" stroke="var(--accent-cyan)" strokeWidth="1.75" />
      <line x1="30.5" y1="20" x2="37.5" y2="20" stroke="var(--accent-cyan)" strokeWidth="1.75" />
      {/* Central Materia orb housing + glowing Mako core */}
      <circle
        cx="20"
        cy="20"
        r="8.8"
        fill="var(--bg-inset)"
        stroke="var(--border-silver)"
        strokeWidth="1.5"
      />
      <circle cx="20" cy="20" r="6.3" fill={`url(#${coreGradId})`} />
      <circle cx="17.8" cy="17.6" r="1.6" fill="#ffffff" fillOpacity="0.85" />
    </svg>
  );
});
