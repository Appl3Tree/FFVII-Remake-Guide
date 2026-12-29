import type { CompanionState, PlaystyleMode } from '../types/guide';

export const COMPANION_STORAGE_KEY = 'ff-guides:companion:ff7-remake';
const PICKUP_ID_PATTERN = /^pickup-[a-z0-9][a-z0-9-]{0,40}$/;
const DEFAULT_STATE: CompanionState = {
  playstyle: '100%',
  focusMode: false,
  currentLabel: '',
  nextCutoff: '',
  updatedAt: 0,
  gatePickups: {},
};

function getLocalStorage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

function isPlaystyle(value: unknown): value is PlaystyleMode {
  return value === 'story' || value === 'platinum' || value === '100%';
}

function sanitizeLabel(value: unknown): string {
  return typeof value === 'string' ? value.trim().slice(0, 200) : '';
}

type CompanionStorage = Pick<Storage, 'getItem' | 'setItem'>;

export function readCompanionState(
  storage: Pick<Storage, 'getItem'> | null = getLocalStorage(),
): CompanionState {
  try {
    const serialized = storage?.getItem(COMPANION_STORAGE_KEY);
    if (!serialized) return DEFAULT_STATE;
    const raw: unknown = JSON.parse(serialized);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return DEFAULT_STATE;
    const data = raw as Partial<Record<keyof CompanionState, unknown>>;
    const gatePickups: Record<string, true> = {};
    if (data.gatePickups && typeof data.gatePickups === 'object') {
      for (const [id, checked] of Object.entries(data.gatePickups)) {
        if (checked === true && PICKUP_ID_PATTERN.test(id)) gatePickups[id] = true;
      }
    }
    return {
      playstyle: isPlaystyle(data.playstyle) ? data.playstyle : DEFAULT_STATE.playstyle,
      focusMode: data.focusMode === true,
      currentLabel: sanitizeLabel(data.currentLabel),
      nextCutoff: sanitizeLabel(data.nextCutoff),
      updatedAt:
        typeof data.updatedAt === 'number' && Number.isFinite(data.updatedAt) ? data.updatedAt : 0,
      gatePickups,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

type CompanionPatch = Partial<
  Pick<CompanionState, 'playstyle' | 'focusMode' | 'currentLabel' | 'nextCutoff'>
>;

// Neither the cloud save nor the guide backup reads or writes this key.
export function createCompanionStore(
  getStorage: () => CompanionStorage | null = getLocalStorage,
) {
  let snapshot = readCompanionState(getStorage());
  const listeners = new Set<() => void>();

  function publish(next: CompanionState) {
    snapshot = next;
    for (const listener of listeners) listener();
  }

  function persist(next: CompanionState) {
    try {
      getStorage()?.setItem(COMPANION_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // The in-memory view still works when local storage is blocked or full.
    }
    publish(next);
  }

  function onStorage(event: StorageEvent) {
    if (event.key !== null && event.key !== COMPANION_STORAGE_KEY) return;
    const storage = getStorage();
    if (!storage || (event.storageArea && event.storageArea !== storage)) return;
    publish(readCompanionState(storage));
  }

  return {
    getSnapshot: () => snapshot,
    getServerSnapshot: () => DEFAULT_STATE,
    subscribe(listener: () => void) {
      if (listeners.size === 0 && typeof window !== 'undefined') {
        window.addEventListener('storage', onStorage);
      }
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0 && typeof window !== 'undefined') {
          window.removeEventListener('storage', onStorage);
        }
      };
    },
    update(patch: CompanionPatch) {
      const next = { ...snapshot, ...patch };
      if (
        next.playstyle !== snapshot.playstyle ||
        next.focusMode !== snapshot.focusMode ||
        next.currentLabel !== snapshot.currentLabel ||
        next.nextCutoff !== snapshot.nextCutoff
      ) {
        persist({ ...next, updatedAt: Date.now() });
      }
    },
    toggleGatePickup(pickupId: string) {
      if (!PICKUP_ID_PATTERN.test(pickupId)) return;
      const gatePickups = { ...snapshot.gatePickups };
      if (gatePickups[pickupId]) delete gatePickups[pickupId];
      else gatePickups[pickupId] = true;
      persist({ ...snapshot, gatePickups, updatedAt: Date.now() });
    },
  };
}

export const companionStore = createCompanionStore();
