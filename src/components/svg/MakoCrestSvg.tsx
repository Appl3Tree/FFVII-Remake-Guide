import { memo } from 'react';

interface MakoCrestSvgProps {
  size?: number;
  className?: string;
}

export const MakoCrestSvg = memo(function MakoCrestSvg({
  size = 32,
  className,
}: MakoCrestSvgProps) {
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
      {/* Outer beveled Shinra reactor octagon */}
      <polygon
        points="13,2 27,2 38,13 38,27 27,38 13,38 2,27 2,13"
        fill="var(--bg-inset)"
        stroke="var(--border-mako)"
        strokeWidth="1.75"
        strokeLinejoin="miter"
      />
      {/* Inner tactical reactor ring */}
      <polygon
        points="14.5,6.5 25.5,6.5 33.5,14.5 33.5,25.5 25.5,33.5 14.5,33.5 6.5,25.5 6.5,14.5"
        fill="none"
        stroke="var(--accent-mako)"
        strokeWidth="1"
        strokeDasharray="3 2"
      />
      {/* Cardinal reactor conduit ticks */}
      <line x1="20" y1="2.5" x2="20" y2="9.5" stroke="var(--accent-cyan)" strokeWidth="1.5" />
      <line x1="20" y1="30.5" x2="20" y2="37.5" stroke="var(--accent-cyan)" strokeWidth="1.5" />
      <line x1="2.5" y1="20" x2="9.5" y2="20" stroke="var(--accent-cyan)" strokeWidth="1.5" />
      <line x1="30.5" y1="20" x2="37.5" y2="20" stroke="var(--accent-cyan)" strokeWidth="1.5" />
      {/* Central Mako Materia core */}
      <circle
        cx="20"
        cy="20"
        r="8.2"
        fill="var(--accent-mako-soft)"
        stroke="var(--accent-mako)"
        strokeWidth="1.75"
      />
      <circle cx="20" cy="20" r="4.4" fill="var(--accent-mako)" />
      <circle cx="17.8" cy="17.8" r="1.5" fill="var(--accent-cyan-strong)" />
    </svg>
  );
});
