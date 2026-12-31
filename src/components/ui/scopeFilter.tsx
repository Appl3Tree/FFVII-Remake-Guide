import { Filter, RotateCcw } from 'lucide-react';
import { ALL_SCOPES } from '../../lib/storage';
import type { GuideScopeTag } from '../../types/guide';
import { SCOPE_OPTIONS } from './scopeUtils';

interface ScopeFilterBarProps {
  activeScopes: readonly GuideScopeTag[];
  onToggleScope: (scope: GuideScopeTag) => void;
  onResetScopes: () => void;
  compact?: boolean;
  options?: typeof SCOPE_OPTIONS;
  caption?: string;
}

export function ScopeFilterBar({
  activeScopes,
  onToggleScope,
  onResetScopes,
  compact = false,
  options = SCOPE_OPTIONS,
  caption,
}: ScopeFilterBarProps) {
  const activeCount = options.filter((option) => activeScopes.includes(option.id)).length;
  const isNarrowed = activeScopes.length < ALL_SCOPES.length;

  return (
    <div
      role="group"
      aria-label="Content filters"
      className={compact ? 'space-y-1.5' : 'space-y-2'}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-wider text-[var(--accent-mako-strong)]">
          <Filter className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Filters</span>
          {isNarrowed && (
            <span className="font-mono font-medium normal-case tracking-normal text-[var(--text-muted)]">
              ({activeCount}/{options.length} shown)
            </span>
          )}
        </span>
        {isNarrowed && (
          <button
            type="button"
            onClick={onResetScopes}
            className="mako-btn-ghost mako-touch inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const active = activeScopes.includes(opt.id);
          const isOnlyActive = active && activeScopes.length === 1;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              disabled={isOnlyActive}
              title={
                isOnlyActive
                  ? 'Choose another filter before turning this one off'
                  : `Show or hide ${opt.label}`
              }
              onClick={() => onToggleScope(opt.id)}
              className={`mako-touch inline-flex items-center rounded-[2px] border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-80 ${
                active
                  ? 'mako-badge-teal'
                  : 'border-[var(--border-control)] bg-[var(--bg-inset)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {compact ? opt.shortLabel : opt.label}
            </button>
          );
        })}
      </div>

      {caption && <p className="text-xs text-[var(--text-muted)]">{caption}</p>}
    </div>
  );
}
