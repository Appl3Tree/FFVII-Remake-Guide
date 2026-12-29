import { useSyncExternalStore } from 'react';
import { companionStore } from '../lib/companionStorage';
import type { PlaystyleMode } from '../types/guide';

const setPlaystyle = (playstyle: PlaystyleMode) => companionStore.update({ playstyle });
const getPlaystyle = () => companionStore.getSnapshot().playstyle;
const getServerPlaystyle = () => companionStore.getServerSnapshot().playstyle;

export function usePlaystyleMode() {
  const playstyle = useSyncExternalStore(
    companionStore.subscribe,
    getPlaystyle,
    getServerPlaystyle,
  );
  return { playstyle, setPlaystyle };
}

const toggleFocusMode = () => {
  companionStore.update({ focusMode: !companionStore.getSnapshot().focusMode });
};
const syncCompanionTelemetry = (currentLabel: string, nextCutoff: string) => {
  companionStore.update({ currentLabel, nextCutoff });
};

export function useCompanionMode() {
  const { playstyle, focusMode, gatePickups } = useSyncExternalStore(
    companionStore.subscribe,
    companionStore.getSnapshot,
    companionStore.getServerSnapshot,
  );
  return {
    playstyle,
    focusMode,
    gatePickups,
    setPlaystyle,
    toggleFocusMode,
    toggleGatePickup: companionStore.toggleGatePickup,
    syncCompanionTelemetry,
  };
}
