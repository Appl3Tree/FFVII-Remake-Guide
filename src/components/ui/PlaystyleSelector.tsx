import { memo } from 'react';
import { Compass, Crown, ShieldCheck } from 'lucide-react';
import { PLAYSTYLE_MODE_OPTIONS, type PlaystyleProgressSummary } from '../../data/progressIds';
import type { PlaystyleMode } from '../../types/guide';

interface PlaystyleSelectorProps {
  playstyle: PlaystyleMode;
  onSelect: (mode: PlaystyleMode) => void;
  progress: PlaystyleProgressSummary;
  compact?: boolean;
}

const MODE_ICON: Record<PlaystyleMode, typeof Compass> = {
  story: Compass,
  platinum: Crown,
  '100%': ShieldCheck,
};

export const PlaystyleSelector = memo(function PlaystyleSelector({
  playstyle,
  onSelect,
  progress,
  compact = false,
}: PlaystyleSelectorProps) {
  const activeMeta =
    PLAYSTYLE_MODE_OPTIONS.find((opt) => opt.id === playstyle) ?? PLAYSTYLE_MODE_OPTIONS[2]!;

  if (compact) {
    return (
      <div
        role="group"
        aria-label="Playstyle completion mode"
        className="flex flex-wrap items-center gap-1.5"
      >
        {PLAYSTYLE_MODE_OPTIONS.map((opt) => {
          const active = playstyle === opt.id;
          const Icon = MODE_ICON[opt.id];
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(opt.id)}
              className={`mako-touch inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold transition-colors ${
                active ? 'mako-btn-active' : 'mako-btn-ghost'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{opt.shortLabel}</span>
            </button>
          );
        })}
        <span className="mako-badge-teal rounded-[2px] px-2 py-1 font-mono text-[11px] font-bold tabular-nums">
          {progress.done}/{progress.total} ({progress.percent}%)
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck
            className="h-4 w-4 text-[var(--accent-mako-strong)]"
            aria-hidden="true"
          />
          <span className="font-hud text-base font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Playstyle Mode
          </span>
        </div>
        <span className="font-mono text-xs font-bold tabular-nums text-[var(--accent-mako-strong)]">
          Active Target: {progress.done}/{progress.total} ({progress.percent}%) · Stored locally on
          this device
        </span>
      </div>

      <div
        role="group"
        aria-label="Select playstyle mode"
        className="grid grid-cols-1 gap-2 md:grid-cols-3"
      >
        {PLAYSTYLE_MODE_OPTIONS.map((opt) => {
          const active = playstyle === opt.id;
          const Icon = MODE_ICON[opt.id];
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(opt.id)}
              className={`mako-touch flex flex-col items-start justify-center gap-0.5 px-3.5 py-2.5 text-left transition-colors ${
                active ? 'mako-btn-active' : 'mako-btn-ghost'
              }`}
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-bold sm:text-sm">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{opt.label}</span>
              </span>
              <span
                className={`font-mono text-[11px] ${
                  active ? 'text-[var(--accent-mako-strong)]' : 'text-[var(--text-muted)]'
                }`}
              >
                {opt.subtitle}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mako-callout-teal p-3 text-xs leading-relaxed text-[var(--text-primary)]">
        <span className="font-mono font-bold uppercase tracking-wider text-[var(--accent-mako-strong)]">
          {activeMeta.shortLabel} Mode:{' '}
        </span>
        <span>{activeMeta.description}</span>
      </div>
    </div>
  );
});
