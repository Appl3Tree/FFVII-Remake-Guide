// Strictly ZERO runtime imports so core entry chunk & storage.ts stay lightweight.
import type { GuidePlatform } from '../types/guide';

function numberedIds(prefix: string, count: number, padWidth = 2): string[] {
  return Array.from(
    { length: count },
    (_, i) => `${prefix}-${String(i + 1).padStart(padWidth, '0')}`,
  );
}

// 28 Walkthrough Steps (Ch. 1–18 Base + 2 INTERmission Ch. + Hard Mode & Branch Milestones)
export const ALL_STEP_IDS: string[] = numberedIds('step', 28);

// 26 Base Odd Jobs (6 Ch.3 + 6 Ch.8 + 5 Ch.9 + 9 Ch.14)
export const ALL_JOB_IDS: string[] = numberedIds('job', 26);

// 9 Bridal Dresses (3 Tifa + 3 Aerith + 3 Cloud)
export const ALL_DRESS_IDS: string[] = numberedIds('dress', 9);

// 3 Chapter 14 Resolutions (Tifa, Aerith, Barret)
export const ALL_RESOLUTION_IDS: string[] = numberedIds('res', 3);

// 6 INTERmission Happy Turtle Flyers (Ch. 1)
export const ALL_FLYER_IDS: string[] = numberedIds('flyer', 6);

// 14 INTERmission Fort Condor Opponents (7 Normal + 7 Hard)
export const ALL_FORT_CONDOR_NORMAL_IDS: string[] = numberedIds('fc-n', 7);
export const ALL_FORT_CONDOR_HARD_IDS: string[] = numberedIds('fc-h', 7);
export const ALL_FORT_CONDOR_IDS: string[] = [
  ...ALL_FORT_CONDOR_NORMAL_IDS,
  ...ALL_FORT_CONDOR_HARD_IDS,
];

// 31 Base Music Discs
export const ALL_DISC_IDS: string[] = numberedIds('disc', 31);

// 20 Chadley Battle Intel Reports
export const ALL_INTEL_IDS: string[] = numberedIds('intel', 20);

// 56 Base Weapon Manuscripts (14x4) + 14 Paired INTERmission Hard Manuscript Drops (= 28 books: 14 Yuffie + 14 Sonon)
export const ALL_BASE_MANUSCRIPT_IDS: string[] = numberedIds('ms', 56);
export const ALL_DLC_MANUSCRIPT_IDS: string[] = numberedIds('ms-dlc', 14);
export const ALL_MANUSCRIPT_IDS: string[] = [
  ...ALL_BASE_MANUSCRIPT_IDS,
  ...ALL_DLC_MANUSCRIPT_IDS,
];

// 29 Combat Bouts (11 Colosseum + 15 Base/Intergrade Combat Sim incl. Weiss + 3 INTERmission Sim)
export const ALL_SIM_IDS: string[] = numberedIds('sim', 29);

// 24 Base Weapon Abilities (for Weapons Expert trophy)
export const ALL_BASE_WEAPON_IDS: string[] = numberedIds('wpn', 24);

// 115 Base/Intergrade Enemy Intel (114 PS4 + #115 Weiss) + 48 Separate INTERmission Enemy Intel
export const ALL_BASE_BESTIARY_IDS: string[] = numberedIds('ei', 115, 3);
export const ALL_DLC_BESTIARY_IDS: string[] = numberedIds('ei-dlc', 48);
export const ALL_BESTIARY_IDS: string[] = [...ALL_BASE_BESTIARY_IDS, ...ALL_DLC_BESTIARY_IDS];

// 63 Achievements / Trophies (ach-01 = Master of Fate; ach-02..54 = 53 Base; ach-55..63 = 9 INTERmission)
export const ALL_ACHIEVEMENT_IDS: string[] = numberedIds('ach', 63);
export const BASE_CORE_ACHIEVEMENT_IDS: string[] = ALL_ACHIEVEMENT_IDS.slice(1, 54); // 53 Base core
export const DLC_ACHIEVEMENT_IDS: string[] = ALL_ACHIEVEMENT_IDS.slice(54); // 9 INTERmission
export const INTERGRADE_CORE_ACHIEVEMENT_IDS: string[] = ALL_ACHIEVEMENT_IDS.slice(1); // 62 core

export const ALL_TRACKABLE_IDS: string[] = [
  ...ALL_STEP_IDS,
  ...ALL_JOB_IDS,
  ...ALL_DRESS_IDS,
  ...ALL_RESOLUTION_IDS,
  ...ALL_FLYER_IDS,
  ...ALL_FORT_CONDOR_IDS,
  ...ALL_DISC_IDS,
  ...ALL_INTEL_IDS,
  ...ALL_MANUSCRIPT_IDS,
  ...ALL_SIM_IDS,
  ...ALL_BASE_WEAPON_IDS,
  ...ALL_BESTIARY_IDS,
  ...ALL_ACHIEVEMENT_IDS,
]; // Exact total: 486 IDs (<= 800 MAX_CHECKED_KEYS)

export const VALID_WATCHPOINT_IDS = [
  'wp-chapter-select-dress-lockin',
  'wp-eligor-bladed-staff-steal',
  'wp-hard-mode-mp-no-items',
  'wp-ch9-sam-madam-branch-split',
  'wp-intermission-train-cutoff',
  'wp-2026-max-materia-warning',
  'wp-biker-boy-easy-80hp',
  'wp-weiss-base-ch17-party',
] as const;

export type ValidWatchpointId = (typeof VALID_WATCHPOINT_IDS)[number];

export const VALID_NOTE_KEYS = [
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
] as const;

export type ValidNoteKey = (typeof VALID_NOTE_KEYS)[number];

export interface ProgressSummary {
  stepsDone: number;
  stepsTotal: number;
  jobsDone: number;
  jobsTotal: number;
  dressesDone: number;
  dressesTotal: number;
  resolutionsDone: number;
  resolutionsTotal: number;
  flyersDone: number;
  flyersTotal: number;
  fortCondorDone: number;
  fortCondorTotal: number;
  discsDone: number;
  discsTotal: number;
  intelDone: number;
  intelTotal: number;
  baseManuscriptsDone: number;
  baseManuscriptsTotal: number;
  dlcManuscriptBooksDone: number; // each paired drop = 2 books (max 28)
  dlcManuscriptBooksTotal: number; // 28
  simsDone: number;
  simsTotal: number;
  weaponsDone: number;
  weaponsTotal: number;
  baseBestiaryDone: number;
  baseBestiaryTotal: number; // 114 on ps4, 115 on Intergrade
  dlcBestiaryDone: number;
  dlcBestiaryTotal: number;
  platformAchDone: number;
  platformAchTotal: number; // 53 on ps4, 62 core on Intergrade platforms
  platformPercent: number;
  baseAchDone: number;
  baseAchTotal: number;
  dlcAchDone: number;
  dlcAchTotal: number;
  overallDone: number;
  overallTotal: number;
  overallPercent: number;
}

function countChecked(checked: Record<string, true>, ids: readonly string[]): number {
  let n = 0;
  for (const id of ids) {
    if (checked[id]) n += 1;
  }
  return n;
}

function calcProgressPercent(done: number, total: number): number {
  if (total <= 0) return 0;
  return done >= total ? 100 : Math.min(99, Math.round((done / total) * 100));
}

export function getProgressSummary(
  checked: Record<string, true>,
  platform: GuidePlatform,
): ProgressSummary {
  const isPs4Base = platform === 'ps4';
  const stepsDone = countChecked(checked, ALL_STEP_IDS);
  const jobsDone = countChecked(checked, ALL_JOB_IDS);
  const dressesDone = countChecked(checked, ALL_DRESS_IDS);
  const resolutionsDone = countChecked(checked, ALL_RESOLUTION_IDS);
  const flyersDone = countChecked(checked, ALL_FLYER_IDS);
  const fortCondorDone = countChecked(checked, ALL_FORT_CONDOR_IDS);
  const discsDone = countChecked(checked, ALL_DISC_IDS);
  const intelDone = countChecked(checked, ALL_INTEL_IDS);
  const baseManuscriptsDone = countChecked(checked, ALL_BASE_MANUSCRIPT_IDS);
  const dlcManuscriptPairsDone = countChecked(checked, ALL_DLC_MANUSCRIPT_IDS);
  const simsDone = countChecked(checked, ALL_SIM_IDS);
  const weaponsDone = countChecked(checked, ALL_BASE_WEAPON_IDS);

  const baseBestiaryScope = isPs4Base ? ALL_BASE_BESTIARY_IDS.slice(0, 114) : ALL_BASE_BESTIARY_IDS;
  const baseBestiaryDone = countChecked(checked, baseBestiaryScope);
  const dlcBestiaryDone = countChecked(checked, ALL_DLC_BESTIARY_IDS);

  const baseAchDone = countChecked(checked, BASE_CORE_ACHIEVEMENT_IDS);
  const dlcAchDone = countChecked(checked, DLC_ACHIEVEMENT_IDS);
  const platformAchDone = isPs4Base ? baseAchDone : baseAchDone + dlcAchDone;
  const platformAchTotal = isPs4Base
    ? BASE_CORE_ACHIEVEMENT_IDS.length
    : INTERGRADE_CORE_ACHIEVEMENT_IDS.length;
  const platformPercent = calcProgressPercent(platformAchDone, platformAchTotal);

  // True 100% Perfect Game Play Log + Trophies (excludes auto-award Master of Fate ach-01)
  const overallDone = isPs4Base
    ? countChecked(checked, ALL_STEP_IDS.slice(0, 24)) +
      jobsDone +
      dressesDone +
      resolutionsDone +
      discsDone +
      intelDone +
      baseManuscriptsDone +
      countChecked(checked, ALL_SIM_IDS.slice(0, 25)) +
      weaponsDone +
      baseBestiaryDone +
      baseAchDone
    : stepsDone +
      jobsDone +
      dressesDone +
      resolutionsDone +
      flyersDone +
      fortCondorDone +
      discsDone +
      intelDone +
      baseManuscriptsDone +
      dlcManuscriptPairsDone +
      simsDone +
      weaponsDone +
      baseBestiaryDone +
      dlcBestiaryDone +
      platformAchDone;

  const overallTotal = isPs4Base
    ? 24 +
      ALL_JOB_IDS.length +
      ALL_DRESS_IDS.length +
      ALL_RESOLUTION_IDS.length +
      ALL_DISC_IDS.length +
      ALL_INTEL_IDS.length +
      ALL_BASE_MANUSCRIPT_IDS.length +
      25 +
      ALL_BASE_WEAPON_IDS.length +
      114 +
      BASE_CORE_ACHIEVEMENT_IDS.length
    : ALL_TRACKABLE_IDS.length - 1; // 485 (486 minus auto-award ach-01)

  return {
    stepsDone,
    stepsTotal: ALL_STEP_IDS.length,
    jobsDone,
    jobsTotal: ALL_JOB_IDS.length,
    dressesDone,
    dressesTotal: ALL_DRESS_IDS.length,
    resolutionsDone,
    resolutionsTotal: ALL_RESOLUTION_IDS.length,
    flyersDone,
    flyersTotal: ALL_FLYER_IDS.length,
    fortCondorDone,
    fortCondorTotal: ALL_FORT_CONDOR_IDS.length,
    discsDone,
    discsTotal: ALL_DISC_IDS.length,
    intelDone,
    intelTotal: ALL_INTEL_IDS.length,
    baseManuscriptsDone,
    baseManuscriptsTotal: ALL_BASE_MANUSCRIPT_IDS.length,
    dlcManuscriptBooksDone: dlcManuscriptPairsDone * 2,
    dlcManuscriptBooksTotal: ALL_DLC_MANUSCRIPT_IDS.length * 2,
    simsDone,
    simsTotal: ALL_SIM_IDS.length,
    weaponsDone,
    weaponsTotal: ALL_BASE_WEAPON_IDS.length,
    baseBestiaryDone,
    baseBestiaryTotal: baseBestiaryScope.length,
    dlcBestiaryDone,
    dlcBestiaryTotal: ALL_DLC_BESTIARY_IDS.length,
    platformAchDone,
    platformAchTotal,
    platformPercent,
    baseAchDone,
    baseAchTotal: BASE_CORE_ACHIEVEMENT_IDS.length,
    dlcAchDone,
    dlcAchTotal: DLC_ACHIEVEMENT_IDS.length,
    overallDone,
    overallTotal,
    overallPercent: calcProgressPercent(overallDone, overallTotal),
  };
}
