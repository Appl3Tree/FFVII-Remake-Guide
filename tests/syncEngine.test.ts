import { describe, expect, it } from 'vitest';
import {
  createDefaultState,
  hashPersistedState,
  parsePersistedState,
} from '../src/lib/storage';
import {
  GuideSyncEngine,
  type CloudSyncAdapter,
  type ConditionalWriteResult,
  type SyncMeta,
} from '../src/lib/syncEngine';
import type { GuidePersistedState, SyncConflict, SyncStatus } from '../src/types/guide';

const JARGON_PATTERN =
  /firestore|firebase|localstorage|\bjson\b|\buid\b|schema|regex|\bslug\b|concurrent update|quota/i;

function createHarness(initialCloud: Record<string, GuidePersistedState | null> = {}) {
  const cloudStore = new Map<string, GuidePersistedState | null>(Object.entries(initialCloud));
  const localStore = new Map<string, GuidePersistedState>();
  let failNextRead = false;
  let readCalls = 0;
  let writeCalls = 0;

  let currentState = createDefaultState();
  let currentStatus: SyncStatus = 'local-only';
  let currentError: string | null = null;
  let currentConflict: SyncConflict | null = null;

  const adapter: CloudSyncAdapter = {
    readCloud: async (uid: string) => {
      readCalls += 1;
      if (failNextRead) {
        failNextRead = false;
        throw new Error('Simulated offline read failure');
      }
      const doc = cloudStore.get(uid) ?? null;
      return doc ? parsePersistedState(structuredClone(doc)) : null;
    },
    writeCloudConditional: async (
      uid: string,
      nextState: GuidePersistedState,
      expectedRemoteHash: string | null,
    ): Promise<ConditionalWriteResult> => {
      writeCalls += 1;
      const remote = cloudStore.get(uid) ?? null;
      const remoteHash = remote ? hashPersistedState(remote) : null;
      const nextHash = hashPersistedState(nextState);

      if (remoteHash === nextHash) return { status: 'saved', hash: nextHash };
      if (remoteHash !== expectedRemoteHash) {
        return {
          status: 'conflict',
          remoteState: remote
            ? parsePersistedState(structuredClone(remote))
            : createDefaultState(),
          remoteHash,
        };
      }
      cloudStore.set(uid, parsePersistedState(structuredClone(nextState)));
      return { status: 'saved', hash: nextHash };
    },
    readLocal: (uid: string | null) => {
      const val = localStore.get(uid ?? '__guest__');
      return val ? parsePersistedState(structuredClone(val)) : createDefaultState();
    },
    hasLocalRecord: (uid: string | null) => localStore.has(uid ?? '__guest__'),
    writeLocal: (uid: string | null, state: GuidePersistedState) => {
      localStore.set(uid ?? '__guest__', parsePersistedState(structuredClone(state)));
      return true;
    },
  };

  const engine = new GuideSyncEngine(currentState, adapter, {
    onStateChange: (s) => {
      currentState = s;
    },
    onStatusChange: (st) => {
      currentStatus = st;
    },
    onErrorChange: (e) => {
      currentError = e;
    },
    onConflictChange: (c) => {
      currentConflict = c;
    },
  });

  return {
    engine,
    cloudStore,
    localStore,
    setFailNextRead: (v: boolean) => {
      failNextRead = v;
    },
    getReadCalls: () => readCalls,
    getWriteCalls: () => writeCalls,
    getState: () => currentState,
    getStatus: () => currentStatus,
    getError: () => currentError,
    getConflict: () => currentConflict,
  };
}

describe('FFVII Remake Intergrade GuideSyncEngine conflict safety, cross-tab alignment, and offline SyncMeta retention', () => {
  it('does not recreate a deleted cloud document without an explicit local edit', async () => {
    const initial = parsePersistedState({ checked: { 'step-01': true } });
    const h = createHarness({ 'u-1': initial });
    await h.engine.handleAuthChange('u-1');
    h.cloudStore.delete('u-1');
    h.engine.setLocalState(
      parsePersistedState({ checked: { 'step-01': true, 'job-09': true } }),
    );
    await h.engine.drainCloudWrites();
    expect(h.getStatus()).toBe('conflict');
    expect(h.cloudStore.has('u-1')).toBe(false);

    await h.engine.resolveConflict('cloud');
    expect(h.getState().checked).toEqual({});
    await h.engine.drainCloudWrites();
    expect(h.cloudStore.has('u-1')).toBe(false);

    h.engine.setLocalState(parsePersistedState({ checked: { 'job-09': true } }));
    await h.engine.drainCloudWrites();
    expect(h.cloudStore.get('u-1')?.checked).toEqual({ 'job-09': true });
  });

  it('rejects backup imports from stale account generations and unresolved initial cloud reads', async () => {
    const h = createHarness();
    const pending = h.engine.handleAuthChange('u-1');
    expect(h.engine.canImportBackup(h.engine.getAuthGeneration())).toBe(false);
    await pending;
    const originalGen = h.engine.getAuthGeneration();
    expect(h.engine.canImportBackup(originalGen)).toBe(true);

    await h.engine.handleAuthChange('u-2');
    await h.engine.handleAuthChange('u-1');
    expect(h.engine.canImportBackup(originalGen)).toBe(false);
    expect(h.engine.canImportBackup(h.engine.getAuthGeneration())).toBe(true);
  });

  it('never overwrites an existing cloud save when initial read fails and user retries sync', async () => {
    const cloudSave = parsePersistedState({
      checked: { 'sim-26': true, 'ach-01': true },
      notes: { 'sim-loadouts': 'Ready for Ch. 17 Top Secrets simulator gauntlet' },
    });
    const h = createHarness({ 'u-1': cloudSave });
    h.setFailNextRead(true);

    h.engine.setLocalState(parsePersistedState({ checked: { 'step-01': true } }), true);
    await h.engine.handleAuthChange('u-1');
    expect(h.getStatus()).toBe('error');
    expect(h.getWriteCalls()).toBe(0);
    expect(h.localStore.has('u-1')).toBe(false);

    await h.engine.retrySync();
    expect(h.getReadCalls()).toBe(2);
    expect(h.getWriteCalls()).toBe(0);
    expect(h.getStatus()).toBe('conflict');
    expect(h.cloudStore.get('u-1')?.checked['sim-26']).toBe(true);
  });

  it('aborts write and opens 3-way conflict across checked, notes, reviewedWatchpoints, platform, and bookmark on concurrent update', async () => {
    const h = createHarness({
      'u-1': parsePersistedState({
        checked: { 'step-01': true, 'job-09': true },
        notes: { 'ch-3-8-9-route': 'Base Ch. 9 Sam route plan' },
        preferences: {
          platform: 'ps5',
          routeBookmark: 'ch-9:step-11',
          reviewedWatchpoints: ['wp-chapter-select-dress-lockin'],
        },
      }),
    });
    await h.engine.handleAuthChange('u-1');
    expect(h.getStatus()).toBe('saved');

    // Another device unchecks job-09, checks sim-26, switches platform to xbox, advances bookmark, adds wp-weiss-base-ch17-party
    h.cloudStore.set(
      'u-1',
      parsePersistedState({
        checked: { 'step-01': true, 'sim-26': true },
        notes: { 'ch-3-8-9-route': 'Base Ch. 9 Sam route plan' },
        preferences: {
          platform: 'xbox',
          routeBookmark: 'ch-17:step-22',
          reviewedWatchpoints: ['wp-chapter-select-dress-lockin', 'wp-weiss-base-ch17-party'],
        },
      }),
    );

    // Local device checks dress-04, edits ch-3-8-9-route, and un-reviews wp-chapter-select-dress-lockin
    h.engine.setLocalState(
      parsePersistedState({
        checked: { 'step-01': true, 'job-09': true, 'dress-04': true },
        notes: { 'ch-3-8-9-route': 'Completed Ch. 3, Ch. 8, and Ch. 9 to lock in all dress flags' },
        preferences: {
          platform: 'ps5',
          routeBookmark: 'ch-9:step-11',
          reviewedWatchpoints: [],
        },
      }),
      true,
    );
    await h.engine.drainCloudWrites();

    expect(h.getStatus()).toBe('conflict');
    expect(h.engine.getConflictReason()).toBe('concurrent-write');
    expect(h.getConflict()?.addedLocalIds).toEqual(['dress-04', 'job-09']);
    expect(h.getConflict()?.addedCloudIds).toEqual(['sim-26']);
    expect(h.getConflict()?.differingWatchpointIds).toEqual([
      'wp-chapter-select-dress-lockin',
      'wp-weiss-base-ch17-party',
    ]);

    await h.engine.resolveConflict('merge');
    expect(h.getStatus()).toBe('saved');
    expect(h.cloudStore.get('u-1')?.checked).toEqual({
      'step-01': true,
      'sim-26': true,
      'dress-04': true,
    });
    expect(h.cloudStore.get('u-1')?.notes['ch-3-8-9-route']).toBe(
      'Completed Ch. 3, Ch. 8, and Ch. 9 to lock in all dress flags',
    );
    expect(h.cloudStore.get('u-1')?.preferences).toMatchObject({
      platform: 'xbox',
      routeBookmark: 'ch-17:step-22',
      reviewedWatchpoints: ['wp-weiss-base-ch17-party'],
    });
  });

  it('auto-reconciles concurrent preference-only changes without raising a conflict modal', async () => {
    const h = createHarness({
      'u-pref': parsePersistedState({
        checked: { 'step-01': true },
        preferences: { theme: 'dark', activeChapter: 1 },
      }),
    });
    await h.engine.handleAuthChange('u-pref');

    h.cloudStore.set(
      'u-pref',
      parsePersistedState({
        checked: { 'step-01': true },
        preferences: { theme: 'light', activeChapter: 1 },
      }),
    );
    h.engine.setLocalState(
      parsePersistedState({
        checked: { 'step-01': true },
        preferences: { theme: 'dark', activeChapter: 19 },
      }),
      true,
    );
    await h.engine.drainCloudWrites();
    expect(h.getWriteCalls()).toBe(2);
    expect(h.getConflict()).toBeNull();
    expect(h.getStatus()).toBe('saved');
    expect(h.cloudStore.get('u-pref')?.preferences.activeChapter).toBe(19);
    expect(h.cloudStore.get('u-pref')?.preferences.theme).toBe('light');
    expect(h.getState().preferences.theme).toBe('light');
  });

  it('raises a conflict instead of silently adopting cloud when progress is reset offline before cloud loads', async () => {
    const cloudSave = parsePersistedState({
      checked: { 'step-01': true, 'job-09': true },
      notes: { 'hub-notes': 'Saved earlier' },
    });
    const h = createHarness({ 'u-reset': cloudSave });
    h.localStore.set('u-reset', parsePersistedState(structuredClone(cloudSave)));
    h.setFailNextRead(true);

    await h.engine.handleAuthChange('u-reset');
    expect(h.getStatus()).toBe('error');

    // Simulate offline resetProgress while cloud has not loaded yet
    h.engine.setLocalState(createDefaultState(), true);
    expect(h.getState().checked).toEqual({ 'step-01': true, 'job-09': true });

    await h.engine.retrySync();
    expect(h.getStatus()).toBe('conflict');
    expect(h.engine.getConflictReason()).toBe('initial-load');
    expect(h.getConflict()?.localState.checked).toEqual({});
    expect(h.getConflict()?.cloudState.checked).toEqual({
      'step-01': true,
      'job-09': true,
    });
    expect(h.cloudStore.get('u-reset')?.checked).toEqual({
      'step-01': true,
      'job-09': true,
    });

    await h.engine.resolveConflict('local');
    expect(h.getStatus()).toBe('saved');
    expect(h.cloudStore.get('u-reset')?.checked).toEqual({});
  });

  it('surfaces writeLocal failure in plain English and preserves late flushed edits during conflict merge', async () => {
    const initial = parsePersistedState({ checked: { 'step-01': true } });
    const h = createHarness({ 'u-flush': initial });
    await h.engine.handleAuthChange('u-flush');

    h.cloudStore.set(
      'u-flush',
      parsePersistedState({ checked: { 'step-01': true, 'job-09': true } }),
    );
    h.engine.setLocalState(
      parsePersistedState({ checked: { 'step-01': true, 'dress-04': true } }),
      true,
    );
    await h.engine.drainCloudWrites();
    expect(h.getStatus()).toBe('conflict');

    // Late debounced note flushes while conflict modal is open
    h.engine.setLocalState(
      parsePersistedState({
        checked: { 'step-01': true, 'dress-04': true },
        notes: { 'intermission-notes': 'Late flushed note before merge' },
      }),
      true,
    );
    await h.engine.resolveConflict('merge');
    expect(h.getStatus()).toBe('saved');
    expect(h.cloudStore.get('u-flush')?.notes['intermission-notes']).toBe(
      'Late flushed note before merge',
    );
    expect(h.cloudStore.get('u-flush')?.checked).toEqual({
      'step-01': true,
      'job-09': true,
      'dress-04': true,
    });

    // Storage full warning when writeLocal returns false
    let errMsg: string | null = null;
    const fullEngine = new GuideSyncEngine(
      createDefaultState(),
      {
        readCloud: async () => parsePersistedState({ checked: { 'disc-26': true } }),
        writeCloudConditional: async (_u, next) => ({
          status: 'saved',
          hash: hashPersistedState(next),
        }),
        readLocal: () => createDefaultState(),
        writeLocal: () => false,
      },
      {
        onStateChange: () => {},
        onStatusChange: () => {},
        onErrorChange: (e) => {
          errMsg = e;
        },
        onConflictChange: () => {},
      },
    );

    await fullEngine.handleAuthChange('u-full');
    expect(errMsg).toBe(
      'Browser storage is full or unavailable — download a backup to keep your progress safe.',
    );
    expect(errMsg).not.toMatch(JARGON_PATTERN);

    const directOk = fullEngine.setLocalState(
      parsePersistedState({ checked: { 'sim-26': true } }),
      true,
    );
    expect(directOk).toBe(false);
  });

  it('aligns cross-tab SyncMeta so sibling tabs avoid false conflicts and suppressed undo writes', async () => {
    const initial = parsePersistedState({ checked: { 'step-01': true } });
    const h = createHarness({ 'u-tabs': initial });
    await h.engine.handleAuthChange('u-tabs');

    // Sibling tab writes s2 to cloud and broadcasts storage state + SyncMeta
    const s2 = parsePersistedState({
      checked: { 'step-01': true, 'job-09': true },
    });
    const h2 = hashPersistedState(s2);
    h.cloudStore.set('u-tabs', s2);
    h.engine.applyExternalStorageState(s2);
    h.engine.applyExternalSyncMeta('u-tabs', { lastSyncedCloudHash: h2, lastSyncedBase: s2 });

    // Undoing back to initial must NOT be suppressed as matching stale initial hash
    h.engine.setLocalState(initial, true);
    await h.engine.drainCloudWrites();
    expect(h.getStatus()).toBe('saved');
    expect(h.getConflict()).toBeNull();
    expect(h.cloudStore.get('u-tabs')?.checked).toEqual({ 'step-01': true });
  });

  it('keeps guest edits in :guest on conflict, never persists cloud SyncMeta before consent, clears :guest on resolution, returns to local-only on sign-out, and avoids auth-switch deadlocks', async () => {
    let clearedGuest = false;
    let syncMetaWrites = 0;
    const cloudStore = new Map<string, GuidePersistedState>([
      ['u-mig', parsePersistedState({ checked: { 'sim-26': true } })],
    ]);
    const localStore = new Map<string, GuidePersistedState>();
    let status: SyncStatus = 'local-only';

    const engine = new GuideSyncEngine(
      createDefaultState(),
      {
        readCloud: async (uid) => {
          const doc = cloudStore.get(uid) ?? null;
          return doc ? parsePersistedState(structuredClone(doc)) : null;
        },
        writeCloudConditional: async (uid, next) => {
          cloudStore.set(uid, parsePersistedState(structuredClone(next)));
          return { status: 'saved', hash: hashPersistedState(next) };
        },
        readLocal: (uid) => {
          const val = localStore.get(uid ?? '__guest__');
          return val ? parsePersistedState(structuredClone(val)) : createDefaultState();
        },
        hasLocalRecord: (uid) => localStore.has(uid ?? '__guest__'),
        writeLocal: (uid, state) => {
          localStore.set(uid ?? '__guest__', parsePersistedState(structuredClone(state)));
          return true;
        },
        clearLocal: (uid) => {
          if (uid === null) clearedGuest = true;
          localStore.delete(uid ?? '__guest__');
        },
        writeSyncMeta: () => {
          syncMetaWrites += 1;
        },
      },
      {
        onStateChange: () => {},
        onStatusChange: (s) => {
          status = s;
        },
        onErrorChange: () => {},
        onConflictChange: () => {},
      },
    );

    engine.setLocalState(parsePersistedState({ checked: { 'step-01': true } }), true);
    await engine.handleAuthChange('u-mig');
    expect(status).toBe('conflict');
    expect(clearedGuest).toBe(false);
    expect(engine.getPersistUid()).toBeNull();
    expect(syncMetaWrites).toBe(0);

    await engine.resolveConflict('merge');
    expect(status).toBe('saved');
    expect(clearedGuest).toBe(true);
    expect(syncMetaWrites).toBeGreaterThan(0);
    expect(localStore.has('__guest__')).toBe(false);

    await engine.handleAuthChange(null);
    expect(status).toBe('local-only');
    expect(engine.getActiveUid()).toBeNull();

    // Rapid auth switch during pending read + dispose
    let resolvePending: ((v: GuidePersistedState | null) => void) | null = null;
    const pendingPromise = new Promise<GuidePersistedState | null>((resolve) => {
      resolvePending = resolve;
    });
    let st2: SyncStatus = 'local-only';
    const e2 = new GuideSyncEngine(
      createDefaultState(),
      {
        readCloud: async (u) =>
          u === 'a'
            ? pendingPromise
            : parsePersistedState({ checked: { 'ei-115': true } }),
        writeCloudConditional: async (_u, next) => ({
          status: 'saved',
          hash: hashPersistedState(next),
        }),
        readLocal: () => createDefaultState(),
        writeLocal: () => true,
      },
      {
        onStateChange: () => {},
        onStatusChange: (s) => {
          st2 = s;
        },
        onErrorChange: () => {},
        onConflictChange: () => {},
      },
    );
    const p1 = e2.handleAuthChange('a');
    e2.dispose();
    const p2 = e2.handleAuthChange('b');
    resolvePending!(null);
    await Promise.all([p1, p2]);
    expect(st2).toBe('saved');
  });

  it('formats all cloud sync errors in plain English with zero backend jargon or UID leaks', async () => {
    const cases: readonly [string | undefined, string][] = [
      [
        'permission-denied',
        'Could not sync your save right now. Try signing in again or downloading a backup.',
      ],
      ['unauthenticated', 'Your session expired. Sign in again to resume cloud sync.'],
      [
        'unavailable',
        'Cloud sync is temporarily unavailable. Check your connection and retry.',
      ],
      [
        'deadline-exceeded',
        'Cloud sync is temporarily unavailable. Check your connection and retry.',
      ],
      [
        'resource-exhausted',
        'Cloud sync is temporarily busy. Your progress is still saved on this device.',
      ],
      ['aborted', 'Your save was updated on another device. Click Try again to sync.'],
      ['failed-precondition', 'Your save was updated on another device. Click Try again to sync.'],
      [
        'internal-firestore-quota-uid',
        'Could not reach cloud sync right now — your progress is still saved on this device.',
      ],
      [
        undefined,
        'Could not reach cloud sync right now — your progress is still saved on this device.',
      ],
    ];

    for (const [code, expected] of cases) {
      let msg: string | null = null;
      let status: SyncStatus = 'local-only';
      const errEngine = new GuideSyncEngine(
        createDefaultState(),
        {
          readCloud: async (uid) => {
            const err = new Error(
              `Firestore quota exceeded on /users/${uid}/guides/ff7-remake`,
            ) as Error & { code?: string };
            if (code) err.code = code;
            throw err;
          },
          writeCloudConditional: async () => ({ status: 'saved', hash: 'x' }),
          readLocal: () => createDefaultState(),
          writeLocal: () => true,
        },
        {
          onStateChange: () => {},
          onStatusChange: (s) => {
            status = s;
          },
          onErrorChange: (e) => {
            msg = e;
          },
          onConflictChange: () => {},
        },
      );

      await errEngine.handleAuthChange('secret-uid-42');
      expect(status).toBe('error');
      expect(msg).toBe(expected);
      expect(msg).not.toMatch(JARGON_PATTERN);
      expect(msg).not.toContain('secret-uid-42');
    }
  });

  it('tracks isCleanlySynced across empty cloud docs, pending edits, deleted docs, and authGeneration updates', async () => {
    const observedGenerations: number[] = [];
    const cloudStore = new Map<string, GuidePersistedState | null>();
    const localStore = new Map<string, GuidePersistedState>();
    const engine = new GuideSyncEngine(
      createDefaultState(),
      {
        readCloud: async (uid) => {
          const doc = cloudStore.get(uid) ?? null;
          return doc ? parsePersistedState(structuredClone(doc)) : null;
        },
        writeCloudConditional: async (uid, next, expected) => {
          const remote = cloudStore.get(uid) ?? null;
          const remoteHash = remote ? hashPersistedState(remote) : null;
          const nextHash = hashPersistedState(next);
          if (remoteHash === nextHash) return { status: 'saved', hash: nextHash };
          if (remoteHash !== expected) {
            return {
              status: 'conflict',
              remoteState: remote
                ? parsePersistedState(structuredClone(remote))
                : createDefaultState(),
              remoteHash,
            };
          }
          cloudStore.set(uid, parsePersistedState(structuredClone(next)));
          return { status: 'saved', hash: nextHash };
        },
        readLocal: (uid) => {
          const val = localStore.get(uid ?? '__guest__');
          return val ? parsePersistedState(structuredClone(val)) : createDefaultState();
        },
        hasLocalRecord: (uid) => localStore.has(uid ?? '__guest__'),
        writeLocal: (uid, state) => {
          localStore.set(uid ?? '__guest__', parsePersistedState(structuredClone(state)));
          return true;
        },
      },
      {
        onStateChange: () => {},
        onStatusChange: () => {},
        onErrorChange: () => {},
        onConflictChange: () => {},
        onAuthGenerationChange: (gen) => observedGenerations.push(gen),
      },
    );

    // Signed out -> never cleanly synced
    expect(engine.isCleanlySynced()).toBe(false);

    // Brand-new account with empty cloud doc (pendingEmptyCloudDoc + lastSyncedBase)
    await engine.handleAuthChange('u-empty');
    expect(observedGenerations).toEqual([1]);
    expect(engine.isCleanlySynced()).toBe(true);

    // Local edit makes it dirty until drained
    engine.setLocalState(parsePersistedState({ checked: { 'step-01': true } }), true);
    expect(engine.isCleanlySynced()).toBe(false);
    await engine.drainCloudWrites();
    expect(engine.isCleanlySynced()).toBe(true);

    // Cloud doc deleted remotely -> conflict -> resolve with 'cloud' -> cleanly synced without recreating doc
    cloudStore.delete('u-empty');
    engine.setLocalState(
      parsePersistedState({ checked: { 'step-01': true, 'job-09': true } }),
      true,
    );
    await engine.drainCloudWrites();
    expect(engine.isCleanlySynced()).toBe(false);

    await engine.resolveConflict('cloud');
    expect(engine.isCleanlySynced()).toBe(true);
    expect(cloudStore.has('u-empty')).toBe(false);

    // Sign out increments generation and clears synced flag
    await engine.handleAuthChange(null);
    expect(observedGenerations).toEqual([1, 2]);
    expect(engine.isCleanlySynced()).toBe(false);
  });

  it('retains lastSyncedBase across offline uncheck + sign-out + remote cloud edit + re-sign-in (including full-clear reset)', async () => {
    const initialCloud = parsePersistedState({
      checked: { 'step-01': true, 'job-09': true, 'ei-001': true },
    });
    const cloudStore = new Map<string, GuidePersistedState>([['u-offline', initialCloud]]);
    const localStore = new Map<string, GuidePersistedState>();
    const metaStore = new Map<string, SyncMeta>();

    const observed: { status: SyncStatus; conflict: SyncConflict | null } = {
      status: 'local-only',
      conflict: null,
    };

    const adapter: CloudSyncAdapter = {
      readCloud: async (uid) => {
        const doc = cloudStore.get(uid) ?? null;
        return doc ? parsePersistedState(structuredClone(doc)) : null;
      },
      writeCloudConditional: async (uid, next, expected) => {
        const remote = cloudStore.get(uid) ?? null;
        const remoteHash = remote ? hashPersistedState(remote) : null;
        const nextHash = hashPersistedState(next);
        if (remoteHash === nextHash) return { status: 'saved', hash: nextHash };
        if (remoteHash !== expected) {
          return {
            status: 'conflict',
            remoteState: remote
              ? parsePersistedState(structuredClone(remote))
              : createDefaultState(),
            remoteHash,
          };
        }
        cloudStore.set(uid, parsePersistedState(structuredClone(next)));
        return { status: 'saved', hash: nextHash };
      },
      readLocal: (uid) => {
        const val = localStore.get(uid ?? '__guest__');
        return val ? parsePersistedState(structuredClone(val)) : createDefaultState();
      },
      hasLocalRecord: (uid) => localStore.has(uid ?? '__guest__'),
      writeLocal: (uid, state) => {
        localStore.set(uid ?? '__guest__', parsePersistedState(structuredClone(state)));
        return true;
      },
      clearLocal: (uid) => {
        localStore.delete(uid ?? '__guest__');
      },
      readSyncMeta: (uid) => {
        const val = metaStore.get(uid);
        return val ? structuredClone(val) : null;
      },
      writeSyncMeta: (uid, meta) => {
        metaStore.set(uid, structuredClone(meta));
      },
    };

    const simulateSignOut = async (eng: GuideSyncEngine) => {
      const activeUid = eng.getActiveUid();
      const persistUid = eng.getPersistUid();
      const cleanlySynced = eng.isCleanlySynced();
      if (persistUid !== null && cleanlySynced) {
        localStore.delete(persistUid);
      }
      if (activeUid !== null && activeUid !== persistUid) {
        metaStore.delete(activeUid);
      }
      if (persistUid !== null && cleanlySynced) {
        metaStore.delete(persistUid);
      }
      await eng.handleAuthChange(null);
    };

    const engine = new GuideSyncEngine(createDefaultState(), adapter, {
      onStateChange: () => {},
      onStatusChange: (s) => {
        observed.status = s;
      },
      onErrorChange: () => {},
      onConflictChange: (c) => {
        observed.conflict = c;
      },
    });

    // 1. Initial sign-in syncs cloud state and records lastSyncedBase
    await engine.handleAuthChange('u-offline');
    expect(observed.status).toBe('saved');
    expect(engine.isCleanlySynced()).toBe(true);
    expect(metaStore.get('u-offline')?.lastSyncedBase?.checked).toEqual({
      'step-01': true,
      'job-09': true,
      'ei-001': true,
    });

    // 2. Offline: user unchecks 'job-09' locally without draining to cloud
    engine.setLocalState(
      parsePersistedState({ checked: { 'step-01': true, 'ei-001': true } }),
      true,
    );
    expect(engine.isCleanlySynced()).toBe(false);

    // 3. Sign out while offline: both :uid:u-offline and :meta:uid:u-offline are retained
    await simulateSignOut(engine);
    expect(localStore.has('u-offline')).toBe(true);
    expect(metaStore.has('u-offline')).toBe(true);

    // 4. Another device checks 'fc-h-07' in cloud while this device is signed out
    cloudStore.set(
      'u-offline',
      parsePersistedState({
        checked: {
          'step-01': true,
          'job-09': true,
          'ei-001': true,
          'fc-h-07': true,
        },
      }),
    );

    // 5. Re-sign in: initial-load conflict uses retained lastSyncedBase, so merge does NOT resurrect 'job-09'
    await engine.handleAuthChange('u-offline');
    expect(observed.status).toBe('conflict');
    expect(engine.getConflictReason()).toBe('initial-load');
    expect(observed.conflict?.addedCloudIds).toEqual(['fc-h-07', 'job-09']);

    await engine.resolveConflict('merge');
    expect(observed.status).toBe('saved');
    expect(cloudStore.get('u-offline')?.checked).toEqual({
      'ei-001': true,
      'fc-h-07': true,
      'step-01': true,
    });
    expect(cloudStore.get('u-offline')?.checked['job-09']).toBeUndefined();

    // 6. Clean sign-out removes BOTH local cache and syncMeta
    expect(engine.isCleanlySynced()).toBe(true);
    await simulateSignOut(engine);
    expect(localStore.has('u-offline')).toBe(false);
    expect(metaStore.has('u-offline')).toBe(false);

    // 7. Edge case: offline full-clear reset + sign-out + re-sign-in must NOT silently resurrect cleared items
    cloudStore.set('u-offline', parsePersistedState({ checked: { 'res-03': true, 'flyer-06': true } }));
    await engine.handleAuthChange('u-offline');
    expect(engine.isCleanlySynced()).toBe(true);

    engine.setLocalState(createDefaultState(), true);
    expect(engine.isCleanlySynced()).toBe(false);
    await simulateSignOut(engine);
    expect(localStore.has('u-offline')).toBe(true);
    expect(metaStore.has('u-offline')).toBe(true);

    await engine.handleAuthChange('u-offline');
    expect(observed.status).toBe('conflict');
    await engine.resolveConflict('merge');
    expect(observed.status).toBe('saved');
    expect(cloudStore.get('u-offline')?.checked).toEqual({});
  });

  it('SEC-01: concurrent drainCloudWrites() awaits an in-flight write so signOut sees isCleanlySynced() === true', async () => {
    const initialCloud = parsePersistedState({ checked: { 'step-01': true } });
    const cloudStore = new Map<string, GuidePersistedState>([['u-inflight', initialCloud]]);
    let releaseFirstWrite: (() => void) | null = null;
    let writes = 0;

    const adapter: CloudSyncAdapter = {
      readCloud: async (uid) => {
        const doc = cloudStore.get(uid) ?? null;
        return doc ? parsePersistedState(structuredClone(doc)) : null;
      },
      writeCloudConditional: async (uid, next) => {
        writes += 1;
        if (writes === 1) {
          await new Promise<void>((resolve) => {
            releaseFirstWrite = resolve;
          });
        }
        cloudStore.set(uid, parsePersistedState(structuredClone(next)));
        return { status: 'saved', hash: hashPersistedState(next) };
      },
      readLocal: () => createDefaultState(),
      hasLocalRecord: () => false,
      writeLocal: () => true,
      clearLocal: () => {},
    };

    const engine = new GuideSyncEngine(createDefaultState(), adapter, {
      onStateChange: () => {},
      onStatusChange: () => {},
      onErrorChange: () => {},
      onConflictChange: () => {},
    });

    await engine.handleAuthChange('u-inflight');
    expect(engine.isCleanlySynced()).toBe(true);

    engine.setLocalState(
      parsePersistedState({ checked: { 'step-01': true, 'ms-dlc-01': true } }),
      true,
    );
    const firstDrain = engine.drainCloudWrites();
    // Second drain (e.g., signOut) arrives while first write is still in flight
    let secondSettled = false;
    const secondDrain = engine.drainCloudWrites().then(() => {
      secondSettled = true;
    });

    await Promise.resolve();
    expect(secondSettled).toBe(false);
    expect(engine.isCleanlySynced()).toBe(false);

    releaseFirstWrite!();
    await Promise.all([firstDrain, secondDrain]);
    expect(secondSettled).toBe(true);
    expect(engine.isCleanlySynced()).toBe(true);
    expect(cloudStore.get('u-inflight')?.checked).toEqual({
      'step-01': true,
      'ms-dlc-01': true,
    });
  });

  it('SEC-04: hasLocalDataToPreserve() is false when signing out before initial loadCloud() finishes on a clean session', async () => {
    let rejectLoad: ((err: Error) => void) | null = null;
    const adapter: CloudSyncAdapter = {
      readCloud: () =>
        new Promise((_, reject) => {
          rejectLoad = reject;
        }),
      writeCloudConditional: async (_, next) => ({
        status: 'saved',
        hash: hashPersistedState(next),
      }),
      readLocal: () => createDefaultState(),
      hasLocalRecord: () => false,
      writeLocal: () => true,
      clearLocal: () => {},
    };

    const engine = new GuideSyncEngine(createDefaultState(), adapter, {
      onStateChange: () => {},
      onStatusChange: () => {},
      onErrorChange: () => {},
      onConflictChange: () => {},
    });

    const authPromise = engine.handleAuthChange('u-phantom');
    expect(engine.hasLocalDataToPreserve()).toBe(false);

    rejectLoad!(new Error('offline'));
    await authPromise;
    expect(engine.hasLocalDataToPreserve()).toBe(false);

    // Once user makes a local edit before cloud loads, preservation becomes true
    engine.setLocalState(parsePersistedState({ checked: { 'step-01': true } }), true);
    expect(engine.hasLocalDataToPreserve()).toBe(true);
  });

  it('guards applyExternalSyncMeta and applyExternalStorageState during guest migration and unresolved conflicts', async () => {
    const cloudDoc = parsePersistedState({ checked: { 'step-01': true, 'sim-26': true } });
    const localDoc = parsePersistedState({ checked: { 'step-01': true, 'dress-04': true } });
    const unrelatedDoc = parsePersistedState({ checked: { 'disc-01': true } });
    const unrelatedHash = hashPersistedState(unrelatedDoc);

    const cloudStore = new Map<string, GuidePersistedState>([
      ['u-conflict', cloudDoc],
      ['u-mig-guard', cloudDoc],
    ]);
    const localStore = new Map<string, GuidePersistedState>();
    const metaStore = new Map<string, SyncMeta>();
    let status: SyncStatus = 'local-only';
    let conflict: SyncConflict | null = null;

    const adapter: CloudSyncAdapter = {
      readCloud: async (uid) => {
        const doc = cloudStore.get(uid) ?? null;
        return doc ? parsePersistedState(structuredClone(doc)) : null;
      },
      writeCloudConditional: async (uid, next, expected) => {
        const remote = cloudStore.get(uid) ?? null;
        const remoteHash = remote ? hashPersistedState(remote) : null;
        const nextHash = hashPersistedState(next);
        if (remoteHash === nextHash) return { status: 'saved', hash: nextHash };
        if (remoteHash !== expected) {
          return {
            status: 'conflict',
            remoteState: remote ? parsePersistedState(structuredClone(remote)) : createDefaultState(),
            remoteHash,
          };
        }
        cloudStore.set(uid, parsePersistedState(structuredClone(next)));
        return { status: 'saved', hash: nextHash };
      },
      readLocal: (uid) => {
        const val = localStore.get(uid ?? '__guest__');
        return val ? parsePersistedState(structuredClone(val)) : createDefaultState();
      },
      hasLocalRecord: (uid) => localStore.has(uid ?? '__guest__'),
      writeLocal: (uid, state) => {
        localStore.set(uid ?? '__guest__', parsePersistedState(structuredClone(state)));
        return true;
      },
      clearLocal: (uid) => {
        localStore.delete(uid ?? '__guest__');
      },
      readSyncMeta: (uid) => {
        const val = metaStore.get(uid);
        return val ? structuredClone(val) : null;
      },
      writeSyncMeta: (uid, meta) => {
        metaStore.set(uid, structuredClone(meta));
      },
    };

    // Part A: Guest migration (persistUid === null while activeUid === 'u-mig-guard') ignores external SyncMeta
    const migEngine = new GuideSyncEngine(createDefaultState(), adapter, {
      onStateChange: () => {},
      onStatusChange: (s) => {
        status = s;
      },
      onErrorChange: () => {},
      onConflictChange: (c) => {
        conflict = c;
      },
    });
    migEngine.setLocalState(localDoc, true);
    await migEngine.handleAuthChange('u-mig-guard');
    expect(status).toBe('conflict');
    expect(migEngine.getPersistUid()).toBeNull();

    // Even if sibling tab broadcasts SyncMeta matching localDoc, persistUid !== uid must ignore it
    migEngine.applyExternalSyncMeta('u-mig-guard', {
      lastSyncedCloudHash: hashPersistedState(localDoc),
      lastSyncedBase: localDoc,
    });
    expect(status).toBe('conflict');
    expect(conflict).not.toBeNull();

    // Part B: Same-UID active conflict ignores non-matching external SyncMeta in both methods
    localStore.set('u-conflict', localDoc);
    const conflictEngine = new GuideSyncEngine(createDefaultState(), adapter, {
      onStateChange: () => {},
      onStatusChange: (s) => {
        status = s;
      },
      onErrorChange: () => {},
      onConflictChange: (c) => {
        conflict = c;
      },
    });
    await conflictEngine.handleAuthChange('u-conflict');
    expect(status).toBe('conflict');
    expect(conflictEngine.getPersistUid()).toBe('u-conflict');

    // Non-matching external SyncMeta must NOT overwrite lastSyncedCloudHash or resolve conflict
    conflictEngine.applyExternalSyncMeta('u-conflict', {
      lastSyncedCloudHash: unrelatedHash,
      lastSyncedBase: unrelatedDoc,
    });
    expect(status).toBe('conflict');
    expect(conflict).not.toBeNull();

    // Same guard in applyExternalStorageState when readSyncMeta returns a non-matching hash
    metaStore.set('u-conflict', {
      lastSyncedCloudHash: unrelatedHash,
      lastSyncedBase: unrelatedDoc,
    });
    const editedLocal = parsePersistedState({
      checked: { 'step-01': true, 'dress-04': true, 'job-01': true },
    });
    conflictEngine.applyExternalStorageState(editedLocal);
    expect(status).toBe('conflict');

    // Resolving the conflict with 'merge' still succeeds because lastSyncedCloudHash was NOT corrupted
    await conflictEngine.resolveConflict('merge');
    expect(status).toBe('saved');
    expect(conflict).toBeNull();
    expect(cloudStore.get('u-conflict')?.checked).toEqual({
      'step-01': true,
      'sim-26': true,
      'dress-04': true,
      'job-01': true,
    });

    // Part C: Matching external SyncMeta DOES resolve an active conflict on the same persistUid
    const divergingLocal = parsePersistedState({
      checked: { 'step-01': true, 'sim-26': true, 'dress-04': true, 'job-01': true, 'disc-02': true },
    });
    const divergingCloud = parsePersistedState({
      checked: { 'step-01': true, 'sim-26': true, 'dress-04': true, 'job-01': true, 'disc-03': true },
    });
    cloudStore.set('u-conflict', divergingCloud);
    conflictEngine.setLocalState(divergingLocal, true);
    await conflictEngine.drainCloudWrites();
    expect(status).toBe('conflict');

    // Sibling tab finishes resolving to divergingLocal and broadcasts matching SyncMeta
    conflictEngine.applyExternalSyncMeta('u-conflict', {
      lastSyncedCloudHash: hashPersistedState(divergingLocal),
      lastSyncedBase: divergingLocal,
    });
    expect(status).toBe('saved');
    expect(conflict).toBeNull();
    expect(conflictEngine.isCloudReady()).toBe(true);
  });

  it('SEC-01: isolates writeInFlightGen across account switches and serializes same-UID re-login behind prior drain', async () => {
    const cloudStore = new Map<string, GuidePersistedState>([
      ['u-a', parsePersistedState({ checked: { 'step-01': true } })],
      ['u-b', parsePersistedState({ checked: { 'step-02': true } })],
    ]);
    const pendingWrites = new Map<string, () => void>();
    const readLog: string[] = [];

    const adapter: CloudSyncAdapter = {
      readCloud: async (uid) => {
        readLog.push(uid);
        const doc = cloudStore.get(uid) ?? null;
        return doc ? parsePersistedState(structuredClone(doc)) : null;
      },
      writeCloudConditional: async (uid, next) => {
        await new Promise<void>((resolve) => {
          pendingWrites.set(uid, resolve);
        });
        cloudStore.set(uid, parsePersistedState(structuredClone(next)));
        return { status: 'saved', hash: hashPersistedState(next) };
      },
      readLocal: () => createDefaultState(),
      hasLocalRecord: () => false,
      writeLocal: () => true,
      clearLocal: () => {},
    };

    const engine = new GuideSyncEngine(createDefaultState(), adapter, {
      onStateChange: () => {},
      onStatusChange: () => {},
      onErrorChange: () => {},
      onConflictChange: () => {},
    });

    // 1. Account A starts a slow write that remains in flight
    await engine.handleAuthChange('u-a');
    engine.setLocalState(
      parsePersistedState({ checked: { 'step-01': true, 'job-09': true } }),
      true,
    );
    const drainA = engine.drainCloudWrites();
    await Promise.resolve();
    expect(pendingWrites.has('u-a')).toBe(true);
    expect(engine.isCleanlySynced()).toBe(false);

    // 2. Switch to Account B while A's write is still unresolved -> must NOT block & must report cleanly synced
    await engine.handleAuthChange('u-b');
    expect(engine.getActiveUid()).toBe('u-b');
    expect(engine.isCleanlySynced()).toBe(true);

    // 3. Account B starts its own slow write; when stale A write finishes first, B stays NOT cleanly synced
    engine.setLocalState(
      parsePersistedState({ checked: { 'step-02': true, 'disc-10': true } }),
      true,
    );
    const drainB = engine.drainCloudWrites();
    await Promise.resolve();
    expect(pendingWrites.has('u-b')).toBe(true);
    expect(engine.isCleanlySynced()).toBe(false);

    pendingWrites.get('u-a')!();
    pendingWrites.delete('u-a');
    await drainA;
    expect(engine.isCleanlySynced()).toBe(false);

    pendingWrites.get('u-b')!();
    pendingWrites.delete('u-b');
    await drainB;
    expect(engine.isCleanlySynced()).toBe(true);
    expect(cloudStore.get('u-b')?.checked).toEqual({ 'step-02': true, 'disc-10': true });

    // 4. Same-UID serialization: start a slow write for u-b, sign out, immediately re-sign into u-b
    engine.setLocalState(
      parsePersistedState({ checked: { 'step-02': true, 'disc-10': true, 'sim-26': true } }),
      true,
    );
    const drainB2 = engine.drainCloudWrites();
    await Promise.resolve();
    expect(pendingWrites.has('u-b')).toBe(true);

    readLog.length = 0;
    await engine.handleAuthChange(null);
    const reloginPromise = engine.handleAuthChange('u-b');
    await Promise.resolve();

    // readCloud('u-b') must wait until drainB2 finishes, and backup imports stay blocked
    expect(readLog).toEqual([]);
    expect(engine.canImportBackup(engine.getAuthGeneration())).toBe(false);

    pendingWrites.get('u-b')!();
    pendingWrites.delete('u-b');
    await Promise.all([drainB2, reloginPromise]);

    expect(readLog).toEqual(['u-b']);
    expect(engine.isCleanlySynced()).toBe(true);
    expect(cloudStore.get('u-b')?.checked).toEqual({
      'step-02': true,
      'disc-10': true,
      'sim-26': true,
    });
  });

  it('calls persistLocal before finishGuestMigration and retains :guest when localStorage write fails', async () => {
    const cloudStore = new Map<string, GuidePersistedState>([
      ['u-order', parsePersistedState({ checked: { 'sim-26': true } })],
      ['u-fail', parsePersistedState({ checked: { 'sim-26': true } })],
      ['u-cloud-choice', parsePersistedState({ checked: { 'sim-26': true } })],
    ]);
    const localStore = new Map<string, GuidePersistedState>();
    const events: string[] = [];
    let failUidWrites = false;
    let lastError: string | null = null;

    const makeEngine = () =>
      new GuideSyncEngine(
        createDefaultState(),
        {
          readCloud: async (uid) => {
            const doc = cloudStore.get(uid) ?? null;
            return doc ? parsePersistedState(structuredClone(doc)) : null;
          },
          writeCloudConditional: async (uid, next) => {
            cloudStore.set(uid, parsePersistedState(structuredClone(next)));
            return { status: 'saved', hash: hashPersistedState(next) };
          },
          readLocal: (uid) => {
            const val = localStore.get(uid ?? '__guest__');
            return val ? parsePersistedState(structuredClone(val)) : createDefaultState();
          },
          hasLocalRecord: (uid) => localStore.has(uid ?? '__guest__'),
          writeLocal: (uid, state) => {
            events.push(`writeLocal:${uid ?? 'guest'}`);
            if (uid !== null && failUidWrites) return false;
            localStore.set(uid ?? '__guest__', parsePersistedState(structuredClone(state)));
            return true;
          },
          clearLocal: (uid) => {
            events.push(`clearLocal:${uid ?? 'guest'}`);
            localStore.delete(uid ?? '__guest__');
          },
        },
        {
          onStateChange: () => {},
          onStatusChange: () => {},
          onErrorChange: (e) => {
            lastError = e;
          },
          onConflictChange: () => {},
        },
      );

    // 1. Success path: writeLocal(uid) executes strictly BEFORE clearLocal(guest)
    const e1 = makeEngine();
    e1.setLocalState(parsePersistedState({ checked: { 'step-01': true } }), true);
    events.length = 0;
    await e1.handleAuthChange('u-order');
    await e1.resolveConflict('merge');
    expect(events).toEqual(['writeLocal:u-order', 'clearLocal:guest']);
    expect(localStore.has('__guest__')).toBe(false);

    // 2. Failure path on 'merge': writeLocal(uid) returns false -> :guest is NOT cleared!
    failUidWrites = true;
    lastError = null;
    const e2 = makeEngine();
    e2.setLocalState(parsePersistedState({ checked: { 'step-01': true } }), true);
    events.length = 0;
    await e2.handleAuthChange('u-fail');
    await e2.resolveConflict('merge');
    expect(events).toEqual(['writeLocal:u-fail']);
    expect(localStore.has('__guest__')).toBe(true);
    expect(lastError).toMatch(/Browser storage is full/i);

    // 3. Explicit 'cloud' choice when writeLocal(uid) fails: writeLocal runs first, then :guest is cleared
    const e3 = makeEngine();
    e3.setLocalState(parsePersistedState({ checked: { 'step-01': true } }), true);
    events.length = 0;
    await e3.handleAuthChange('u-cloud-choice');
    await e3.resolveConflict('cloud');
    expect(events).toEqual(['writeLocal:u-cloud-choice', 'clearLocal:guest']);
    expect(localStore.has('__guest__')).toBe(false);
  });

  it('adopts remote preferences cleanly on reload with zero local edits and merges diverged preferences against lastSyncedBase', async () => {
    const initial = parsePersistedState({
      checked: { 'step-01': true },
      preferences: {
        theme: 'dark',
        platform: 'ps5',
        spoilerSafe: true,
        activeChapter: 1,
        activeScopes: ['base-story', 'intermission'],
      },
    });
    const cloudStore = new Map<string, GuidePersistedState>([['u-pref-reload', initial]]);
    const localStore = new Map<string, GuidePersistedState>();
    const metaStore = new Map<string, SyncMeta>();
    let writeCalls = 0;

    const createReloadEngine = () => {
      let state = createDefaultState();
      const engine = new GuideSyncEngine(
        createDefaultState(),
        {
          readCloud: async (uid) => {
            const doc = cloudStore.get(uid) ?? null;
            return doc ? parsePersistedState(structuredClone(doc)) : null;
          },
          writeCloudConditional: async (uid, next, expected) => {
            writeCalls += 1;
            const remote = cloudStore.get(uid) ?? null;
            const remoteHash = remote ? hashPersistedState(remote) : null;
            const nextHash = hashPersistedState(next);
            if (remoteHash === nextHash) return { status: 'saved', hash: nextHash };
            if (remoteHash !== expected) {
              return {
                status: 'conflict',
                remoteState: remote
                  ? parsePersistedState(structuredClone(remote))
                  : createDefaultState(),
                remoteHash,
              };
            }
            cloudStore.set(uid, parsePersistedState(structuredClone(next)));
            return { status: 'saved', hash: nextHash };
          },
          readLocal: (uid) => {
            const val = localStore.get(uid ?? '__guest__');
            return val ? parsePersistedState(structuredClone(val)) : createDefaultState();
          },
          hasLocalRecord: (uid) => localStore.has(uid ?? '__guest__'),
          writeLocal: (uid, next) => {
            localStore.set(uid ?? '__guest__', parsePersistedState(structuredClone(next)));
            return true;
          },
          readSyncMeta: (uid) => {
            const val = metaStore.get(uid);
            return val ? structuredClone(val) : null;
          },
          writeSyncMeta: (uid, meta) => {
            metaStore.set(uid, structuredClone(meta));
          },
        },
        {
          onStateChange: (s) => {
            state = s;
          },
          onStatusChange: () => {},
          onErrorChange: () => {},
          onConflictChange: () => {},
        },
      );
      return { engine, getState: () => state };
    };

    // 1. Initial sync populates local cache + SyncMeta
    const session1 = createReloadEngine();
    await session1.engine.handleAuthChange('u-pref-reload');
    expect(writeCalls).toBe(0);

    // 2. Another device updates theme -> light and platform -> pc in cloud
    cloudStore.set(
      'u-pref-reload',
      parsePersistedState({
        checked: { 'step-01': true },
        preferences: {
          theme: 'light',
          platform: 'pc',
          spoilerSafe: true,
          activeChapter: 1,
          activeScopes: ['base-story', 'intermission'],
        },
      }),
    );

    // 3. Clean reload on Device A (zero local edits since lastSyncedCloudHash) adopts cloud directly without writing
    const session2 = createReloadEngine();
    await session2.engine.handleAuthChange('u-pref-reload');
    expect(writeCalls).toBe(0);
    expect(session2.getState().preferences.theme).toBe('light');
    expect(session2.getState().preferences.platform).toBe('pc');
    expect(cloudStore.get('u-pref-reload')?.preferences.theme).toBe('light');

    // 4. Offline edit on Device A (activeChapter: 17) while Device B changes spoilerSafe -> false & activeScopes
    localStore.set(
      'u-pref-reload',
      parsePersistedState({
        checked: { 'step-01': true },
        preferences: {
          theme: 'light',
          platform: 'pc',
          spoilerSafe: true,
          activeChapter: 17,
          activeScopes: ['base-story', 'intermission'],
        },
      }),
    );
    cloudStore.set(
      'u-pref-reload',
      parsePersistedState({
        checked: { 'step-01': true },
        preferences: {
          theme: 'light',
          platform: 'pc',
          spoilerSafe: false,
          activeChapter: 1,
          activeScopes: ['base-story', 'hard-mode'],
        },
      }),
    );

    // 5. Reload merges both sides field-by-field against lastSyncedBase and pushes merged preferences
    const session3 = createReloadEngine();
    await session3.engine.handleAuthChange('u-pref-reload');
    expect(writeCalls).toBe(1);
    expect(session3.getState().preferences).toMatchObject({
      theme: 'light',
      platform: 'pc',
      spoilerSafe: false,
      activeChapter: 17,
      activeScopes: ['base-story', 'hard-mode'],
    });
    expect(cloudStore.get('u-pref-reload')?.preferences).toMatchObject({
      theme: 'light',
      platform: 'pc',
      spoilerSafe: false,
      activeChapter: 17,
      activeScopes: ['base-story', 'hard-mode'],
    });
  });
});
