import { memo } from 'react';
import { AlertOctagon, Lock, RotateCcw } from 'lucide-react';
import type { RecoveryStatus } from '../../types/guide';

const RECOVERY_META: Record<
  RecoveryStatus,
  { label: string; shortLabel: string; badgeClass: string; title: string }
> = {
  'chapter-select': {
    label: 'Can Pick Up on Replay',
    shortLabel: 'Can Replay',
    badgeClass: 'mako-badge-cyan',
    title: 'You can come back on a later run. Items, discs, weapons, and Enemy Intel save when you get them.',
  },
  'single-run-lockin': {
    label: 'Complete in One Run',
    shortLabel: 'One Run',
    badgeClass: 'mako-badge-amber',
    title: 'Finish these tasks or choices in the same run of the chapter.',
  },
  'permanent-save-trap': {
    label: 'Permanent Save Trap',
    shortLabel: 'Permanent Trap',
    badgeClass: 'mako-badge-crimson',
    title: 'Follow this warning before turning on the assist. You can’t undo its effect on this save.',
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
