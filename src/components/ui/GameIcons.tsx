import type { ReactNode } from 'react';
import { MateriaSocketStrip, type MateriaOrbTone } from './MateriaSocketStrip';

export interface GameIconProps {
  className?: string;
}

export type MateriaTone = Exclude<MateriaOrbTone, 'empty'>;

const ORB_SLOTS: Record<MateriaTone, readonly MateriaTone[]> = {
  magic: ['magic'],
  command: ['command'],
  complete: ['complete'],
  summon: ['summon'],
  support: ['support'],
};
const LINKED_ORBS = [['support', 'magic']] as const;

export function MateriaOrbIcon({ tone = 'magic', className = 'h-4 w-4' }: GameIconProps & { tone?: MateriaTone }) {
  return <MateriaSocketStrip singles={ORB_SLOTS[tone]} className={className} />;
}

export function LinkedMateriaOrbsIcon({ className = 'h-4 w-6' }: GameIconProps) {
  return <MateriaSocketStrip linkedPairs={LINKED_ORBS} className={className} />;
}

function Glyph({ children, className }: GameIconProps & { children: ReactNode }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className ? `shrink-0 ${className}` : 'shrink-0'}
    >
      {children}
    </svg>
  );
}

export function MenuCursorIcon({ className }: GameIconProps) {
  return (
    <svg viewBox="0 0 28 20" width="28" height="20" className={className} aria-hidden="true" focusable="false">
      <g stroke="var(--cursor-outline)" strokeWidth="1.4" strokeLinejoin="round">
        <rect x="1.5" y="6.2" width="4.2" height="8" rx="1" fill="var(--cursor-cuff)" />
        <path
          d="m5.3 6.7 5.9-2.1c1.3-.5 2.5 0 3.1 1h9.9c1.5 0 2.3.8 2.3 1.9s-.9 1.9-2.3 1.9h-6.8l.8 1.2c.6.8.2 2-1 2.2l-1.1.2c.5.9 0 2-1.1 2.2l-1.7.2c-2.4.4-5.2-.2-6.8-1.6l-1.2-.7Z"
          fill="var(--cursor-fill)"
        />
      </g>
      <path d="M12.6 9.4h4.5m-4.9 2.5 3.9.3" fill="none" stroke="var(--cursor-shade)" strokeWidth="1.05" strokeLinecap="round" />
    </svg>
  );
}

export function MidgarReactorIcon({ className }: GameIconProps) {
  return (
    <Glyph className={className}>
      <path d="M8 2.5h8l5.5 5.5v8L16 21.5H8L2.5 16V8Z" />
      <path d="M12 2.5v5.4m0 8.2v5.4M2.5 12h5.4m8.2 0h5.4M5.3 5.3l3.8 3.8m5.8 5.8 3.8 3.8m0-13.4-3.8 3.8m-5.8 5.8-3.8 3.8" strokeWidth="1.15" />
      <circle cx="12" cy="12" r="4.1" fill="var(--bg-inset)" />
      <circle cx="12" cy="12" r="1.8" fill="var(--accent-mako)" stroke="none" />
    </Glyph>
  );
}

export function BusterSwordIcon({ className }: GameIconProps) {
  return (
    <Glyph className={className}>
      <path d="M8 12.5 17.8 2.7h3.4v5.4L12 17.3Z" fill="currentColor" fillOpacity="0.18" />
      <path d="m10.6 15.4 9.1-9.2M6.2 11.1l7.6 7.6M8.4 15.1l-5.6 5.7" />
      <circle cx="11.7" cy="12.2" r="1.1" fill="var(--accent-mako)" stroke="none" />
      <circle cx="14.1" cy="9.8" r="1.1" fill="var(--accent-cyan)" stroke="none" />
    </Glyph>
  );
}

export function BridalRibbonIcon({ className }: GameIconProps) {
  return (
    <Glyph className={className}>
      <path d="M8.5 4.2H6.7L5 5.9v13.6l1.5 1.5h11l1.5-1.5V5.9l-1.7-1.7h-1.8" fill="currentColor" fillOpacity="0.14" />
      <rect x="8.5" y="2.4" width="7" height="3.6" rx="0.8" fill="var(--bg-inset)" />
      <path d="M8.5 9h7m-7 3h4" />
      <path d="M12 15.5c-2-2.4-5.4-2.4-5.3-.2.1 2.1 3.4 2.3 5.3.2Zm0 0c2-2.4 5.4-2.4 5.3-.2-.1 2.1-3.4 2.3-5.3.2Zm0 0-2 3.4m2-3.4 2 3.4" stroke="var(--accent-amber-strong)" />
    </Glyph>
  );
}

export function ChadleyPrismIcon({ className }: GameIconProps) {
  return (
    <Glyph className={className}>
      <path d="m12 2.2 8.5 4.9v9.8L12 21.8l-8.5-4.9V7.1Z" fill="var(--accent-cyan-soft)" />
      <path d="m3.5 7.1 8.5 5 8.5-5M12 12.1v9.7" />
      <path d="m12 7 3.6 5.1-3.6 5-3.6-5Z" fill="var(--accent-mako)" stroke="var(--bg-inset)" strokeWidth="1" />
    </Glyph>
  );
}

export function AssessReticleIcon({ className }: GameIconProps) {
  return (
    <Glyph className={className}>
      <path d="M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5" strokeLinecap="square" />
      <circle cx="12" cy="12" r="5.8" />
      <path d="M12 4.5v3m0 9v3M4.5 12h3m9 0h3" stroke="var(--accent-mako)" />
      <path d="m12 9.6 2.4 2.4-2.4 2.4L9.6 12Z" fill="var(--accent-amber)" stroke="none" />
    </Glyph>
  );
}

export function WeaponRackIcon({ className }: GameIconProps) {
  return (
    <Glyph className={className}>
      <path d="M2.6 5.5h17l1.8 1.8v11.2h-17l-1.8-1.8Z" fill="currentColor" fillOpacity="0.14" />
      <path d="M6 8.7h11.5m-7.8 5.5h3.4" />
      <circle cx="7.3" cy="14.2" r="2.2" fill="var(--accent-cyan)" strokeWidth="1.1" />
      <circle cx="13.5" cy="14.2" r="2.2" fill="var(--accent-mako)" strokeWidth="1.1" />
      <circle cx="18.2" cy="14.2" r="1.45" fill="var(--accent-amber)" stroke="none" />
    </Glyph>
  );
}

export function PlayLogTrophyIcon({ className }: GameIconProps) {
  return (
    <Glyph className={className}>
      <g stroke="var(--accent-amber-strong)">
        <path d="M6.8 5H3.5v2.1c0 1.7 1.6 3 3.8 3.4M17.2 5h3.3v2.1c0 1.7-1.6 3-3.8 3.4M12 14.7v4m-3.6 0h7.2m-8.9 2h10.6" />
        <path d="M6.8 3.4h10.4V9c0 3.3-2.3 5.7-5.2 5.7S6.8 12.3 6.8 9Z" fill="var(--accent-amber-soft)" />
      </g>
      <path d="m12 5.6 1.1 2.3 2.6.4-1.9 1.8.5 2.6-2.3-1.2-2.3 1.2.5-2.6-1.9-1.8 2.6-.4Z" fill="var(--accent-amber)" stroke="none" />
    </Glyph>
  );
}
