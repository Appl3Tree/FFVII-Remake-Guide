import { memo, useId } from 'react';

export type MateriaOrbTone = 'magic' | 'command' | 'support' | 'complete' | 'summon' | 'empty';

interface MateriaSocketStripProps {
  /**
   * Pairs of linked sockets (e.g. [['support', 'magic']] renders (●)══(●))
   * and unlinked single sockets.
   */
  linkedPairs?: ReadonlyArray<readonly [MateriaOrbTone, MateriaOrbTone]>;
  singles?: ReadonlyArray<MateriaOrbTone>;
  className?: string;
}

const ORB_GRADIENT_COLORS: Record<
  MateriaOrbTone,
  { hi: string; mid: string; deep: string }
> = {
  magic: {
    hi: 'var(--materia-magic-hi)',
    mid: 'var(--materia-magic-mid)',
    deep: 'var(--materia-magic-deep)',
  },
  command: {
    hi: 'var(--materia-command-hi)',
    mid: 'var(--materia-command-mid)',
    deep: 'var(--materia-command-deep)',
  },
  support: {
    hi: 'var(--materia-support-hi)',
    mid: 'var(--materia-support-mid)',
    deep: 'var(--materia-support-deep)',
  },
  complete: {
    hi: 'var(--materia-complete-hi)',
    mid: 'var(--materia-complete-mid)',
    deep: 'var(--materia-complete-deep)',
  },
  summon: {
    hi: 'var(--materia-summon-hi)',
    mid: 'var(--materia-summon-mid)',
    deep: 'var(--materia-summon-deep)',
  },
  empty: {
    hi: 'var(--border-steel)',
    mid: 'var(--bg-elevated)',
    deep: 'var(--bg-inset)',
  },
};

/**
 * Pure zero-inline-style SVG linked/single Materia socket strip modeled after
 * FFVII Remake's steel weapon & armor Materia slots: (●)══(●) (●).
 */
export const MateriaSocketStrip = memo(function MateriaSocketStrip({
  linkedPairs = [],
  singles = [],
  className = '',
}: MateriaSocketStripProps) {
  const uid = useId();

  // Layout geometry: each orb socket is r=5.5 (11px diameter) with 16px center spacing inside a linked pair
  const slots: Array<{ cx: number; tone: MateriaOrbTone }> = [];
  const links: Array<{ x1: number; x2: number }> = [];

  let cursor = 9;
  for (const [left, right] of linkedPairs) {
    const cx1 = cursor;
    const cx2 = cursor + 18;
    slots.push({ cx: cx1, tone: left }, { cx: cx2, tone: right });
    links.push({ x1: cx1 + 5.5, x2: cx2 - 5.5 });
    cursor = cx2 + 16;
  }

  for (const tone of singles) {
    slots.push({ cx: cursor, tone });
    cursor += 15;
  }

  const lastSlot = slots[slots.length - 1];
  const totalWidth = lastSlot ? lastSlot.cx + 9 : 18;
  const tonesUsed = Array.from(new Set(slots.map((slot) => slot.tone)));

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${totalWidth} 18`}
      width={totalWidth}
      height={18}
      aria-hidden="true"
      focusable="false"
      className={`inline-block shrink-0 ${className}`}
    >
      <defs>
        {tonesUsed.map((tone) => {
          const colors = ORB_GRADIENT_COLORS[tone];
          return (
            <radialGradient key={tone} id={`${uid}-${tone}`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor={colors.hi} />
              <stop offset="50%" stopColor={colors.mid} />
              <stop offset="100%" stopColor={colors.deep} />
            </radialGradient>
          );
        })}
      </defs>

      {/* Linked Materia steel conduit bars */}
      {links.map((link, idx) => (
        <g key={idx}>
          <rect
            x={link.x1}
            y="6.2"
            width={link.x2 - link.x1}
            height="5.6"
            fill="var(--bg-inset)"
            stroke="var(--border-silver)"
            strokeWidth="1"
          />
          <line
            x1={link.x1}
            y1="9"
            x2={link.x2}
            y2="9"
            stroke="var(--accent-mako)"
            strokeOpacity="0.8"
            strokeWidth="1.2"
          />
        </g>
      ))}

      {/* Steel Materia socket rings + glowing orbs */}
      {slots.map((slot, idx) => (
        <g key={idx}>
          <circle
            cx={slot.cx}
            cy="9"
            r="6.6"
            fill="var(--bg-inset)"
            stroke="var(--border-silver)"
            strokeWidth="1.25"
          />
          <circle
            cx={slot.cx}
            cy="9"
            r="4.6"
            fill={`url(#${uid}-${slot.tone})`}
            stroke={slot.tone === 'empty' ? 'var(--border-subtle)' : 'var(--orb-socket-ring)'}
            strokeWidth="0.6"
          />
          {slot.tone !== 'empty' && (
            <circle cx={slot.cx - 1.5} cy="7.3" r="1.2" fill="#ffffff" fillOpacity="0.82" />
          )}
        </g>
      ))}
    </svg>
  );
});
