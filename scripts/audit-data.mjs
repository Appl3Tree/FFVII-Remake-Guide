import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const srcDir = path.join(repoRoot, 'src');
const requireDist = process.argv.includes('--dist');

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

function walkFiles(dir, extensions) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, extensions));
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

/**
 * Removes JS/TS/CSS block and line comments while preserving quoted string literals.
 */
function stripComments(source, isCss) {
  let out = '';
  let i = 0;
  const len = source.length;
  while (i < len) {
    const ch = source[i];
    const next = source[i + 1];

    // String literals
    if (ch === '"' || ch === "'" || (!isCss && ch === '`')) {
      const quote = ch;
      out += ch;
      i += 1;
      while (i < len) {
        const c = source[i];
        out += c;
        if (c === '\\' && i + 1 < len) {
          i += 1;
          out += source[i];
        } else if (c === quote) {
          i += 1;
          break;
        }
        i += 1;
      }
      continue;
    }

    // Block comment /* ... */
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < len && !(source[i] === '*' && source[i + 1] === '/')) {
        if (source[i] === '\n') out += '\n';
        i += 1;
      }
      i += 2;
      continue;
    }

    // Line comment // ... (JS/TS only)
    if (!isCss && ch === '/' && next === '/') {
      i += 2;
      while (i < len && source[i] !== '\n') {
        i += 1;
      }
      continue;
    }

    out += ch;
    i += 1;
  }
  return out;
}

function collectStrings(value, acc = []) {
  if (typeof value === 'string') {
    acc.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, acc);
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) collectStrings(v, acc);
  }
  return acc;
}

function checkUniqueIds(label, entries, globalIds) {
  const local = new Set();
  for (const entry of entries) {
    check(typeof entry.id === 'string' && entry.id.length > 0, `[${label}] Missing/empty id`);
    if (local.has(entry.id)) {
      failures.push(`[${label}] Duplicate local id: ${entry.id}`);
    }
    local.add(entry.id);
    if (globalIds.has(entry.id)) {
      failures.push(`[${label}] Duplicate global id across catalogs: ${entry.id} (also in ${globalIds.get(entry.id)})`);
    } else {
      globalIds.set(entry.id, label);
    }
  }
  return local;
}

function checkSetParity(label, actualIds, expectedIds) {
  const actualSet = new Set(actualIds);
  const expectedSet = new Set(expectedIds);
  const missing = [...expectedSet].filter((id) => !actualSet.has(id));
  const extra = [...actualSet].filter((id) => !expectedSet.has(id));
  check(
    missing.length === 0 && extra.length === 0 && actualIds.length === expectedIds.length,
    `[${label}] Set parity mismatch (actual=${actualIds.length}, expected=${expectedIds.length}, missing=${missing.slice(0, 10).join(',')}, extra=${extra.slice(0, 10).join(',')})`,
  );
}

async function checkZeroRuntimeImports() {
  for (const relPath of [
    'src/data/progressIds.ts',
    'src/data/chapterMeta.ts',
    'src/data/bestiaryDropLookup.ts',
    'src/data/hardModePlanner.ts',
  ]) {
    const absPath = path.join(repoRoot, relPath);
    const res = await esbuild.build({
      entryPoints: [absPath],
      bundle: true,
      write: false,
      metafile: true,
      format: 'esm',
      platform: 'node',
      target: 'node20',
    });
    const inputs = Object.keys(res.metafile.inputs);
    check(
      inputs.length === 1,
      `[Zero runtime imports] ${relPath} must have 0 runtime imports, found inputs: ${inputs.join(', ')}`,
    );
  }

  // entryBodies.tsx must have ZERO runtime catalog imports (only React, icons, and UI primitives).
  const entryBodiesRel = 'src/components/views/entryBodies.tsx';
  const entryBodiesAbs = path.join(repoRoot, entryBodiesRel);
  const entryRes = await esbuild.build({
    entryPoints: [entryBodiesAbs],
    bundle: true,
    write: false,
    metafile: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    jsx: 'automatic',
    external: ['react', 'react/*', 'lucide-react'],
  });
  const entryInputs = Object.keys(entryRes.metafile.inputs);
  const forbiddenCatalogModules = [
    'campaignWalkthrough',
    'chapterMeta',
    'branchesAndJobs',
    'collectiblesAndSim',
    'enemyIntelBestiary',
    'gearMateriaShops',
    'trophiesAndEditions',
    'progressLabels',
    'lib/search',
  ];
  for (const inputPath of entryInputs) {
    const normalized = inputPath.replace(/\\/g, '/');
    for (const forbidden of forbiddenCatalogModules) {
      check(
        !normalized.includes(forbidden),
        `[Zero catalog imports] ${entryBodiesRel} must not import runtime catalog module: ${normalized}`,
      );
    }
  }
  const directEntryKey = entryInputs.find((k) => k.replace(/\\/g, '/').endsWith(entryBodiesRel));
  const directImports = directEntryKey ? entryRes.metafile.inputs[directEntryKey].imports : [];
  for (const imp of directImports) {
    const target = (imp.path || '').replace(/\\/g, '/');
    check(
      !target.includes('src/data/'),
      `[Zero catalog imports] ${entryBodiesRel} directly imports runtime data module: ${target}`,
    );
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
      ENEMY_SKILL_GUIDE,
      INTERMISSION_INTEL_TRAPS,
    } from './src/data/enemyIntelBestiary.ts';
    export {
      BESTIARY_DROP_LOOKUP,
      ELIGOR_DROP_TARGET,
    } from './src/data/bestiaryDropLookup.ts';
    export {
      HARD_MODE_CORE_RULES,
      SP_MANUSCRIPT_BUDGET,
      HARD_MODE_CHAPTER_PLANS,
      COMBAT_SIM_MASTER_LOADOUTS,
      buildHardPlannerSearchEntries,
    } from './src/data/hardModePlanner.ts';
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
      PLATFORM_EDITION_MATRIX,
      INTERGRADE_VS_PS4_DIFFS,
      MASTER_OF_FATE_VS_PLAY_LOG,
    } from './src/data/trophiesAndEditions.ts';
    export { ALL_TRACKABLE_IDS, VALID_WATCHPOINT_IDS } from './src/data/progressIds.ts';
    export { getProgressLabel } from './src/data/progressLabels.ts';
  `);

  const {
    CHAPTER_META,
    CRITICAL_WATCHPOINTS,
    CAMPAIGN_WALKTHROUGH,
    ODD_JOBS,
    BRIDAL_DRESSES,
    CH14_RESOLUTIONS,
    SAM_MADAM_M_DECISIONS,
    HAPPY_TURTLE_FLYERS,
    FORT_CONDOR_OPPONENTS,
    BASE_AND_DLC_MINIGAMES,
    MUSIC_DISCS,
    BATTLE_INTEL_REPORTS,
    WEAPON_MANUSCRIPTS,
    COMBAT_BOUTS,
    ENEMY_INTEL_BESTIARY,
    BESTIARY_DROP_LOOKUP,
    ELIGOR_DROP_TARGET,
    WEAPONS,
    ARMOR,
    ACCESSORIES,
    MATERIA,
    ITEMS,
    SHOPS,
    FF7R_ACHIEVEMENTS,
    ALL_TRACKABLE_IDS,
    VALID_WATCHPOINT_IDS,
    getProgressLabel,
  } = mod;

  // 1. Exact verified counts
  check(CHAPTER_META.length === 20, `CHAPTER_META expected 20, got ${CHAPTER_META.length}`);
  check(
    CRITICAL_WATCHPOINTS.length === 8,
    `CRITICAL_WATCHPOINTS expected 8, got ${CRITICAL_WATCHPOINTS.length}`,
  );
  check(
    CAMPAIGN_WALKTHROUGH.length === 28,
    `CAMPAIGN_WALKTHROUGH expected 28, got ${CAMPAIGN_WALKTHROUGH.length}`,
  );
  check(ODD_JOBS.length === 26, `ODD_JOBS expected 26, got ${ODD_JOBS.length}`);
  check(BRIDAL_DRESSES.length === 9, `BRIDAL_DRESSES expected 9, got ${BRIDAL_DRESSES.length}`);
  check(
    CH14_RESOLUTIONS.length === 3,
    `CH14_RESOLUTIONS expected 3, got ${CH14_RESOLUTIONS.length}`,
  );
  check(
    SAM_MADAM_M_DECISIONS.length === 7,
    `SAM_MADAM_M_DECISIONS expected 7, got ${SAM_MADAM_M_DECISIONS.length}`,
  );
  check(
    HAPPY_TURTLE_FLYERS.length === 6,
    `HAPPY_TURTLE_FLYERS expected 6, got ${HAPPY_TURTLE_FLYERS.length}`,
  );
  check(
    FORT_CONDOR_OPPONENTS.length === 14,
    `FORT_CONDOR_OPPONENTS expected 14, got ${FORT_CONDOR_OPPONENTS.length}`,
  );
  check(
    BASE_AND_DLC_MINIGAMES.length === 9,
    `BASE_AND_DLC_MINIGAMES expected 9, got ${BASE_AND_DLC_MINIGAMES.length}`,
  );
  check(MUSIC_DISCS.length === 31, `MUSIC_DISCS expected 31, got ${MUSIC_DISCS.length}`);
  check(
    BATTLE_INTEL_REPORTS.length === 20,
    `BATTLE_INTEL_REPORTS expected 20, got ${BATTLE_INTEL_REPORTS.length}`,
  );
  check(
    WEAPON_MANUSCRIPTS.length === 70,
    `WEAPON_MANUSCRIPTS expected 70, got ${WEAPON_MANUSCRIPTS.length}`,
  );
  const totalManuscriptBooks = WEAPON_MANUSCRIPTS.reduce((sum, ms) => sum + ms.bookCount, 0);
  check(
    totalManuscriptBooks === 84,
    `WEAPON_MANUSCRIPTS sum(bookCount) expected 84, got ${totalManuscriptBooks}`,
  );
  check(COMBAT_BOUTS.length === 29, `COMBAT_BOUTS expected 29, got ${COMBAT_BOUTS.length}`);

  const baseBestiary = ENEMY_INTEL_BESTIARY.filter((e) => e.campaign === 'Base');
  const dlcBestiary = ENEMY_INTEL_BESTIARY.filter((e) => e.campaign === 'INTERmission');
  check(
    ENEMY_INTEL_BESTIARY.length === 163 && baseBestiary.length === 115 && dlcBestiary.length === 48,
    `ENEMY_INTEL_BESTIARY expected 163 (115 Base + 48 INTERmission), got ${ENEMY_INTEL_BESTIARY.length} (${baseBestiary.length} Base + ${dlcBestiary.length} INTERmission)`,
  );

  const baseWeapons = WEAPONS.filter((w) => w.campaign === 'Base');
  const dlcWeapons = WEAPONS.filter((w) => w.campaign === 'INTERmission');
  check(
    WEAPONS.length === 31 && baseWeapons.length === 24 && dlcWeapons.length === 7,
    `WEAPONS expected 31 (24 Base + 7 INTERmission), got ${WEAPONS.length} (${baseWeapons.length} Base + ${dlcWeapons.length} INTERmission)`,
  );
  check(ARMOR.length === 28, `ARMOR expected 28, got ${ARMOR.length}`);
  check(ACCESSORIES.length === 37, `ACCESSORIES expected 37, got ${ACCESSORIES.length}`);
  check(MATERIA.length === 54, `MATERIA expected 54, got ${MATERIA.length}`);
  check(ITEMS.length >= 30, `ITEMS expected >= 30, got ${ITEMS.length}`);
  check(SHOPS.length >= 15, `SHOPS expected >= 15, got ${SHOPS.length}`);

  const baseAch = FF7R_ACHIEVEMENTS.filter((a) => a.campaign === 'Base');
  const dlcAch = FF7R_ACHIEVEMENTS.filter((a) => a.campaign === 'INTERmission');
  check(
    FF7R_ACHIEVEMENTS.length === 63 && baseAch.length === 54 && dlcAch.length === 9,
    `FF7R_ACHIEVEMENTS expected 63 (54 Base + 9 INTERmission), got ${FF7R_ACHIEVEMENTS.length} (${baseAch.length} Base + ${dlcAch.length} INTERmission)`,
  );

  // 2. 100% unique IDs across every catalog + exact set parity with ALL_TRACKABLE_IDS (486) & VALID_WATCHPOINT_IDS (8)
  const globalIds = new Map();
  const watchpointIds = checkUniqueIds('CRITICAL_WATCHPOINTS', CRITICAL_WATCHPOINTS, globalIds);
  const stepIds = checkUniqueIds('CAMPAIGN_WALKTHROUGH', CAMPAIGN_WALKTHROUGH, globalIds);
  const jobIds = checkUniqueIds('ODD_JOBS', ODD_JOBS, globalIds);
  const dressIds = checkUniqueIds('BRIDAL_DRESSES', BRIDAL_DRESSES, globalIds);
  const resIds = checkUniqueIds('CH14_RESOLUTIONS', CH14_RESOLUTIONS, globalIds);
  checkUniqueIds('SAM_MADAM_M_DECISIONS', SAM_MADAM_M_DECISIONS, globalIds);
  const flyerIds = checkUniqueIds('HAPPY_TURTLE_FLYERS', HAPPY_TURTLE_FLYERS, globalIds);
  const fcIds = checkUniqueIds('FORT_CONDOR_OPPONENTS', FORT_CONDOR_OPPONENTS, globalIds);
  checkUniqueIds('BASE_AND_DLC_MINIGAMES', BASE_AND_DLC_MINIGAMES, globalIds);
  const discIds = checkUniqueIds('MUSIC_DISCS', MUSIC_DISCS, globalIds);
  const intelIds = checkUniqueIds('BATTLE_INTEL_REPORTS', BATTLE_INTEL_REPORTS, globalIds);
  const msIds = checkUniqueIds('WEAPON_MANUSCRIPTS', WEAPON_MANUSCRIPTS, globalIds);
  const simIds = checkUniqueIds('COMBAT_BOUTS', COMBAT_BOUTS, globalIds);
  const bestiaryIds = checkUniqueIds('ENEMY_INTEL_BESTIARY', ENEMY_INTEL_BESTIARY, globalIds);
  const weaponIds = checkUniqueIds('WEAPONS', WEAPONS, globalIds);
  checkUniqueIds('ARMOR', ARMOR, globalIds);
  checkUniqueIds('ACCESSORIES', ACCESSORIES, globalIds);
  checkUniqueIds('MATERIA', MATERIA, globalIds);
  checkUniqueIds('ITEMS', ITEMS, globalIds);
  const shopIds = checkUniqueIds('SHOPS', SHOPS, globalIds);
  const achIds = checkUniqueIds('FF7R_ACHIEVEMENTS', FF7R_ACHIEVEMENTS, globalIds);

  const trackableWeapons = WEAPONS.filter((w) => w.trackableForWeaponsExpert);
  check(
    trackableWeapons.length === 24,
    `Trackable base weapons expected 24, got ${trackableWeapons.length}`,
  );
  const catalogTrackableIds = [
    ...stepIds,
    ...jobIds,
    ...dressIds,
    ...resIds,
    ...flyerIds,
    ...fcIds,
    ...discIds,
    ...intelIds,
    ...msIds,
    ...simIds,
    ...trackableWeapons.map((w) => w.id),
    ...bestiaryIds,
    ...achIds,
  ];
  check(
    ALL_TRACKABLE_IDS.length === 486,
    `ALL_TRACKABLE_IDS expected 486, got ${ALL_TRACKABLE_IDS.length}`,
  );
  checkSetParity('ALL_TRACKABLE_IDS', catalogTrackableIds, ALL_TRACKABLE_IDS);

  check(
    VALID_WATCHPOINT_IDS.length === 8,
    `VALID_WATCHPOINT_IDS expected 8, got ${VALID_WATCHPOINT_IDS.length}`,
  );
  checkSetParity('VALID_WATCHPOINT_IDS', [...watchpointIds], VALID_WATCHPOINT_IDS);

  // 3. 100% progressLabels.ts coverage for all 486 IDs (no raw ID fallbacks)
  for (const id of ALL_TRACKABLE_IDS) {
    const fullLabel = getProgressLabel(id, false);
    const safeLabel = getProgressLabel(id, true);
    check(
      typeof fullLabel === 'string' && fullLabel.trim().length > 0 && fullLabel !== id,
      `[progressLabels] Missing full label for ${id}`,
    );
    check(
      typeof safeLabel === 'string' && safeLabel.trim().length > 0 && safeLabel !== id,
      `[progressLabels] Missing spoiler-safe label for ${id}`,
    );
  }

  // 4. 100% inline walkthrough coverage across CAMPAIGN_WALKTHROUGH
  const walkthroughLinks = [
    { field: 'linkedJobIds', targetIds: jobIds, requireAll: true },
    { field: 'linkedDressIds', targetIds: dressIds, requireAll: true },
    { field: 'linkedResolutionIds', targetIds: resIds, requireAll: true },
    { field: 'linkedFlyerIds', targetIds: flyerIds, requireAll: true },
    { field: 'linkedFortCondorIds', targetIds: fcIds, requireAll: true },
    { field: 'linkedDiscIds', targetIds: discIds, requireAll: true },
    { field: 'linkedIntelIds', targetIds: intelIds, requireAll: true },
    { field: 'linkedManuscriptIds', targetIds: msIds, requireAll: true },
    { field: 'linkedSimIds', targetIds: simIds, requireAll: true },
    { field: 'linkedWeaponIds', targetIds: weaponIds, requireAll: true },
    { field: 'linkedShopIds', targetIds: shopIds, requireAll: true },
    { field: 'linkedBestiaryIds', targetIds: bestiaryIds, requireAll: true },
    { field: 'linkedAchievementIds', targetIds: achIds, requireAll: true },
  ];

  for (const { field, targetIds, requiredSubset, requireAll } of walkthroughLinks) {
    const seen = new Set();
    for (const step of CAMPAIGN_WALKTHROUGH) {
      const refs = step[field] ?? [];
      for (const refId of refs) {
        check(
          targetIds.has(refId),
          `[Walkthrough ${step.id}.${field}] Dangling reference: ${refId}`,
        );
        seen.add(refId);
      }
    }
    const mustCover = requireAll ? targetIds : requiredSubset;
    if (mustCover) {
      const uncovered = [...mustCover].filter((id) => !seen.has(id));
      check(
        uncovered.length === 0,
        `[Walkthrough ${field}] Uncovered IDs (${uncovered.length}): ${uncovered.slice(0, 12).join(', ')}`,
      );
    }
  }

  // 5. Every ITEMS[].bestiarySources name matches an exact ENEMY_INTEL_BESTIARY[].name
  //    AND BESTIARY_DROP_LOOKUP covers 100% of ITEMS[].bestiarySources + 'Eligor' verbatim
  const exactEnemyNames = new Set(ENEMY_INTEL_BESTIARY.map((e) => e.name));
  const bestiaryById = new Map(ENEMY_INTEL_BESTIARY.map((e) => [e.id, e]));
  const primaryEnemyByName = new Map();
  for (const enemy of ENEMY_INTEL_BESTIARY) {
    if (!primaryEnemyByName.has(enemy.name)) {
      primaryEnemyByName.set(enemy.name, enemy);
    }
  }

  const requiredDropNames = new Set(['Eligor']);
  for (const item of ITEMS) {
    for (const sourceName of item.bestiarySources ?? []) {
      check(
        exactEnemyNames.has(sourceName),
        `[ITEMS ${item.id} (${item.name})] bestiarySources name "${sourceName}" not found verbatim in ENEMY_INTEL_BESTIARY`,
      );
      requiredDropNames.add(sourceName);
    }
  }

  checkSetParity(
    'BESTIARY_DROP_LOOKUP',
    Object.keys(BESTIARY_DROP_LOOKUP),
    [...requiredDropNames],
  );

  const eligorBestiary = bestiaryById.get('ei-095');
  check(
    Boolean(
      eligorBestiary &&
        ELIGOR_DROP_TARGET.id === eligorBestiary.id &&
        ELIGOR_DROP_TARGET.name === eligorBestiary.name &&
        ELIGOR_DROP_TARGET.campaign === eligorBestiary.campaign &&
        (ELIGOR_DROP_TARGET.spoilerSafeName ?? undefined) ===
          (eligorBestiary.spoilerSafeName ?? undefined),
    ),
    '[BESTIARY_DROP_LOOKUP] ELIGOR_DROP_TARGET does not match ENEMY_INTEL_BESTIARY ei-095 verbatim',
  );

  for (const [key, target] of Object.entries(BESTIARY_DROP_LOOKUP)) {
    const enemy = bestiaryById.get(target.id);
    const primary = primaryEnemyByName.get(key);
    check(
      Boolean(enemy),
      `[BESTIARY_DROP_LOOKUP] Entry "${key}" references unknown bestiary id "${target.id}"`,
    );
    if (enemy) {
      check(
        target.name === key &&
          target.name === enemy.name &&
          target.campaign === enemy.campaign &&
          (target.spoilerSafeName ?? undefined) === (enemy.spoilerSafeName ?? undefined),
        `[BESTIARY_DROP_LOOKUP] Entry "${key}" does not match ENEMY_INTEL_BESTIARY ${enemy.id} verbatim`,
      );
    }
    if (primary) {
      check(
        target.id === primary.id,
        `[BESTIARY_DROP_LOOKUP] Entry "${key}" maps to ${target.id}, expected primary ${primary.id}`,
      );
    }
  }

  // 6. Zero placeholder shop pricing (catalog SHOPS + inline walkthrough shops)
  const placeholderPriceRe = /\b(?:varies|standard\s+rate|tbd|todo|lorem)\b/i;
  const trackableIdSet = new Set(ALL_TRACKABLE_IDS);
  const seenLocalPickupIds = new Set();
  for (const step of CAMPAIGN_WALKTHROUGH) {
    for (const qc of step.bossQuickCards ?? []) {
      if (qc.enemyIntelId) {
        check(
          bestiaryIds.has(qc.enemyIntelId),
          `[Walkthrough ${step.id}.bossQuickCards[${qc.id}]] Unknown enemyIntelId: ${qc.enemyIntelId}`,
        );
      }
    }
    for (const inlineShop of step.inlineShops ?? []) {
      check(
        shopIds.has(inlineShop.shopId),
        `[Walkthrough ${step.id}.inlineShops] Unknown shopId: ${inlineShop.shopId}`,
      );
      check(
        inlineShop.recommendedBuys.length > 0,
        `[Walkthrough ${step.id}.inlineShops[${inlineShop.shopId}]] Empty recommendedBuys`,
      );
      for (const buy of inlineShop.recommendedBuys) {
        check(
          typeof buy.price === 'string' && buy.price.trim().length > 0 && !placeholderPriceRe.test(buy.price),
          `[Walkthrough ${step.id}.inlineShops] Invalid/placeholder price "${buy.price}" on "${buy.item}"`,
        );
      }
    }
    if (step.preCutoffGate) {
      check(
        step.preCutoffGate.checks.length > 0,
        `[Walkthrough ${step.id}.preCutoffGate] Must contain at least one checkable item`,
      );
      for (const item of step.preCutoffGate.checks) {
        if (item.kind === 'runChoice') {
          const choices = new Set(item.options.map((option) => option.id));
          check(
            choices.size > 0 && choices.size === item.options.length,
            `[Walkthrough ${step.id}.preCutoffGate.${item.id}] Expected distinct current-run choices`,
          );
          continue;
        }
        check(
          item.targetIds.length > 0,
          `[Walkthrough ${step.id}.preCutoffGate.${item.id}] Empty targetIds`,
        );
        if (item.kind === 'localPickup') {
          check(
            item.targetIds.length === 1 && /^pickup-[a-z0-9][a-z0-9-]{0,40}$/.test(item.targetIds[0]),
            `[Walkthrough ${step.id}.preCutoffGate.${item.id}] Invalid localPickup ID: ${item.targetIds.join(',')}`,
          );
          if (item.alreadyAcquiredId !== undefined) {
            check(
              trackableIdSet.has(item.alreadyAcquiredId),
              `[Walkthrough ${step.id}.preCutoffGate.${item.id}] Non-trackable alreadyAcquiredId: ${item.alreadyAcquiredId}`,
            );
          }
          check(
            !seenLocalPickupIds.has(item.targetIds[0]),
            `[Walkthrough ${step.id}.preCutoffGate.${item.id}] Duplicate localPickup ID: ${item.targetIds[0]}`,
          );
          seenLocalPickupIds.add(item.targetIds[0]);
        } else {
          for (const targetId of item.targetIds) {
            check(
              trackableIdSet.has(targetId),
              `[Walkthrough ${step.id}.preCutoffGate.${item.id}] Non-trackable targetId: ${targetId}`,
            );
          }
        }
      }
    }
  }
  for (const shop of SHOPS) {
    check(shop.stock.length > 0, `[SHOPS ${shop.id}] Empty stock array`);
    for (const stockRow of shop.stock) {
      check(
        typeof stockRow.price === 'string' && stockRow.price.trim().length > 0,
        `[SHOPS ${shop.id}] Missing price on item "${stockRow.item}"`,
      );
      check(
        !placeholderPriceRe.test(stockRow.price),
        `[SHOPS ${shop.id}] Placeholder price "${stockRow.price}" on "${stockRow.item}"`,
      );
      check(
        !placeholderPriceRe.test(stockRow.notes ?? ''),
        `[SHOPS ${shop.id}] Placeholder note "${stockRow.notes}" on "${stockRow.item}"`,
      );
    }
  }

  // 7. Static source audit over src/ and public/
  const publicDir = path.join(repoRoot, 'public');
  const allSrcFiles = [
    ...walkFiles(srcDir, ['.ts', '.tsx', '.css']),
    ...(fs.existsSync(publicDir) ? walkFiles(publicDir, ['.js', '.html', '.svg']) : []),
  ];
  for (const file of allSrcFiles) {
    const rel = path.relative(repoRoot, file).replace(/\\/g, '/');
    const raw = fs.readFileSync(file, 'utf8');
    const isCss = file.endsWith('.css');
    const codeOnly = stripComments(raw, isCss);

    check(!/\bAIza/.test(raw), `[Static audit] Hardcoded Google API key prefix "AIza" in ${rel}`);
    check(
      !/backdrop-blur|backdrop-filter/.test(codeOnly),
      `[Static audit] Forbidden backdrop-blur / backdrop-filter in ${rel}`,
    );

    if (!isCss) {
      check(!/\bstyle\s*=/.test(codeOnly), `[Static audit] Forbidden inline style= in ${rel}`);
      check(!/\.style(?:\?\.|\.|\[|\s*=)/.test(codeOnly), `[Static audit] Forbidden DOM .style mutation in ${rel}`);
      check(!/setAttribute(?:NS)?\s*\(\s*(?:[^,]+,\s*)?['"`]style['"`]/i.test(codeOnly), `[Static audit] Forbidden setAttribute('style') in ${rel}`);
      check(
        !/dangerouslySetInnerHTML/.test(codeOnly),
        `[Static audit] Forbidden dangerouslySetInnerHTML in ${rel}`,
      );
      check(!/\b(?:innerHTML|outerHTML)\b/.test(codeOnly), `[Static audit] Forbidden innerHTML/outerHTML in ${rel}`);
      check(!/\binsertAdjacentHTML\s*\(/.test(codeOnly), `[Static audit] Forbidden insertAdjacentHTML in ${rel}`);
      check(!/\bdocument\.write\s*\(/.test(codeOnly), `[Static audit] Forbidden document.write in ${rel}`);
      check(!/\beval\s*\(|\bnew\s+Function\s*\(/.test(codeOnly), `[Static audit] Forbidden eval/Function in ${rel}`);
      check(!/javascript\s*:/i.test(codeOnly), `[Static audit] Forbidden javascript: URL in ${rel}`);
    }
  }

  // Zero banned developer jargon in src/data/* (preserving canonical FFVII enemy "Slug-Ray")
  const bannedJargonPatterns = [
    /\b(?:DOM|ARIA|UID)\b/,
    /\b(?:Vite|Firebase|Firestore|localStorage|schema|regex|sync\s+engine)\b/i,
    /\bslug\b(?!-ray)/i,
  ];
  const dataStrings = collectStrings([
    CHAPTER_META,
    CRITICAL_WATCHPOINTS,
    CAMPAIGN_WALKTHROUGH,
    ODD_JOBS,
    BRIDAL_DRESSES,
    CH14_RESOLUTIONS,
    SAM_MADAM_M_DECISIONS,
    mod.SAM_MADAM_M_RECIPES,
    HAPPY_TURTLE_FLYERS,
    FORT_CONDOR_OPPONENTS,
    BASE_AND_DLC_MINIGAMES,
    MUSIC_DISCS,
    BATTLE_INTEL_REPORTS,
    WEAPON_MANUSCRIPTS,
    COMBAT_BOUTS,
    ENEMY_INTEL_BESTIARY,
    mod.ENEMY_SKILL_GUIDE,
    mod.INTERMISSION_INTEL_TRAPS,
    WEAPONS,
    ARMOR,
    ACCESSORIES,
    MATERIA,
    ITEMS,
    SHOPS,
    FF7R_ACHIEVEMENTS,
    mod.PLATFORM_EDITION_MATRIX,
    mod.INTERGRADE_VS_PS4_DIFFS,
    mod.MASTER_OF_FATE_VS_PLAY_LOG,
    mod.HARD_MODE_CORE_RULES,
    mod.SP_MANUSCRIPT_BUDGET,
    mod.HARD_MODE_CHAPTER_PLANS,
    mod.COMBAT_SIM_MASTER_LOADOUTS,
    mod.buildHardPlannerSearchEntries(),
  ]);
  for (const str of dataStrings) {
    for (const pattern of bannedJargonPatterns) {
      const match = str.match(pattern);
      if (match) {
        failures.push(`[Data jargon] Banned developer term "${match[0]}" found in data text: "${str.slice(0, 120)}"`);
      }
    }
  }

  // 8. Zero runtime imports in progressIds.ts, chapterMeta.ts, bestiaryDropLookup.ts, hardModePlanner.ts, and entryBodies.tsx
  await checkZeroRuntimeImports();

  // 9. Post-build dist check (strict CSP, 404.html parity, lazy chunk emission & cold-load isolation)
  const distDir = path.join(repoRoot, 'dist');
  const distIndex = path.join(distDir, 'index.html');
  const dist404 = path.join(distDir, '404.html');
  if (requireDist && !fs.existsSync(distIndex)) {
    failures.push('[Dist audit] --dist passed but dist/index.html is missing');
  }
  if (fs.existsSync(distIndex)) {
    const idxBuf = fs.readFileSync(distIndex);
    const idxHtml = idxBuf.toString('utf8');
    check(
      fs.existsSync(dist404) && idxBuf.equals(fs.readFileSync(dist404)),
      '[Dist audit] dist/404.html missing or not byte-identical to dist/index.html',
    );
    check(!/<style\b/i.test(idxHtml), '[Dist audit] Inline <style> tag in dist/index.html');
    check(!/\bstyle\s*=/i.test(idxHtml), '[Dist audit] Inline style= in dist/index.html');
    const cspMatch = idxHtml.match(
      /<meta\b[^>]*http-equiv=["']Content-Security-Policy["'][^>]*content="([^"]+)"[^>]*>/i,
    );
    check(Boolean(cspMatch), '[Dist audit] Missing CSP meta in dist/index.html');
    if (cspMatch) {
      const csp = cspMatch[1];
      check(
        !csp.includes('__CSP__') && !/unsafe-inline|unsafe-eval/i.test(csp),
        `[Dist audit] Unsafe CSP in dist/index.html: ${csp}`,
      );
      check(csp.includes("default-src 'self'"), '[Dist audit] Missing default-src self in CSP');
      check(csp.includes("script-src 'self'"), '[Dist audit] Missing script-src self in CSP');
      check(csp.includes("style-src 'self'"), '[Dist audit] Missing strict style-src in CSP');
      check(csp.includes("font-src 'self'"), '[Dist audit] Missing strict font-src in CSP');
      check(csp.includes("worker-src 'none'"), '[Dist audit] Missing worker-src none in CSP');
      check(csp.includes("object-src 'none'"), '[Dist audit] Missing object-src none in CSP');
      check(csp.includes("base-uri 'self'"), '[Dist audit] Missing base-uri self in CSP');
      check(csp.includes("form-action 'self'"), '[Dist audit] Missing form-action self in CSP');
    }
    const htmlRefs = [
      ...Array.from(idxHtml.matchAll(/<script\b[^>]*type=["']module["'][^>]*src=["']([^"']+)["'][^>]*>/gi)).map((m) => m[1]),
      ...Array.from(idxHtml.matchAll(/<link\b[^>]*rel=["']modulepreload["'][^>]*href=["']([^"']+)["'][^>]*>/gi)).map((m) => m[1]),
    ];
    for (const ref of htmlRefs) {
      check(
        !/hard-mode-planner|firebase/i.test(ref),
        `[Dist audit] Cold-load HTML references lazy chunk: ${ref}`,
      );
    }
    const assetsDir = path.join(distDir, 'assets');
    if (fs.existsSync(assetsDir)) {
      const assets = fs.readdirSync(assetsDir);
      check(
        assets.some((f) => f.startsWith('hard-mode-planner-') && f.endsWith('.js')),
        '[Dist audit] Missing isolated hard-mode-planner-*.js chunk in dist/assets/',
      );
      const coldChunks = new Set(
        htmlRefs.map((r) => path.basename(r.split('?')[0])).filter((f) => f.endsWith('.js')),
      );
      for (const chunk of coldChunks) {
        const fp = path.join(assetsDir, chunk);
        if (!fs.existsSync(fp)) continue;
        const parseRes = await esbuild.build({
          entryPoints: [fp],
          bundle: false,
          write: false,
          metafile: true,
          format: 'esm',
        });
        const metaKey = Object.keys(parseRes.metafile.inputs)[0];
        const imps = metaKey ? parseRes.metafile.inputs[metaKey].imports : [];
        for (const imp of imps) {
          if (imp.kind !== 'import-statement' && imp.kind !== 'export-from-statement') continue;
          const depBase = path.basename(imp.path);
          check(
            !/^(hard-mode-planner|firebase)-/.test(depBase),
            `[Dist audit] Cold-load chunk ${chunk} statically imports/re-exports lazy chunk ${depBase}`,
          );
          if (depBase.endsWith('.js')) coldChunks.add(depBase);
        }
      }
    }
  }

  if (failures.length > 0) {
    console.error(`audit-data FAILED (${failures.length} issue${failures.length === 1 ? '' : 's'}):`);
    for (const msg of failures) {
      console.error(`  - ${msg}`);
    }
    process.exit(1);
  }

  console.log(
    `audit-data PASSED: 20 chapters, 28 steps, 486 trackable IDs (100% progressLabels + 100% walkthrough inline links), 163 bestiary, 70 manuscripts (84 books), 63 trophies, static CSP/security/jargon checks clean.`,
  );
}

main().catch((err) => {
  console.error('audit-data crashed:', err);
  process.exit(1);
});
