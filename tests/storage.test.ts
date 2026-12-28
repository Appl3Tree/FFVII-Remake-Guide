import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ALL_ACHIEVEMENT_IDS,
  ALL_BASE_BESTIARY_IDS,
  ALL_BASE_MANUSCRIPT_IDS,
  ALL_BASE_WEAPON_IDS,
  ALL_BESTIARY_IDS,
  ALL_DISC_IDS,
  ALL_DLC_BESTIARY_IDS,
  ALL_DLC_MANUSCRIPT_IDS,
  ALL_DRESS_IDS,
  ALL_FLYER_IDS,
  ALL_FORT_CONDOR_HARD_IDS,
  ALL_FORT_CONDOR_IDS,
  ALL_FORT_CONDOR_NORMAL_IDS,
  ALL_INTEL_IDS,
  ALL_JOB_IDS,
  ALL_MANUSCRIPT_IDS,
  ALL_RESOLUTION_IDS,
  ALL_SIM_IDS,
  ALL_STEP_IDS,
  ALL_TRACKABLE_IDS,
  BASE_CORE_ACHIEVEMENT_IDS,
  DLC_ACHIEVEMENT_IDS,
  getProgressSummary,
  INTERGRADE_CORE_ACHIEVEMENT_IDS,
  VALID_NOTE_KEYS as PROGRESS_VALID_NOTE_KEYS,
  VALID_WATCHPOINT_IDS as PROGRESS_VALID_WATCHPOINT_IDS,
} from '../src/data/progressIds';
import { getFirebaseServices } from '../src/lib/firebase';
import { firebaseAuthOrigin } from '../src/lib/firebaseAuthDomain';
import {
  firebaseEnabled,
  GUIDE_SLUG as FIREBASE_GUIDE_SLUG,
} from '../src/lib/firebaseConfig';
import { cleanSpoilerText, redactSpoilers, safeTitle } from '../src/lib/spoiler';
import {
  ALL_SCOPES,
  AUTH_HINT_KEY,
  buildSyncConflict,
  createDefaultState,
  EXPORT_FORMAT_ID,
  getLocalStorageKey,
  GUIDE_SLUG,
  hashPersistedState,
  hasMeaningfulProgress,
  isSafeStorageKey,
  isSameProgress,
  isValidNoteKey,
  isValidTrackableId,
  LOCAL_STORAGE_KEY,
  MAX_CHECKED_KEYS,
  MAX_IMPORT_BYTES,
  MAX_KEY_LENGTH,
  MAX_NOTE_KEYS,
  MAX_NOTE_LENGTH,
  MAX_REVIEWED_WATCHPOINTS,
  mergeStates,
  parseAndValidateBackupJson,
  parsePersistedState,
  parseRouteBookmark,
  SAFE_STORAGE_KEY_PATTERN,
  sanitizeCheckedMap,
  sanitizeNoteText,
  sanitizePreferences,
  SCHEMA_VERSION,
  serializeBackupJson,
  THEME_MIRROR_KEY,
  toCloudPreferences,
  VALID_NOTE_KEYS,
  VALID_WATCHPOINT_IDS,
} from '../src/lib/storage';

const JARGON_PATTERN =
  /firebase|firestore|localstorage|\bjson\b|\buid\b|schema|regex|\bslug\b/i;

describe('FFVII Remake Intergrade storage, progressIds, sync conflict merge, backup validation, and spoiler redaction', () => {
  it('uses ff7-remake storage keys and defaults to Midgar Reactor dark theme, Spoiler-Safe ON, PS5, and Chapter 1', () => {
    expect(GUIDE_SLUG).toBe('ff7-remake');
    expect(SCHEMA_VERSION).toBe(2);
    expect(MAX_CHECKED_KEYS).toBe(800);
    expect(VALID_NOTE_KEYS.length).toBe(10);
    expect(MAX_NOTE_KEYS).toBe(10);
    expect(LOCAL_STORAGE_KEY).toBe('ff7RemakeGuide.state.v2');
    expect(THEME_MIRROR_KEY).toBe('ff7RemakeGuide.theme');
    expect(AUTH_HINT_KEY).toBe('ff7RemakeGuide.authHint');
    expect(EXPORT_FORMAT_ID).toBe('ff-perfect-guide-backup-v2');
    expect(getLocalStorageKey(null)).toBe('ff7RemakeGuide.state.v2:guest');
    expect(getLocalStorageKey('abc')).toBe('ff7RemakeGuide.state.v2:uid:abc');

    const s = createDefaultState();
    expect(s.schemaVersion).toBe(2);
    expect(s.guideSlug).toBe('ff7-remake');
    expect(s.preferences).toEqual({
      spoilerSafe: true,
      theme: 'dark',
      platform: 'ps5',
      reviewedWatchpoints: [],
      activeChapter: 1,
      routeBookmark: '',
      hideCompleted: false,
      activeScopes: [
        'base-story',
        'intermission',
        'chapter-missable',
        'hard-mode',
        'branch-choice',
        'sim-superboss',
      ],
    });
  });

  it('maintains zero runtime imports in progressIds.ts, exact 486 trackable IDs, and PS4 (53) vs Intergrade (62) progress accounting', () => {
    const progressSource = fs.readFileSync(
      new URL('../src/data/progressIds.ts', import.meta.url),
      'utf8',
    );
    expect(progressSource).not.toMatch(/^\s*import\s+(?!type\b)/m);

    expect(ALL_STEP_IDS).toHaveLength(28);
    expect(ALL_JOB_IDS).toHaveLength(26);
    expect(ALL_DRESS_IDS).toHaveLength(9);
    expect(ALL_RESOLUTION_IDS).toHaveLength(3);
    expect(ALL_FLYER_IDS).toHaveLength(6);
    expect(ALL_FORT_CONDOR_NORMAL_IDS).toHaveLength(7);
    expect(ALL_FORT_CONDOR_HARD_IDS).toHaveLength(7);
    expect(ALL_FORT_CONDOR_IDS).toHaveLength(14);
    expect(ALL_DISC_IDS).toHaveLength(31);
    expect(ALL_INTEL_IDS).toHaveLength(20);
    expect(ALL_BASE_MANUSCRIPT_IDS).toHaveLength(56);
    expect(ALL_DLC_MANUSCRIPT_IDS).toHaveLength(14);
    expect(ALL_MANUSCRIPT_IDS).toHaveLength(70);
    expect(ALL_SIM_IDS).toHaveLength(29);
    expect(ALL_BASE_WEAPON_IDS).toHaveLength(24);
    expect(ALL_BASE_BESTIARY_IDS).toHaveLength(115);
    expect(ALL_DLC_BESTIARY_IDS).toHaveLength(48);
    expect(ALL_BESTIARY_IDS).toHaveLength(163);
    expect(ALL_ACHIEVEMENT_IDS).toHaveLength(63);
    expect(BASE_CORE_ACHIEVEMENT_IDS).toHaveLength(53);
    expect(DLC_ACHIEVEMENT_IDS).toHaveLength(9);
    expect(INTERGRADE_CORE_ACHIEVEMENT_IDS).toHaveLength(62);

    expect([...VALID_NOTE_KEYS]).toEqual([...PROGRESS_VALID_NOTE_KEYS]);
    expect([...VALID_WATCHPOINT_IDS]).toEqual([...PROGRESS_VALID_WATCHPOINT_IDS]);

    expect(ALL_TRACKABLE_IDS).toHaveLength(486);
    expect(ALL_TRACKABLE_IDS.length).toBeLessThanOrEqual(MAX_CHECKED_KEYS);
    expect(new Set(ALL_TRACKABLE_IDS).size).toBe(486);
    expect(ALL_TRACKABLE_IDS.join(',').length).toBeLessThanOrEqual(26000);
    for (const id of ALL_TRACKABLE_IDS) {
      expect(isSafeStorageKey(id), `unsafe trackable id "${id}"`).toBe(true);
    }

    // PS4 base platform: 53 core trophies, 114 Base Enemy Intel, 385 overall items
    const ps4Empty = getProgressSummary({}, 'ps4');
    expect(ps4Empty.platformAchTotal).toBe(53);
    expect(ps4Empty.baseAchTotal).toBe(53);
    expect(ps4Empty.dlcAchTotal).toBe(9);
    expect(ps4Empty.baseBestiaryTotal).toBe(114);
    expect(ps4Empty.overallTotal).toBe(385);
    expect(ps4Empty.overallDone).toBe(0);
    expect(ps4Empty.overallPercent).toBe(0);

    // Intergrade platforms: 62 core achievements, 115 Base + 48 DLC Enemy Intel, 28 DLC books, 485 overall items
    for (const platform of ['ps5', 'pc', 'xbox', 'switch2'] as const) {
      const empty = getProgressSummary({}, platform);
      expect(empty.platformAchTotal).toBe(62);
      expect(empty.baseBestiaryTotal).toBe(115);
      expect(empty.dlcBestiaryTotal).toBe(48);
      expect(empty.dlcManuscriptBooksTotal).toBe(28);
      expect(empty.overallTotal).toBe(485);
      expect(empty.overallDone).toBe(0);
      expect(empty.overallPercent).toBe(0);
    }

    // Full completion excluding auto-award Master of Fate (ach-01)
    const allExceptPlat: Record<string, true> = {};
    for (const id of ALL_TRACKABLE_IDS) {
      if (id !== 'ach-01') allExceptPlat[id] = true;
    }

    const ps4Full = getProgressSummary(allExceptPlat, 'ps4');
    expect(ps4Full.platformAchDone).toBe(53);
    expect(ps4Full.platformPercent).toBe(100);
    expect(ps4Full.baseBestiaryDone).toBe(114);
    expect(ps4Full.overallDone).toBe(385);
    expect(ps4Full.overallPercent).toBe(100);

    for (const platform of ['ps5', 'pc', 'xbox', 'switch2'] as const) {
      const full = getProgressSummary(allExceptPlat, platform);
      expect(full.platformAchDone).toBe(62);
      expect(full.platformPercent).toBe(100);
      expect(full.baseBestiaryDone).toBe(115);
      expect(full.dlcBestiaryDone).toBe(48);
      expect(full.dlcManuscriptBooksDone).toBe(28);
      expect(full.overallDone).toBe(485);
      expect(full.overallPercent).toBe(100);
    }

    // Rounding clamp: strictly < 100% whenever done < total (e.g. 484/485 -> 99%, 384/385 -> 99%)
    const oneShortIntergrade = { ...allExceptPlat };
    delete oneShortIntergrade['ei-dlc-48'];
    const summary484 = getProgressSummary(oneShortIntergrade, 'ps5');
    expect(summary484.overallDone).toBe(484);
    expect(summary484.overallTotal).toBe(485);
    expect(summary484.overallPercent).toBe(99);

    const oneShortPs4 = { ...allExceptPlat };
    delete oneShortPs4['ei-114'];
    const summary384 = getProgressSummary(oneShortPs4, 'ps4');
    expect(summary384.overallDone).toBe(384);
    expect(summary384.overallTotal).toBe(385);
    expect(summary384.overallPercent).toBe(99);
  });

  it('sanitizes activeChapter (1..20, default 1), 5 platforms, routeBookmark regex, and cloud preferences round-trip', () => {
    expect(sanitizePreferences({ activeChapter: 1 }).activeChapter).toBe(1);
    expect(sanitizePreferences({ activeChapter: 9 }).activeChapter).toBe(9);
    expect(sanitizePreferences({ activeChapter: 18 }).activeChapter).toBe(18);
    expect(sanitizePreferences({ activeChapter: 19 }).activeChapter).toBe(19);
    expect(sanitizePreferences({ activeChapter: 20 }).activeChapter).toBe(20);
    for (const invalidCh of [0, -1, 21, 9.5, Number.NaN, '14', null]) {
      expect(sanitizePreferences({ activeChapter: invalidCh }).activeChapter).toBe(1);
    }

    for (const validPlatform of ['ps5', 'pc', 'xbox', 'switch2', 'ps4'] as const) {
      expect(sanitizePreferences({ platform: validPlatform }).platform).toBe(validPlatform);
    }
    for (const invalidPlatform of ['switch', 'steam', 'ps3', '', null, 5]) {
      expect(sanitizePreferences({ platform: invalidPlatform }).platform).toBe('ps5');
    }

    // Theme defaults to dark when omitted or invalid
    expect(sanitizePreferences({}).theme).toBe('dark');
    expect(sanitizePreferences({ theme: 'reactor' }).theme).toBe('dark');
    expect(sanitizePreferences({ theme: 'light' }).theme).toBe('light');

    for (const valid of [
      'ch-1:step-01',
      'ch-9:sam-madam-branch',
      'ch-10:rough-waters',
      'ch-17:hard-simulator',
      'ch-19:step-25',
      'ch-20:step-28',
      `ch-20:${'a'.repeat(80)}`,
    ]) {
      const parsed = parsePersistedState({ preferences: { routeBookmark: valid } });
      expect(parsed.preferences.routeBookmark).toBe(valid);
      expect(parseRouteBookmark(valid)).not.toBeNull();
    }

    expect(parseRouteBookmark('ch-1:step-01')).toEqual({
      chapter: 1,
      stepId: 'step-01',
    });
    expect(parseRouteBookmark('ch-20:step-28')).toEqual({
      chapter: 20,
      stepId: 'step-28',
    });

    for (const invalid of [
      '',
      'ch-0:prologue',
      'ch-21:invalid-ch',
      'ch--1:neg',
      'ch-01:leading-zero',
      'ch-1:../traversal',
      'ch-1:UPPERCASE',
      `ch-20:${'a'.repeat(81)}`,
      'dlc-1:wrong-prefix',
    ]) {
      expect(
        parsePersistedState({ preferences: { routeBookmark: invalid } }).preferences.routeBookmark,
      ).toBe('');
      expect(parseRouteBookmark(invalid)).toBeNull();
    }

    // Empty routeBookmark is omitted from cloud payload so rules regex never rejects ''
    const defaultState = createDefaultState();
    const cloudEmpty = toCloudPreferences(defaultState.preferences);
    expect(cloudEmpty).not.toHaveProperty('routeBookmark');
    expect(hashPersistedState(parsePersistedState({ preferences: cloudEmpty }))).toBe(
      hashPersistedState(defaultState),
    );

    const bookmarkedState = parsePersistedState({
      preferences: { routeBookmark: 'ch-19:step-25' },
    });
    const cloudBookmarked = toCloudPreferences(bookmarkedState.preferences);
    expect(cloudBookmarked.routeBookmark).toBe('ch-19:step-25');
    expect(hashPersistedState(parsePersistedState({ preferences: cloudBookmarked }))).toBe(
      hashPersistedState(bookmarkedState),
    );
  });

  it('hashes deterministically and merges sync conflicts without dropping notes or watchpoints', () => {
    const local = parsePersistedState({
      checked: { 'step-01': true, 'dress-04': true },
      notes: { 'ch-3-8-9-route': 'Complete Ch. 3 after Sporty dress choice' },
      preferences: { reviewedWatchpoints: ['wp-chapter-select-dress-lockin'] },
    });
    const cloud = parsePersistedState({
      checked: { 'step-01': true, 'wpn-23': true },
      notes: {
        'ch-3-8-9-route': 'Do 3-5 Ch. 8 jobs for medium pink dress',
        'sim-loadouts': 'Equip Elemental + Fire on armor for Bahamut/Ifrit',
      },
      preferences: { reviewedWatchpoints: ['wp-eligor-bladed-staff-steal'] },
    });
    expect(isSameProgress(local, cloud)).toBe(false);
    expect(hashPersistedState(local)).not.toBe(hashPersistedState(cloud));

    const conflict = buildSyncConflict(local, cloud);
    expect(conflict.addedLocalIds).toEqual(['dress-04']);
    expect(conflict.addedCloudIds).toEqual(['wpn-23']);
    expect(conflict.differingNoteKeys).toEqual(['ch-3-8-9-route', 'sim-loadouts']);
    expect(conflict.differingWatchpointIds).toEqual([
      'wp-chapter-select-dress-lockin',
      'wp-eligor-bladed-staff-steal',
    ]);

    const merged = mergeStates(local, cloud);
    expect(merged.schemaVersion).toBe(2);
    expect(merged.guideSlug).toBe('ff7-remake');
    expect(Object.keys(merged.checked).sort()).toEqual(['dress-04', 'step-01', 'wpn-23']);
    expect(merged.notes['ch-3-8-9-route']).toContain('Sporty dress choice');
    expect(merged.notes['ch-3-8-9-route']).toContain(
      '[Cloud]: Do 3-5 Ch. 8 jobs for medium pink dress',
    );
    expect(merged.notes['sim-loadouts']).toBe(
      'Equip Elemental + Fire on armor for Bahamut/Ifrit',
    );
    expect(merged.preferences.reviewedWatchpoints).toEqual([
      'wp-chapter-select-dress-lockin',
      'wp-eligor-bladed-staff-steal',
    ]);
  });

  it('keeps all 10 allowlisted scratchpad keys, drops unknown keys, and strips BiDi/control chars from note text', () => {
    for (const validKey of [
      'hub-notes',
      'walkthrough-notes',
      'branches-notes',
      'collectibles-notes',
      'bestiary-notes',
      'arsenal-notes',
      'base-hard-notes',
      'intermission-notes',
      'ch-3-8-9-route',
      'sim-loadouts',
    ]) {
      expect(isValidNoteKey(validKey)).toBe(true);
    }
    for (const invalidKey of ['global', 'ch-1', 'ch-20', 'dlc-notes', 'unknown-notes']) {
      expect(isValidNoteKey(invalidKey)).toBe(false);
    }

    expect(
      sanitizeNoteText('Line 1\n\tLine 2\u202Espoof\u2066iso\u200E\x00\x07 Götterdämmerung ✨'),
    ).toBe('Line 1\n\tLine 2spoofiso Götterdämmerung ✨');

    const parsed = parsePersistedState({
      notes: {
        'base-hard-notes': 'Equip Prayer & Chakra\u202E\x00 before Ch. 9 Hell House',
        'intermission-notes': 'Finish all 6 Happy Turtle flyers before train',
        'unknown-scratchpad': 'Should be dropped',
        'ch-1': 'Dropped non-allowlisted key',
        global: 'Legacy key dropped',
      },
    });
    expect(parsed.notes).toEqual({
      'base-hard-notes': 'Equip Prayer & Chakra before Ch. 9 Hell House',
      'intermission-notes': 'Finish all 6 Happy Turtle flyers before train',
    });

    const imported = parseAndValidateBackupJson(
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: ['step-01'],
        notes: {
          'sim-loadouts': 'Steal Bladed Staff\u202E from Eligor\x07',
          'legacy-unknown-key': 'Dropped safely on import',
        },
      }),
      GUIDE_SLUG,
    );
    expect(imported.notes).toEqual({ 'sim-loadouts': 'Steal Bladed Staff from Eligor' });
  });

  it('preserves both long conflicting notes proportionally and avoids splitting surrogate pairs', () => {
    const merged = mergeStates(
      parsePersistedState({ notes: { 'base-hard-notes': 'A'.repeat(MAX_NOTE_LENGTH) } }),
      parsePersistedState({ notes: { 'base-hard-notes': 'B'.repeat(MAX_NOTE_LENGTH) } }),
    );
    expect(merged.notes['base-hard-notes']!.length).toBeLessThanOrEqual(MAX_NOTE_LENGTH);
    expect(merged.notes['base-hard-notes']).toContain('AAA');
    expect(merged.notes['base-hard-notes']).toContain('[Cloud]: BBB');

    const emojiMerged = mergeStates(
      parsePersistedState({ notes: { 'hub-notes': '✨'.repeat(1500) } }),
      parsePersistedState({ notes: { 'hub-notes': '💎'.repeat(1500) } }),
    );
    const val = emojiMerged.notes['hub-notes']!;
    expect(val.length).toBeLessThanOrEqual(MAX_NOTE_LENGTH);
    for (let i = 0; i < val.length; i += 1) {
      const code = val.charCodeAt(i);
      if (code >= 0xd800 && code <= 0xdbff) {
        const next = val.charCodeAt(i + 1);
        expect(next >= 0xdc00 && next <= 0xdfff).toBe(true);
      }
    }
  });

  it('round-trips valid backups and refuses oversize imports, wrong slug, bad counts, and never leaks untrusted keys or jargon', () => {
    const state = parsePersistedState({
      checked: { 'step-01': true, 'job-26': true, 'ms-dlc-14': true, 'ei-115': true },
      notes: { 'sim-loadouts': 'Top Secrets: Cloud, Tifa, Aerith with Magnify + Healing' },
      preferences: {
        spoilerSafe: false,
        theme: 'light',
        platform: 'pc',
        reviewedWatchpoints: [
          'wp-chapter-select-dress-lockin',
          'wp-eligor-bladed-staff-steal',
        ],
        activeChapter: 17,
        routeBookmark: 'ch-17:step-22',
      },
    });
    const payload = serializeBackupJson(state, GUIDE_SLUG);
    expect(parseAndValidateBackupJson(payload, GUIDE_SLUG)).toEqual(state);

    const errorPayloads: readonly [string, string][] = [
      ['', 'empty'],
      ['x'.repeat(MAX_IMPORT_BYTES + 1), 'char fast-path oversize'],
      ['界'.repeat(400_000), 'utf-8 byte oversize'],
      ['{not-valid', 'malformed'],
      ['[]', 'non-object root'],
      [
        JSON.stringify({
          format: EXPORT_FORMAT_ID,
          guideSlug: 'secret-other-guide-999',
          schemaVersion: 2,
          checked: [],
        }),
        'wrong slug',
      ],
      [
        JSON.stringify({
          format: 'unknown-format-xyz',
          guideSlug: GUIDE_SLUG,
          schemaVersion: 2,
          checked: [],
        }),
        'wrong format',
      ],
      [
        JSON.stringify({
          format: EXPORT_FORMAT_ID,
          guideSlug: GUIDE_SLUG,
          schemaVersion: 99,
          checked: [],
        }),
        'wrong schema version',
      ],
      [
        JSON.stringify({
          format: EXPORT_FORMAT_ID,
          guideSlug: GUIDE_SLUG,
          schemaVersion: 2,
          checked: Array.from({ length: MAX_CHECKED_KEYS + 1 }, (_, i) => `item-${i}`),
        }),
        'too many checked items',
      ],
      [
        JSON.stringify({
          format: EXPORT_FORMAT_ID,
          guideSlug: GUIDE_SLUG,
          schemaVersion: 2,
          checked: [],
          notes: Object.fromEntries(
            Array.from({ length: MAX_NOTE_KEYS + 1 }, (_, i) => [`note-${i}`, 'hi']),
          ),
        }),
        'too many notes',
      ],
      [
        JSON.stringify({
          format: EXPORT_FORMAT_ID,
          guideSlug: GUIDE_SLUG,
          schemaVersion: 2,
          checked: [],
          notes: { 'secret-note-key-xyz': 'a'.repeat(MAX_NOTE_LENGTH + 1) },
        }),
        'oversize note',
      ],
    ];

    for (const [badInput, label] of errorPayloads) {
      let caught: Error | null = null;
      try {
        parseAndValidateBackupJson(badInput, GUIDE_SLUG);
      } catch (err) {
        caught = err as Error;
      }
      expect(caught, `expected error for ${label}`).toBeInstanceOf(Error);
      expect(caught!.message).not.toMatch(JARGON_PATTERN);
      expect(caught!.message).not.toContain('secret-note-key-xyz');
      expect(caught!.message).not.toContain('secret-other-guide-999');
      expect(caught!.message).not.toContain('unknown-format-xyz');
    }
  });

  it('rejects prototype keys, BiDi/control chars, polluted objects, enforces 486-ID allowlist, and stays 1:1 in lockstep with firestore.rules', () => {
    expect(isSafeStorageKey('Constructor')).toBe(false);
    expect(isSafeStorageKey('PROTOTYPE')).toBe(false);
    expect(isSafeStorageKey('__PROTO__')).toBe(false);
    expect(isSafeStorageKey('__proto__')).toBe(false);
    expect(isSafeStorageKey('toString')).toBe(false);
    expect(isSafeStorageKey('TOSTRING')).toBe(false);
    expect(isSafeStorageKey('hasOwnProperty')).toBe(false);
    expect(isSafeStorageKey('__custom__')).toBe(false);
    expect(MAX_KEY_LENGTH).toBe(32);
    expect(isSafeStorageKey('step-01')).toBe(true);
    expect(isSafeStorageKey('ei-dlc-48')).toBe(true);
    expect(isSafeStorageKey('a'.repeat(32))).toBe(true);

    for (const unsafeKey of [
      'A',
      'Step-01',
      'JOB-01',
      'a'.repeat(33),
      'step-\u202E01',
      'note\u2066bad',
      'ch-1\u200E',
      'step-01\x00',
      'step-01\nline2',
      'step-01\tbad',
      'step 01',
      '../traversal',
      'step.01',
      '-leading-dash',
      '_leading_underscore',
      'a'.repeat(161),
    ]) {
      expect(isSafeStorageKey(unsafeKey), `expected "${unsafeKey}" to be rejected`).toBe(false);
    }

    const key32 = 'k'.repeat(32);
    const key33 = 'k'.repeat(33);
    expect(isValidTrackableId('step-01')).toBe(true);
    expect(isValidTrackableId('ei-dlc-48')).toBe(true);
    expect(isValidTrackableId('ach-63')).toBe(true);
    expect(isValidTrackableId('ach-64')).toBe(false);
    expect(isValidTrackableId(key32)).toBe(false);
    expect(
      sanitizeCheckedMap({
        'step-01': true,
        [key32]: true,
        'Step-01': true,
        [key33]: true,
      }),
    ).toEqual({ 'step-01': true });

    // Crafted backup with unknown syntax-valid IDs cannot poison or lock out the 486-ID allowlist
    const craftedUnknownBackup = parseAndValidateBackupJson(
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: [
          'step-01',
          key32,
          ...Array.from({ length: MAX_CHECKED_KEYS - 2 }, (_, i) => `bogus-${i + 1}`),
        ],
      }),
      GUIDE_SLUG,
    );
    expect(craftedUnknownBackup.checked).toEqual({ 'step-01': true });

    for (const badChecked of [['Step-01'], { 'Step-01': true }, [key33], { [key33]: true }]) {
      expect(() =>
        parseAndValidateBackupJson(
          JSON.stringify({
            format: EXPORT_FORMAT_ID,
            guideSlug: GUIDE_SLUG,
            schemaVersion: 2,
            checked: badChecked,
          }),
          GUIDE_SLUG,
        ),
      ).toThrow(/invalid item entries/i);
    }

    // Lockstep parity check against firestore.rules
    const rulesText = fs.readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
    const atom = SAFE_STORAGE_KEY_PATTERN.source.slice(1, -1);
    expect(rulesText).toContain('match /users/{userId}/guides/ff7-remake');
    expect(rulesText).toContain("data.guideSlug == 'ff7-remake'");
    expect(rulesText).toContain('data.schemaVersion == 2');
    expect(rulesText).toContain(`joined.matches('^${atom}(,${atom})*$')`);
    expect(rulesText).toContain(`c.size() <= ${MAX_CHECKED_KEYS}`);
    expect(rulesText).toContain('joined.size() <= 26000');
    expect(rulesText).toContain(`n.size() <= ${VALID_NOTE_KEYS.length}`);
    expect(rulesText).toContain('p.activeChapter >= 1 && p.activeChapter <= 20');
    expect(rulesText).toContain(
      "p.routeBookmark.size() <= 86 && p.routeBookmark.matches('^ch-(?:[1-9]|1[0-9]|20):[a-z0-9-]{1,80}$')",
    );
    expect(rulesText).toContain("p.platform in ['ps5', 'pc', 'xbox', 'switch2', 'ps4']");
    for (const scope of ALL_SCOPES) {
      expect(rulesText).toContain(`'${scope}'`);
    }
    for (const noteKey of VALID_NOTE_KEYS) {
      expect(rulesText).toContain(`'${noteKey}'`);
      expect(rulesText).toContain(`validNote(n, '${noteKey}')`);
    }
    for (const wpId of VALID_WATCHPOINT_IDS) {
      expect(rulesText).toContain(`'${wpId}'`);
    }

    const pollutedPayloads = [
      `{"__proto__":{"polluted":1},"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff7-remake","schemaVersion":2,"checked":[]}`,
      `{"Constructor":{},"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff7-remake","schemaVersion":2,"checked":[]}`,
      `{"__PROTO__":{},"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff7-remake","schemaVersion":2,"checked":[]}`,
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: ['step-\u202E01'],
      }),
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: ['Constructor'],
      }),
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: ['toString'],
      }),
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: [],
        notes: { PROTOTYPE: 'bad' },
      }),
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: [],
        notes: { 'hub-notes\x07': 'control-char key' },
      }),
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: [],
        preferences: ['not', 'a', 'record'],
      }),
      `{"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff7-remake","schemaVersion":2,"checked":[],"preferences":{"__proto__":{"polluted":true}}}`,
      `{"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff7-remake","schemaVersion":2,"checked":[],"preferences":{"Constructor":{}}}`,
      `{"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff7-remake","schemaVersion":2,"checked":[],"preferences":{"__PROTO__":{}}}`,
    ];

    for (const raw of pollutedPayloads) {
      let caught: Error | null = null;
      try {
        parseAndValidateBackupJson(raw, GUIDE_SLUG);
      } catch (err) {
        caught = err as Error;
      }
      expect(caught).toBeInstanceOf(Error);
      expect(caught!.message).not.toMatch(/__proto__|constructor|prototype/i);
      expect(caught!.message).not.toMatch(JARGON_PATTERN);
    }
  });

  it('enforces the 8 allowed reviewedWatchpoints, 5-platform allowlist, and 3-way merge of checked, notes, watchpoints, platform, and bookmark', () => {
    expect(VALID_WATCHPOINT_IDS.length).toBe(MAX_REVIEWED_WATCHPOINTS);
    const allWatchpoints = sanitizePreferences({
      reviewedWatchpoints: [
        ...VALID_WATCHPOINT_IDS,
        'wp-chapter-select-dress-lockin',
        'unknown-watchpoint',
      ],
    });
    expect(allWatchpoints.reviewedWatchpoints).toEqual([...VALID_WATCHPOINT_IDS]);

    const reviewedOnly = parsePersistedState({
      preferences: {
        platform: 'switch2',
        reviewedWatchpoints: [
          'wp-weiss-base-ch17-party',
          'wp-chapter-select-dress-lockin',
          'wp-chapter-select-dress-lockin',
        ],
      },
    });
    expect(reviewedOnly.preferences.platform).toBe('switch2');
    expect(reviewedOnly.preferences.reviewedWatchpoints).toEqual([
      'wp-weiss-base-ch17-party',
      'wp-chapter-select-dress-lockin',
    ]);
    expect(hasMeaningfulProgress(reviewedOnly)).toBe(true);
    expect(hasMeaningfulProgress(createDefaultState())).toBe(false);

    const sanitized = parsePersistedState({
      preferences: {
        platform: 'invalid-console',
        reviewedWatchpoints: ['__proto__', 'Constructor', 'toString', 'not-a-real-watchpoint'],
      },
    });
    expect(sanitized.preferences.platform).toBe('ps5');
    expect(sanitized.preferences.reviewedWatchpoints).toEqual([]);

    const base = parsePersistedState({
      checked: { 'step-01': true, 'job-09': true },
      notes: { 'hub-notes': 'Base note', 'base-hard-notes': 'Keep or delete' },
      preferences: {
        platform: 'ps5',
        routeBookmark: 'ch-9:step-11',
        reviewedWatchpoints: [
          'wp-chapter-select-dress-lockin',
          'wp-eligor-bladed-staff-steal',
          'wp-hard-mode-mp-no-items',
        ],
      },
    });
    const deviceA = parsePersistedState({
      checked: { 'step-01': true, 'disc-26': true },
      notes: { 'hub-notes': 'Base note' },
      preferences: {
        platform: 'ps5',
        routeBookmark: 'ch-9:step-11',
        reviewedWatchpoints: [
          'wp-chapter-select-dress-lockin',
          'wp-hard-mode-mp-no-items',
          'wp-ch9-sam-madam-branch-split',
        ],
      },
    });
    const deviceB = parsePersistedState({
      checked: { 'step-01': true, 'job-09': true, 'sim-26': true },
      notes: { 'hub-notes': 'Updated on B', 'base-hard-notes': 'Keep or delete' },
      preferences: {
        platform: 'xbox',
        routeBookmark: 'ch-17:step-22',
        reviewedWatchpoints: [
          'wp-chapter-select-dress-lockin',
          'wp-eligor-bladed-staff-steal',
          'wp-weiss-base-ch17-party',
        ],
      },
    });

    const merged3Way = mergeStates(deviceA, deviceB, base);
    expect(Object.keys(merged3Way.checked).sort()).toEqual(['disc-26', 'sim-26', 'step-01']);
    expect(merged3Way.notes).toEqual({ 'hub-notes': 'Updated on B' });
    expect(merged3Way.preferences.platform).toBe('xbox');
    expect(merged3Way.preferences.routeBookmark).toBe('ch-17:step-22');
    expect(merged3Way.preferences.reviewedWatchpoints).toEqual([
      'wp-ch9-sam-madam-branch-split',
      'wp-chapter-select-dress-lockin',
      'wp-weiss-base-ch17-party',
    ]);
  });

  it('validates Firebase auth hostnames in firebaseAuthOrigin', () => {
    expect(firebaseAuthOrigin('ff-guides.firebaseapp.com')).toBe(
      'https://ff-guides.firebaseapp.com',
    );
    expect(firebaseAuthOrigin('  Auth.Example.XN--P1AI  ')).toBe(
      'https://auth.example.xn--p1ai',
    );
    for (const bad of [
      '',
      'localhost',
      'https://ff-guides.firebaseapp.com',
      'ff-guides.firebaseapp.com/path',
      'ff-guides.firebaseapp.com:443',
      '-bad.firebaseapp.com',
      `${'a'.repeat(64)}.com`,
    ]) {
      expect(firebaseAuthOrigin(bad)).toBe('');
    }
  });

  it('redacts FFVII Remake and INTERmission late-game spoilers cleanly while keeping early companions, sectors, Chadley, Odd Jobs, Eligor Steal, and Hard Mode intact', () => {
    const sample =
      "In Destiny's Crossroads, the Whispers summon Whisper Harbinger along with Whisper Bahamut, Whisper Rubrum, Whisper Viridi, and Whisper Croceo before Sephiroth appears, and Zack Fair survives in the finale. Ch. 17 pits you against Jenova Dreamweaver and Rufus Shinra, plus Top Secrets Pride and Joy Prototype and Weiss the Immaculate (Three-Person Team vs. The Immaculate One). In INTERmission Ch. 2, fight The Crimson Mare and Nero, witness Sonon's fate, and clear Pride and Joy Mk 0.5. Safe terms: Cloud, Barret, Tifa, Aerith, Jessie, Biggs, Wedge, Yuffie, Sonon, Sector 7 Slums, Wall Market, Chadley, Odd Jobs, Dressed to the Nines, Resolution, Eligor Bladed Staff Steal warning, Bahamut VR, Scarlet's Theme, and Hard Mode HP-only benches.";

    const redacted = redactSpoilers(sample, true);
    expect(cleanSpoilerText(sample, true)).toBe(redacted);

    // Requested redactions verified verbatim
    expect(redacted).toContain('Chapter 18: Final Chapter');
    expect(redacted).toContain('Mysterious Entities');
    expect(redacted).toContain('Late-Game Fate Entity');
    expect(redacted).toContain('Fate Sub-Entity');
    expect(redacted).toContain('Chapter 18 Final Boss');
    expect(redacted).toContain('Post-Credits Mystery Character');
    expect(redacted).toContain('Ch. 17 Experimental Entity');
    expect(redacted).toContain('Ch. 17 Executive Duelist');
    expect(redacted).toContain('Top Secrets Final Superboss');
    expect(redacted).toContain('Post-INTERmission Simulator Superboss');
    expect(redacted).toContain('INTERmission Ch. 2 Mech Boss');
    expect(redacted).toContain('INTERmission Final Boss');
    expect(redacted).toContain("Companion's INTERmission Outcome");
    expect(redacted).toContain('INTERmission Top Secrets Superboss');

    // Edge cases: curly apostrophes, Mk. 0.5, chapter prefix dedup, short aliases
    expect(redactSpoilers("Chapter 18: Destiny's Crossroads", true)).toBe(
      'Chapter 18: Final Chapter',
    );
    expect(redactSpoilers('Chapter 18 — Destiny’s Crossroads', true)).toBe(
      'Chapter 18: Final Chapter',
    );
    expect(redactSpoilers('Zack and Rufus vs. Weiss', true)).toBe(
      'Post-Credits Mystery Character and Ch. 17 Executive Duelist vs. Post-INTERmission Simulator Superboss',
    );
    expect(redactSpoilers('Crimson Mare, Pride and Joy Mk. 0.5, and Sonon’s death', true)).toBe(
      "INTERmission Ch. 2 Mech Boss, INTERmission Top Secrets Superboss, and Companion's INTERmission Outcome",
    );
    expect(redactSpoilers('Three-Person Team vs. The Immaculate One', true)).toBe(
      'Three-Person Team vs. Post-INTERmission Simulator Superboss',
    );

    // Early companions, Sector names, Chadley, Odd Jobs, Dress/Resolution, Eligor Steal, Hard Mode preserved intact
    expect(redacted).toContain('Cloud, Barret, Tifa, Aerith, Jessie, Biggs, Wedge, Yuffie, Sonon');
    expect(redacted).toContain('Sector 7 Slums, Wall Market, Chadley, Odd Jobs');
    expect(redacted).toContain('Dressed to the Nines, Resolution');
    expect(redacted).toContain('Eligor Bladed Staff Steal warning');
    expect(redacted).toContain('Bahamut VR');
    expect(redacted).toContain("Scarlet's Theme");
    expect(redacted).toContain('Hard Mode HP-only benches');

    // No leaked spoiler identities remain
    expect(redacted).not.toMatch(
      /\b(?:Whisper\s+(?:Harbinger|Bahamut|Rubrum|Viridi|Croceo)|Whispers|Sephiroth|Zack(?:\s+Fair)?|Jenova\s+Dreamweaver|Rufus(?:\s+Shinra)?|Weiss(?:\s+the\s+Immaculate)?|Immaculate\s+One|Crimson\s+Mare|Nero|Sonon['’]s\s+(?:fate|death)|Destiny['’]s\s+Crossroads|Pride\s+and\s+Joy)\b/i,
    );

    // safeTitle helper
    expect(safeTitle('Defeat Sephiroth', undefined, true)).toBe(
      'Defeat Chapter 18 Final Boss',
    );
    expect(safeTitle('Weiss', 'Post-INTERmission Simulator Superboss', true)).toBe(
      'Post-INTERmission Simulator Superboss',
    );
    expect(safeTitle('Weiss', 'Post-INTERmission Simulator Superboss', false)).toBe('Weiss');

    // Expanded redactions: standalone Harbinger, Rubrum/Viridi/Croceo, Darkstar, Mare, Scarlet (preserving Scarlet's Theme), Azul/Rosso, Corrupter of the Immaculate, Immaculate End, Edge of Creation, Singularity
    expect(
      redactSpoilers(
        "Defeat Whisper Rubrum, Viridi, and Croceo to bring down the Harbinger inside the Singularity before the Edge of Creation duel.",
        true,
      ),
    ).toBe(
      'Defeat Fate Sub-Entity, Fate Sub-Entity, and Fate Sub-Entity to bring down the Late-Game Fate Entity inside the Ch. 18 Finale Zone before the Final Story Arena duel.',
    );

    expect(
      redactSpoilers("Sever Rufus's link with Darkstar and counter Darkstar’s Corkscrew.", true),
    ).toBe(
      "Sever Ch. 17 Executive Duelist's link with Ch. 17 Executive's Guard Hound and counter Ch. 17 Executive's Guard Hound's Corkscrew.",
    );

    expect(
      redactSpoilers(
        'Phase 2 (Azul) and Phase 3 (Rosso) cancel Immaculate End to earn Corrupter of the Immaculate.',
        true,
      ),
    ).toBe(
      'Phase 2 (Phase Stance) and Phase 3 (Phase Stance) cancel Superboss Ultimate Wipe to earn Secret Intergrade VR Superboss Trophy.',
    );

    expect(
      redactSpoilers(
        "Incapacitate Scarlet to pressure the Mare in The Crimson Mare fight, avoid a Nightmare wipe, and grab Music Disc #31 Scarlet's Theme (and Scarlet’s Theme).",
        true,
      ),
    ).toBe(
      "Incapacitate INTERmission Ch. 2 Antagonist to pressure the Mech Boss in INTERmission Ch. 2 Mech Boss fight, avoid a Nightmare wipe, and grab Music Disc #31 Scarlet's Theme (and Scarlet’s Theme).",
    );

    // Spoiler-safe OFF returns verbatim text
    expect(redactSpoilers(sample, false)).toBe(sample);
    expect(cleanSpoilerText(sample, false)).toBe(sample);
  });

  it('defaults Firebase cloud sync to disabled without env config and locks slug to ff7-remake', async () => {
    expect(FIREBASE_GUIDE_SLUG).toBe('ff7-remake');
    expect(firebaseEnabled).toBe(false);
    await expect(getFirebaseServices()).resolves.toBeNull();
  });
});
