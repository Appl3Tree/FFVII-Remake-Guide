import { memo, useMemo } from 'react';
import { AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react';
import { getProgressLabel } from '../../data/progressLabels';
import { isCutoffCheckSatisfied } from '../../lib/cutoffGates';
import { safeTitle } from '../../lib/spoiler';
import type { CutoffGateCheckItem, PlaystyleMode, PreCutoffGate } from '../../types/guide';
import { MakoCheckbox } from './MakoCheckbox';
import { RecoveryBadge } from './RecoveryBadge';
import { SpoilerText } from './SpoilerText';

type CheckedMap = Readonly<Record<string, boolean>>;
type RunConfirmationMap = Readonly<Record<string, string>>;

export const PreCutoffGatePanel = memo(function PreCutoffGatePanel({
  gate,
  playstyle,
  spoilerSafe,
  checkedMap,
  gatePickups,
  runConfirmations,
  toggleChecked,
  toggleGatePickup,
  setRunConfirmation,
  resetRunConfirmations,
}: {
  gate: PreCutoffGate;
  playstyle: PlaystyleMode;
  spoilerSafe: boolean;
  checkedMap: CheckedMap;
  gatePickups: CheckedMap;
  runConfirmations: RunConfirmationMap;
  toggleChecked: (id: string) => void;
  toggleGatePickup: (id: string) => void;
  setRunConfirmation: (checkId: string, optionId: string | null) => void;
  resetRunConfirmations: (checkIds: readonly string[]) => void;
}) {
  const { pending, confirmedPickups, confirmedRunChoices, gateRunChoiceIds } = useMemo(() => {
    const pending: CutoffGateCheckItem[] = [];
    const confirmedPickups: Extract<CutoffGateCheckItem, { kind: 'localPickup' }>[] = [];
    const confirmedRunChoices: {
      item: Extract<CutoffGateCheckItem, { kind: 'runChoice' }>;
      optionLabel: string;
    }[] = [];
    const gateRunChoiceIds: string[] = [];

    for (const item of gate.checks) {
      if (item.modes && !item.modes.includes(playstyle)) continue;
      if (item.kind === 'runChoice') {
        gateRunChoiceIds.push(item.id);
      }
      if (!isCutoffCheckSatisfied(item, checkedMap, gatePickups, runConfirmations)) {
        pending.push(item);
      } else if (item.kind === 'localPickup' && gatePickups[item.targetIds[0]]) {
        confirmedPickups.push(item);
      } else if (item.kind === 'runChoice') {
        const chosenId = runConfirmations[item.id];
        const chosen = item.options.find((opt) => opt.id === chosenId);
        if (chosen) {
          confirmedRunChoices.push({ item, optionLabel: chosen.label });
        }
      }
    }
    return { pending, confirmedPickups, confirmedRunChoices, gateRunChoiceIds };
  }, [gate, playstyle, checkedMap, gatePickups, runConfirmations]);

  const safe = pending.length === 0;
  const StatusIcon = safe ? CheckCircle2 : AlertTriangle;

  return (
    <section
      id={gate.id}
      tabIndex={-1}
      aria-label={safeTitle(gate.title, undefined, spoilerSafe)}
      className={`space-y-3 p-3.5 text-xs sm:p-4 ${safe ? 'mako-callout-teal' : 'mako-callout-amber'}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`${safe ? 'mako-badge-teal' : 'mako-badge-crimson'} px-2 py-0.5 font-mono text-xs font-bold`}
            role="status"
          >
            <StatusIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {safe
              ? 'Safe to Advance'
              : `Before You Leave · ${pending.length} check${pending.length === 1 ? '' : 's'} remaining`}
          </span>
          <RecoveryBadge status={gate.recoveryStatus} />
        </div>

        {confirmedRunChoices.length > 0 && (
          <button
            type="button"
            onClick={() => resetRunConfirmations(gateRunChoiceIds)}
            className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-bold"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Reset This Run (New Replay)</span>
          </button>
        )}
      </div>

      <h3 className="font-hud text-base font-bold text-[var(--text-primary)]">
        <SpoilerText text={gate.title} spoilerSafe={spoilerSafe} />
      </h3>
      <p className="text-[var(--text-secondary)]">
        <strong>Cutoff: </strong>
        <SpoilerText text={gate.cutoffTrigger} spoilerSafe={spoilerSafe} />
      </p>

      {safe ? (
        <p className="font-semibold text-[var(--text-primary)]">
          All route pickups, current-run choices, and tracked checks for this cutoff are confirmed.
          Safe to advance!
        </p>
      ) : (
        <ul className="space-y-2">
          {pending.map((item) => {
            const label = safeTitle(item.label, item.spoilerSafeLabel, spoilerSafe);

            if (item.kind === 'runChoice') {
              return (
                <li
                  key={item.id}
                  className="mako-plate space-y-2 p-3 text-[var(--text-primary)]"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="mako-badge-amber rounded-[2px] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase">
                        This-Run Lock-In
                      </span>
                      <p className="font-semibold">{label}</p>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {item.detail ? (
                        <SpoilerText text={item.detail} spoilerSafe={spoilerSafe} />
                      ) : (
                        'Confirm the route you chose on THIS run (tracked separately from prior runs in your lifetime Play Log).'
                      )}
                    </p>
                  </div>

                  <div
                    role="group"
                    aria-label={label}
                    className="grid gap-1.5 sm:grid-cols-3"
                  >
                    {item.options.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setRunConfirmation(item.id, opt.id)}
                        className="mako-btn-ghost mako-touch flex items-center px-3 py-2 text-left text-xs font-bold"
                      >
                        <SpoilerText text={opt.label} spoilerSafe={spoilerSafe} />
                      </button>
                    ))}
                  </div>
                </li>
              );
            }

            if (
              item.kind === 'localPickup' ||
              (item.kind === 'single' && item.targetIds.length === 1)
            ) {
              const local = item.kind === 'localPickup';
              const id = item.targetIds[0]!;
              return (
                <li
                  key={item.id}
                  className="mako-inset flex items-center gap-2 px-2.5 text-[var(--text-primary)]"
                >
                  <MakoCheckbox
                    checked={false}
                    onChange={() => (local ? toggleGatePickup(id) : toggleChecked(id))}
                    ariaLabel={`Mark ${label} complete`}
                  />
                  <span className="py-2 font-medium leading-snug">{label}</span>
                </li>
              );
            }

            return (
              <li
                key={item.id}
                className="mako-inset space-y-1 px-3 py-2 text-[var(--text-primary)]"
              >
                <p className="font-semibold">{label}</p>
                {item.detail && (
                  <p>
                    <SpoilerText text={item.detail} spoilerSafe={spoilerSafe} />
                  </p>
                )}
                {item.targetIds
                  .filter((id) => !checkedMap[id])
                  .map((id) => {
                    const target = getProgressLabel(id, spoilerSafe);
                    return (
                      <div key={id} className="flex items-center gap-2">
                        <MakoCheckbox
                          checked={false}
                          onChange={() => toggleChecked(id)}
                          ariaLabel={`Mark ${target} complete`}
                        />
                        <span>{target}</span>
                      </div>
                    );
                  })}
              </li>
            );
          })}
        </ul>
      )}

      {confirmedRunChoices.length > 0 && (
        <div className="mako-inset space-y-1.5 p-2.5">
          <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--accent-mako-strong)]">
            Confirmed For This Run (Resets on Chapter Change or Replay):
          </p>
          <ul className="space-y-1">
            {confirmedRunChoices.map(({ item, optionLabel }) => (
              <li
                key={`${item.id}-chosen`}
                className="flex flex-wrap items-center justify-between gap-2 text-[var(--text-primary)]"
              >
                <span className="font-medium">
                  {safeTitle(item.label, item.spoilerSafeLabel, spoilerSafe)}:{' '}
                  <strong className="text-[var(--accent-mako-strong)]">
                    <SpoilerText text={optionLabel} spoilerSafe={spoilerSafe} />
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => setRunConfirmation(item.id, null)}
                  className="mako-btn-ghost mako-touch px-2 py-1 text-[11px] font-bold"
                >
                  Change
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {confirmedPickups.length > 0 && (
        <details className="mako-inset px-2.5">
          <summary className="mako-touch cursor-pointer py-2.5 font-semibold text-[var(--text-secondary)]">
            Edit confirmed route pickups ({confirmedPickups.length})
          </summary>
          {confirmedPickups.map((item) => {
            const label = safeTitle(item.label, item.spoilerSafeLabel, spoilerSafe);
            return (
              <div key={item.id} className="flex items-center gap-2 text-[var(--text-primary)]">
                <MakoCheckbox
                  checked
                  onChange={() => toggleGatePickup(item.targetIds[0])}
                  ariaLabel={`Undo ${label}`}
                />
                <span>{label}</span>
              </div>
            );
          })}
        </details>
      )}

      <p className="leading-relaxed text-[var(--text-secondary)]">
        <SpoilerText text={gate.recoveryNote} spoilerSafe={spoilerSafe} />
      </p>
    </section>
  );
});
