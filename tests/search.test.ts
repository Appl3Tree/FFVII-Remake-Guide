import { describe, expect, it } from 'vitest';
import { COMBAT_BOUTS } from '../src/data/collectiblesAndSim';
import { ALL_TRACKABLE_IDS } from '../src/data/progressIds';
import { getProgressLabel } from '../src/data/progressLabels';
import { getSearchIndex, runSearchWithTotal } from '../src/lib/search';
import { formatLoadoutSearchText } from '../src/lib/spoiler';

const BANNED_SPOILERS: readonly [string, RegExp][] = [
  ['Sephiroth', /\bSephiroth\b/i],
  ['Weiss', /\bWeiss\b/i],
  ['Whisper Harbinger', /\bWhisper\s+Harbinger\b/i],
  ['Harbinger', /\bHarbinger\b/i],
  ['Jenova Dreamweaver', /\bJenova\s+Dreamweaver\b/i],
  ['Darkstar', /\bDarkstar\b/i],
  ['Immaculate', /\bImmaculate\b/i],
  ['Edge of Creation', /\bEdge\s+of\s+Creation\b/i],
  ['Nero', /\bNero\b/i],
  ['Crimson Mare', /\bCrimson\s+Mare\b/i],
];

const EXTRA_LEAK_PATTERNS: readonly [string, RegExp][] = [
  ['Viridi', /\bViridi\b/i],
  ['Croceo', /\bCroceo\b/i],
  ['Azul', /\bAzul\b/i],
  ['Rosso', /\bRosso\b/i],
  ['Scarlet (non-Theme)', /\bScarlet(?!['’]s\s+Theme)\b/i],
];

describe('progressLabels (486 trackable IDs + spoiler safety)', () => {
  it('provides non-empty human-readable labels for all 486 ALL_TRACKABLE_IDS in both spoiler modes', () => {
    expect(ALL_TRACKABLE_IDS).toHaveLength(486);

    for (const id of ALL_TRACKABLE_IDS) {
      const fullLabel = getProgressLabel(id, false);
      const safeLabel = getProgressLabel(id, true);

      expect(fullLabel.trim().length, `empty full label for ${id}`).toBeGreaterThan(0);
      expect(fullLabel, `raw ID fallback (full) for ${id}`).not.toBe(id);

      expect(safeLabel.trim().length, `empty safe label for ${id}`).toBeGreaterThan(0);
      expect(safeLabel, `raw ID fallback (safe) for ${id}`).not.toBe(id);
    }
  });

  it('falls back to the raw ID when given an unknown key', () => {
    expect(getProgressLabel('nonexistent-id-999', false)).toBe('nonexistent-id-999');
    expect(getProgressLabel('nonexistent-id-999', true)).toBe('nonexistent-id-999');
  });

  it('redacts all late-game spoiler names across all 486 labels when spoilerSafe is true', () => {
    for (const id of ALL_TRACKABLE_IDS) {
      const safeLabel = getProgressLabel(id, true);
      for (const [name, pattern] of [...BANNED_SPOILERS, ...EXTRA_LEAK_PATTERNS]) {
        expect(pattern.test(safeLabel), `leaked "${name}" in ${id}: ${safeLabel}`).toBe(false);
      }
    }

    // Full mode exposes the real names while safe mode keeps them redacted
    expect(getProgressLabel('ei-114', false)).toContain('Sephiroth');
    expect(getProgressLabel('ei-114', true)).not.toMatch(/Sephiroth/i);

    expect(getProgressLabel('ei-115', false)).toContain('Weiss');
    expect(getProgressLabel('ei-115', true)).not.toMatch(/Weiss/i);

    expect(getProgressLabel('ei-109', false)).toContain('Whisper Harbinger');
    expect(getProgressLabel('ei-109', true)).not.toMatch(/Whisper\s+Harbinger/i);

    expect(getProgressLabel('ei-089', false)).toContain('Jenova Dreamweaver');
    expect(getProgressLabel('ei-089', true)).not.toMatch(/Jenova\s+Dreamweaver/i);

    expect(getProgressLabel('ei-dlc-48', false)).toContain('Nero');
    expect(getProgressLabel('ei-dlc-48', true)).not.toMatch(/\bNero\b/i);

    expect(getProgressLabel('ei-dlc-40', false)).toContain('Crimson Mare');
    expect(getProgressLabel('ei-dlc-40', true)).not.toMatch(/Crimson\s+Mare/i);
    expect(getProgressLabel('ei-dlc-40', true)).not.toMatch(/\bScarlet\b/i);

    expect(getProgressLabel('ei-080', false)).toContain('Darkstar');
    expect(getProgressLabel('ei-080', true)).not.toMatch(/\bDarkstar\b/i);

    expect(getProgressLabel('ach-63', false)).toContain('Immaculate');
    expect(getProgressLabel('ach-63', true)).not.toMatch(/\bImmaculate\b/i);
  });
});

describe('getSearchIndex', () => {
  it('indexes all 716 guide records with unique IDs and memoizes per spoiler mode', () => {
    const safeIndex = getSearchIndex(true);
    const fullIndex = getSearchIndex(false);

    expect(safeIndex).toBe(getSearchIndex(true));
    expect(fullIndex).toBe(getSearchIndex(false));
    expect(safeIndex.length).toBe(716);
    expect(fullIndex.length).toBe(safeIndex.length);

    const ids = new Set(safeIndex.map((item) => item.id));
    expect(ids.size).toBe(safeIndex.length);

    const countKind = (kind: string) => safeIndex.filter((item) => item.kind === kind).length;
    expect(countKind('Chapter')).toBe(20);
    expect(countKind('Walkthrough Step')).toBe(28);
    expect(countKind('Odd Job')).toBe(26);
    expect(countKind('Bridal Dress')).toBe(9);
    expect(countKind('Resolution')).toBe(3);
    expect(countKind('Happy Turtle Flyer')).toBe(6);
    expect(countKind('Fort Condor')).toBe(14);
    expect(countKind('Minigame')).toBe(9);
    expect(countKind('Music Disc')).toBe(31);
    expect(countKind('Battle Intel')).toBe(20);
    expect(countKind('Manuscript')).toBe(70);
    expect(countKind('Combat Bout')).toBe(29);
    expect(countKind('Enemy Intel')).toBe(163);
    expect(countKind('Weapon')).toBe(31);
    expect(countKind('Armor')).toBe(28);
    expect(countKind('Accessory')).toBe(37);
    expect(countKind('Materia')).toBe(54);
    expect(countKind('Item')).toBe(33);
    expect(countKind('Shop')).toBe(17);
    expect(countKind('Trophy / Achievement')).toBe(63);
    expect(countKind('Hard Mode Plan')).toBe(22);
    expect(countKind('Sim Loadout')).toBe(3);
  });

  it('sanitizes every title, subtitle, and keywords field when spoilerSafe is true', () => {
    const safeIndex = getSearchIndex(true);
    for (const item of safeIndex) {
      for (const [name, pattern] of [...BANNED_SPOILERS, ...EXTRA_LEAK_PATTERNS]) {
        expect(pattern.test(item.title), `leaked "${name}" in ${item.id}.title`).toBe(false);
        expect(pattern.test(item.subtitle), `leaked "${name}" in ${item.id}.subtitle`).toBe(false);
        expect(pattern.test(item.keywords), `leaked "${name}" in ${item.id}.keywords`).toBe(false);
      }
    }
  });
});

describe('runSearchWithTotal', () => {
  it('returns the 20 Chapter Quick Jumps targeting walkthrough on empty or whitespace query', () => {
    const index = getSearchIndex(true);

    const empty = runSearchWithTotal(index, '');
    expect(empty.total).toBe(20);
    expect(empty.items).toHaveLength(20);
    expect(empty.items.every((it) => it.kind === 'Chapter' && it.targetView === 'walkthrough')).toBe(
      true,
    );
    expect(empty.items.map((it) => it.targetChapter)).toEqual(
      Array.from({ length: 20 }, (_, i) => i + 1),
    );

    const whitespace = runSearchWithTotal(index, '   \t  ', 5);
    expect(whitespace.total).toBe(20);
    expect(whitespace.items).toHaveLength(5);
  });

  it('folds ASCII diacritics so Gotterdammerung ranks Götterdämmerung first', () => {
    for (const spoilerSafe of [true, false]) {
      const { items, total } = runSearchWithTotal(getSearchIndex(spoilerSafe), 'Gotterdammerung');
      expect(total).toBeGreaterThanOrEqual(2);
      expect(items[0]?.kind).toBe('Accessory');
      expect(items[0]?.title).toBe('Götterdämmerung');
      expect(items[1]?.kind).toBe('Accessory');
      expect(items[1]?.title).toBe('Götterdämmerung');
    }
  });

  it('ranks exact title matches ahead of subtitle and keyword mentions', () => {
    const exactCases: readonly [string, string, string][] = [
      ['Eligor', 'ei-095', 'Enemy Intel'],
      ['Bladed Staff', 'wpn-23', 'Weapon'],
      ['Magnify', 'mat-21', 'Materia'],
      ['Hell House', 'ei-090', 'Enemy Intel'],
      ['Cacstar', 'wpn-28', 'Weapon'],
      ['Biker Boy', 'ach-29', 'Trophy / Achievement'],
      ['Divine Gratitude', 'ach-43', 'Trophy / Achievement'],
    ];

    for (const spoilerSafe of [true, false]) {
      const index = getSearchIndex(spoilerSafe);
      for (const [query, expectedId, expectedKind] of exactCases) {
        const res = runSearchWithTotal(index, query, 10);
        expect(res.total, `${query} (${spoilerSafe})`).toBeGreaterThan(0);
        expect(res.items[0]?.id, `${query} (${spoilerSafe})`).toBe(expectedId);
        expect(res.items[0]?.kind, `${query} (${spoilerSafe})`).toBe(expectedKind);
      }
    }
  });

  it('enforces strict spoiler-safe isolation on late-game boss queries', () => {
    const safeIndex = getSearchIndex(true);
    const fullIndex = getSearchIndex(false);

    for (const [term] of BANNED_SPOILERS) {
      const safeRes = runSearchWithTotal(safeIndex, term);
      expect(safeRes.total, `safe search for "${term}"`).toBe(0);
      expect(safeRes.items).toHaveLength(0);

      const fullRes = runSearchWithTotal(fullIndex, term);
      expect(fullRes.total, `full search for "${term}"`).toBeGreaterThanOrEqual(1);
    }
  });

  it('preserves "Scarlet\'s Theme" search while isolating INTERmission Ch. 2 spoilers', () => {
    const safeIndex = getSearchIndex(true);
    const fullIndex = getSearchIndex(false);

    for (const [label, idx] of [
      ['spoilerSafe=true', safeIndex],
      ['spoilerSafe=false', fullIndex],
    ] as const) {
      const themeRes = runSearchWithTotal(idx, "Scarlet's Theme", 10);
      expect(themeRes.total, label).toBeGreaterThanOrEqual(1);
      expect(themeRes.items[0]?.id, label).toBe('disc-31');
      expect(themeRes.items[0]?.kind, label).toBe('Music Disc');
    }

    const safeScarlet = runSearchWithTotal(safeIndex, 'Scarlet', 50);
    expect(safeScarlet.items.some((it) => it.id === 'disc-31')).toBe(true);
    expect(
      safeScarlet.items.every(
        (it) =>
          !it.id.startsWith('ei-dlc-') &&
          it.id !== 'step-27' &&
          it.targetChapter !== 20 &&
          !/INTERmission/i.test(it.subtitle),
      ),
    ).toBe(true);

    const fullScarlet = runSearchWithTotal(fullIndex, 'Scarlet', 50);
    expect(fullScarlet.items.some((it) => it.id === 'ei-dlc-40')).toBe(true);
  });

  it('returns accurate total count while respecting limit slicing', () => {
    const index = getSearchIndex(true);
    const limited = runSearchWithTotal(index, 'Shinra', 5);
    const full = runSearchWithTotal(index, 'Shinra', 500);

    expect(limited.items).toHaveLength(5);
    expect(limited.total).toBe(full.total);
    expect(limited.total).toBeGreaterThan(5);
  });

  it('sanitizes Combat Bout loadout search text under spoilerSafe while keeping tactical terms', () => {
    const weissBout = COMBAT_BOUTS.find((b) => b.id === 'sim-26');
    expect(weissBout?.loadoutGuide).toBeDefined();

    const safeText = formatLoadoutSearchText(weissBout!.loadoutGuide!, true);
    const fullText = formatLoadoutSearchText(weissBout!.loadoutGuide!, false);

    for (const [name, pattern] of [...BANNED_SPOILERS, ...EXTRA_LEAK_PATTERNS]) {
      expect(pattern.test(safeText), `leaked "${name}" in safe loadout text`).toBe(false);
    }

    expect(safeText).toContain('Parry');
    expect(safeText).toContain('Lustrous Shield');
    expect(fullText).toContain('Weiss');
    expect(fullText).toContain('Azul Stance');
    expect(fullText).toContain('Rosso Stance');
    expect(fullText).toContain('Immaculate End');
  });
});
