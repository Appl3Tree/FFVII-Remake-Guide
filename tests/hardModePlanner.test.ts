import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import { describe, expect, it } from 'vitest';
import {
  COMBAT_SIM_MASTER_LOADOUTS,
  HARD_MODE_CHAPTER_PLANS,
  HARD_MODE_CORE_RULES,
  SP_MANUSCRIPT_BUDGET,
  buildHardPlannerSearchEntries,
} from '../src/data/hardModePlanner';
import { cleanSpoilerText, safeTitle } from '../src/lib/spoiler';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const dataFilePath = path.join(repoRoot, 'src/data/hardModePlanner.ts');
const panelFilePath = path.join(repoRoot, 'src/components/views/HardModeSimPlannerPanel.tsx');

const BANNED_SPOILER_PATTERNS: readonly [string, RegExp][] = [
  ['Sephiroth', /\bSephiroth\b/i],
  ['Weiss', /\bWeiss\b/i],
  ['Whisper Harbinger', /\bWhisper\s+Harbinger\b/i],
  ['Harbinger', /\bHarbinger\b/i],
  ['Viridi', /\bViridi\b/i],
  ['Croceo', /\bCroceo\b/i],
  ['Jenova Dreamweaver', /\bJenova(?:\s+Dreamweaver)?\b/i],
  ['Darkstar', /\bDarkstar\b/i],
  ['Corrupter of the Immaculate', /\bCorrupter\s+of\s+the\s+Immaculate\b/i],
  ['Immaculate End', /\bImmaculate\s+End\b/i],
  ['Immaculate', /\bImmaculate\b/i],
  ['Azul', /\bAzul\b/i],
  ['Rosso', /\bRosso\b/i],
  ['Edge of Creation', /\bEdge\s+of\s+Creation\b/i],
  ['Nero', /\bNero\b/i],
  ['Crimson Mare', /\bCrimson\s+Mare\b/i],
  ['Scarlet (non-Theme)', /\bScarlet\b(?!['’]s\s+Theme)/i],
  ['Pride and Joy', /\bPride\s+and\s+Joy\b/i],
];

const BANNED_DEV_JARGON_PATTERNS: readonly [string, RegExp][] = [
  ['DOM / ARIA / UID', /\b(?:DOM|ARIA|UID)\b/],
  ['Dev tool / backend term', /\b(?:Vite|Firebase|Firestore|localStorage|schema|regex|sync\s+engine)\b/i],
  ['slug (non-Slug-Ray)', /\bslug\b(?!-ray)/i],
];

const BANNED_GAMER_SLANG_PATTERNS: readonly [string, RegExp][] = [
  ['AoE', /\bAoE\b/i],
  ['DPS', /\bDPS\b/i],
  ['nuke', /\bnuke[sd]?\b/i],
  ['cheese', /\bchees(?:e|y|ing|ed)\b/i],
  ['spam', /\bspam(?:s|med|ming)?\b/i],
  ['shred', /\bshred(?:s|ded|ding)?\b/i],
  ['melt', /\bmelt(?:s|ed|ing)?\b/i],
  ['bait', /\bbait(?:s|ed|ing)?\b/i],
  ['buff', /\b(?:de)?buff(?:s|ed|ing)?\b/i],
  ['aggro', /\baggro\b/i],
  ['kite', /\bkit(?:e|es|ed|ing)\b/i],
  ['i-frames', /\bi-?frames?\b/i],
  ['RNG', /\bRNG\b/i],
  ['one-shot', /\bone-?shots?\b/i],
  ['stun-lock', /\bstun-?lock(?:s|ed|ing)?\b/i],
  ['burn down', /\bburn(?:s|ed|ing)?\s+(?:him\s+|her\s+|it\s+|them\s+)?down\b/i],
  ['trash', /\btrash\b/i],
  ['adds', /\badds\b/i],
  ['wipe', /\bwip(?:e|es|ed|ing)\b/i],
];

function collectStrings(value: unknown, acc: string[] = []): string[] {
  if (typeof value === 'string') {
    acc.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) {
      collectStrings(item, acc);
    }
  } else if (value && typeof value === 'object') {
    for (const entry of Object.values(value)) {
      collectStrings(entry, acc);
    }
  }
  return acc;
}

describe('hardModePlanner pure-leaf contract & verified counts', () => {
  it('has strictly ZERO runtime imports via esbuild metafile', async () => {
    const res = await esbuild.build({
      entryPoints: [dataFilePath],
      bundle: true,
      write: false,
      metafile: true,
      format: 'esm',
      platform: 'node',
      target: 'node20',
    });
    const inputs = Object.keys(res.metafile.inputs);
    expect(inputs).toHaveLength(1);
  });

  it('exports exact verified rule, chapter, manuscript, simulator, and search counts', () => {
    expect(HARD_MODE_CORE_RULES).toHaveLength(6);
    expect(HARD_MODE_CHAPTER_PLANS).toHaveLength(20);

    const expectedChapterIds = Array.from(
      { length: 20 },
      (_, idx) => `hm-ch-${String(idx + 1).padStart(2, '0')}`,
    );
    expect(HARD_MODE_CHAPTER_PLANS.map((p) => p.id)).toEqual(expectedChapterIds);
    expect(HARD_MODE_CHAPTER_PLANS.map((p) => p.chapter)).toEqual(
      Array.from({ length: 20 }, (_, idx) => idx + 1),
    );

    const basePlans = HARD_MODE_CHAPTER_PLANS.filter((p) => p.campaign === 'Base Game');
    const dlcPlans = HARD_MODE_CHAPTER_PLANS.filter((p) => p.campaign === 'INTERmission');
    expect(basePlans).toHaveLength(18);
    expect(dlcPlans).toHaveLength(2);

    const baseHardSum = basePlans.reduce((sum, p) => sum + p.hardManuscriptCount, 0);
    const dlcHardPairSum = dlcPlans.reduce((sum, p) => sum + p.hardManuscriptCount, 0);
    const dlcHardBookSum = dlcPlans.reduce((sum, p) => sum + p.hardManuscriptBookCount, 0);
    expect(baseHardSum).toBe(44);
    expect(dlcHardPairSum).toBe(14);
    expect(dlcHardBookSum).toBe(28);

    expect(SP_MANUSCRIPT_BUDGET.base.totalSpManuscripts).toBe(56);
    expect(SP_MANUSCRIPT_BUDGET.base.anyDifficultyCount).toBe(12);
    expect(SP_MANUSCRIPT_BUDGET.base.hardOnlyCount).toBe(44);
    expect(SP_MANUSCRIPT_BUDGET.base.legacyLimitBooks).toBe(4);
    expect(SP_MANUSCRIPT_BUDGET.base.combinedItemsTotal).toBe(60);
    expect(SP_MANUSCRIPT_BUDGET.base.spCapPerCharacter).toBe(356);
    expect(SP_MANUSCRIPT_BUDGET.base.firstPlaythroughSpCap).toBe(246);
    expect(SP_MANUSCRIPT_BUDGET.base.weaponLevelSixRequiredSp).toBe(250);
    expect(SP_MANUSCRIPT_BUDGET.intermission.pairedDrops).toBe(14);
    expect(SP_MANUSCRIPT_BUDGET.intermission.totalBooks).toBe(28);
    expect(SP_MANUSCRIPT_BUDGET.intermission.spCapPerCharacter).toBe(356);

    expect(COMBAT_SIM_MASTER_LOADOUTS).toHaveLength(3);
    expect(COMBAT_SIM_MASTER_LOADOUTS.map((s) => s.id)).toEqual([
      'hm-sim-top-secrets',
      'hm-sim-secret-vr',
      'hm-sim-dlc-top-secrets',
    ]);
    expect(COMBAT_SIM_MASTER_LOADOUTS.map((s) => s.roundsOrPhases.length)).toEqual([5, 4, 3]);

    const searchEntries = buildHardPlannerSearchEntries();
    expect(searchEntries).toHaveLength(25);
    const uniqueIds = new Set(searchEntries.map((e) => e.id));
    expect(uniqueIds.size).toBe(25);
    // Verify ZERO spoiler words in DOM anchor IDs / search IDs
    for (const entry of searchEntries) {
      for (const [label, pattern] of BANNED_SPOILER_PATTERNS) {
        expect(pattern.test(entry.id), `Spoiler ID "${label}" in ${entry.id}`).toBe(false);
        expect(pattern.test(entry.targetAnchorId), `Spoiler anchor "${label}" in ${entry.targetAnchorId}`).toBe(false);
      }
    }
    expect(searchEntries.map((e) => e.targetAnchorId)).toEqual([
      'hm-rules',
      'hm-sp-budget',
      ...expectedChapterIds,
      'hm-sim-top-secrets',
      'hm-sim-secret-vr',
      'hm-sim-dlc-top-secrets',
    ]);
  });

  it('includes all verified multi-source Hard Mode and Combat Simulator facts', () => {
    const allDataText = collectStrings([
      HARD_MODE_CORE_RULES,
      SP_MANUSCRIPT_BUDGET,
      HARD_MODE_CHAPTER_PLANS,
      COMBAT_SIM_MASTER_LOADOUTS,
    ]).join('\n');

    expect(allDataText).toContain('30% MP');
    expect(allDataText).toContain('+40%');
    expect(allDataText).toContain('2× EXP');
    expect(allDataText).toContain('3× AP');
    expect(allDataText).toContain('Grungy Bandit');
    expect(allDataText).toContain('Debilitation');
    expect(allDataText).toContain('0 Mako Shards');
    expect(allDataText).toContain('Firebird Armlet');
    expect(allDataText).toContain('12 consecutive battles');
    expect(allDataText).toContain('The Party Never Stops');

    const dlcSim = COMBAT_SIM_MASTER_LOADOUTS.find((s) => s.id === 'hm-sim-dlc-top-secrets');
    expect(dlcSim).toBeDefined();
    const dlcSimText = collectStrings(dlcSim).join(' ');
    expect(dlcSimText).toMatch(/Ramuh.*absorbs\s+Lightning/i);
    expect(dlcSimText).toMatch(/Synergy\s*\+\s*Lightning/i);

    const rulesSearchEntry = buildHardPlannerSearchEntries().find((e) => e.id === 'hm-rules');
    expect(rulesSearchEntry).toBeDefined();
    expect(rulesSearchEntry?.title).toContain('Mako Shards');
    expect(rulesSearchEntry?.keywords).toContain('mako shards');
  });
});

describe('hardModePlanner spoiler safety', () => {
  it('leaks ZERO unredacted spoilers across all 25 search entries when spoilerSafe is true', () => {
    const entries = buildHardPlannerSearchEntries();

    for (const entry of entries) {
      const redactedTitle = safeTitle(entry.title, entry.spoilerSafeTitle, true);
      const redactedSubtitle = cleanSpoilerText(entry.subtitle, true);
      const redactedKeywords = cleanSpoilerText(entry.keywords, true);
      const combined = `${redactedTitle}\n${redactedSubtitle}\n${redactedKeywords}`;

      for (const [label, pattern] of BANNED_SPOILER_PATTERNS) {
        expect(
          pattern.test(combined),
          `Spoiler leak (${label}) found in search entry "${entry.id}" when spoilerSafe=true: ${combined.slice(0, 240)}`,
        ).toBe(false);
      }
    }
  });

  it('leaks ZERO unredacted spoilers across chapter titles, boss labels, and sim titles when spoilerSafe is true', () => {
    for (const plan of HARD_MODE_CHAPTER_PLANS) {
      const safeFields = [
        safeTitle(plan.chapterTitle, plan.spoilerSafeChapterTitle, true),
        safeTitle(plan.keyBosses, plan.spoilerSafeKeyBosses, true),
        cleanSpoilerText(plan.makoShardBudget, true),
        cleanSpoilerText(plan.exitRule, true),
        ...plan.manuscriptDrops.map((d) => cleanSpoilerText(d, true)),
        ...plan.bossTactics.map((t) => cleanSpoilerText(t, true)),
      ].join('\n');

      for (const [label, pattern] of BANNED_SPOILER_PATTERNS) {
        expect(
          pattern.test(safeFields),
          `Spoiler leak (${label}) found in chapter "${plan.id}" when spoilerSafe=true`,
        ).toBe(false);
      }
    }

    for (const sim of COMBAT_SIM_MASTER_LOADOUTS) {
      const safeFields = [
        safeTitle(sim.name, sim.spoilerSafeName, true),
        safeTitle(sim.shortTabLabel, sim.spoilerSafeShortTabLabel, true),
        cleanSpoilerText(sim.unlockRequirements, true),
        cleanSpoilerText(sim.betweenRoundRecovery, true),
        cleanSpoilerText(sim.reward, true),
        ...sim.keyMechanics.map((m) => cleanSpoilerText(m, true)),
        ...sim.partyBuilds.flatMap((b) => [
          cleanSpoilerText(b.label, true),
          cleanSpoilerText(b.summary, true),
          ...b.members.map((m) =>
            cleanSpoilerText(
              `${m.character} ${m.weapon} ${m.armor} ${m.accessory} ${m.materia}`,
              true,
            ),
          ),
        ]),
        ...sim.roundsOrPhases.flatMap((r) => [
          safeTitle(r.title, r.spoilerSafeTitle, true),
          cleanSpoilerText(r.weaknessOrRule, true),
          ...r.tactics.map((t) => cleanSpoilerText(t, true)),
        ]),
      ].join('\n');

      for (const [label, pattern] of BANNED_SPOILER_PATTERNS) {
        expect(
          pattern.test(safeFields),
          `Spoiler leak (${label}) found in simulator "${sim.id}" when spoilerSafe=true`,
        ).toBe(false);
      }
    }
  });
});

describe('CSP, dev jargon, gamer slang, shorthand, and bare fraction audit', () => {
  const auditedFiles: readonly { label: string; filePath: string }[] = [
    { label: 'src/data/hardModePlanner.ts', filePath: dataFilePath },
    { label: 'src/components/views/HardModeSimPlannerPanel.tsx', filePath: panelFilePath },
  ];

  it('has ZERO inline style=, .style mutations, backdrop-blur, unsafe HTML, or hardcoded API keys', () => {
    for (const { label, filePath } of auditedFiles) {
      const raw = fs.readFileSync(filePath, 'utf8');
      expect(/\bstyle\s*=/.test(raw), `${label} contains inline style=`).toBe(false);
      expect(/\.style\b/.test(raw), `${label} contains .style mutation`).toBe(false);
      expect(/backdrop-blur|backdrop-filter/.test(raw), `${label} contains backdrop-blur/filter`).toBe(
        false,
      );
      expect(/dangerouslySetInnerHTML/.test(raw), `${label} contains dangerouslySetInnerHTML`).toBe(
        false,
      );
      expect(/\binnerHTML\b/.test(raw), `${label} contains innerHTML`).toBe(false);
      expect(/\bAIza/.test(raw), `${label} contains hardcoded AIza key`).toBe(false);
    }
  });

  it('has ZERO banned developer jargon across data and UI source', () => {
    for (const { label, filePath } of auditedFiles) {
      const raw = fs.readFileSync(filePath, 'utf8');
      for (const [term, pattern] of BANNED_DEV_JARGON_PATTERNS) {
        const match = raw.match(pattern);
        expect(
          match,
          `${label} contains banned developer jargon (${term}): "${match?.[0] ?? ''}"`,
        ).toBeNull();
      }
    }
  });

  it('has ZERO banned gamer slang, shorthand, or bare numeric fractions', () => {
    for (const { label, filePath } of auditedFiles) {
      const raw = fs.readFileSync(filePath, 'utf8');
      for (const [term, pattern] of BANNED_GAMER_SLANG_PATTERNS) {
        const match = raw.match(pattern);
        expect(
          match,
          `${label} contains banned gamer slang (${term}): "${match?.[0] ?? ''}"`,
        ).toBeNull();
      }
      expect(/\bw\//i.test(raw), `${label} contains shorthand "w/"`).toBe(false);
      expect(/\bea\b/i.test(raw), `${label} contains shorthand "ea"`).toBe(false);
    }

    const allDataStrings = collectStrings([
      HARD_MODE_CORE_RULES,
      SP_MANUSCRIPT_BUDGET,
      HARD_MODE_CHAPTER_PLANS,
      COMBAT_SIM_MASTER_LOADOUTS,
      buildHardPlannerSearchEntries(),
    ]);
    for (const text of allDataStrings) {
      const fractionMatch = text.match(/\b\d+\s*\/\s*\d+\b/);
      expect(
        fractionMatch,
        `Bare fraction "${fractionMatch?.[0] ?? ''}" found in data string: "${text.slice(0, 120)}"`,
      ).toBeNull();
    }
  });
});
