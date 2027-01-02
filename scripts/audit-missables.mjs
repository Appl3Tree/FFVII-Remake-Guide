import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

const failures = [];

function check(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}

async function bundleAndImport(virtualSource) {
  const result = await esbuild.build({
    stdin: {
      contents: virtualSource,
      resolveDir: repoRoot,
      loader: 'ts',
    },
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    target: 'node20',
  });
  const code = result.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`;
  return import(dataUrl);
}

const VIEW_FILE_BY_TARGET = {
  hub: 'src/components/views/CommandHubView.tsx',
  walkthrough: 'src/components/views/CampaignWalkthroughView.tsx',
  branches: 'src/components/views/BranchesAndJobsView.tsx',
  collectibles: 'src/components/views/CollectiblesAndSimView.tsx',
  bestiary: 'src/components/views/EnemyIntelBestiaryView.tsx',
  arsenal: 'src/components/views/GearMateriaShopsView.tsx',
  trophies: 'src/components/views/TrophiesView.tsx',
};

function extractViewAnchorIds(relPath) {
  const abs = path.join(repoRoot, relPath);
  if (!fs.existsSync(abs)) {
    return null;
  }
  const src = fs.readFileSync(abs, 'utf8');
  const ids = new Set();
  const staticIdRe = /\bid\s*=\s*(?:"([^"]+)"|'([^']+)'|\{\s*['"]([^'"]+)['"]\s*\})/g;
  let m;
  while ((m = staticIdRe.exec(src)) !== null) {
    ids.add(m[1] ?? m[2] ?? m[3]);
  }
  return ids;
}

const BANNED_SPOILER_PATTERNS = [
  ['Sephiroth', /\bSephiroth\b/i],
  ['Weiss', /\bWeiss\b/i],
  ['Whisper Harbinger', /\bWhisper\s+Harbinger\b/i],
  ['Harbinger', /\bHarbinger\b/i],
  ['Rubrum', /\bRubrum\b/i],
  ['Viridi', /\bViridi\b/i],
  ['Croceo', /\bCroceo\b/i],
  ['Zack', /\bZack\b/i],
  ['Jenova Dreamweaver', /\bJenova\s+Dreamweaver\b/i],
  ['Rufus', /\bRufus\b/i],
  ['Darkstar', /\bDarkstar\b/i],
  ['Corrupter of the Immaculate', /\bCorrupter\s+of\s+the\s+Immaculate\b/i],
  ['Immaculate End', /\bImmaculate\s+End\b/i],
  ['Immaculate', /\bImmaculate\b/i],
  ['Azul', /\bAzul\b/i],
  ['Rosso', /\bRosso\b/i],
  ['Edge of Creation', /\bEdge\s+of\s+Creation\b/i],
  ['Nero', /\bNero\b/i],
  ['Crimson Mare', /\bCrimson\s+Mare\b/i],
  ['Scarlet', /\bScarlet(?!['’]s\s+Theme)\b/i],
  ['Pride and Joy', /\bPride\s+and\s+Joy\b/i],
];

function assertNoSpoilers(context, text) {
  if (!text) return;
  for (const [label, pattern] of BANNED_SPOILER_PATTERNS) {
    if (pattern.test(text)) {
      failures.push(`[Spoiler leak] Unredacted "${label}" in ${context}: "${text.slice(0, 140)}"`);
    }
  }
}

async function main() {
  const mod = await bundleAndImport(`
    export { CHAPTER_META, CRITICAL_WATCHPOINTS } from './src/data/chapterMeta.ts';
    export { CAMPAIGN_WALKTHROUGH } from './src/data/campaignWalkthrough.ts';
    export {
      ODD_JOBS,
      BRIDAL_DRESSES,
      CH14_RESOLUTIONS,
      SAM_MADAM_M_DECISIONS,
      SAM_MADAM_M_RECIPES,
      HAPPY_TURTLE_FLYERS,
      FORT_CONDOR_OPPONENTS,
      BASE_AND_DLC_MINIGAMES,
    } from './src/data/branchesAndJobs.ts';
    export {
      MUSIC_DISCS,
      BATTLE_INTEL_REPORTS,
      WEAPON_MANUSCRIPTS,
      COMBAT_BOUTS,
    } from './src/data/collectiblesAndSim.ts';
    export {
      ENEMY_INTEL_BESTIARY,
      INTERMISSION_INTEL_TRAPS,
    } from './src/data/enemyIntelBestiary.ts';
    export {
      WEAPONS,
      ARMOR,
      ACCESSORIES,
      MATERIA,
      ITEMS,
      SHOPS,
    } from './src/data/gearMateriaShops.ts';
    export {
      FF7R_ACHIEVEMENTS,
      INTERGRADE_VS_PS4_DIFFS,
    } from './src/data/trophiesAndEditions.ts';
    export {
      HARD_MODE_CORE_RULES,
      SP_MANUSCRIPT_BUDGET,
      HARD_MODE_CHAPTER_PLANS,
      COMBAT_SIM_MASTER_LOADOUTS,
    } from './src/data/hardModePlanner.ts';
    export { ALL_TRACKABLE_IDS } from './src/data/progressIds.ts';
    export { getProgressLabel } from './src/data/progressLabels.ts';
    export { cleanSpoilerText, safeTitle } from './src/lib/spoiler.ts';
  `);

  const {
    CHAPTER_META,
    CRITICAL_WATCHPOINTS,
    CAMPAIGN_WALKTHROUGH,
    ODD_JOBS,
    BRIDAL_DRESSES,
    CH14_RESOLUTIONS,
    SAM_MADAM_M_DECISIONS,
    SAM_MADAM_M_RECIPES,
    HAPPY_TURTLE_FLYERS,
    FORT_CONDOR_OPPONENTS,
    BASE_AND_DLC_MINIGAMES,
    MUSIC_DISCS,
    BATTLE_INTEL_REPORTS,
    WEAPON_MANUSCRIPTS,
    COMBAT_BOUTS,
    ENEMY_INTEL_BESTIARY,
    INTERMISSION_INTEL_TRAPS,
    WEAPONS,
    ARMOR,
    ACCESSORIES,
    MATERIA,
    ITEMS,
    SHOPS,
    FF7R_ACHIEVEMENTS,
    INTERGRADE_VS_PS4_DIFFS,
    ALL_TRACKABLE_IDS,
    getProgressLabel,
    cleanSpoilerText,
    safeTitle,
  } = mod;

  // 1. All 8 CRITICAL_WATCHPOINTS resolve to valid targetChapter (1..20) and existing targetAnchorId
  const validChapterNumbers = new Set(CHAPTER_META.map((ch) => ch.chapter));
  const validCatalogAnchors = new Set([
    ...CAMPAIGN_WALKTHROUGH.map((x) => x.id),
    ...ODD_JOBS.map((x) => x.id),
    ...BRIDAL_DRESSES.map((x) => x.id),
    ...CH14_RESOLUTIONS.map((x) => x.id),
    ...HAPPY_TURTLE_FLYERS.map((x) => x.id),
    ...FORT_CONDOR_OPPONENTS.map((x) => x.id),
    ...BASE_AND_DLC_MINIGAMES.map((x) => x.id),
    ...MUSIC_DISCS.map((x) => x.id),
    ...BATTLE_INTEL_REPORTS.map((x) => x.id),
    ...WEAPON_MANUSCRIPTS.map((x) => x.id),
    ...COMBAT_BOUTS.map((x) => x.id),
    ...ENEMY_INTEL_BESTIARY.map((x) => x.id),
    ...WEAPONS.map((x) => x.id),
    ...ARMOR.map((x) => x.id),
    ...ACCESSORIES.map((x) => x.id),
    ...MATERIA.map((x) => x.id),
    ...ITEMS.map((x) => x.id),
    ...SHOPS.map((x) => x.id),
    ...FF7R_ACHIEVEMENTS.map((x) => x.id),
  ]);

  const viewAnchorsCache = new Map();
  check(
    CRITICAL_WATCHPOINTS.length === 8,
    `Expected 8 CRITICAL_WATCHPOINTS, got ${CRITICAL_WATCHPOINTS.length}`,
  );
  for (const wp of CRITICAL_WATCHPOINTS) {
    check(
      typeof wp.targetChapter === 'number' &&
        wp.targetChapter >= 1 &&
        wp.targetChapter <= 20 &&
        validChapterNumbers.has(wp.targetChapter),
      `[Watchpoint ${wp.id}] Invalid targetChapter: ${wp.targetChapter}`,
    );
    check(
      typeof wp.targetAnchorId === 'string' && wp.targetAnchorId.length > 0,
      `[Watchpoint ${wp.id}] Missing targetAnchorId`,
    );
    if (wp.targetAnchorId && !validCatalogAnchors.has(wp.targetAnchorId)) {
      const viewRel = VIEW_FILE_BY_TARGET[wp.targetView];
      if (!viewRel) {
        failures.push(`[Watchpoint ${wp.id}] Unknown targetView: ${wp.targetView}`);
      } else {
        if (!viewAnchorsCache.has(viewRel)) {
          viewAnchorsCache.set(viewRel, extractViewAnchorIds(viewRel));
        }
        const viewIds = viewAnchorsCache.get(viewRel);
        if (viewIds === null) {
          failures.push(
            `[Watchpoint ${wp.id}] targetAnchorId "${wp.targetAnchorId}" is not a catalog ID and target view file ${viewRel} does not exist`,
          );
        } else {
          check(
            viewIds.has(wp.targetAnchorId),
            `[Watchpoint ${wp.id}] targetAnchorId "${wp.targetAnchorId}" not found in catalogs or ${viewRel}`,
          );
        }
      }
    }
  }

  // 2. Bladed Staff (wpn-23) stealWarning, Eligor (ei-095) criticalSteal, and Ch. 11 walkthrough warningBanner
  const bladedStaff = WEAPONS.find((w) => w.id === 'wpn-23');
  check(Boolean(bladedStaff && bladedStaff.name === 'Bladed Staff'), 'Missing wpn-23 Bladed Staff');
  check(
    Boolean(bladedStaff?.stealWarning && bladedStaff.stealWarning.trim().length > 0),
    'Bladed Staff (wpn-23) must have a non-empty stealWarning',
  );

  const eligor = ENEMY_INTEL_BESTIARY.find((e) => e.id === 'ei-095');
  check(Boolean(eligor && eligor.name === 'Eligor'), 'Missing ei-095 Eligor');
  check(
    Boolean(eligor?.criticalSteal && /Bladed\s+Staff/i.test(eligor.criticalSteal)),
    'Eligor (ei-095) criticalSteal must mention Bladed Staff',
  );

  const ch11Steps = CAMPAIGN_WALKTHROUGH.filter((s) => s.chapter === 11);
  check(
    ch11Steps.some(
      (s) =>
        Boolean(s.warningBanner) &&
        /steal/i.test(s.warningBanner) &&
        /eligor/i.test(s.warningBanner) &&
        /bladed\s+staff/i.test(s.warningBanner),
    ),
    'Ch. 11 walkthrough step must have a warningBanner warning to Steal Bladed Staff from Eligor',
  );

  // 2b. Phase 5 verified steal fixes: Blast-Ray (ei-027) -> Heavy-Duty Bracer & Grungy Bandit (ei-044) inline in step-16/step-17
  const blastRay = ENEMY_INTEL_BESTIARY.find((e) => e.id === 'ei-027');
  check(
    Boolean(
      blastRay &&
        /Steal:\s*Heavy-Duty\s+Bracer/i.test(blastRay.dropsAndSteal) &&
        /Heavy-Duty\s+Bracer/i.test(blastRay.criticalSteal ?? ''),
    ),
    'Blast-Ray (ei-027) must list Steal: Heavy-Duty Bracer (not Ether)',
  );
  const step16 = CAMPAIGN_WALKTHROUGH.find((s) => s.id === 'step-16');
  const step17 = CAMPAIGN_WALKTHROUGH.find((s) => s.id === 'step-17');
  check(
    Boolean(
      step16?.linkedBestiaryIds?.includes('ei-044') &&
        step16.bossQuickCards?.some((qc) => qc.enemyIntelId === 'ei-044'),
    ),
    'step-16 (Ch. 13) must surface Grungy Bandit (ei-044) inline & in Boss Quick-Cards',
  );
  check(
    Boolean(
      step17?.linkedBestiaryIds?.includes('ei-044') &&
        step17.bossQuickCards?.some((qc) => qc.enemyIntelId === 'ei-044'),
    ),
    'step-17 (Ch. 14) must surface Grungy Bandit (ei-044) inline & in Boss Quick-Cards',
  );

  // 3. Ch. 3, Ch. 8, Ch. 9, Ch. 14, and DLC Ch. 1 (chapter 19) steps carry explicit warningBanner cutoffs / lock-in warnings
  for (const [chNum, label] of [
    [3, 'Ch. 3'],
    [8, 'Ch. 8'],
    [9, 'Ch. 9'],
    [14, 'Ch. 14'],
    [19, 'DLC Ch. 1'],
  ]) {
    const stepsForChapter = CAMPAIGN_WALKTHROUGH.filter((s) => s.chapter === chNum);
    check(
      stepsForChapter.some((s) => typeof s.warningBanner === 'string' && s.warningBanner.trim().length > 20),
      `${label} (chapter ${chNum}) must have at least one walkthrough step with an explicit warningBanner`,
    );
  }

  // 4. SAM_MADAM_M_DECISIONS recipes produce strictly positive score for Sam and strictly negative score for Madam M
  const samScore = SAM_MADAM_M_DECISIONS.reduce((sum, d) => sum + d.samOption.delta, 0);
  const madamScore = SAM_MADAM_M_DECISIONS.reduce((sum, d) => sum + d.madamOption.delta, 0);
  check(samScore > 0, `Sam decision recipe must be strictly positive (> 0), got ${samScore}`);
  check(madamScore < 0, `Madam M decision recipe must be strictly negative (< 0), got ${madamScore}`);
  check(
    SAM_MADAM_M_RECIPES.some((r) => r.route === 'Chocobo Sam') &&
      SAM_MADAM_M_RECIPES.some((r) => r.route === 'Madam M'),
    'SAM_MADAM_M_RECIPES must include both Chocobo Sam and Madam M routes',
  );

  // Verify tie-proof fractional invariant across every reachable choice combination
  let possibleScores = new Set([0]);
  for (const d of SAM_MADAM_M_DECISIONS) {
    const deltas = [d.samOption.delta, d.madamOption.delta];
    if (d.neutralOption) deltas.push(d.neutralOption.delta);
    const next = new Set();
    for (const prev of possibleScores) {
      for (const delta of deltas) next.add(Math.round((prev + delta) * 10) / 10);
    }
    possibleScores = next;
  }
  check(!possibleScores.has(0), 'SAM_MADAM_M_DECISIONS should make a 0 tie impossible');

  // 5. INTERMISSION_INTEL_TRAPS covers #30 Wererat, #18 Sentry Launcher, and the Ch. 2 trial branches
  check(
    INTERMISSION_INTEL_TRAPS.some(
      (t) =>
        t.relatedIds.includes('ei-dlc-30') &&
        /#30/.test(`${t.title} ${t.intelNumbers}`) &&
        /wererat/i.test(`${t.title} ${t.warning} ${t.resolution}`),
    ),
    'INTERMISSION_INTEL_TRAPS must cover #30 Wererat (ei-dlc-30)',
  );
  check(
    INTERMISSION_INTEL_TRAPS.some(
      (t) =>
        t.relatedIds.includes('ei-dlc-18') &&
        /#18/.test(`${t.title} ${t.intelNumbers}`) &&
        /sentry\s+launcher/i.test(`${t.title} ${t.warning} ${t.resolution}`),
    ),
    'INTERMISSION_INTEL_TRAPS must cover #18 Sentry Launcher (ei-dlc-18)',
  );
  check(
    INTERMISSION_INTEL_TRAPS.some(
      (t) =>
        ['16', '21', '22', '23'].every((n) =>
          t.relatedIds.includes(`ei-dlc-${n}`) && t.intelNumbers.split(', ').includes(`#${n}`),
        ),
    ),
    'INTERMISSION_INTEL_TRAPS must cover both choices in the first two Ch. 2 trials (#16, #21, #22, #23)',
  );

  // 6. INTERGRADE_VS_PS4_DIFFS includes a warning-severity entry documenting 2026 Streamlined Progression Max Materia Levels vs. Materia for Beginners
  const maxMateriaWarning = INTERGRADE_VS_PS4_DIFFS.find((d) => d.severity === 'warning');
  check(Boolean(maxMateriaWarning), 'INTERGRADE_VS_PS4_DIFFS must include a severity="warning" entry');
  if (maxMateriaWarning) {
    const combined = `${maxMateriaWarning.feature} ${maxMateriaWarning.intergrade} ${maxMateriaWarning.warningNote ?? ''}`;
    check(
      /2026|streamlined\s+progression/i.test(combined),
      'Warning diff entry must reference 2026 Streamlined Progression',
    );
    check(
      /max\s+materia\s+levels/i.test(combined),
      'Warning diff entry must reference Max Materia Levels',
    );
    check(
      /materia\s+for\s+beginners/i.test(combined),
      'Warning diff entry must reference Materia for Beginners',
    );
  }

  // 7. Spoiler-Safe Audit across CHAPTER_META, CRITICAL_WATCHPOINTS, CAMPAIGN_WALKTHROUGH,
  //    COMBAT_BOUTS, ENEMY_INTEL_BESTIARY, FF7R_ACHIEVEMENTS, and progressLabels under spoilerSafe = true
  for (const ch of CHAPTER_META) {
    assertNoSpoilers(`CHAPTER_META[ch=${ch.chapter}].title`, safeTitle(ch.title, ch.spoilerSafeTitle, true));
    assertNoSpoilers(
      `CHAPTER_META[ch=${ch.chapter}].keyBosses`,
      safeTitle(ch.keyBosses, ch.spoilerSafeBosses, true),
    );
    assertNoSpoilers(`CHAPTER_META[ch=${ch.chapter}].summary`, cleanSpoilerText(ch.summary, true));
  }

  for (const wp of CRITICAL_WATCHPOINTS) {
    assertNoSpoilers(`CRITICAL_WATCHPOINTS[${wp.id}].title`, cleanSpoilerText(wp.title, true));
    assertNoSpoilers(`CRITICAL_WATCHPOINTS[${wp.id}].cutoff`, cleanSpoilerText(wp.cutoff, true));
    assertNoSpoilers(`CRITICAL_WATCHPOINTS[${wp.id}].summary`, cleanSpoilerText(wp.summary, true));
    assertNoSpoilers(`CRITICAL_WATCHPOINTS[${wp.id}].action`, cleanSpoilerText(wp.action, true));
  }

  for (const step of CAMPAIGN_WALKTHROUGH) {
    assertNoSpoilers(`CAMPAIGN_WALKTHROUGH[${step.id}].title`, safeTitle(step.title, step.spoilerSafeTitle, true));
    assertNoSpoilers(`CAMPAIGN_WALKTHROUGH[${step.id}].summary`, cleanSpoilerText(step.summary, true));
    assertNoSpoilers(
      `CAMPAIGN_WALKTHROUGH[${step.id}].warningBanner`,
      cleanSpoilerText(step.warningBanner ?? '', true),
    );
    for (const { name, tip } of step.newMechanics ?? []) {
      assertNoSpoilers(`CAMPAIGN_WALKTHROUGH[${step.id}].newMechanics`, cleanSpoilerText(`${name}: ${tip}`, true));
    }
    assertNoSpoilers(
      `CAMPAIGN_WALKTHROUGH[${step.id}].hardModeTip`,
      cleanSpoilerText(step.hardModeTip ?? '', true),
    );
    for (let i = 0; i < step.objectives.length; i += 1) {
      assertNoSpoilers(
        `CAMPAIGN_WALKTHROUGH[${step.id}].objectives[${i}]`,
        cleanSpoilerText(step.objectives[i], true),
      );
    }
    for (const guide of step.routeGuides ?? []) {
      assertNoSpoilers(
        `CAMPAIGN_WALKTHROUGH[${step.id}].routeGuides[${guide.id}].title`,
        cleanSpoilerText(guide.title, true),
      );
      assertNoSpoilers(
        `CAMPAIGN_WALKTHROUGH[${step.id}].routeGuides[${guide.id}].summary`,
        cleanSpoilerText(guide.summary ?? '', true),
      );
      assertNoSpoilers(
        `CAMPAIGN_WALKTHROUGH[${step.id}].routeGuides[${guide.id}].note`,
        cleanSpoilerText(guide.note ?? '', true),
      );
      for (let i = 0; i < guide.steps.length; i += 1) {
        assertNoSpoilers(
          `CAMPAIGN_WALKTHROUGH[${step.id}].routeGuides[${guide.id}].steps[${i}]`,
          cleanSpoilerText(guide.steps[i], true),
        );
      }
    }
    for (const loadout of step.bossLoadouts ?? []) {
      assertNoSpoilers(
        `CAMPAIGN_WALKTHROUGH[${step.id}].bossLoadouts[${loadout.id}].bossName`,
        safeTitle(loadout.bossName, loadout.spoilerSafeBossName, true),
      );
      for (const m of loadout.partyEquipment) {
        assertNoSpoilers(
          `CAMPAIGN_WALKTHROUGH[${step.id}].bossLoadouts[${loadout.id}].${m.character}.materia`,
          cleanSpoilerText(m.materia, true),
        );
      }
      for (let i = 0; i < loadout.tacticalLoop.length; i += 1) {
        assertNoSpoilers(
          `CAMPAIGN_WALKTHROUGH[${step.id}].bossLoadouts[${loadout.id}].tacticalLoop[${i}]`,
          cleanSpoilerText(loadout.tacticalLoop[i], true),
        );
      }
      assertNoSpoilers(
        `CAMPAIGN_WALKTHROUGH[${step.id}].bossLoadouts[${loadout.id}].note`,
        cleanSpoilerText(loadout.note ?? '', true),
      );
    }
    for (const qc of step.bossQuickCards ?? []) {
      assertNoSpoilers(
        `CAMPAIGN_WALKTHROUGH[${step.id}].bossQuickCards[${qc.id}].bossName`,
        safeTitle(qc.bossName, qc.spoilerSafeBossName, true),
      );
      assertNoSpoilers(
        `CAMPAIGN_WALKTHROUGH[${step.id}].bossQuickCards[${qc.id}].weakness`,
        cleanSpoilerText(qc.weakness, true),
      );
      assertNoSpoilers(
        `CAMPAIGN_WALKTHROUGH[${step.id}].bossQuickCards[${qc.id}].immuneOrResist`,
        cleanSpoilerText(qc.immuneOrResist, true),
      );
      assertNoSpoilers(
        `CAMPAIGN_WALKTHROUGH[${step.id}].bossQuickCards[${qc.id}].mustStealOrAssess`,
        cleanSpoilerText(qc.mustStealOrAssess ?? '', true),
      );
      assertNoSpoilers(
        `CAMPAIGN_WALKTHROUGH[${step.id}].bossQuickCards[${qc.id}].staggerTrigger`,
        cleanSpoilerText(qc.staggerTrigger, true),
      );
      assertNoSpoilers(
        `CAMPAIGN_WALKTHROUGH[${step.id}].bossQuickCards[${qc.id}].killMoveWarning`,
        cleanSpoilerText(qc.killMoveWarning, true),
      );
    }
    for (const shop of step.inlineShops ?? []) {
      assertNoSpoilers(
        `CAMPAIGN_WALKTHROUGH[${step.id}].inlineShops[${shop.shopId}].vendorLabel`,
        cleanSpoilerText(shop.vendorLabel, true),
      );
      assertNoSpoilers(
        `CAMPAIGN_WALKTHROUGH[${step.id}].inlineShops[${shop.shopId}].unlockContext`,
        cleanSpoilerText(shop.unlockContext, true),
      );
      for (const buy of shop.recommendedBuys) {
        assertNoSpoilers(
          `CAMPAIGN_WALKTHROUGH[${step.id}].inlineShops[${shop.shopId}].item`,
          cleanSpoilerText(`${buy.item} ${buy.note ?? ''}`, true),
        );
      }
    }
    if (step.preCutoffGate) {
      assertNoSpoilers(
        `CAMPAIGN_WALKTHROUGH[${step.id}].preCutoffGate.title`,
        cleanSpoilerText(step.preCutoffGate.title, true),
      );
      assertNoSpoilers(
        `CAMPAIGN_WALKTHROUGH[${step.id}].preCutoffGate.cutoffTrigger`,
        cleanSpoilerText(step.preCutoffGate.cutoffTrigger, true),
      );
      assertNoSpoilers(
        `CAMPAIGN_WALKTHROUGH[${step.id}].preCutoffGate.recoveryNote`,
        cleanSpoilerText(step.preCutoffGate.recoveryNote, true),
      );
      for (const checkItem of step.preCutoffGate.checks) {
        assertNoSpoilers(
          `CAMPAIGN_WALKTHROUGH[${step.id}].preCutoffGate.checks[${checkItem.id}]`,
          safeTitle(checkItem.label, checkItem.spoilerSafeLabel, true),
        );
        if (checkItem.detail) {
          assertNoSpoilers(
            `CAMPAIGN_WALKTHROUGH[${step.id}].preCutoffGate.checks[${checkItem.id}].detail`,
            cleanSpoilerText(checkItem.detail, true),
          );
        }
        for (const option of checkItem.kind === 'runChoice' ? checkItem.options : []) {
          assertNoSpoilers(
            `CAMPAIGN_WALKTHROUGH[${step.id}].preCutoffGate.checks[${checkItem.id}].options[${option.id}]`,
            cleanSpoilerText(option.label, true),
          );
        }
      }
    }
  }

  for (const job of ODD_JOBS) {
    for (let i = 0; i < (job.routeSteps ?? []).length; i += 1) {
      assertNoSpoilers(
        `ODD_JOBS[${job.id}].routeSteps[${i}]`,
        cleanSpoilerText(job.routeSteps[i], true),
      );
    }
  }

  for (const bout of COMBAT_BOUTS) {
    assertNoSpoilers(`COMBAT_BOUTS[${bout.id}].name`, safeTitle(bout.name, bout.spoilerSafeName, true));
    assertNoSpoilers(`COMBAT_BOUTS[${bout.id}].rounds`, cleanSpoilerText(bout.rounds, true));
    assertNoSpoilers(`COMBAT_BOUTS[${bout.id}].reward`, cleanSpoilerText(bout.reward, true));
    assertNoSpoilers(
      `COMBAT_BOUTS[${bout.id}].trophyNote`,
      cleanSpoilerText(bout.trophyNote ?? '', true),
    );
    if (bout.loadoutGuide) {
      const loadout = bout.loadoutGuide;
      assertNoSpoilers(
        `COMBAT_BOUTS[${bout.id}].loadoutGuide.bossName`,
        safeTitle(loadout.bossName, loadout.spoilerSafeBossName, true),
      );
      for (const m of loadout.partyEquipment) {
        assertNoSpoilers(
          `COMBAT_BOUTS[${bout.id}].loadoutGuide.${m.character}.materia`,
          cleanSpoilerText(m.materia, true),
        );
      }
      for (let i = 0; i < loadout.tacticalLoop.length; i += 1) {
        assertNoSpoilers(
          `COMBAT_BOUTS[${bout.id}].loadoutGuide.tacticalLoop[${i}]`,
          cleanSpoilerText(loadout.tacticalLoop[i], true),
        );
      }
      assertNoSpoilers(
        `COMBAT_BOUTS[${bout.id}].loadoutGuide.note`,
        cleanSpoilerText(loadout.note ?? '', true),
      );
    }
  }

  for (const enemy of ENEMY_INTEL_BESTIARY) {
    assertNoSpoilers(
      `ENEMY_INTEL_BESTIARY[${enemy.id}].name`,
      safeTitle(enemy.name, enemy.spoilerSafeName, true),
    );
    assertNoSpoilers(
      `ENEMY_INTEL_BESTIARY[${enemy.id}].chapters`,
      cleanSpoilerText(enemy.chapters, true),
    );
    assertNoSpoilers(
      `ENEMY_INTEL_BESTIARY[${enemy.id}].staggerMechanics`,
      cleanSpoilerText(enemy.staggerMechanics, true),
    );
    assertNoSpoilers(
      `ENEMY_INTEL_BESTIARY[${enemy.id}].dropsAndSteal`,
      cleanSpoilerText(enemy.dropsAndSteal, true),
    );
  }

  for (const ach of FF7R_ACHIEVEMENTS) {
    assertNoSpoilers(
      `FF7R_ACHIEVEMENTS[${ach.id}].name`,
      safeTitle(ach.name, ach.spoilerSafeName, true),
    );
    assertNoSpoilers(
      `FF7R_ACHIEVEMENTS[${ach.id}].description`,
      cleanSpoilerText(ach.description, true),
    );
    assertNoSpoilers(`FF7R_ACHIEVEMENTS[${ach.id}].guideTip`, cleanSpoilerText(ach.guideTip, true));
  }

  for (const id of ALL_TRACKABLE_IDS) {
    assertNoSpoilers(`progressLabels[${id}]`, getProgressLabel(id, true));
  }

  for (const rule of mod.HARD_MODE_CORE_RULES) {
    assertNoSpoilers(
      `HARD_MODE_CORE_RULES[${rule.id}].headline`,
      cleanSpoilerText(rule.headline, true),
    );
    assertNoSpoilers(
      `HARD_MODE_CORE_RULES[${rule.id}].detail`,
      cleanSpoilerText(rule.detail, true),
    );
  }
  for (const plan of mod.HARD_MODE_CHAPTER_PLANS) {
    assertNoSpoilers(`HARD_MODE_CHAPTER_PLANS[${plan.id}].id`, plan.id);
    assertNoSpoilers(
      `HARD_MODE_CHAPTER_PLANS[${plan.id}].chapterTitle`,
      safeTitle(plan.chapterTitle, plan.spoilerSafeChapterTitle, true),
    );
    assertNoSpoilers(
      `HARD_MODE_CHAPTER_PLANS[${plan.id}].keyBosses`,
      safeTitle(plan.keyBosses, plan.spoilerSafeKeyBosses, true),
    );
    assertNoSpoilers(
      `HARD_MODE_CHAPTER_PLANS[${plan.id}].exitRule`,
      cleanSpoilerText(plan.exitRule, true),
    );
    assertNoSpoilers(
      `HARD_MODE_CHAPTER_PLANS[${plan.id}].makoShardBudget`,
      cleanSpoilerText(plan.makoShardBudget, true),
    );
    for (let i = 0; i < plan.manuscriptDrops.length; i += 1) {
      assertNoSpoilers(
        `HARD_MODE_CHAPTER_PLANS[${plan.id}].manuscriptDrops[${i}]`,
        cleanSpoilerText(plan.manuscriptDrops[i], true),
      );
    }
    for (let i = 0; i < plan.bossTactics.length; i += 1) {
      assertNoSpoilers(
        `HARD_MODE_CHAPTER_PLANS[${plan.id}].bossTactics[${i}]`,
        cleanSpoilerText(plan.bossTactics[i], true),
      );
    }
    for (let i = 0; i < plan.recommendedMateria.length; i += 1) {
      assertNoSpoilers(
        `HARD_MODE_CHAPTER_PLANS[${plan.id}].recommendedMateria[${i}]`,
        cleanSpoilerText(plan.recommendedMateria[i], true),
      );
    }
  }
  for (const sim of mod.COMBAT_SIM_MASTER_LOADOUTS) {
    assertNoSpoilers(`COMBAT_SIM_MASTER_LOADOUTS[${sim.id}].id`, sim.id);
    assertNoSpoilers(
      `COMBAT_SIM_MASTER_LOADOUTS[${sim.id}].name`,
      safeTitle(sim.name, sim.spoilerSafeName, true),
    );
    assertNoSpoilers(
      `COMBAT_SIM_MASTER_LOADOUTS[${sim.id}].shortTabLabel`,
      safeTitle(sim.shortTabLabel, sim.spoilerSafeShortTabLabel, true),
    );
    assertNoSpoilers(
      `COMBAT_SIM_MASTER_LOADOUTS[${sim.id}].unlockRequirements`,
      cleanSpoilerText(sim.unlockRequirements, true),
    );
    assertNoSpoilers(
      `COMBAT_SIM_MASTER_LOADOUTS[${sim.id}].betweenRoundRecovery`,
      cleanSpoilerText(sim.betweenRoundRecovery, true),
    );
    assertNoSpoilers(
      `COMBAT_SIM_MASTER_LOADOUTS[${sim.id}].reward`,
      cleanSpoilerText(sim.reward, true),
    );
    for (let i = 0; i < sim.keyMechanics.length; i += 1) {
      assertNoSpoilers(
        `COMBAT_SIM_MASTER_LOADOUTS[${sim.id}].keyMechanics[${i}]`,
        cleanSpoilerText(sim.keyMechanics[i], true),
      );
    }
    for (const b of sim.partyBuilds) {
      assertNoSpoilers(
        `COMBAT_SIM_MASTER_LOADOUTS[${sim.id}].build[${b.id}].label`,
        cleanSpoilerText(b.label, true),
      );
      assertNoSpoilers(
        `COMBAT_SIM_MASTER_LOADOUTS[${sim.id}].build[${b.id}].summary`,
        cleanSpoilerText(b.summary, true),
      );
      for (const m of b.members) {
        assertNoSpoilers(
          `COMBAT_SIM_MASTER_LOADOUTS[${sim.id}].build[${b.id}].${m.character}`,
          cleanSpoilerText(`${m.weapon} ${m.armor} ${m.accessory} ${m.materia}`, true),
        );
      }
    }
    for (const rp of sim.roundsOrPhases) {
      assertNoSpoilers(
        `COMBAT_SIM_MASTER_LOADOUTS[${sim.id}].${rp.id}.title`,
        safeTitle(rp.title, rp.spoilerSafeTitle, true),
      );
      assertNoSpoilers(
        `COMBAT_SIM_MASTER_LOADOUTS[${sim.id}].${rp.id}.weaknessOrRule`,
        cleanSpoilerText(rp.weaknessOrRule, true),
      );
      for (let i = 0; i < rp.tactics.length; i += 1) {
        assertNoSpoilers(
          `COMBAT_SIM_MASTER_LOADOUTS[${sim.id}].${rp.id}.tactics[${i}]`,
          cleanSpoilerText(rp.tactics[i], true),
        );
      }
    }
  }

  if (failures.length > 0) {
    console.error(`audit-missables FAILED (${failures.length} issue${failures.length === 1 ? '' : 's'}):`);
    for (const msg of failures) {
      console.error(`  - ${msg}`);
    }
    process.exit(1);
  }

  console.log(
    `audit-missables PASSED: 8 watchpoints verified, Eligor Bladed Staff steal warnings intact, Ch.3/8/9/14/DLC Ch.1 lock-in banners verified, Sam (+${samScore}) vs Madam M (${madamScore}) math verified, INTERmission intel traps & 2026 Max Materia warning verified, 0 spoiler leaks.`,
  );
}

main().catch((err) => {
  console.error('audit-missables crashed:', err);
  process.exit(1);
});
