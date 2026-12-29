import type { CutoffGateCheckItem, PlaystyleMode, PreCutoffGate } from '../types/guide';

type CheckMap = Readonly<Record<string, boolean>>;
type RunConfirmationMap = Readonly<Record<string, string>>;

export function isCutoffCheckSatisfied(
  item: CutoffGateCheckItem,
  checked: CheckMap,
  pickups: CheckMap,
  runConfirmations: RunConfirmationMap = {},
): boolean {
  switch (item.kind) {
    case 'runChoice': {
      const chosen = runConfirmations[item.id];
      return typeof chosen === 'string' && item.options.some((opt) => opt.id === chosen);
    }
    case 'localPickup':
      return (
        pickups[item.targetIds[0]] === true ||
        (item.alreadyAcquiredId !== undefined && checked[item.alreadyAcquiredId] === true)
      );
    case 'single':
      return item.targetIds.every((id) => checked[id]);
  }
}

export function countRemainingCutoffChecks(
  gate: PreCutoffGate,
  checked: CheckMap,
  playstyle: PlaystyleMode,
  pickups: CheckMap,
  runConfirmations: RunConfirmationMap = {},
): number {
  let remaining = 0;
  for (const check of gate.checks) {
    if (
      (!check.modes || check.modes.includes(playstyle)) &&
      !isCutoffCheckSatisfied(check, checked, pickups, runConfirmations)
    ) {
      remaining += 1;
    }
  }
  return remaining;
}
