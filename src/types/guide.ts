export type ActiveView =
  | 'hub'
  | 'walkthrough'
  | 'branches'
  | 'collectibles'
  | 'bestiary'
  | 'arsenal'
  | 'trophies';

export type GuidePlatform = 'ps5' | 'pc' | 'xbox' | 'switch2' | 'ps4';

export type GuideScopeTag =
  | 'base-story'
  | 'intermission'
  | 'chapter-missable'
  | 'hard-mode'
  | 'branch-choice'
  | 'sim-superboss';

export type PlaystyleMode = 'story' | 'platinum' | '100%';

export type RecoveryStatus =
  | 'chapter-select'
  | 'single-run-lockin'
  | 'permanent-save-trap';

export interface CompanionState {
  playstyle: PlaystyleMode;
  focusMode: boolean;
  currentLabel: string;
  nextCutoff: string;
  updatedAt: number;
  gatePickups: Readonly<Record<string, true>>;
}

export interface GuidePreferences {
  spoilerSafe: boolean;
  theme: 'dark' | 'light';
  platform: GuidePlatform;
  reviewedWatchpoints: string[];
  activeChapter: number; // 1..20 (1..18 Base, 19..20 INTERmission Ch. 1..2)
  routeBookmark: string; // '' or 'ch-1:step-01'..'ch-20:step-28'
  hideCompleted: boolean;
  activeScopes: GuideScopeTag[];
}

export interface GuidePersistedState {
  schemaVersion: 2;
  guideSlug: 'ff7-remake';
  checked: Record<string, true>;
  notes: Record<string, string>;
  preferences: GuidePreferences;
}

export type SyncStatus =
  | 'local-only'
  | 'loading-cloud'
  | 'saved'
  | 'saving'
  | 'conflict'
  | 'error';

export interface SyncConflict {
  localState: GuidePersistedState;
  cloudState: GuidePersistedState;
  addedLocalIds: string[];
  addedCloudIds: string[];
  differingNoteKeys: string[];
  differingWatchpointIds: string[];
}

export interface CriticalWatchpoint {
  id: string;
  chapterLabel: string;
  title: string;
  severity: 'critical' | 'warning';
  recoveryStatus?: RecoveryStatus;
  cutoff: string;
  summary: string;
  action: string;
  targetView: ActiveView;
  targetAnchorId?: string;
  targetChapter?: number;
}

export interface ChapterMeta {
  chapter: number; // 1..18 Base, 19 = INTERmission Ch.1, 20 = INTERmission Ch.2
  campaign: 'Base' | 'INTERmission';
  displayNumber: string; // "Ch. 1".."Ch. 18", "DLC Ch. 1", "DLC Ch. 2"
  title: string;
  spoilerSafeTitle?: string;
  keyBosses: string;
  spoilerSafeBosses?: string;
  oddJobsCount: number;
  musicDiscsCount: number;
  manuscriptsCount: number;
  summary: string;
}

export interface WalkthroughRouteGuide {
  id: string;
  title: string;
  badge: string;
  summary?: string;
  steps: string[];
  note?: string;
}

export interface BossLoadoutPartyMember {
  character: string;
  weapon: string;
  armor: string;
  accessory: string;
  materia: string;
}

export interface BossLoadoutGuide {
  id: string;
  bossName: string;
  spoilerSafeBossName?: string;
  contextLabel: string;
  partyEquipment: BossLoadoutPartyMember[];
  tacticalLoop: string[];
  note?: string;
}

export interface BossQuickCard {
  id: string;
  bossName: string;
  spoilerSafeBossName?: string;
  enemyIntelId?: string;
  weakness: string;
  immuneOrResist: string;
  mustStealOrAssess?: string;
  staggerTrigger: string;
  killMoveWarning: string;
  highlightSteal?: boolean;
}

export interface InlineShopBuy {
  item: string;
  price: string;
  note?: string;
}

export interface InlineShopHighlight {
  shopId: string;
  vendorLabel: string;
  unlockContext: string;
  recommendedBuys: InlineShopBuy[];
}

export type CutoffGateCheckItem = {
  id: string;
  label: string;
  spoilerSafeLabel?: string;
  modes?: PlaystyleMode[];
  detail?: string;
} & (
  | { kind: 'single'; targetIds: string[] }
  | { kind: 'localPickup'; targetIds: [string]; alreadyAcquiredId?: string }
  | { kind: 'runChoice'; options: readonly { id: string; label: string }[] }
);

export interface PreCutoffGate {
  id: string;
  title: string;
  cutoffTrigger: string;
  recoveryStatus: RecoveryStatus;
  recoveryNote: string;
  checks: CutoffGateCheckItem[];
}

export interface WalkthroughStep {
  id: string; // step-01..step-28
  chapter: number; // 1..20
  campaign: 'Base' | 'INTERmission';
  order: number;
  kind: 'story' | 'side-hub' | 'branch' | 'hard-postgame' | 'intermission';
  title: string;
  spoilerSafeTitle?: string;
  scopes: GuideScopeTag[];
  recoveryStatus?: RecoveryStatus;
  summary: string;
  objectives: string[];
  newMechanics?: { name: string; tip: string }[];
  bossQuickCards?: BossQuickCard[];
  routeGuides?: WalkthroughRouteGuide[];
  bossLoadouts?: BossLoadoutGuide[];
  linkedShopIds?: string[];
  inlineShops?: InlineShopHighlight[];
  preCutoffGate?: PreCutoffGate;
  hardModeTip?: string;
  warningBanner?: string;
  linkedJobIds?: string[];
  linkedDressIds?: string[];
  linkedResolutionIds?: string[];
  linkedFlyerIds?: string[];
  linkedFortCondorIds?: string[];
  linkedDiscIds?: string[];
  linkedIntelIds?: string[];
  linkedManuscriptIds?: string[];
  linkedSimIds?: string[];
  linkedWeaponIds?: string[];
  linkedBestiaryIds?: string[];
  linkedAchievementIds?: string[];
}

export interface OddJobEntry {
  id: string; // job-01..job-26
  number: number;
  chapter: 3 | 8 | 9 | 14;
  branch?: 'Shared' | 'Chocobo Sam' | 'Madam M';
  name: string;
  client: string;
  location: string;
  objective: string;
  reward: string;
  hardModeManuscript?: string;
  notes?: string;
  routeSteps?: string[];
}

export interface BridalDressEntry {
  id: string; // dress-01..dress-09
  character: 'Tifa' | 'Aerith' | 'Cloud';
  name: string;
  sourceChapter: 3 | 8 | 9;
  requirement: string;
  lockInRule: string;
}

export interface ResolutionEntry {
  id: string; // res-01..res-03
  character: 'Tifa' | 'Aerith' | 'Barret';
  title: string;
  pointFormula: string;
  recommendedRecipe: string;
}

export interface SamMadamMDecision {
  id: string;
  prompt: string;
  samOption: { label: string; delta: number };
  madamOption: { label: string; delta: number };
  neutralOption?: { label: string; delta: number };
}

export interface HappyTurtleFlyerEntry {
  id: string; // flyer-01..flyer-06
  number: number;
  hint: string;
  location: string;
  tip: string;
}

export interface FortCondorOpponentEntry {
  id: string; // fc-n-01..07 | fc-h-01..07
  difficulty: 'Normal' | 'Hard';
  order: number;
  name: string;
  rank: string;
  location: string;
  boardUsed: string;
  reward: string;
  strategy: string;
}

export interface MusicDiscEntry {
  id: string; // disc-01..disc-31
  number: number;
  title: string;
  chapter: string;
  sourceType: 'Item Shop' | 'Vending Machine' | 'Jukebox' | 'NPC' | 'Materia Shop' | 'Moogle Emporium' | 'Souvenir Shop' | 'Minigame';
  location: string;
  cost: string;
  notes?: string;
}

export interface BattleIntelEntry {
  id: string; // intel-01..intel-20
  number: number;
  title: string;
  condition: string;
  reward: string;
  tip?: string;
}

export interface ManuscriptEntry {
  id: string; // ms-01..ms-56 (Base) | ms-dlc-01..ms-dlc-14 (INTERmission paired drops = 28 books)
  campaign: 'Base' | 'INTERmission';
  character: 'Cloud' | 'Barret' | 'Tifa' | 'Aerith' | 'Yuffie & Sonon';
  volumeLabel: string;
  chapter: string;
  source: string;
  difficulty: 'Any' | 'Hard Only';
  requiresReplay?: true;
  bookCount: 1 | 2;
  notes?: string;
}

export interface CombatBoutEntry {
  id: string; // sim-01..sim-29
  venue: 'Corneo Colosseum' | 'Shinra Combat Sim (Base Normal)' | 'Shinra Combat Sim (Base Hard)' | 'Shinra Combat Sim (INTERmission)';
  name: string;
  spoilerSafeName?: string;
  rank: string;
  gilCost: string;
  enemyLevel: string;
  availability: string;
  rounds: string;
  reward: string;
  trophyNote?: string;
  intergradeOnly?: boolean;
  requiresReplay?: true;
  loadoutGuide?: BossLoadoutGuide;
}

export type EnemyIntelCategory =
  | 'Shinra Troops'
  | 'Shinra Weapons & Bio-Weapons'
  | 'Slum Dwellers'
  | 'Wild Creatures & Experiments'
  | 'Bosses, VR & Finale'
  | 'Episode INTERmission';

export interface EnemyIntelEntry {
  id: string; // ei-001..ei-115 | ei-dlc-01..ei-dlc-48
  campaign: 'Base' | 'INTERmission';
  intelNumber: number; // 1..115 for Base/Intergrade, 1..48 for INTERmission
  name: string;
  spoilerSafeName?: string;
  category: EnemyIntelCategory;
  chapters: string;
  weaknessesAndAffinities: string;
  statusImmunities: string;
  staggerMechanics: string;
  dropsAndSteal: string;
  criticalSteal?: string;
  enemySkill?: string;
  isBoss?: boolean;
  intergradeOnly?: boolean;
  hardModeOnly?: boolean;
}

export interface WeaponEntry {
  id: string; // wpn-01..wpn-24 (trackable Base) | wpn-25..wpn-31 (INTERmission)
  campaign: 'Base' | 'INTERmission';
  trackableForWeaponsExpert: boolean;
  character: 'Cloud' | 'Barret' | 'Tifa' | 'Aerith' | 'Yuffie' | 'Sonon';
  name: string;
  ability: string;
  acquisition: string;
  stealWarning?: string;
}

export interface ArmorEntry {
  id: string; // arm-01..arm-28
  campaign: 'Base' | 'DLC Bonus' | 'INTERmission';
  name: string;
  defense: number;
  magicDefense: number;
  slots: string;
  acquisition: string;
  effect?: string;
}

export interface AccessoryEntry {
  id: string; // acc-01..acc-37
  campaign: 'Base' | 'DLC Bonus' | 'INTERmission';
  name: string;
  effect: string;
  acquisition: string;
}

export type MateriaColor =
  | 'Magic (Green)'
  | 'Command (Yellow)'
  | 'Support (Blue)'
  | 'Complete (Purple)'
  | 'Summoning (Red)';

export interface MateriaEntry {
  id: string; // mat-01..mat-54
  name: string;
  color: MateriaColor;
  campaign: 'Base & INTERmission' | 'Base Only' | 'INTERmission Only' | 'Free DLC Bonus';
  effect: string;
  acquisition: string;
  copyLimitNote?: string;
}

export interface ItemEntry {
  id: string; // item-01..
  name: string;
  category: 'Recovery & Status' | 'Offensive & Sellable' | 'Currency & Key Item';
  campaign: 'Base & INTERmission' | 'Base' | 'INTERmission';
  effect: string;
  sources: string;
  bestiarySources?: string[]; // Exact names matching EnemyIntelEntry.name
}

export interface ShopEntry {
  id: string;
  name: string;
  campaign: 'Base' | 'INTERmission';
  availability: string;
  notes?: string;
  stock: { item: string; price: string; notes?: string }[];
}

export interface AchievementEntry {
  id: string; // ach-01..ach-63
  number: number;
  campaign: 'Base' | 'INTERmission';
  name: string;
  spoilerSafeName?: string;
  description: string;
  psGrade: 'Platinum' | 'Gold' | 'Silver' | 'Bronze';
  tag: 'Story' | 'Natural' | 'Chapter Select' | 'Hard' | 'Collectible' | 'Multi-run' | 'DLC';
  guideTip: string;
  targetView: ActiveView;
  targetChapter?: number;
  targetAnchorId?: string;
}

export interface SearchResultItem {
  id: string;
  kind:
    | 'Chapter'
    | 'Walkthrough Step'
    | 'Odd Job'
    | 'Bridal Dress'
    | 'Resolution'
    | 'Happy Turtle Flyer'
    | 'Fort Condor'
    | 'Minigame'
    | 'Music Disc'
    | 'Battle Intel'
    | 'Manuscript'
    | 'Combat Bout'
    | 'Enemy Intel'
    | 'Weapon'
    | 'Armor'
    | 'Accessory'
    | 'Materia'
    | 'Item'
    | 'Shop'
    | 'Trophy / Achievement'
    | 'Hard Mode Plan'
    | 'Sim Loadout';
  title: string;
  subtitle: string;
  keywords: string;
  targetView: ActiveView;
  targetChapter?: number;
  targetAnchorId?: string;
}
