import {
  BRIDAL_DRESSES,
  CH14_RESOLUTIONS,
  FORT_CONDOR_OPPONENTS,
  HAPPY_TURTLE_FLYERS,
  ODD_JOBS,
} from './branchesAndJobs';
import { CAMPAIGN_WALKTHROUGH } from './campaignWalkthrough';
import { CHAPTER_META } from './chapterMeta';
import {
  BATTLE_INTEL_REPORTS,
  COMBAT_BOUTS,
  MUSIC_DISCS,
  WEAPON_MANUSCRIPTS,
} from './collectiblesAndSim';
import { ENEMY_INTEL_BESTIARY } from './enemyIntelBestiary';
import { WEAPONS } from './gearMateriaShops';
import { FF7R_ACHIEVEMENTS } from './trophiesAndEditions';
import { cleanSpoilerText, safeTitle } from '../lib/spoiler';

let cachedSafeLabels: Map<string, string> | null = null;
let cachedFullLabels: Map<string, string> | null = null;

function buildLabelMap(spoilerSafe: boolean): Map<string, string> {
  const labels = new Map<string, string>();
  const chapterDisplayByNumber = new Map<number, string>(
    CHAPTER_META.map((ch) => [ch.chapter, ch.displayNumber]),
  );

  const setLabel = (id: string, raw: string) => {
    labels.set(id, spoilerSafe ? cleanSpoilerText(raw, true) : raw);
  };

  for (const step of CAMPAIGN_WALKTHROUGH) {
    const chapterDisplay = chapterDisplayByNumber.get(step.chapter) ?? `Ch. ${step.chapter}`;
    const title = safeTitle(step.title, step.spoilerSafeTitle, spoilerSafe);
    setLabel(step.id, `${chapterDisplay}: ${title}`);
  }

  for (const job of ODD_JOBS) {
    const num = String(job.number).padStart(2, '0');
    setLabel(job.id, `Odd Job #${num} (Ch. ${job.chapter}): ${job.name}`);
  }

  for (const dress of BRIDAL_DRESSES) {
    setLabel(dress.id, `Bridal Dress (${dress.character}): ${dress.name}`);
  }

  for (const resolution of CH14_RESOLUTIONS) {
    setLabel(resolution.id, `Ch. 14 Resolution: ${resolution.title}`);
  }

  for (const flyer of HAPPY_TURTLE_FLYERS) {
    setLabel(flyer.id, `Happy Turtle Flyer #${flyer.number}: ${flyer.hint}`);
  }

  for (const opponent of FORT_CONDOR_OPPONENTS) {
    setLabel(opponent.id, `Fort Condor (${opponent.difficulty}): ${opponent.name}`);
  }

  for (const disc of MUSIC_DISCS) {
    const num = String(disc.number).padStart(2, '0');
    setLabel(disc.id, `Music Disc #${num}: ${disc.title}`);
  }

  for (const intel of BATTLE_INTEL_REPORTS) {
    const num = String(intel.number).padStart(2, '0');
    setLabel(intel.id, `Battle Intel #${num}: ${intel.title}`);
  }

  for (const ms of WEAPON_MANUSCRIPTS) {
    setLabel(ms.id, `Manuscript (${ms.character}): ${ms.volumeLabel}`);
  }

  for (const bout of COMBAT_BOUTS) {
    const name = safeTitle(bout.name, bout.spoilerSafeName, spoilerSafe);
    setLabel(bout.id, `Combat Bout: ${name}`);
  }

  for (const weapon of WEAPONS) {
    if (!weapon.trackableForWeaponsExpert) continue;
    setLabel(weapon.id, `Weapon (${weapon.character}): ${weapon.name} — ${weapon.ability}`);
  }

  for (const enemy of ENEMY_INTEL_BESTIARY) {
    const code =
      enemy.campaign === 'INTERmission'
        ? `DLC #${String(enemy.intelNumber).padStart(2, '0')}`
        : `#${String(enemy.intelNumber).padStart(3, '0')}`;
    const name = safeTitle(enemy.name, enemy.spoilerSafeName, spoilerSafe);
    setLabel(enemy.id, `Enemy Intel ${code}: ${name}`);
  }

  for (const ach of FF7R_ACHIEVEMENTS) {
    const name = safeTitle(ach.name, ach.spoilerSafeName, spoilerSafe);
    setLabel(ach.id, `Trophy: ${name}`);
  }

  return labels;
}

export function getProgressLabel(id: string, spoilerSafe: boolean): string {
  const map = spoilerSafe
    ? (cachedSafeLabels ??= buildLabelMap(true))
    : (cachedFullLabels ??= buildLabelMap(false));
  return map.get(id) ?? id;
}
