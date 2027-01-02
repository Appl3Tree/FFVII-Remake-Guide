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

async function bundleSearchModule() {
  const result = await esbuild.build({
    entryPoints: [path.join(repoRoot, 'src/lib/search.ts')],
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

const SPOILER_TERMS = [
  { term: 'Sephiroth', pattern: /\bSephiroth\b/i },
  { term: 'Weiss', pattern: /\bWeiss\b/i },
  { term: 'Whisper Harbinger', pattern: /\bWhisper\s+Harbinger\b/i },
  { term: 'Harbinger', pattern: /\bHarbinger\b/i },
  { term: 'Jenova Dreamweaver', pattern: /\bJenova\s+Dreamweaver\b/i },
  { term: 'Rufus', pattern: /\bRufus\b/i },
  { term: 'Darkstar', pattern: /\bDarkstar\b/i },
  { term: 'Immaculate', pattern: /\bImmaculate\b/i },
  { term: 'Edge of Creation', pattern: /\bEdge\s+of\s+Creation\b/i },
  { term: 'Nero', pattern: /\bNero\b/i },
  { term: 'Crimson Mare', pattern: /\bCrimson\s+Mare\b/i },
  { term: 'Pride and Joy', pattern: /\bPride\s+and\s+Joy\b/i },
];

const EXTRA_SAFE_INDEX_LEAK_PATTERNS = [
  { term: 'Rubrum', pattern: /\bRubrum\b/i },
  { term: 'Zack', pattern: /\bZack\b/i },
  { term: 'Viridi', pattern: /\bViridi\b/i },
  { term: 'Croceo', pattern: /\bCroceo\b/i },
  { term: 'Azul', pattern: /\bAzul\b/i },
  { term: 'Rosso', pattern: /\bRosso\b/i },
  { term: 'Scarlet (non-Theme)', pattern: /\bScarlet(?!['’]s\s+Theme)\b/i },
];

const KEY_PLAYER_QUERIES = [
  {
    query: 'Eligor',
    validate: (items) => items[0]?.id === 'ei-095' && items[0]?.kind === 'Enemy Intel',
    expectDesc: 'top hit ei-095 (Eligor)',
  },
  {
    query: 'Bladed Staff',
    validate: (items) => items[0]?.id === 'wpn-23' && items[0]?.kind === 'Weapon',
    expectDesc: 'top hit wpn-23 (Bladed Staff)',
  },
  {
    query: 'Magnify',
    validate: (items) => items[0]?.kind === 'Materia' && items[0]?.title === 'Magnify',
    expectDesc: 'top hit Materia "Magnify"',
  },
  {
    query: 'Fort Condor',
    validate: (items) =>
      items.slice(0, 5).some((it) => it.kind === 'Minigame' || it.kind === 'Fort Condor'),
    expectDesc: 'top 5 include Fort Condor minigame / opponents',
  },
  {
    query: 'Gotterdammerung',
    validate: (items) =>
      items[0]?.kind === 'Accessory' && items[0]?.title === 'Götterdämmerung',
    expectDesc: 'top hit Accessory "Götterdämmerung" via diacritic folding',
  },
  {
    query: 'Hell House',
    validate: (items) => items[0]?.id === 'ei-090' && items[0]?.kind === 'Enemy Intel',
    expectDesc: 'top hit ei-090 (Hell House)',
  },
  {
    query: 'Chocobo Sam',
    validate: (items) =>
      items
        .slice(0, 5)
        .some((it) => it.id === 'dress-08' || it.id === 'job-14' || it.id === 'job-15'),
    expectDesc: 'top 5 include Chocobo Sam dress / exclusive Odd Jobs',
  },
  {
    query: 'Cacstar',
    validate: (items) => items[0]?.kind === 'Weapon' && items[0]?.title === 'Cacstar',
    expectDesc: 'top hit Weapon "Cacstar"',
  },
  {
    query: 'Happy Turtle',
    validate: (items) =>
      items.slice(0, 6).some((it) => it.kind === 'Happy Turtle Flyer'),
    expectDesc: 'top hits include Happy Turtle Flyers',
  },
  {
    query: 'Top Secrets',
    validate: (items) =>
      items.slice(0, 5).some((it) => it.id === 'sim-25' && it.kind === 'Combat Bout'),
    expectDesc: 'top 5 include sim-25 (Top Secrets)',
  },
  {
    query: 'Biker Boy',
    validate: (items) =>
      items[0]?.id === 'ach-29' && items[0]?.kind === 'Trophy / Achievement',
    expectDesc: 'top hit ach-29 (Biker Boy)',
  },
  {
    query: 'Divine Gratitude',
    validate: (items) =>
      items[0]?.id === 'ach-43' && items[0]?.kind === 'Trophy / Achievement',
    expectDesc: 'top hit ach-43 (Divine Gratitude)',
  },
  {
    query: "Scarlet's Theme",
    validate: (items) => items[0]?.id === 'disc-31' && items[0]?.kind === 'Music Disc',
    expectDesc: "top hit disc-31 (#31 Scarlet's Theme)",
  },
  {
    query: 'Mako Shards',
    validate: (items) =>
      items.slice(0, 5).some((it) => it.id === 'hm-rules' && it.kind === 'Hard Mode Plan'),
    expectDesc: 'top 5 include hm-rules (Hard Mode MP Conservation Rules)',
  },
  {
    query: 'Grungy Bandit',
    validate: (items) =>
      items.slice(0, 6).some((it) => it.id === 'ms-08' || it.id === 'hm-ch-09' || it.id === 'hm-sp-budget'),
    expectDesc: 'top 6 include Ch. 9 Madam M Grungy Bandit manuscript entries',
  },
  {
    query: 'Debilitation',
    validate: (items) =>
      items.slice(0, 5).some((it) => it.id === 'hm-sim-secret-vr' || it.id === 'sim-26'),
    expectDesc: 'top 5 include Debilitation stance entry (hm-sim-secret-vr / sim-26)',
  },
  {
    query: 'Firebird Armlet',
    validate: (items) =>
      items.slice(0, 6).some((it) => it.id === 'hm-sim-dlc-top-secrets' || it.kind === 'Armor'),
    expectDesc: 'top 6 include Firebird Armlet armor or INTERmission Top Secrets loadout',
  },
];

async function main() {
  const { getSearchIndex, runSearchWithTotal } = await bundleSearchModule();

  const safeIndex = getSearchIndex(true);
  const fullIndex = getSearchIndex(false);

  // 1. Index counts & uniqueness
  check(
    safeIndex.length >= 600,
    `getSearchIndex(true).length expected >= 600, got ${safeIndex.length}`,
  );
  check(
    fullIndex.length === safeIndex.length,
    `getSearchIndex(false).length (${fullIndex.length}) !== getSearchIndex(true).length (${safeIndex.length})`,
  );

  const uniqueSafeIds = new Set(safeIndex.map((item) => item.id));
  check(
    uniqueSafeIds.size === safeIndex.length,
    `Duplicate IDs in search index (${uniqueSafeIds.size} unique of ${safeIndex.length})`,
  );

  // Empty query returns all 20 Chapter quick jumps targeting walkthrough
  const emptyResult = runSearchWithTotal(safeIndex, '');
  check(
    emptyResult.total === 20 &&
      emptyResult.items.length === 20 &&
      emptyResult.items.every((it) => it.kind === 'Chapter' && it.targetView === 'walkthrough'),
    `Empty query expected 20 Chapter walkthrough jumps, got ${emptyResult.items.length} (total=${emptyResult.total})`,
  );

  // 2. Zero unredacted spoiler leaks in spoilerSafe=true index (including id / targetAnchorId) AND spoiler search isolation
  for (const item of safeIndex) {
    for (const field of ['id', 'targetAnchorId', 'title', 'subtitle', 'keywords']) {
      if (!item[field]) continue;
      const value = item[field];
      for (const { term, pattern } of [...SPOILER_TERMS, ...EXTRA_SAFE_INDEX_LEAK_PATTERNS]) {
        if (pattern.test(value)) {
          failures.push(
            `[Spoiler leak] Unredacted "${term}" in safeIndex item ${item.id}.${field}: "${value.slice(0, 120)}"`,
          );
        }
      }
    }
  }

  for (const { term } of SPOILER_TERMS) {
    const safeRes = runSearchWithTotal(safeIndex, term);
    const fullRes = runSearchWithTotal(fullIndex, term);
    check(
      safeRes.total === 0 && safeRes.items.length === 0,
      `Spoiler-safe search for "${term}" expected 0 matches, got ${safeRes.total} (first: ${safeRes.items[0]?.id ?? 'none'})`,
    );
    check(
      fullRes.total >= 1 && fullRes.items.length >= 1,
      `Full search (spoilerSafe=false) for "${term}" expected >= 1 match, got ${fullRes.total}`,
    );
  }

  // "Scarlet" in spoilerSafe=true may match ONLY Base Ch. 16 "Scarlet's Theme" (disc-31 / step-20),
  // NEVER INTERmission Ch. 2 spoilers (ei-dlc-40, step-27, etc.)
  const safeScarlet = runSearchWithTotal(safeIndex, 'Scarlet', 50);
  check(
    safeScarlet.total >= 1 &&
      safeScarlet.items.some((it) => it.id === 'disc-31') &&
      safeScarlet.items.every(
        (it) =>
          !it.id.startsWith('ei-dlc-') &&
          it.id !== 'step-27' &&
          it.targetChapter !== 20 &&
          !/INTERmission/i.test(it.subtitle),
      ),
    `Spoiler-safe search for "Scarlet" must return only Base "Scarlet's Theme" hits without INTERmission Ch. 2 spoilers, got: ${safeScarlet.items.map((it) => it.id).join(', ')}`,
  );
  const fullScarlet = runSearchWithTotal(fullIndex, 'Scarlet', 50);
  check(
    fullScarlet.items.some((it) => it.id === 'ei-dlc-40'),
    'Full search (spoilerSafe=false) for "Scarlet" expected to include ei-dlc-40',
  );

  // 3. Key player queries work cleanly under BOTH spoiler modes
  for (const { query, validate, expectDesc } of KEY_PLAYER_QUERIES) {
    for (const [modeLabel, idx] of [
      ['spoilerSafe=true', safeIndex],
      ['spoilerSafe=false', fullIndex],
    ]) {
      const res = runSearchWithTotal(idx, query, 10);
      check(
        res.total >= 1 && validate(res.items),
        `Query "${query}" (${modeLabel}) expected ${expectDesc}, got top hits: ${res.items
          .slice(0, 3)
          .map((it) => `${it.id}[${it.kind}]:${it.title}`)
          .join(' | ')}`,
      );
    }
  }

  if (failures.length > 0) {
    console.error(`audit-search FAILED (${failures.length} issue${failures.length === 1 ? '' : 's'}):`);
    for (const msg of failures) {
      console.error(`  - ${msg}`);
    }
    process.exit(1);
  }

  console.log(
    `audit-search PASSED: ${safeIndex.length} indexed records, 0 spoiler leaks across all ${SPOILER_TERMS.length} banned terms (+ Scarlet's Theme isolation), all ${KEY_PLAYER_QUERIES.length} key queries verified in both spoiler modes.`,
  );
}

main().catch((err) => {
  console.error('audit-search crashed:', err);
  process.exit(1);
});
