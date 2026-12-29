import { memo } from 'react';
import { AlertOctagon, Lock, RotateCcw } from 'lucide-react';
import type { RecoveryStatus } from '../../types/guide';

const RECOVERY_META: Record<
  RecoveryStatus,
  { label: string; shortLabel: string; badgeClass: string; title: string }
> = {
  'chapter-select': {
    label: 'Chapter Select Recoverable',
    shortLabel: 'Ch. Select Recoverable',
    badgeClass: 'mako-badge-cyan',
    title:
      'Zero permanent lockout — recoverable anytime via postgame Chapter Select (items, discs, weapons & intel save immediately on acquisition).',
  },
  'single-run-lockin': {
    label: 'Single-Run Lock-In · Ch. Select Recoverable',
    shortLabel: 'Single-Run Lock-In',
    badgeClass: 'mako-badge-amber',
    title:
      'Locks in only upon completing the full chapter / single run, but remains 100% recoverable via a full Chapter Select replay.',
  },
  'permanent-save-trap': {
    label: 'Permanent Save Trap',
    shortLabel: 'Permanent Trap',
    badgeClass: 'mako-badge-crimson',
    title:
      'Irreversible on the active save file — resolve before toggling this assist.',
  },
};

export const RecoveryBadge = memo(function RecoveryBadge({
  status,
  compact = false,
}: {
  status: RecoveryStatus;
  compact?: boolean;
}) {
  const meta = RECOVERY_META[status];
  const Icon =
    status === 'permanent-save-trap'
      ? AlertOctagon
      : status === 'single-run-lockin'
        ? Lock
        : RotateCcw;

  return (
    <span
      title={meta.title}
      className={`inline-flex items-center gap-1 rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide ${meta.badgeClass}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
});
