import { describe, expect, it } from 'vitest';
import { CAMPAIGN_WALKTHROUGH } from '../src/data/campaignWalkthrough';
import {
  getPlaystyleProgress,
  getProgressSummary,
  isStepIncludedInPlaystyle,
} from '../src/data/progressIds';
import {
  COMPANION_STORAGE_KEY,
  createCompanionStore,
  readCompanionState,
} from '../src/lib/companionStorage';
import {
  countRemainingCutoffChecks,
  isCutoffCheckSatisfied,
} from '../src/lib/cutoffGates';
import {
  createDefaultState,
  hashPersistedState,
  parsePersistedState,
  toCloudPreferences,
} from '../src/lib/storage';
import {
  GuideSyncEngine,
  type CloudSyncAdapter,
  type ConditionalWriteResult,
} from '../src/lib/syncEngine';
import type { GuidePersistedState, PreCutoffGate } from '../src/types/guide';

function createMemoryStorage(): Pick<Storage, 'getItem' | 'setItem'> & {
  map: Map<string, string>;
} {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
  };
}

describe('Phase 5 Companion Mode, Playstyle Progress, Cloud Sync Isolation & Pre-Cutoff Gates', () => {
  it('stores playstyle, focusMode, telemetry, and route gatePickups strictly under ff-guides:companion:ff7-remake with safe sanitization', () => {
    expect(COMPANION_STORAGE_KEY).toBe('ff-guides:companion:ff7-remake');

    const storage = createMemoryStorage();
    expect(readCompanionState(storage)).toEqual({
      playstyle: '100%',
      focusMode: false,
      currentLabel: '',
      nextCutoff: '',
      updatedAt: 0,
      gatePickups: {},
    });

    const store = createCompanionStore(() => storage);
    store.update({
      playstyle: 'platinum',
      focusMode: true,
      currentLabel: 'Ch. 11 · Step 14: Haunted',
      nextCutoff: 'Ch. 11: Eligor Bladed Staff (1 left)',
    });
    store.toggleGatePickup('pickup-ch06-elemental-1');

    const persistedRaw = storage.getItem(COMPANION_STORAGE_KEY);
    expect(persistedRaw).toBeTruthy();
    const parsed = JSON.parse(persistedRaw!);
    expect(parsed.playstyle).toBe('platinum');
    expect(parsed.focusMode).toBe(true);
    expect(parsed.currentLabel).toBe('Ch. 11 · Step 14: Haunted');
    expect(parsed.nextCutoff).toBe('Ch. 11: Eligor Bladed Staff (1 left)');
    expect(parsed.gatePickups).toEqual({ 'pickup-ch06-elemental-1': true });
    expect(typeof parsed.updatedAt).toBe('number');
    expect(parsed.updatedAt).toBeGreaterThan(0);

    // Malformed JSON and invalid keys fall back safely
    storage.setItem(COMPANION_STORAGE_KEY, '{not-valid-json');
    expect(readCompanionState(storage).playstyle).toBe('100%');

    storage.setItem(
      COMPANION_STORAGE_KEY,
      JSON.stringify({
        playstyle: 'invalid-mode',
        focusMode: 'yes',
        currentLabel: '  Ch. 3  ',
        gatePickups: {
          'pickup-ok': true,
          __proto__: true,
          constructor: true,
          'BAD KEY!': true,
          'false-val': false,
        },
      }),
    );
    const sanitized = readCompanionState(storage);
    expect(sanitized.playstyle).toBe('100%');
    expect(sanitized.focusMode).toBe(false);
    expect(sanitized.currentLabel).toBe('Ch. 3');
    expect(sanitized.gatePickups).toEqual({ 'pickup-ok': true });

    // Throwing storage never crashes
    const brokenStorage: Pick<Storage, 'getItem' | 'setItem'> = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(readCompanionState(brokenStorage).playstyle).toBe('100%');
    const brokenStore = createCompanionStore(() => brokenStorage);
    brokenStore.update({ playstyle: 'story', focusMode: true });
    expect(brokenStore.getSnapshot().playstyle).toBe('story');
    expect(brokenStore.getSnapshot().focusMode).toBe(true);
  });

  it('STRICT CLOUD SYNC ISOLATION: GuideSyncEngine cloud adoption and conflict resolution NEVER overwrite playstyle, focusMode, or gatePickups', async () => {
    const companionStorage = createMemoryStorage();
    const companion = createCompanionStore(() => companionStorage);
    companion.update({ playstyle: 'story', focusMode: true });
    companion.toggleGatePickup('pickup-ch09-magnify');

    const cloudDoc = parsePersistedState({
      checked: { 'step-01': true, 'wpn-23': true, 'ach-02': true },
      notes: { 'walkthrough-notes': 'Cloud run' },
      preferences: {
        spoilerSafe: false,
        theme: 'light',
        platform: 'pc',
        activeChapter: 11,
        routeBookmark: 'ch-11:step-14',
      },
    });

    // Cloud preference serializer must NOT contain playstyle or focusMode (matches firestore.rules hasOnly)
    const cloudPrefs = toCloudPreferences(cloudDoc.preferences) as Record<string, unknown>;
    expect('playstyle' in cloudPrefs).toBe(false);
    expect('focusMode' in cloudPrefs).toBe(false);
    expect('gatePickups' in cloudPrefs).toBe(false);
    expect(Object.keys(cloudPrefs).sort()).toEqual([
      'activeChapter',
      'activeScopes',
      'hideCompleted',
      'platform',
      'reviewedWatchpoints',
      'routeBookmark',
      'spoilerSafe',
      'theme',
    ]);

    const cloudStore = new Map<string, GuidePersistedState | null>([['user-42', cloudDoc]]);
    const localGuideStore = new Map<string, GuidePersistedState>();
    let currentGuideState = parsePersistedState({
      checked: { 'step-01': true, 'disc-01': true },
    });

    const adapter: CloudSyncAdapter = {
      readCloud: async (uid) => {
        const doc = cloudStore.get(uid) ?? null;
        return doc ? parsePersistedState(structuredClone(doc)) : null;
      },
      writeCloudConditional: async (
        uid,
        nextState,
        expectedRemoteHash,
      ): Promise<ConditionalWriteResult> => {
        const remote = cloudStore.get(uid) ?? null;
        const remoteHash = remote ? hashPersistedState(remote) : null;
        const nextHash = hashPersistedState(nextState);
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
      readLocal: (uid) =>
        localGuideStore.get(uid ?? '__guest__') ?? createDefaultState(),
      hasLocalRecord: (uid) => localGuideStore.has(uid ?? '__guest__'),
      writeLocal: (uid, next) => {
        localGuideStore.set(uid ?? '__guest__', parsePersistedState(structuredClone(next)));
        return true;
      },
    };

    const engine = new GuideSyncEngine(currentGuideState, adapter, {
      onStateChange: (s) => {
        currentGuideState = s;
      },
      onStatusChange: () => {},
      onErrorChange: () => {},
      onConflictChange: () => {},
    });

    await engine.handleAuthChange('user-42');
    await engine.resolveConflict('cloud');
    expect(currentGuideState.checked['wpn-23']).toBe(true);
    expect(currentGuideState.preferences.platform).toBe('pc');

    // Companion preferences remain 100% intact after cloud adoption
    expect(readCompanionState(companionStorage).playstyle).toBe('story');
    expect(readCompanionState(companionStorage).focusMode).toBe(true);
    expect(readCompanionState(companionStorage).gatePickups).toEqual({
      'pickup-ch09-magnify': true,
    });

    // Mutating companion state never changes persisted sync hash
    const hashBefore = hashPersistedState(currentGuideState);
    companion.update({ playstyle: 'platinum', focusMode: false });
    expect(hashPersistedState(currentGuideState)).toBe(hashBefore);
  });

  it('recalculates completion % dynamically per Playstyle Mode (incl. PS5 Base Platinum vs PC Unified) and NEVER hides missables or Points of No Return in Story mode', () => {
    const sampleChecked: Record<string, true> = {
      'step-01': true,
      'step-02': true,
      'wpn-01': true,
      'wpn-23': true,
      'disc-01': true,
      'ach-02': true,
    };

    const story = getPlaystyleProgress(sampleChecked, 'pc', 'story');
    const pcPlatinum = getPlaystyleProgress(sampleChecked, 'pc', 'platinum');
    const ps5Platinum = getPlaystyleProgress(sampleChecked, 'ps5', 'platinum');
    const full100 = getPlaystyleProgress(sampleChecked, 'pc', '100%');
    const fullSummary = getProgressSummary(sampleChecked, 'pc');

    expect(full100.done).toBe(fullSummary.overallDone);
    expect(full100.total).toBe(fullSummary.overallTotal);
    expect(full100.percent).toBe(fullSummary.overallPercent);

    expect(story.total).toBeLessThan(ps5Platinum.total);
    expect(ps5Platinum.total).toBeLessThan(pcPlatinum.total);
    expect(pcPlatinum.total).toBeLessThan(full100.total);

    for (const step of CAMPAIGN_WALKTHROUGH) {
      if (step.preCutoffGate || step.scopes.includes('chapter-missable')) {
        expect(isStepIncludedInPlaystyle(step, 'story', 'pc')).toBe(true);
      }
    }
  });

  it('enforces Pre-Cutoff Gate release invariant: requires checkable route pickups and supports alreadyAcquiredId without marking ability mastery', () => {
    const ch6Gate: PreCutoffGate = CAMPAIGN_WALKTHROUGH.find((s) => s.id === 'step-07')!
      .preCutoffGate!;

    // Synced checks done, but unchecked Elemental #1 & Light Machine Gun route pickups block Safe to Advance
    const syncedOnly: Record<string, boolean> = {
      'disc-18': true,
      'ach-31': true,
      'wpn-08': true, // already mastered -> satisfies pickup-ch06-wpn08 via alreadyAcquiredId
    };
    expect(countRemainingCutoffChecks(ch6Gate, syncedOnly, 'story', {})).toBe(1);
    expect(countRemainingCutoffChecks(ch6Gate, syncedOnly, '100%', {})).toBe(3);

    const allPickups: Record<string, boolean> = {
      'pickup-ch06-elemental-1': true,
      'pickup-ch06-mp-up': true,
      'pickup-ch06-mesmeric-armlet': true,
    };
    expect(countRemainingCutoffChecks(ch6Gate, syncedOnly, 'story', allPickups)).toBe(0);
    expect(countRemainingCutoffChecks(ch6Gate, syncedOnly, '100%', allPickups)).toBe(0);

    // Ch. 11 Bladed Staff: confirming pickup locally clears gate WITHOUT requiring wpn-23 mastery
    const ch11Gate = CAMPAIGN_WALKTHROUGH.find((s) => s.id === 'step-14')!.preCutoffGate!;
    const bladedCheck = ch11Gate.checks.find((c) => c.id === 'g11-wpn23')!;
    expect(isCutoffCheckSatisfied(bladedCheck, {}, {})).toBe(false);
    expect(isCutoffCheckSatisfied(bladedCheck, {}, { 'pickup-ch11-wpn23': true })).toBe(true);
    expect(isCutoffCheckSatisfied(bladedCheck, { 'wpn-23': true }, {})).toBe(true);

    // Prior-run-checked replay regression: an existing all-job / one-dress save from Run 1
    // MUST NOT report Safe to Advance (0 remaining) on a Chapter Select replay before confirming
    // this run's route/dress choice!
    const ch3Gate = CAMPAIGN_WALKTHROUGH.find((s) => s.id === 'step-04')!.preCutoffGate!;
    const priorRunCh3Checked: Record<string, boolean> = {
      'wpn-02': true,
      'disc-01': true,
      'disc-03': true,
      'disc-04': true,
      'disc-27': true,
      'ach-30': true,
      'job-01': true,
      'job-02': true,
      'job-03': true,
      'job-04': true,
      'job-05': true,
      'job-06': true,
      'dress-01': true, // synced from Run 1!
    };
    const priorRunCh3Pickups: Record<string, boolean> = {
      'pickup-ch03-cleansing': true,
      'pickup-ch03-crescent-charm': true,
      'pickup-ch03-katie-mp-up': true,
    };
    expect(
      countRemainingCutoffChecks(ch3Gate, priorRunCh3Checked, 'story', priorRunCh3Pickups, {}),
    ).toBe(1);
    expect(
      countRemainingCutoffChecks(ch3Gate, priorRunCh3Checked, 'platinum', priorRunCh3Pickups, {}),
    ).toBe(1);
    expect(
      countRemainingCutoffChecks(ch3Gate, priorRunCh3Checked, '100%', priorRunCh3Pickups, {}),
    ).toBe(1);

    // Invalid option IDs do NOT satisfy runChoice
    expect(
      countRemainingCutoffChecks(ch3Gate, priorRunCh3Checked, 'platinum', priorRunCh3Pickups, {
        'g3-dress': 'invalid-option',
      }),
    ).toBe(1);

    // Explicitly confirming this replay's choice satisfies the gate without mutating lifetime state
    expect(
      countRemainingCutoffChecks(ch3Gate, priorRunCh3Checked, 'platinum', priorRunCh3Pickups, {
        'g3-dress': 'sporty',
      }),
    ).toBe(0);
    expect(
      countRemainingCutoffChecks(ch3Gate, priorRunCh3Checked, '100%', priorRunCh3Pickups, {
        'g3-dress': 'sporty',
      }),
    ).toBe(0);

    // Resetting current-run confirmations for a subsequent replay immediately re-arms the gate
    // while lifetime prior-run jobs and dresses stay checked
    expect(
      countRemainingCutoffChecks(ch3Gate, priorRunCh3Checked, '100%', priorRunCh3Pickups, {}),
    ).toBe(1);
    expect(priorRunCh3Checked['dress-01']).toBe(true);
    expect(priorRunCh3Checked['job-06']).toBe(true);

    // Same prior-run-checked invariant holds for Ch. 8 (Aerith), Ch. 9 (Cloud/Sam/Madam M), and Ch. 14 (Resolutions)
    const ch8Choice = CAMPAIGN_WALKTHROUGH.find((s) => s.id === 'step-10')!.preCutoffGate!.checks.find(
      (c) => c.id === 'g8-dress',
    )!;
    expect(
      isCutoffCheckSatisfied(ch8Choice, { 'dress-06': true, 'job-12': true }, {}, {}),
    ).toBe(false);
    expect(
      isCutoffCheckSatisfied(ch8Choice, { 'dress-06': true }, {}, { 'g8-dress': 'long-pink' }),
    ).toBe(true);

    const ch9Choice = CAMPAIGN_WALKTHROUGH.find((s) => s.id === 'step-12')!.preCutoffGate!.checks.find(
      (c) => c.id === 'g9-dress',
    )!;
    expect(
      isCutoffCheckSatisfied(
        ch9Choice,
        { 'dress-08': true, 'job-13': true, 'job-14': true, 'job-15': true },
        {},
        {},
      ),
    ).toBe(false);
    expect(
      isCutoffCheckSatisfied(ch9Choice, { 'dress-08': true }, {}, { 'g9-dress': 'madam-m' }),
    ).toBe(true);
    expect(
      isCutoffCheckSatisfied(ch9Choice, {}, {}, { 'g9-dress': 'simple-black' }),
    ).toBe(true);

    const ch14Choice = CAMPAIGN_WALKTHROUGH.find((s) => s.id === 'step-18')!.preCutoffGate!.checks.find(
      (c) => c.id === 'g14-res',
    )!;
    expect(isCutoffCheckSatisfied(ch14Choice, { 'res-01': true }, {}, {})).toBe(false);
    expect(
      isCutoffCheckSatisfied(ch14Choice, { 'res-01': true }, {}, { 'g14-res': 'barret' }),
    ).toBe(true);
  });
});
