import { useId } from 'react';

export function MeteorCrestSvg({ size = 34, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M14 2.5h20L45.5 14v20L34 45.5H14L2.5 34V14Z"
        fill="var(--bg-elevated)"
        stroke="var(--border-silver)"
        strokeWidth="2"
      />
      <circle cx="26" cy="25" r="16" fill="none" stroke="var(--emblem-ring-subtle)" strokeDasharray="7 4" />
      <path
        d="M7 9c9 8 15 8 23 10 6 1 11 6 10 12-1 6-7 10-13 9-5-1-7-5-9-11C15 21 10 17 7 9Z"
        fill="var(--emblem-tail-cyan)"
        stroke="var(--emblem-tail-deep)"
        strokeWidth="1.1"
      />
      <path d="M7 9c10 10 16 9 23 13 6 4 7 9 3 13-6 4-11-3-13-9C17 18 12 16 7 9Z" fill="var(--emblem-tail-mako)" />
      <path d="m29 21 1.8 6.7 7.2 1.3-7.2 1.5L29 37l-1.7-6.5L21 29l6.3-1.3Z" fill="var(--emblem-core-white)" />
    </svg>
  );
}

const METEOR_BODY =
  'M42 18C118 70 193 76 260 108c26 12 49 14 72 18 26 4 49 19 57 42 10 28-6 56-33 63-27 7-54-4-67-26-13-23-28-43-57-58C169 116 95 106 42 18Z';

function MeteorArtwork() {
  const id = useId();
  const halo = `${id}-halo`;
  const wake = `${id}-wake`;
  const streak = `${id}-streak`;
  const core = `${id}-core`;

  return (
    <svg
      viewBox="0 0 480 244"
      width="480"
      height="244"
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none block h-auto w-full max-w-[30rem] select-none"
    >
      <defs>
        <radialGradient id={halo}>
          <stop offset="0%" stopColor="var(--emblem-core-mako)" stopOpacity="0.55" />
          <stop offset="55%" stopColor="var(--emblem-tail-cyan)" stopOpacity="0.15" />
          <stop offset="100%" stopColor="var(--emblem-tail-cyan)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={wake} gradientUnits="userSpaceOnUse" x1="42" y1="18" x2="376" y2="216">
          <stop offset="0%" stopColor="var(--emblem-tail-cyan)" stopOpacity="0.15" />
          <stop offset="38%" stopColor="var(--emblem-tail-cyan)" />
          <stop offset="72%" stopColor="var(--emblem-tail-mako)" />
          <stop offset="100%" stopColor="var(--emblem-tail-deep)" />
        </linearGradient>
        <linearGradient id={streak} gradientUnits="userSpaceOnUse" x1="48" y1="20" x2="358" y2="190">
          <stop offset="0%" stopColor="var(--emblem-tail-cyan)" stopOpacity="0.1" />
          <stop offset="57%" stopColor="var(--emblem-core-mako)" />
          <stop offset="100%" stopColor="var(--emblem-core-white)" />
        </linearGradient>
        <radialGradient id={core} cx="42%" cy="39%" r="59%">
          <stop offset="0%" stopColor="var(--emblem-core-white)" />
          <stop offset="39%" stopColor="var(--emblem-core-mako)" />
          <stop offset="77%" stopColor="var(--emblem-tail-cyan)" />
          <stop offset="100%" stopColor="var(--emblem-tail-deep)" />
        </radialGradient>
      </defs>

      <ellipse cx="318" cy="151" rx="151" ry="91" fill={`url(#${halo})`} />
      {/* Eight Midgar sectors frame the impact trajectory. */}
      <g fill="none" stroke="var(--emblem-ring-subtle)">
        <circle cx="288" cy="120" r="109" strokeDasharray="2 7" />
        <circle cx="288" cy="120" r="96" />
        <circle cx="288" cy="120" r="86" strokeDasharray="32 7 2 7" />
        <path d="M251 31h74l52 52v74l-52 52h-74l-52-52V83Z" />
        <path d="M288 11v27m0 164v27M179 120h27m164 0h27M211 43l19 19m116 116 19 19m0-154-19 19M230 178l-19 19" />
        <path d="M26 120h127m270 0h31" />
      </g>
      <path d="M156 117l8 3-8 3Zm264 0-8 3 8 3Z" fill="var(--emblem-ring)" />

      <path d="M35 8C134 68 212 77 289 118c-47-20-80-19-131-38C114 65 63 38 35 8Z" fill={`url(#${streak})`} />
      <path d="M63 61c63 57 121 65 191 106 25 15 37 40 64 55-35-1-49-23-72-43C175 131 120 138 63 61Z" fill={`url(#${wake})`} />
      <path d={METEOR_BODY} fill={`url(#${wake})`} />
      <path d="M53 27c77 64 153 70 218 103 23 12 38 17 65 20-22 5-48 4-79-11C181 100 113 95 53 27Z" fill={`url(#${streak})`} />
      <path d="M92 34c67 35 132 34 211 76" fill="none" stroke={`url(#${streak})`} strokeWidth="2" strokeLinecap="round" />
      <path d="M97 101c47 28 107 37 153 66 24 16 31 34 46 45" fill="none" stroke={`url(#${streak})`} strokeWidth="1.75" strokeLinecap="round" />

      <path
        d="M296 146c16-16 42-16 63-5 21 11 32 34 23 55-9 24-40 32-63 19-25-14-38-43-23-69Z"
        fill={`url(#${core})`}
        stroke="var(--emblem-core-ring)"
        strokeWidth="1.25"
      />
      <path d="M298 167c12-22 39-32 63-17-28-8-43 4-52 22-5 12-3 23 2 32-13-7-20-22-13-37Z" fill={`url(#${streak})`} />
      <path d="M366 154c11 11 16 27 8 41-10 19-31 25-52 14 27 5 48-17 44-55Z" fill="var(--emblem-tail-deep)" fillOpacity="0.48" />
      <path d="M330 142l4 26 48 7-48 5-4 28-5-28-44-5 44-7Z" fill="var(--emblem-core-white)" />
      <circle cx="330" cy="175" r="5" fill="var(--emblem-core-white)" />

      <g fill="var(--emblem-tail-mako)">
        <circle cx="74" cy="24" r="1.7" /><circle cx="141" cy="84" r="2" />
        <circle cx="204" cy="138" r="1.5" /><circle cx="271" cy="172" r="2" />
        <circle cx="363" cy="129" r="2.5" /><circle cx="397" cy="154" r="1.4" />
      </g>
    </svg>
  );
}

export function MainMenuTitleLockup({
  platformLabel,
  platformBadge,
}: {
  platformLabel: string;
  platformBadge: string;
}) {
  return (
    <div className="ff7-title-stage px-3 pb-5 pt-4 sm:px-6 sm:pb-6 sm:pt-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="mako-badge-teal rounded-[2px] px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-widest">
          Sector 0 // Midgar Main Terminal
        </span>
        <span className="mako-badge-cyan rounded-[2px] px-2.5 py-0.5 font-mono text-[11px] font-bold">
          {platformLabel} · {platformBadge}
        </span>
      </div>

      <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
        <MeteorArtwork />
        <h1 id="hub-title" className="ff7-title-wordmark">
          <span className="ff7-title-main">
            FINAL FANTASY <span className="ff7-title-numeral">VII</span>
          </span>{' '}
          <span className="ff7-title-sub">REMAKE INTERGRADE</span>
        </h1>
        <p className="mt-2 font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--text-secondary)]">
          100% Play Log · Base Campaign &amp; Episode INTERmission
        </p>
      </div>
    </div>
  );
}
