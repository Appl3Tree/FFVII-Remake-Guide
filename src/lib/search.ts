import {
  BASE_AND_DLC_MINIGAMES,
  BRIDAL_DRESSES,
  CH14_RESOLUTIONS,
  FORT_CONDOR_OPPONENTS,
  HAPPY_TURTLE_FLYERS,
  ODD_JOBS,
} from '../data/branchesAndJobs';
import { CAMPAIGN_WALKTHROUGH } from '../data/campaignWalkthrough';
import { CHAPTER_META } from '../data/chapterMeta';
import {
  BATTLE_INTEL_REPORTS,
  COMBAT_BOUTS,
  MUSIC_DISCS,
  WEAPON_MANUSCRIPTS,
} from '../data/collectiblesAndSim';
import { ENEMY_INTEL_BESTIARY } from '../data/enemyIntelBestiary';
import { ACCESSORIES, ARMOR, ITEMS, MATERIA, SHOPS, WEAPONS } from '../data/gearMateriaShops';
import { buildHardPlannerSearchEntries } from '../data/hardModePlanner';
import { FF7R_ACHIEVEMENTS } from '../data/trophiesAndEditions';
import type { SearchResultItem } from '../types/guide';
import { cleanSpoilerText, formatLoadoutSearchText, safeTitle } from './spoiler';
import { foldSearch, tokenizeQuery } from './textSearch';

interface FoldedSearchFields {
  title: string;
  subtitle: string;
  kind: string;
  keywords: string;
  haystack: string;
}

const foldedCache = new WeakMap<SearchResultItem, FoldedSearchFields>();

let cachedSafeIndex: SearchResultItem[] | null = null;
let cachedFullIndex: SearchResultItem[] | null = null;

function getFoldedFields(item: SearchResultItem): FoldedSearchFields {
  const existing = foldedCache.get(item);
  if (existing) return existing;

  const title = foldSearch(item.title);
  const subtitle = foldSearch(item.subtitle);
  const kind = foldSearch(item.kind);
  const keywords = foldSearch(item.keywords);
  const entry: FoldedSearchFields = {
    title,
    subtitle,
    kind,
    keywords,
    haystack: `${title} ${kind} ${subtitle} ${keywords}`,
  };
  foldedCache.set(item, entry);
  return entry;
}

function hasWordBoundaryMatch(text: string, needle: string): boolean {
  let idx = text.indexOf(needle);
  while (idx !== -1) {
    const prev = idx > 0 ? text[idx - 1] : undefined;
    if (!prev || !/[a-z0-9]/i.test(prev)) {
      return true;
    }
    idx = text.indexOf(needle, idx + 1);
  }
  return false;
}

function sanitizeItem(item: SearchResultItem, spoilerSafe: boolean): SearchResultItem {
  if (!spoilerSafe) return item;
  return {
    ...item,
    title: cleanSpoilerText(item.title, true),
    subtitle: cleanSpoilerText(item.subtitle, true),
    keywords: cleanSpoilerText(item.keywords, true),
  };
}

function buildSearchIndex(spoilerSafe: boolean): SearchResultItem[] {
  const items: SearchResultItem[] = [];
  const push = (item: SearchResultItem) => {
    const finalItem = sanitizeItem(item, spoilerSafe);
    getFoldedFields(finalItem);
    items.push(finalItem);
  };

  const chapterDisplayByNumber = new Map<number, string>();
  const firstStepByChapter = new Map<number, string>();

  for (const ch of CHAPTER_META) {
    chapterDisplayByNumber.set(ch.chapter, ch.displayNumber);
  }
  for (const step of CAMPAIGN_WALKTHROUGH) {
    if (!firstStepByChapter.has(step.chapter)) {
      firstStepByChapter.set(step.chapter, step.id);
    }
  }

  // 1. 20 Chapters (Quick Jumps shown first on empty query)
  for (const ch of CHAPTER_META) {
    const title = safeTitle(ch.title, ch.spoilerSafeTitle, spoilerSafe);
    const bosses = safeTitle(ch.keyBosses, ch.spoilerSafeBosses, spoilerSafe);
    push({
      id: `chapter-${ch.chapter}`,
      kind: 'Chapter',
      title: `${ch.displayNumber}: ${title}`,
      subtitle: `${ch.campaign} · Bosses: ${bosses}`,
      keywords: [
        ch.displayNumber,
        `chapter ${ch.chapter}`,
        ch.campaign,
        title,
        bosses,
        ch.summary,
      ].join(' '),
      targetView: 'walkthrough',
      targetChapter: ch.chapter,
      targetAnchorId: firstStepByChapter.get(ch.chapter),
    });
  }

  // 2. 28 Walkthrough Steps
  for (const step of CAMPAIGN_WALKTHROUGH) {
    const chapterDisplay = chapterDisplayByNumber.get(step.chapter) ?? `Ch. ${step.chapter}`;
    const title = safeTitle(step.title, step.spoilerSafeTitle, spoilerSafe);
    const routeKeywords = (step.routeGuides ?? [])
      .map((rg) => `${rg.title} ${rg.badge} ${rg.summary ?? ''} ${rg.steps.join(' ')} ${rg.note ?? ''}`)
      .join(' ');
    const loadoutKeywords = (step.bossLoadouts ?? [])
      .map((bl) => formatLoadoutSearchText(bl, spoilerSafe))
      .join(' ');
    const quickCardKeywords = (step.bossQuickCards ?? [])
      .map((qc) =>
        [
          safeTitle(qc.bossName, qc.spoilerSafeBossName, spoilerSafe),
          qc.weakness,
          qc.immuneOrResist,
          qc.mustStealOrAssess,
          qc.staggerTrigger,
          qc.killMoveWarning,
        ].join(' '),
      )
      .join(' ');
    const shopKeywords = (step.inlineShops ?? [])
      .map((shop) =>
        [
          shop.vendorLabel,
          shop.unlockContext,
          ...shop.recommendedBuys.map((b) => `${b.item} ${b.price} ${b.note ?? ''}`),
        ].join(' '),
      )
      .join(' ');
    const cutoffKeywords = step.preCutoffGate
      ? [
          step.preCutoffGate.title,
          step.preCutoffGate.cutoffTrigger,
          step.preCutoffGate.recoveryNote,
          ...step.preCutoffGate.checks.map((c) =>
            [
              safeTitle(c.label, c.spoilerSafeLabel, spoilerSafe),
              ...(c.kind === 'runChoice' ? c.options.map((o) => o.label) : []),
            ].join(' '),
          ),
        ].join(' ')
      : '';
    push({
      id: step.id,
      kind: 'Walkthrough Step',
      title,
      subtitle: `${chapterDisplay} · ${step.campaign} · ${step.summary}`,
      keywords: [
        chapterDisplay,
        `chapter ${step.chapter}`,
        step.campaign,
        step.kind,
        step.scopes.join(' '),
        step.summary,
        step.objectives.join(' '),
        routeKeywords,
        loadoutKeywords,
        quickCardKeywords,
        shopKeywords,
        cutoffKeywords,
        step.hardModeTip ?? '',
        step.warningBanner ?? '',
      ].join(' '),
      targetView: 'walkthrough',
      targetChapter: step.chapter,
      targetAnchorId: step.id,
    });
  }

  // 3. 26 Odd Jobs
  for (const job of ODD_JOBS) {
    const branchLabel = job.branch && job.branch !== 'Shared' ? ` · ${job.branch} Route` : '';
    push({
      id: job.id,
      kind: 'Odd Job',
      title: job.name,
      subtitle: `Ch. ${job.chapter}${branchLabel} · Client: ${job.client} · Reward: ${job.reward}`,
      keywords: [
        `odd job #${job.number}`,
        `chapter ${job.chapter}`,
        job.branch ?? '',
        job.client,
        job.location,
        job.objective,
        job.reward,
        job.hardModeManuscript ?? '',
        job.notes ?? '',
        (job.routeSteps ?? []).join(' '),
      ].join(' '),
      targetView: 'branches',
      targetChapter: job.chapter,
      targetAnchorId: job.id,
    });
  }

  // 4. 9 Bridal Dresses
  for (const dress of BRIDAL_DRESSES) {
    push({
      id: dress.id,
      kind: 'Bridal Dress',
      title: `${dress.character} — ${dress.name}`,
      subtitle: `Source: Ch. ${dress.sourceChapter} · ${dress.requirement}`,
      keywords: [
        'bridal dress outfit dressed to the nines',
        dress.character,
        `chapter ${dress.sourceChapter}`,
        dress.name,
        dress.requirement,
        dress.lockInRule,
      ].join(' '),
      targetView: 'branches',
      targetChapter: dress.sourceChapter,
      targetAnchorId: dress.id,
    });
  }

  // 5. 3 Chapter 14 Resolutions
  for (const res of CH14_RESOLUTIONS) {
    push({
      id: res.id,
      kind: 'Resolution',
      title: res.title,
      subtitle: `Ch. 14 · ${res.pointFormula}`,
      keywords: [
        'chapter 14 resolution garden scene',
        res.character,
        res.title,
        res.pointFormula,
        res.recommendedRecipe,
      ].join(' '),
      targetView: 'branches',
      targetChapter: 14,
      targetAnchorId: res.id,
    });
  }

  // 6. 6 Happy Turtle Flyers
  for (const flyer of HAPPY_TURTLE_FLYERS) {
    push({
      id: flyer.id,
      kind: 'Happy Turtle Flyer',
      title: `Happy Turtle Flyer #${flyer.number}: ${flyer.hint}`,
      subtitle: `INTERmission DLC Ch. 1 · ${flyer.location}`,
      keywords: [
        `happy turtle flyer #${flyer.number}`,
        'old snapper turtle-tastic intermission dlc ch 1',
        flyer.hint,
        flyer.location,
        flyer.tip,
      ].join(' '),
      targetView: 'branches',
      targetChapter: 19,
      targetAnchorId: flyer.id,
    });
  }

  // 7. 14 Fort Condor Opponents
  for (const op of FORT_CONDOR_OPPONENTS) {
    push({
      id: op.id,
      kind: 'Fort Condor',
      title: op.name,
      subtitle: `Fort Condor (${op.difficulty}) · ${op.rank} · ${op.boardUsed} · ${op.reward}`,
      keywords: [
        'fort condor intermission dlc ch 1',
        op.difficulty,
        op.rank,
        op.name,
        op.location,
        op.boardUsed,
        op.reward,
        op.strategy,
      ].join(' '),
      targetView: 'branches',
      targetChapter: 19,
      targetAnchorId: op.id,
    });
  }

  // 8. 9 Minigames
  for (const mg of BASE_AND_DLC_MINIGAMES) {
    push({
      id: mg.id,
      kind: 'Minigame',
      title: mg.name,
      subtitle: `${mg.campaign} · ${mg.chapterLabel}${mg.trophyName ? ` · Trophy: ${mg.trophyName}` : ''}`,
      keywords: [
        'minigame',
        mg.campaign,
        mg.chapterLabel,
        mg.name,
        mg.rulesAndThresholds,
        mg.rewards,
        mg.trophyName ?? '',
        mg.tip,
      ].join(' '),
      targetView: 'branches',
      targetAnchorId: mg.id,
    });
  }

  // 9. 31 Music Discs
  for (const disc of MUSIC_DISCS) {
    const num = String(disc.number).padStart(2, '0');
    push({
      id: disc.id,
      kind: 'Music Disc',
      title: `#${num} ${disc.title}`,
      subtitle: `${disc.chapter} · ${disc.sourceType} (${disc.cost}) · ${disc.location}`,
      keywords: [
        `music disc #${disc.number} #${num} disc jockey`,
        disc.chapter,
        disc.sourceType,
        disc.title,
        disc.location,
        disc.cost,
        disc.notes ?? '',
      ].join(' '),
      targetView: 'collectibles',
      targetAnchorId: disc.id,
    });
  }

  // 10. 20 Battle Intel Reports
  for (const intel of BATTLE_INTEL_REPORTS) {
    const num = String(intel.number).padStart(2, '0');
    push({
      id: intel.id,
      kind: 'Battle Intel',
      title: `#${num} ${intel.title}`,
      subtitle: `Chadley · Reward: ${intel.reward} · ${intel.condition}`,
      keywords: [
        `battle intel report chadley #${intel.number} #${num} intelligence agent`,
        intel.title,
        intel.condition,
        intel.reward,
        intel.tip ?? '',
      ].join(' '),
      targetView: 'collectibles',
      targetAnchorId: intel.id,
    });
  }

  // 11. 70 Weapon Manuscript Entries (56 Base + 14 INTERmission paired = 84 books)
  for (const ms of WEAPON_MANUSCRIPTS) {
    push({
      id: ms.id,
      kind: 'Manuscript',
      title: `${ms.volumeLabel} (${ms.character})`,
      subtitle: `${ms.campaign} · ${ms.chapter} · ${ms.difficulty} · ${ms.source}`,
      keywords: [
        'weapon manuscript sp book',
        ms.campaign,
        ms.character,
        ms.chapter,
        ms.difficulty,
        ms.volumeLabel,
        ms.source,
        ms.notes ?? '',
      ].join(' '),
      targetView: 'collectibles',
      targetAnchorId: ms.id,
    });
  }

  // 12. 29 Combat Bouts (Colosseum + Shinra Combat Simulator Base & INTERmission)
  for (const bout of COMBAT_BOUTS) {
    const name = safeTitle(bout.name, bout.spoilerSafeName, spoilerSafe);
    const loadoutKeywords = bout.loadoutGuide
      ? formatLoadoutSearchText(bout.loadoutGuide, spoilerSafe)
      : '';
    push({
      id: bout.id,
      kind: 'Combat Bout',
      title: name,
      subtitle: `${bout.venue} · ${bout.rank} · ${bout.availability} · Reward: ${bout.reward}`,
      keywords: [
        'combat simulator colosseum vr bout',
        bout.venue,
        bout.rank,
        bout.enemyLevel,
        bout.availability,
        name,
        bout.rounds,
        bout.reward,
        bout.trophyNote ?? '',
        loadoutKeywords,
      ].join(' '),
      targetView: 'collectibles',
      targetAnchorId: bout.id,
    });
  }

  // 13. 163 Enemy Intel (115 Base/Intergrade + 48 INTERmission)
  for (const enemy of ENEMY_INTEL_BESTIARY) {
    const code =
      enemy.campaign === 'INTERmission'
        ? `DLC #${String(enemy.intelNumber).padStart(2, '0')}`
        : `#${String(enemy.intelNumber).padStart(3, '0')}`;
    const name = safeTitle(enemy.name, enemy.spoilerSafeName, spoilerSafe);
    push({
      id: enemy.id,
      kind: 'Enemy Intel',
      title: name,
      subtitle: `${code} · ${enemy.category} · ${enemy.chapters}`,
      keywords: [
        `enemy intel bestiary assess #${enemy.intelNumber} ${code}`,
        enemy.campaign,
        enemy.category,
        name,
        enemy.chapters,
        enemy.weaknessesAndAffinities,
        enemy.statusImmunities,
        enemy.staggerMechanics,
        enemy.dropsAndSteal,
        enemy.criticalSteal ?? '',
        enemy.enemySkill ?? '',
      ].join(' '),
      targetView: 'bestiary',
      targetAnchorId: enemy.id,
    });
  }

  // 14. 31 Weapons (24 Base + 7 INTERmission)
  for (const weapon of WEAPONS) {
    push({
      id: weapon.id,
      kind: 'Weapon',
      title: weapon.name,
      subtitle: `${weapon.character} (${weapon.campaign}) · Ability: ${weapon.ability} · ${weapon.acquisition}`,
      keywords: [
        'weapon ability weapons expert',
        weapon.campaign,
        weapon.character,
        weapon.name,
        weapon.ability,
        weapon.acquisition,
        weapon.stealWarning ?? '',
      ].join(' '),
      targetView: 'arsenal',
      targetAnchorId: weapon.id,
    });
  }

  // 15. 28 Armor
  for (const armor of ARMOR) {
    push({
      id: armor.id,
      kind: 'Armor',
      title: armor.name,
      subtitle: `${armor.campaign} · DEF ${armor.defense} / MDEF ${armor.magicDefense} · Slots ${armor.slots} · ${armor.acquisition}`,
      keywords: [
        'armor bangle bracer bracelet armlet',
        armor.campaign,
        armor.name,
        armor.slots,
        armor.acquisition,
        armor.effect ?? '',
      ].join(' '),
      targetView: 'arsenal',
      targetAnchorId: armor.id,
    });
  }

  // 16. 37 Accessories
  for (const acc of ACCESSORIES) {
    push({
      id: acc.id,
      kind: 'Accessory',
      title: acc.name,
      subtitle: `${acc.campaign} · ${acc.effect}`,
      keywords: ['accessory', acc.campaign, acc.name, acc.effect, acc.acquisition].join(' '),
      targetView: 'arsenal',
      targetAnchorId: acc.id,
    });
  }

  // 17. 54 Materia
  for (const mat of MATERIA) {
    push({
      id: mat.id,
      kind: 'Materia',
      title: mat.name,
      subtitle: `${mat.color} · ${mat.campaign} · ${mat.effect}`,
      keywords: [
        'materia orb',
        mat.color,
        mat.campaign,
        mat.name,
        mat.effect,
        mat.acquisition,
        mat.copyLimitNote ?? '',
      ].join(' '),
      targetView: 'arsenal',
      targetAnchorId: mat.id,
    });
  }

  // 18. 33 Items
  for (const item of ITEMS) {
    push({
      id: item.id,
      kind: 'Item',
      title: item.name,
      subtitle: `${item.category} · ${item.campaign} · ${item.effect}`,
      keywords: [
        'item consumable',
        item.category,
        item.campaign,
        item.name,
        item.effect,
        item.sources,
        (item.bestiarySources ?? []).join(' '),
      ].join(' '),
      targetView: 'arsenal',
      targetAnchorId: item.id,
    });
  }

  // 19. 17 Shops
  for (const shop of SHOPS) {
    push({
      id: shop.id,
      kind: 'Shop',
      title: shop.name,
      subtitle: `${shop.campaign} · ${shop.availability}`,
      keywords: [
        'shop vendor store gil',
        shop.campaign,
        shop.name,
        shop.availability,
        shop.notes ?? '',
        shop.stock.map((entry) => `${entry.item} ${entry.price}`).join(' '),
      ].join(' '),
      targetView: 'arsenal',
      targetAnchorId: shop.id,
    });
  }

  // 20. 63 Trophies / Achievements
  for (const ach of FF7R_ACHIEVEMENTS) {
    const name = safeTitle(ach.name, ach.spoilerSafeName, spoilerSafe);
    push({
      id: ach.id,
      kind: 'Trophy / Achievement',
      title: name,
      subtitle: `${ach.psGrade} · ${ach.campaign} (${ach.tag}) · ${ach.description}`,
      keywords: [
        `trophy achievement #${ach.number}`,
        ach.psGrade,
        ach.campaign,
        ach.tag,
        name,
        ach.description,
        ach.guideTip,
      ].join(' '),
      targetView: 'trophies',
      targetChapter: ach.targetChapter,
      targetAnchorId: ach.id,
    });
  }

  // 21. 25 Hard Mode & Combat Simulator Planner Entries
  for (const entry of buildHardPlannerSearchEntries()) {
    push({
      id: entry.id,
      kind: entry.kind,
      title: safeTitle(entry.title, entry.spoilerSafeTitle, spoilerSafe),
      subtitle: entry.subtitle,
      keywords: entry.keywords,
      targetView: 'collectibles',
      targetChapter: entry.targetChapter,
      targetAnchorId: entry.targetAnchorId,
    });
  }

  return items;
}

export function getSearchIndex(spoilerSafe: boolean): SearchResultItem[] {
  if (spoilerSafe) {
    return (cachedSafeIndex ??= buildSearchIndex(true));
  }
  return (cachedFullIndex ??= buildSearchIndex(false));
}

export function runSearchWithTotal(
  index: readonly SearchResultItem[],
  query: string,
  limit = 40,
): { items: SearchResultItem[]; total: number } {
  const safeLimit = Math.max(0, Math.floor(limit));
  const tokens = tokenizeQuery(query);

  if (tokens.length === 0) {
    const chapters = index.filter((item) => item.kind === 'Chapter');
    return {
      items: chapters.slice(0, safeLimit),
      total: chapters.length,
    };
  }

  const foldedQuery = tokens.join(' ');
  const scored: { item: SearchResultItem; score: number; titleLen: number; order: number }[] = [];

  for (let order = 0; order < index.length; order += 1) {
    const item = index[order]!;
    const fields = getFoldedFields(item);

    let allMatched = true;
    for (const token of tokens) {
      if (!fields.haystack.includes(token)) {
        allMatched = false;
        break;
      }
    }
    if (!allMatched) continue;

    let score = 0;

    if (fields.title === foldedQuery) {
      score += 1000;
    } else if (fields.title.startsWith(foldedQuery)) {
      score += 700;
    } else if (fields.title.includes(foldedQuery)) {
      score += hasWordBoundaryMatch(fields.title, foldedQuery) ? 550 : 450;
    }

    let allTokensInTitle = true;
    for (const token of tokens) {
      if (fields.title.startsWith(token)) {
        score += 60;
      } else if (hasWordBoundaryMatch(fields.title, token)) {
        score += 45;
      } else if (fields.title.includes(token)) {
        score += 30;
      } else {
        allTokensInTitle = false;
      }

      if (fields.subtitle.includes(token)) {
        score += 15;
      }
      if (fields.kind.includes(token)) {
        score += 12;
      }
      if (fields.keywords.includes(token)) {
        score += 5;
      }
    }

    if (allTokensInTitle && tokens.length > 1) {
      score += 280;
    }

    if (fields.subtitle.includes(foldedQuery)) {
      score += 180;
    }
    if (fields.kind.includes(foldedQuery)) {
      score += 160;
    }
    if (fields.keywords.includes(foldedQuery)) {
      score += 60;
    }

    scored.push({
      item,
      score,
      titleLen: fields.title.length,
      order,
    });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.titleLen !== b.titleLen) return a.titleLen - b.titleLen;
    return a.order - b.order;
  });

  return {
    items: scored.slice(0, safeLimit).map((entry) => entry.item),
    total: scored.length,
  };
}
