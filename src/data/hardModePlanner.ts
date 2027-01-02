// Pure-leaf Hard Mode MP Conservation, 20-Chapter Manuscript Boss Tactics,
// and Endgame Combat Simulator Master Loadouts catalog.
// Strictly ZERO runtime imports.

export interface HardModeCoreRule {
  id: string;
  title: string;
  badge: string;
  headline: string;
  detail: string;
}

export interface Chapter9ManuscriptQuest {
  questName: string;
  enemies: string;
  manuscript: string;
}

export interface Chapter9RoutePlan {
  id: string;
  patron: string;
  questWithoutDrop?: string;
  questsWithDrops: readonly Chapter9ManuscriptQuest[];
}

export interface SpManuscriptBudget {
  base: {
    totalSpManuscripts: number;
    anyDifficultyCount: number;
    hardOnlyCount: number;
    legacyLimitBooks: number;
    combinedItemsTotal: number;
    level50Sp: number;
    manuscriptSp: number;
    spCapPerCharacter: number;
    weaponLevelSixRequiredSp: number;
    firstPlaythroughSpCap: number;
    summary: string;
    levelSixBreakpointNote: string;
    legacyExclusionNote: string;
  };
  intermission: {
    totalBooks: number;
    pairedDrops: number;
    startingLevelSp: number;
    levelUpSp: number;
    manuscriptSp: number;
    spCapPerCharacter: number;
    summary: string;
  };
  chapter9Split: {
    headline: string;
    twoRunRule: string;
    secondRunExitRule: string;
    routes: readonly Chapter9RoutePlan[];
  };
}

export type HardModeCampaign = 'Base Game' | 'INTERmission';

export interface HardModeChapterPlan {
  id: string;
  chapter: number;
  displayNumber: string;
  campaign: HardModeCampaign;
  chapterTitle: string;
  spoilerSafeChapterTitle: string;
  hardManuscriptCount: number;
  hardManuscriptBookCount: number;
  manuscriptDrops: readonly string[];
  exitRule: string;
  makoShardBudget: string;
  isCriticalMpGauntlet?: boolean;
  keyBosses: string;
  spoilerSafeKeyBosses: string;
  bossTactics: readonly string[];
  recommendedMateria: readonly string[];
}

export interface SimPartyMemberBuild {
  character: string;
  weapon: string;
  armor: string;
  accessory: string;
  materia: string;
}

export interface SimPartyBuild {
  id: string;
  label: string;
  summary: string;
  members: readonly SimPartyMemberBuild[];
}

export interface SimRoundOrPhase {
  id: string;
  title: string;
  spoilerSafeTitle: string;
  badge: string;
  weaknessOrRule: string;
  tactics: readonly string[];
}

export interface CombatSimMasterLoadout {
  id: 'hm-sim-top-secrets' | 'hm-sim-secret-vr' | 'hm-sim-dlc-top-secrets';
  name: string;
  spoilerSafeName: string;
  shortTabLabel: string;
  spoilerSafeShortTabLabel: string;
  campaign: 'Base Game' | 'Base Game (Intergrade)' | 'INTERmission';
  unlockRequirements: string;
  betweenRoundRecovery: string;
  reward: string;
  keyMechanics: readonly string[];
  partyBuilds: readonly SimPartyBuild[];
  roundsOrPhases: readonly SimRoundOrPhase[];
}

export interface HardPlannerSearchEntry {
  id: string;
  kind: 'Hard Mode Plan' | 'Sim Loadout';
  title: string;
  spoilerSafeTitle: string;
  subtitle: string;
  keywords: string;
  targetChapter?: number;
  targetAnchorId: string;
}

export const HARD_MODE_CORE_RULES: readonly HardModeCoreRule[] = [
  {
    id: 'hm-rule-no-items',
    title: 'No Items & HP-Only Rest Spots',
    badge: 'Core Rule',
    headline: 'Benches, purple chairs, and side quests restore HP only — never MP',
    detail:
      'Field and battle items are disabled across Hard Mode. Enemies scale to Level 50 and deal +40% final damage, while cleared-save Chapter Select grants 2× EXP and 3× AP across every difficulty. Pause and skip the Chapter 4 and Chapter 18 motorcycle chases via Options without losing any manuscripts.',
  },
  {
    id: 'hm-rule-mako-shards',
    title: 'Mako Shards & Passive MP Regen',
    badge: 'MP Supply',
    headline: 'Shinra crate Mako Shards restore 10% of max MP and respawn on reload',
    detail:
      'Breaking Shinra boxes yields Mako Shards that restore 10% of max MP to the active party. Performing a Manual Save and reloading respawns broken crates (and Chapter 14 Chocobo Coach rides also reset them). Passive recovery runs at 1 MP per 20 seconds, and a Weapon Core +50% MP Regen node doubles that to 1 MP per 10 seconds.',
  },
  {
    id: 'hm-rule-zero-mp-heals',
    title: 'Zero-MP Recovery: Prayer & Chakra',
    badge: '0 MP Heal',
    headline: 'Keep standard fights MP-free with Prayer and Chakra',
    detail:
      'Prayer heals the whole party for 2 ATB and 0 MP, scaling strongly with Magic Attack on Aerith or Cloud. Chakra restores the user’s HP for 1 ATB and 0 MP while curing Poison, making it a staple for Barret, Tifa, and Cloud between boss rooms. Save Cure spells for emergencies.',
  },
  {
    id: 'hm-rule-magnify-links',
    title: 'Magnify Links & Cure Cost Cuts',
    badge: 'Support Link',
    headline: 'Match your limited Magnify orbs to the biggest threat in each chapter',
    detail:
      'The Base Game grants 1 Magnify Materia (Chapter 9), while Episode INTERmission grants 2 copies. Link Magnify with Healing (Regen costs only 6 MP, and a Weapon Level 6 -20% Cure MP node drops Curaga to 9 MP), Barrier for party Manawall, Time for party Haste, or Cleansing for party Resist.',
  },
  {
    id: 'hm-rule-mp-sustain',
    title: 'Soul Drain, MP Absorption & Synergy',
    badge: 'MP Loop',
    headline: 'Refill MP mid-fight and trigger free Intergrade Synergy spells',
    detail:
      'Aerith’s Soul Drain restores substantially more MP against staggered enemies — cast it once every stagger during multi-boss stretches. Linking MP Absorption (Battle Intel #18, or Northern Junk Shop Set 3 in INTERmission) recovers 0.1% of spell damage as MP, while Intergrade Synergy fires linked spells for 0 ATB and 0 MP.',
  },
  {
    id: 'hm-rule-reprieve-sim',
    title: 'Level 6 Reprieve & Sim Recovery',
    badge: 'Survival',
    headline: 'Survive one lethal hit per fight; Hard Simulator rounds restore 50% HP and 30% MP',
    detail:
      'Weapon Level 6 Reprieve lets a fighter survive one fatal attack at 1 HP per battle. In Hard Mode Combat Simulator gauntlets, clearing a round restores 50% HP and 30% MP (the on-screen prompt says 50% MP, but verified Hard recovery is 30% MP). Plan carefully before zero-shard gauntlets in Chapters 16, 17, and INTERmission Chapter 2.',
  },
];

export const SP_MANUSCRIPT_BUDGET: SpManuscriptBudget = {
  base: {
    totalSpManuscripts: 56,
    anyDifficultyCount: 12,
    hardOnlyCount: 44,
    legacyLimitBooks: 4,
    combinedItemsTotal: 60,
    level50Sp: 216,
    manuscriptSp: 140,
    spCapPerCharacter: 356,
    weaponLevelSixRequiredSp: 250,
    firstPlaythroughSpCap: 246,
    summary:
      'Each Base character reaches Level 50 (216 SP) plus 14 Weapon Manuscripts at 10 SP each (140 SP) for a 356 SP cap that unlocks every node across all 6 weapons. Across all 4 party members, that totals 56 of 56 SP Manuscripts (12 Any Difficulty + 44 Hard Only).',
    levelSixBreakpointNote:
      'Weapon Level 6 unlocks at 250 SP. A first playthrough caps at 246 SP (Level 50 at 216 SP plus 3 Any-Difficulty manuscripts at 30 SP) — 4 SP short, so every character needs at least 1 Hard Mode manuscript to unlock Level 6 upgrades such as Reprieve and -20% Cure MP.',
    legacyExclusionNote:
      'The 4 Corneo Colosseum Legacy Limit Books (Ascension, Catastrophe, Dolphin Flurry, and Planet’s Protection) bring the total book count to 60 items, but they grant zero SP and do not count toward the 56 of 56 Base Play Log Manuscript tally.',
  },
  intermission: {
    totalBooks: 28,
    pairedDrops: 14,
    startingLevelSp: 16,
    levelUpSp: 200,
    manuscriptSp: 140,
    spCapPerCharacter: 356,
    summary:
      'Yuffie and Sonon start at Level 25 (16 SP) and earn 25 level-ups at 8 SP each (200 SP) for 216 SP from levels, plus 14 Hard Mode manuscripts (140 SP) for a 356 SP cap each. All 28 of 28 INTERmission books drop as 14 paired Hard Mode rewards (7 Fort Condor Hard victories + 7 Hard bosses).',
  },
  chapter9Split: {
    headline: 'Chapter 9 Sam vs. Madam M Manuscript Split (2 Hard Runs Required)',
    twoRunRule:
      'Chocobo Sam’s and Madam M’s Wall Market quest pairs are mutually exclusive, so obtaining all 3 Cloud Chapter 9 manuscripts requires two Hard Mode passes through Hell House (4 Hard manuscripts in Chapter 9 total including Aerith Vol. IX from Hell House).',
    secondRunExitRule:
      'Manuscripts save immediately the moment a boss or quest target falls. Your second Hard Mode run of Chapter 9 does NOT need to finish the chapter — once the remaining manuscript drops, you can switch chapters right away.',
    routes: [
      {
        id: 'ch9-route-sam',
        patron: 'Chocobo Sam Route',
        questWithoutDrop: 'The Party Never Stops (NO manuscript drop)',
        questsWithDrops: [
          {
            questName: 'A Dynamite Body',
            enemies: '2× Bombs (Corneo Colosseum)',
            manuscript: 'Cloud — The Art of Swordplay Vol. X',
          },
        ],
      },
      {
        id: 'ch9-route-madam-m',
        patron: 'Madam M Route',
        questsWithDrops: [
          {
            questName: 'The Price of Thievery',
            enemies: 'Beck, Burke, Butch & Grungy Bandit',
            manuscript: 'Cloud — The Art of Swordplay Vol. VIII',
          },
          {
            questName: 'Shears’ Counterattack',
            enemies: 'Jury-Rigged Cutter (Corneo Colosseum)',
            manuscript: 'Cloud — The Art of Swordplay Vol. IX',
          },
        ],
      },
    ],
  },
};

export const HARD_MODE_CHAPTER_PLANS: readonly HardModeChapterPlan[] = [
  {
    id: 'hm-ch-01',
    chapter: 1,
    displayNumber: 'Ch. 1',
    campaign: 'Base Game',
    chapterTitle: 'The Destruction of Mako Reactor 1',
    spoilerSafeChapterTitle: 'The Destruction of Mako Reactor 1',
    hardManuscriptCount: 1,
    hardManuscriptBookCount: 1,
    manuscriptDrops: ['Barret — Sharpshooter’s Companion Vol. IV (Boss: Scorpion Sentinel)'],
    exitRule:
      'Manuscript saves on defeating Scorpion Sentinel; complete the escape timer to record the Hard Mode chapter clear.',
    makoShardBudget:
      '13 Mako Shards across Mako Reactor 1. Break every Shinra box before the core room so Cloud and Barret enter Scorpion Sentinel near full MP.',
    keyBosses: 'Scorpion Sentinel',
    spoilerSafeKeyBosses: 'Scorpion Sentinel',
    bossTactics: [
      'Link Elemental + Lightning on Cloud’s weapon and bring Thunder on both fighters to pressure Scorpion Sentinel rapidly.',
      'Use debris cover during Tail Laser and switch to Barret to break the Field Generator behind the boss during Phase 3.',
      'Heal with Prayer or Chakra during the escape countdown rather than spending MP on Curaga.',
    ],
    recommendedMateria: [
      'Elemental + Lightning (Weapon)',
      'Lightning',
      'Healing',
      'Prayer',
      'Chakra',
      'Steadfast Block',
    ],
  },
  {
    id: 'hm-ch-02',
    chapter: 2,
    displayNumber: 'Ch. 2',
    campaign: 'Base Game',
    chapterTitle: 'Fateful Encounters',
    spoilerSafeChapterTitle: 'Fateful Encounters',
    hardManuscriptCount: 1,
    hardManuscriptBookCount: 1,
    manuscriptDrops: ['Cloud — The Art of Swordplay Vol. IV (Boss: The Huntsman)'],
    exitRule:
      'Manuscript saves upon defeating The Huntsman; board the train to Sector 7 to log the Hard Mode chapter clear.',
    makoShardBudget:
      '8 Mako Shards along Sector 8 streets. Use Punisher Mode counters and Chakra on street patrols so Cloud keeps MP ready for the final ambush.',
    keyBosses: 'The Huntsman',
    spoilerSafeKeyBosses: 'The Huntsman',
    bossTactics: [
      'Bring Fire to clear Grenadiers and Guard Dogs quickly, plus Counterstance or Punisher Mode to reflect Riot Trooper and Huntsman melee strikes.',
      'Pair Magnify + Fire (or Magnify + Barrier) to control the dense final Shinra cordon around The Huntsman.',
      'Attack The Huntsman from behind or hit him with Fire to bypass his shield and build stagger safely.',
    ],
    recommendedMateria: [
      'Magnify + Fire',
      'Chakra',
      'Healing',
      'First Strike',
      'Steadfast Block',
      'HP Up',
    ],
  },
  {
    id: 'hm-ch-03',
    chapter: 3,
    displayNumber: 'Ch. 3',
    campaign: 'Base Game',
    chapterTitle: 'Home Sweet Slum',
    spoilerSafeChapterTitle: 'Home Sweet Slum',
    hardManuscriptCount: 2,
    hardManuscriptBookCount: 2,
    manuscriptDrops: [
      'Cloud — The Art of Swordplay Vol. V (Odd Job: Rat Problem — Doomrats)',
      'Tifa — Way of the Fist Vol. IV (Odd Job: On the Prowl — Wrath Hound)',
    ],
    exitRule:
      'Both Odd Job manuscripts save immediately on defeating the targets. Finish the chapter only if you need the Hard clear or want to lock in Tifa’s dress choice.',
    makoShardBudget:
      'Sector 7 Slums crates respawn whenever you Manual Save and reload. Rely on Chakra and Tifa’s melee chains during standard fights.',
    keyBosses: 'Side-job targets only (Doomrats, Wrath Hound, Cerulean Drake)',
    spoilerSafeKeyBosses: 'Side-job targets only (Doomrats, Wrath Hound, Cerulean Drake)',
    bossTactics: [
      'Against Doomrats, clear regular Wererats first with Triple Slash and use Ice magic to pressure the Doomrats before they gang up.',
      'Against Wrath Hound, block or Punisher-counter its lunges, apply Ice during its retreat, and unleash Tifa’s Unbridled Strength combos once Pressured.',
      'Skip non-manuscript Odd Jobs unless you are simultaneously locking in a new Tifa dress outcome.',
    ],
    recommendedMateria: ['Ice', 'First Strike', 'Chakra', 'Prayer', 'ATB Assist', 'Steadfast Block'],
  },
  {
    id: 'hm-ch-04',
    chapter: 4,
    displayNumber: 'Ch. 4',
    campaign: 'Base Game',
    chapterTitle: 'Mad Dash',
    spoilerSafeChapterTitle: 'Mad Dash',
    hardManuscriptCount: 2,
    hardManuscriptBookCount: 2,
    manuscriptDrops: [
      'Cloud — The Art of Swordplay Vol. VI (Boss: Roche — on-foot duel)',
      'Tifa — Way of the Fist Vol. V (Boss: Enigmatic Spectre)',
    ],
    exitRule:
      'Skipping the opening motorcycle chase via Options does NOT forfeit Roche’s manuscript (it drops from his on-foot duel). Finish the slums battle for the Hard clear.',
    makoShardBudget:
      'Skip the bike chase to start the warehouse assault with full MP. Break Shinra boxes inside the compound and slums before Roche and Enigmatic Spectre.',
    keyBosses: 'Roche, Enigmatic Spectre',
    spoilerSafeKeyBosses: 'Roche, Mysterious Entity',
    bossTactics: [
      'Link Elemental + Fire on Cloud’s weapon for Roche (Fire-weak) and punish his aggressive sword rushes with Punisher Mode and Counterstance.',
      'During the Sector 7 Slums defense, keep Magnify + Healing ready and focus down the Sweepers and Shock Troopers before turning to Enigmatic Spectre.',
      'Keep Tifa mobile against Enigmatic Spectre’s dark area attacks and use Focused Thrust and Focused Strike during its brief Pressure windows.',
    ],
    recommendedMateria: [
      'Elemental + Fire (Weapon)',
      'Magnify + Healing',
      'Prayer',
      'Chakra',
      'Barrier',
      'Revival',
    ],
  },
  {
    id: 'hm-ch-05',
    chapter: 5,
    displayNumber: 'Ch. 5',
    campaign: 'Base Game',
    chapterTitle: 'Dogged Pursuit',
    spoilerSafeChapterTitle: 'Dogged Pursuit',
    hardManuscriptCount: 1,
    hardManuscriptBookCount: 1,
    manuscriptDrops: ['Barret — Sharpshooter’s Companion Vol. V (Boss: Crab Warden)'],
    exitRule:
      'Manuscript saves on defeating Crab Warden; continue past the boss room to complete the chapter on Hard.',
    makoShardBudget:
      '13 Mako Shards throughout Corkscrew Tunnel. Smash crates before the Section E turret room and enter Crab Warden with strong MP reserves on Barret and Cloud.',
    keyBosses: 'Crab Warden',
    spoilerSafeKeyBosses: 'Crab Warden',
    bossTactics: [
      'Equip Lightning across the whole party and link Elemental + Lightning on Cloud’s or Tifa’s weapon to break Crab Warden’s armored legs and Auxiliary Generator.',
      'Watch the electrified rail sections during Surge — move to dry track immediately rather than standing in continuous Lightning damage.',
      'Use Barret’s Maximum Fury and Overcharge to clear Slug-Ray drones quickly before they interrupt healing.',
    ],
    recommendedMateria: [
      'Elemental + Lightning (Weapon)',
      'Lightning',
      'Magnify + Healing',
      'Prayer',
      'Chakra',
      'Steadfast Block',
    ],
  },
  {
    id: 'hm-ch-06',
    chapter: 6,
    displayNumber: 'Ch. 6',
    campaign: 'Base Game',
    chapterTitle: 'Light the Way',
    spoilerSafeChapterTitle: 'Light the Way',
    hardManuscriptCount: 1,
    hardManuscriptBookCount: 1,
    manuscriptDrops: [
      'Tifa — Way of the Fist Vol. VI (Plate Ventilation Facilities — Hard Mode field chest to the LEFT after the second fan-room door)',
    ],
    exitRule:
      'Only field-chest Weapon Manuscript in the entire game (belongs to Tifa, not Barret). It saves immediately on opening the chest; continue to the cargo lift for the Hard clear.',
    makoShardBudget:
      'Plate walkway Shinra boxes restore MP while shutting down the 3 sun lamps. Save MP for the 1-minute timed ventilation-room wave.',
    keyBosses: 'Timed ventilation-room encounter (Queen Grashtrike + 3× Grashtrikes)',
    spoilerSafeKeyBosses: 'Timed ventilation-room encounter (Queen Grashtrike + 3× Grashtrikes)',
    bossTactics: [
      'Bring Magnify + Ice and First Strike to beat the 1-minute timed fan-room wave cleanly (second-attempt wave on Hard: 1× Queen Grashtrike + 3× Grashtrikes).',
      'Once the second door unlocks, immediately look to the LEFT for Tifa’s Hard Mode manuscript chest instead of turning right toward the old Chocobo & Moogle console.',
      'Use Lightning on Sentry Guns and Barret’s ranged attacks on flying Terpsicolts to keep MP high on the upper catwalks.',
    ],
    recommendedMateria: [
      'Magnify + Ice',
      'First Strike',
      'Lightning',
      'Prayer',
      'Chakra',
      'ATB Boost',
    ],
  },
  {
    id: 'hm-ch-07',
    chapter: 7,
    displayNumber: 'Ch. 7',
    campaign: 'Base Game',
    chapterTitle: 'A Trap Is Sprung',
    spoilerSafeChapterTitle: 'A Trap Is Sprung',
    hardManuscriptCount: 1,
    hardManuscriptBookCount: 1,
    manuscriptDrops: ['Barret — Sharpshooter’s Companion Vol. VI (Boss: Airbuster)'],
    exitRule:
      'Manuscript saves upon defeating Airbuster; watch the reactor bridge finale to log the Hard Mode chapter clear.',
    makoShardBudget:
      'Reactor 5 hallway crates refill MP before the bridge. Discard Big Bomber Shells and AI Cores at the keycard terminals to sharply reduce Airbuster’s damage and healing demand.',
    keyBosses: 'Airbuster',
    spoilerSafeKeyBosses: 'Airbuster',
    bossTactics: [
      'Use Lightning on every character and link Elemental + Lightning on Cloud’s or Tifa’s weapon (or Elemental + Lightning on Armor if you want safer protection against Tankbuster).',
      'Split Cloud and Tifa on opposite sides of Airbuster in Phase 1 so whoever is behind it lands heavy back-attack damage while the front ally blocks.',
      'When Airbuster detaches its hands or flies away from the bridge, lean on Barret’s ranged ATB skills and cast Thundaga before Tankbuster fires.',
    ],
    recommendedMateria: [
      'Elemental + Lightning (Weapon)',
      'Lightning',
      'Magnify + Healing',
      'Barrier',
      'Prayer',
      'Revival',
    ],
  },
  {
    id: 'hm-ch-08',
    chapter: 8,
    displayNumber: 'Ch. 8',
    campaign: 'Base Game',
    chapterTitle: 'Budding Bodyguard',
    spoilerSafeChapterTitle: 'Budding Bodyguard',
    hardManuscriptCount: 6,
    hardManuscriptBookCount: 6,
    manuscriptDrops: [
      'Cloud — The Art of Swordplay Vol. VII (Boss: Reno)',
      'Aerith — Telluric Scriptures Vol. IV (Boss: Rude)',
      'Aerith — Telluric Scriptures Vol. V (Odd Job: Weapons on a Rampage — Mark II Monodrives)',
      'Aerith — Telluric Scriptures Vol. VI (Odd Job: Kids on Patrol — Hedgehog Pie King)',
      'Aerith — Telluric Scriptures Vol. VII (Odd Job: The Angel of the Slums — Chromogger)',
      'Aerith — Telluric Scriptures Vol. VIII (Odd Job: Paying Respects — Venomantises)',
    ],
    exitRule:
      'All 6 manuscripts drop from bosses and Odd Job sub-bosses and save immediately (even without turning quests in, protecting Aerith’s dress flags). Finish the chapter for the Hard clear.',
    makoShardBudget:
      'Sector 5 Slums crates refresh via Manual Save and reload between all 4 Hard Odd Jobs. Have Aerith cast Soul Drain on staggered sub-bosses to keep her MP topped off.',
    keyBosses: 'Reno, Rude, and 4 Hard Odd Job sub-bosses',
    spoilerSafeKeyBosses: 'Reno, Rude, and 4 Hard Odd Job sub-bosses',
    bossTactics: [
      'Against Reno, link Elemental + Lightning on Armor to neutralize his EM Mines and Punisher-counter or Counterstance every melee lunge.',
      'Against Rude, exploit his Wind weakness from Aerith’s Arcane Ward while dodging his grapple throws; finish the fight quickly once he enters his grounded Pressure state.',
      'For Paying Respects (2× Venomantis), equip Warding + Poison or Star Pendant and cast Ice; for The Angel of the Slums (Chromogger), use Lightning; for Kids on Patrol, clear small Hedgehog Pies before interrupting Hedgehog Pie King with Ice.',
    ],
    recommendedMateria: [
      'Elemental + Lightning (Armor for Reno)',
      'Wind',
      'Ice',
      'Lightning',
      'Magnify + Healing',
      'Prayer',
    ],
  },
  {
    id: 'hm-ch-09',
    chapter: 9,
    displayNumber: 'Ch. 9',
    campaign: 'Base Game',
    chapterTitle: 'The Town That Never Sleeps',
    spoilerSafeChapterTitle: 'The Town That Never Sleeps',
    hardManuscriptCount: 4,
    hardManuscriptBookCount: 4,
    manuscriptDrops: [
      'Aerith — Telluric Scriptures Vol. IX (Boss: Hell House)',
      'Cloud — The Art of Swordplay Vol. VIII (Madam M route — The Price of Thievery: Beck, Burke, Butch & Grungy Bandit)',
      'Cloud — The Art of Swordplay Vol. IX (Madam M route — Shears’ Counterattack: Jury-Rigged Cutter)',
      'Cloud — The Art of Swordplay Vol. X (Chocobo Sam route — A Dynamite Body: 2× Bombs)',
    ],
    exitRule:
      'Requires 2 Hard runs to get both Sam’s and Madam M’s exclusive books (Hell House must be beaten twice). The 2nd Hard run does NOT need to finish the chapter once the remaining book drops.',
    makoShardBudget:
      'Break Collapsed Expressway and Wall Market crates, and Manual Save then reload before starting the route Odd Jobs. Use Aerith’s Soul Drain during Hell House staggers.',
    keyBosses: 'Hell House, Grungy Bandit crew, Jury-Rigged Cutter, 2× Bombs',
    spoilerSafeKeyBosses: 'Hell House, Grungy Bandit crew, Jury-Rigged Cutter, 2× Bombs',
    bossTactics: [
      'For Hell House, equip all 4 base elements (Fire, Ice, Lightning, Wind) plus Poison (Bioga deals steady damage through barriers) and carry Triple Slash to clear the 3 Hard Mode Tonberries the instant they spawn.',
      'When Hell House summons Sweeper and Cutter near the end of Phase 3, stay behind cover during Heavensward and immediately hit the opposite element to its glowing window color.',
      'For A Dynamite Body (2× Bombs), link Elemental + Fire on Cloud’s Armor to absorb Fire explosions and pressure them with non-Fire physical/magic strikes (Focused Thrust, Braver, or Blizzard when stationary); for Jury-Rigged Cutter, bring Lightning, Stop, and Counterstance.',
    ],
    recommendedMateria: [
      'Fire + Ice + Lightning + Wind',
      'Poison (Bioga)',
      'Elemental + Fire (Armor for Bombs)',
      'Magnify + Healing',
      'Prayer',
      'Revival',
    ],
  },
  {
    id: 'hm-ch-10',
    chapter: 10,
    displayNumber: 'Ch. 10',
    campaign: 'Base Game',
    chapterTitle: 'Rough Waters',
    spoilerSafeChapterTitle: 'Rough Waters',
    hardManuscriptCount: 1,
    hardManuscriptBookCount: 1,
    manuscriptDrops: ['Tifa — Way of the Fist Vol. VII (Boss: Abzu)'],
    exitRule:
      'Manuscript saves right after the opening Abzu boss fight; navigate the sewers to Sector 7 to log the Hard Mode chapter clear.',
    makoShardBudget:
      '12 Mako Shards appear AFTER the opening Abzu fight along the sewer tunnels. Spend Fire MP freely to defeat Abzu cleanly, then rebuild MP from the 12 post-boss shards.',
    keyBosses: 'Abzu',
    spoilerSafeKeyBosses: 'Abzu',
    bossTactics: [
      'Abzu opens the chapter immediately — equip Elemental + Fire on Cloud’s or Tifa’s weapon and double-cast Firaga from Aerith’s Arcane Ward to shatter his horns.',
      'Equip Warding + Poison or Star Pendants so Backwater Blast does not drain your HP with Poison.',
      'After Abzu, use Fire and Toad protection (Enfeeblement Ring or cleansing spells) against Hard Mode Sahagins while collecting the 12 sewer Mako Shards.',
    ],
    recommendedMateria: [
      'Elemental + Fire (Weapon)',
      'Fire',
      'Warding + Poison',
      'Magnify + Healing',
      'Prayer',
      'Chakra',
    ],
  },
  {
    id: 'hm-ch-11',
    chapter: 11,
    displayNumber: 'Ch. 11',
    campaign: 'Base Game',
    chapterTitle: 'Haunted',
    spoilerSafeChapterTitle: 'Haunted',
    hardManuscriptCount: 2,
    hardManuscriptBookCount: 2,
    manuscriptDrops: [
      'Aerith — Telluric Scriptures Vol. X (Boss: Ghoul)',
      'Tifa — Way of the Fist Vol. VIII (Boss: Eligor)',
    ],
    exitRule:
      'Both boss manuscripts save immediately on victory. Finish the Train Graveyard exit sequence to record the Hard Mode chapter clear.',
    makoShardBudget:
      'Train Graveyard Shinra boxes bridge Ghoul and Eligor. Use Aerith’s Soul Drain on staggered ghosts and rely on Prayer so full MP remains for Eligor.',
    keyBosses: 'Ghoul, Eligor',
    spoilerSafeKeyBosses: 'Ghoul, Eligor',
    bossTactics: [
      'Against Ghoul, remember it swaps between physical immunity (wraith form — use Fire and healing spells, since Cure hurts undead!) and magic immunity (crimson form — switch to Cloud and Tifa melee).',
      'Against Eligor, bring Ice for weakness pressure, Subversion (Breach) to strip Reflect so your spells do not bounce back, and Wind to knock it down when airborne.',
      'Equip Steal only if you still lack Aerith’s Bladed Staff; otherwise prioritize Barrier, Revival, and Elemental + Ice on Cloud’s weapon.',
    ],
    recommendedMateria: [
      'Elemental + Ice (Weapon)',
      'Fire',
      'Subversion (Breach)',
      'Wind',
      'Magnify + Healing',
      'Prayer',
    ],
  },
  {
    id: 'hm-ch-12',
    chapter: 12,
    displayNumber: 'Ch. 12',
    campaign: 'Base Game',
    chapterTitle: 'Fight for Survival',
    spoilerSafeChapterTitle: 'Fight for Survival',
    hardManuscriptCount: 1,
    hardManuscriptBookCount: 1,
    manuscriptDrops: ['Barret — Sharpshooter’s Companion Vol. VII (Boss: Reno & Rude)'],
    exitRule:
      'Manuscript saves upon defeating Reno & Rude atop the pillar; complete the pillar finale to log the Hard Mode chapter clear.',
    makoShardBudget:
      '12 Mako Shards appear while climbing the Sector 7 Support Pillar. Use Barret’s Chakra and physical abilities on Shinra squads to preserve Cloud’s and Tifa’s MP for the summit.',
    keyBosses: 'Reno & Rude',
    spoilerSafeKeyBosses: 'Reno & Rude',
    bossTactics: [
      'Link Elemental + Lightning on Armor for Cloud or Tifa to absorb Reno’s EM Mines and helicopter lightning traps while countering Reno’s rushes with Punisher Mode.',
      'Focus Reno down first so he cannot lay mines while Rude pressures you; switch to Wind magic once Rude lands to build rapid stagger.',
      'Use Barret’s Lifesaver paired with Chakra and Steadfast Block to soak helicopter gunfire safely.',
    ],
    recommendedMateria: [
      'Elemental + Lightning (Armor)',
      'Wind',
      'Magnify + Healing',
      'Chakra',
      'Prayer',
      'Steadfast Block',
    ],
  },
  {
    id: 'hm-ch-13',
    chapter: 13,
    displayNumber: 'Ch. 13',
    campaign: 'Base Game',
    chapterTitle: 'A Broken World',
    spoilerSafeChapterTitle: 'A Broken World',
    hardManuscriptCount: 1,
    hardManuscriptBookCount: 1,
    manuscriptDrops: ['Barret — Sharpshooter’s Companion Vol. VIII (Boss: Failed Experiment)'],
    exitRule:
      'Manuscript saves upon defeating Failed Experiment; finish the chapter wrap-up in Sector 5 to record the Hard Mode chapter clear.',
    makoShardBudget:
      '9 Mako Shards through the Underground Test Site — the final shard (#9) sits behind the ventilation fan right before Failed Experiment. Break it before entering the boss chamber.',
    keyBosses: 'Failed Experiment',
    spoilerSafeKeyBosses: 'Failed Experiment',
    bossTactics: [
      'Equip Ice on Barret and Tifa (and Elemental + Ice on Tifa’s weapon) to exploit Failed Experiment’s core weakness.',
      'Use Barret’s Maximum Fury or Magnify + Fire to clear Unknown Entity reinforcements immediately whenever Failed Experiment climbs the walls.',
      'When its Appendage extends, focus fire on the Appendage to trigger a clean Pressure state, then raise the stagger bonus with Tifa’s True Strike.',
    ],
    recommendedMateria: [
      'Elemental + Ice (Weapon)',
      'Ice',
      'Magnify + Fire',
      'Prayer',
      'Chakra',
      'Revival',
    ],
  },
  {
    id: 'hm-ch-14',
    chapter: 14,
    displayNumber: 'Ch. 14',
    campaign: 'Base Game',
    chapterTitle: 'In Search of Hope',
    spoilerSafeChapterTitle: 'In Search of Hope',
    hardManuscriptCount: 8,
    hardManuscriptBookCount: 8,
    manuscriptDrops: [
      'Cloud — The Art of Swordplay Vol. XI (Odd Job: Tomboy Bandit — Beastmaster & Hellhound)',
      'Barret — Sharpshooter’s Companion Vol. IX (Odd Job: Malicious Goons — Tonberry)',
      'Barret — Sharpshooter’s Companion Vol. X (Odd Job: Subterranean Menace — Type-0 Behemoth)',
      'Barret — Sharpshooter’s Companion Vol. XI (Odd Job: Chocobo Search — Rust Drake)',
      'Tifa — Way of the Fist Vol. IX (Boss: Abzu & Abzu Shoats)',
      'Tifa — Way of the Fist Vol. X (Odd Job: Missing Children — Phantoms)',
      'Tifa — Way of the Fist Vol. XI (Odd Job: Chocobo Search — Trypapolises)',
      'Tifa — Way of the Fist Vol. XII (Odd Job: Corneo’s Secret Stash — Sahagin Prince)',
    ],
    exitRule:
      'All 8 Hard manuscripts save immediately on defeating each boss or sub-boss. Climb the Plate wall only when ready to record the Chapter 14 Hard clear.',
    makoShardBudget:
      'Chocobo Coach rides reset Sector 5 and Sector 6 Shinra crates, giving unlimited free Mako Shard refills between all 8 Hard manuscript battles and the sewer Abzu rematch.',
    keyBosses: 'Abzu & Abzu Shoats, Tonberry, Type-0 Behemoth, Hellhound, Rust Drake, Sahagin Prince',
    spoilerSafeKeyBosses:
      'Abzu & Abzu Shoats, Tonberry, Type-0 Behemoth, Hellhound, Rust Drake, Sahagin Prince',
    bossTactics: [
      'Against Tonberry (Malicious Goons), link Warding + Subversion on Armor to block instant death from Chef’s Knife, and strike from behind immediately after dodging Scourge.',
      'Against Type-0 Behemoth (Subterranean Menace), NEVER cast spells while its Horns are intact (triggers Counter Flare) — cripple Lower Body and Upper Body with melee first, then destroy the Horns.',
      'Against Hellhound (Tomboy Bandit), extinguish its red flame with Ice and its purple dark flame with Cure/Healing spells (and cast Sleep!); against Abzu & Abzu Shoats, clear the Shoats with Magnify + Fire before focusing Abzu.',
    ],
    recommendedMateria: [
      'Warding + Subversion (Armor for Tonberry)',
      'Elemental + Fire (Weapon)',
      'Ice',
      'Wind',
      'Magnify + Healing',
      'Prayer',
    ],
  },
  {
    id: 'hm-ch-15',
    chapter: 15,
    displayNumber: 'Ch. 15',
    campaign: 'Base Game',
    chapterTitle: 'The Day Midgar Stood Still',
    spoilerSafeChapterTitle: 'The Day Midgar Stood Still',
    hardManuscriptCount: 1,
    hardManuscriptBookCount: 1,
    manuscriptDrops: ['Barret — Sharpshooter’s Companion Vol. XII (Boss: The Valkyrie)'],
    exitRule:
      'Manuscript saves on defeating The Valkyrie; reach the top of the wreckage to log the Hard Mode chapter clear.',
    makoShardBudget:
      'Shinra crates are sparse along the Sector 7 Plate climb. Rely on Chakra, Prayer, and physical attacks against Helitroopers and Blast-Rays so full MP stays intact for The Valkyrie.',
    keyBosses: 'The Valkyrie',
    spoilerSafeKeyBosses: 'The Valkyrie',
    bossTactics: [
      'Major Hard Mode Change: The Valkyrie loses its Lightning weakness and is weak ONLY to Wind! Link Elemental + Wind on Barret’s weapon and cast Aerora/Aeroga in Phases 1–2 (save Lightning for mechs on the climb).',
      'Equip Magnify + Cleansing (party Resist) for Phase 2 Poison/Sleep hazard zones; in Phase 3, lure the faster 1-second blue Satellite Cannon beam onto The Valkyrie to pressure it while hiding behind debris during Anti-Personnel Machine Gun.',
      'Link Elemental + Fire on Armor if you want steady healing during its final phase flame sweeps.',
    ],
    recommendedMateria: [
      'Elemental + Wind (Barret Weapon)',
      'Magnify + Cleansing (or Healing)',
      'Time (Stop)',
      'Lightning (Plate Climb Mechs)',
      'Barrier',
      'Prayer',
    ],
  },
  {
    id: 'hm-ch-16',
    chapter: 16,
    displayNumber: 'Ch. 16',
    campaign: 'Base Game',
    chapterTitle: 'The Belly of the Beast',
    spoilerSafeChapterTitle: 'The Belly of the Beast',
    hardManuscriptCount: 1,
    hardManuscriptBookCount: 1,
    manuscriptDrops: ['Cloud — The Art of Swordplay Vol. XII (Boss: Specimen H0512)'],
    exitRule:
      'Manuscript saves upon defeating Specimen H0512; rest at the post-boss bench and clear Hojo’s 2-wave elevator ambush afterward to record the Hard Mode chapter clear.',
    makoShardBudget:
      'CRITICAL GAUNTLET: 0 Mako Shards in the entire chapter! Take the 59-flight stairs to skip lobby combat, use Chakra/Prayer and physical combos through 64F, and reserve roughly 40 MP per character AFTER Specimen H0512 for Hojo’s post-boss 2-wave elevator ambush.',
    isCriticalMpGauntlet: true,
    keyBosses: 'Specimen H0512, followed by Hojo’s 2-wave elevator ambush',
    spoilerSafeKeyBosses: 'Specimen H0512, followed by Hojo’s 2-wave elevator ambush',
    bossTactics: [
      'Conserve MP aggressively across the garage and upper floors — Barret’s Lifesaver + Chakra, First Strike + Triple Slash, and Tifa’s melee combos clear Shinra waves at 0 MP.',
      'Against Specimen H0512 (lower Physical DEF than MDEF; Sleep works in Phase 1!), link Warding + Poison or Star Pendants against Mako Poison Breath, clear H0512-OPT helpers with Triple Slash, and cripple its Left Claw with physical skills.',
      'Save ~40 MP per character AFTER Specimen H0512 for Hojo’s 2-wave elevator ambush (Grenadiers + Riot Troopers, then 2× Armored Shock Troopers — use Lightning and Counterstance).',
    ],
    recommendedMateria: [
      'Warding + Poison',
      'Binding (Sleep)',
      'Lightning (Post-Boss Elevator)',
      'Fire (Shielded Troopers)',
      'Prayer',
      'Chakra',
    ],
  },
  {
    id: 'hm-ch-17',
    chapter: 17,
    displayNumber: 'Ch. 17',
    campaign: 'Base Game',
    chapterTitle: 'Deliverance from Chaos',
    spoilerSafeChapterTitle: 'Deliverance from Chaos',
    hardManuscriptCount: 8,
    hardManuscriptBookCount: 8,
    manuscriptDrops: [
      'Cloud — The Art of Swordplay Vol. XIII (Ch. 17 Combat Simulator: Cloud vs. 3-C SOLDIER Candidates)',
      'Barret — Sharpshooter’s Companion Vol. XIII (Ch. 17 Combat Simulator: Barret vs. 3-C SOLDIER Candidates)',
      'Tifa — Way of the Fist Vol. XIII (Ch. 17 Combat Simulator: Tifa vs. 3-C SOLDIER Candidates)',
      'Aerith — Telluric Scriptures Vol. XI (Ch. 17 Combat Simulator: Aerith vs. 3-C SOLDIER Candidates)',
      'Aerith — Telluric Scriptures Vol. XII (Boss: Swordipede)',
      'Tifa — Way of the Fist Vol. XIV (Boss: Jenova Dreamweaver)',
      'Cloud — The Art of Swordplay Vol. XIV (Boss: Rufus & Darkstar)',
      'Aerith — Telluric Scriptures Vol. XIII (Boss: The Arsenal)',
    ],
    exitRule:
      'All 4 Combat Simulator solo manuscripts and all 4 story boss manuscripts save immediately. Clear the Combat Simulator early via Chapter Select, then finish the roof escape for the Hard clear.',
    makoShardBudget:
      'CRITICAL GAUNTLET: 0 Mako Shards after taking the elevator to the 70F Roof for 3 consecutive bosses (Jenova Dreamweaver, Rufus & Darkstar, and The Arsenal). Refill in The Drum first and strictly conserve Aerith’s MP for The Arsenal (use Soul Drain on every stagger!).',
    isCriticalMpGauntlet: true,
    keyBosses: 'Brain Pod, Swordipede, Jenova Dreamweaver, Rufus & Darkstar, The Arsenal',
    spoilerSafeKeyBosses:
      'Brain Pod, Swordipede, Ch. 17 Experimental Entity, Ch. 17 Executive Duelist & Guard Hound, The Arsenal',
    bossTactics: [
      'Use Lightning on Brain Pod and Drum mechs, watch for the □ menu swap at 50% HP on Swordipede, and hold Aerith’s MP low-spend throughout The Drum.',
      'Against Jenova Dreamweaver (immune to Slow and Stop — equip Protective Boots against Space-Time Vortex Stop puddles!), clear Tentacles with Triple Slash + physical melee, guard Masamune Laser during Reflect to extend Pressure, and use Aerith’s Soul Drain while staggered.',
      'Against Rufus & Darkstar, sever Darkstar’s link with Triple Slash and Counterstance first; against Rufus, cast Sleep or wait for Reload and hit him with Braver for an instant 100% stagger.',
      'Against The Arsenal (Barret & Aerith), destroy the 3 Barrier Drones (1,500+ damage to Cannon triggers Red XIII’s Sidewinder), rotate a second element alongside Lightning when Adaptive Defense Protocol shifts resistance, and hide behind debris for Cry Havoc.',
    ],
    recommendedMateria: [
      'Binding (Sleep for Rufus)',
      'Lightning + Secondary Element',
      'Time (Haste)',
      'Magnify + Healing',
      'Prayer',
      'Revival',
    ],
  },
  {
    id: 'hm-ch-18',
    chapter: 18,
    displayNumber: 'Ch. 18',
    campaign: 'Base Game',
    chapterTitle: 'Destiny’s Crossroads',
    spoilerSafeChapterTitle: 'Final Chapter',
    hardManuscriptCount: 2,
    hardManuscriptBookCount: 2,
    manuscriptDrops: [
      'Barret — Sharpshooter’s Companion Vol. XIV (Boss: Whisper Harbinger)',
      'Aerith — Telluric Scriptures Vol. XIV (Boss: Sephiroth)',
    ],
    exitRule:
      'Skip the opening highway motorcycle chase via Options without penalty. Defeat both final bosses and reach the credits to claim both manuscripts and complete Hardened Veteran.',
    makoShardBudget:
      'Skip the highway chase to start on foot at full HP and MP. Break the Shinra boxes along the short expressway platform before crossing the portal.',
    keyBosses: 'Motor Ball (skippable via Options), Whisper Harbinger, Sephiroth',
    spoilerSafeKeyBosses: 'Highway Mech (skippable via Options), Late-Game Fate Entity, Chapter 18 Final Boss',
    bossTactics: [
      'Against Whisper Harbinger and its trio (Whisper Rubrum, Whisper Viridi, Whisper Croceo), use Counterstance on Rubrum, keep Magnify + Healing or Prayer ready for Whisper Bahamut’s Megaflare, and avoid spending heavy MP early.',
      'Against Sephiroth, equip Steadfast Block, Revival, and Counterstance on Cloud; counter Telluric Fury and melee combos in Punisher Mode, and bring Barrier (Manawall) plus Weapon Level 6 Reprieve to survive Octaslash and Heartless Angel.',
      'Match Sephiroth’s elemental infusion in Phase 3 with the opposite element from Aerith or Cloud to interrupt his pressure chain and finish cleanly before his countdown.',
    ],
    recommendedMateria: [
      'Magnify + Healing',
      'Barrier (Manawall)',
      'Steadfast Block',
      'Revival',
      'Prayer',
      'Elemental + Fire or Ice (Armor)',
    ],
  },
  {
    id: 'hm-ch-19',
    chapter: 19,
    displayNumber: 'DLC Ch. 1',
    campaign: 'INTERmission',
    chapterTitle: 'Wutai’s Finest',
    spoilerSafeChapterTitle: 'Wutai’s Finest',
    hardManuscriptCount: 10,
    hardManuscriptBookCount: 20,
    manuscriptDrops: [
      'Yuffie & Sonon Vol. I–VII Pairs — 7 Fort Condor Hard Opponents (Kyrie, Shinra Middle Manager, Johnny, Jessie, Roche, Wedge, Grandmaster Chadley = 14 books)',
      'Yuffie & Sonon Vol. VIII Pair — Boss: Horned Cripshay (2 books)',
      'Yuffie & Sonon Vol. IX Pair — Boss: Levrikon (2 books)',
      'Yuffie & Sonon Vol. X Pair — Boss: Gigantipede (2 books)',
    ],
    exitRule:
      'All 10 paired drops (20 books) save immediately upon each victory. Board the train past Gigantipede to record the INTERmission Chapter 1 Hard clear.',
    makoShardBudget:
      'Fort Condor Hard uses zero battle MP. Between bosses, smash Sector 7 Slums and pillar crates (purple chairs restore HP only) and rely on Yuffie’s 0-MP Elemental Ninjutsu to conserve MP.',
    keyBosses: 'Horned Cripshay, Levrikon, Gigantipede (plus 7 Fort Condor Hard matches)',
    spoilerSafeKeyBosses: 'Horned Cripshay, Levrikon, Gigantipede (plus 7 Fort Condor Hard matches)',
    bossTactics: [
      'Clear all 7 Fort Condor Hard opponents using an aggressive Vanguard/Ranged deck on Grandmaster or Assassin Board to collect 14 books and boost both characters toward Level 6 weapons before fighting Gigantipede.',
      'Against Horned Cripshay and Levrikon, switch Yuffie’s Ninjutsu to Ice or Fire (0 MP) and stay Synergized with Sonon for fast Windstorm and Art of War stagger damage.',
      'Against Gigantipede, switch to Lightning Ninjutsu, link Elemental + Lightning on Yuffie’s Armor or Weapon, and dodge electrical sweeps with Brumal Form.',
    ],
    recommendedMateria: [
      'Elemental + Lightning',
      'Magnify + Healing',
      'Magnify + Time (Haste)',
      'Synergy + Lightning or Wind',
      'Prayer',
      'Chakra',
    ],
  },
  {
    id: 'hm-ch-20',
    chapter: 20,
    displayNumber: 'DLC Ch. 2',
    campaign: 'INTERmission',
    chapterTitle: 'Covert Ops',
    spoilerSafeChapterTitle: 'Covert Ops',
    hardManuscriptCount: 4,
    hardManuscriptBookCount: 8,
    manuscriptDrops: [
      'Yuffie & Sonon Vol. XI Pair — Boss: Deathwheel (2 books)',
      'Yuffie & Sonon Vol. XII Pair — Boss: The Crimson Mare (2 books)',
      'Yuffie & Sonon Vol. XIII Pair — Boss: Projector (2 books)',
      'Yuffie & Sonon Vol. XIV Pair — Boss: Nero (2 books)',
    ],
    exitRule:
      'All 4 paired boss drops (8 books) save immediately on defeat. Clear Nero to finish all 28 of 28 INTERmission manuscripts and unlock The Road to Revenge.',
    makoShardBudget:
      'CRITICAL GAUNTLET: The last Mako Shard sits west of the purple chair before 12 consecutive battles (4 Shinra Trials, Deathwheel, The Crimson Mare, Shinra Soldiers, 4 Simulator waves, and Nero). Manual Save and reload at that crate if needed, lean on 0-MP Ninjutsu, Prayer, and Chakra, and save MP for The Crimson Mare and Nero.',
    isCriticalMpGauntlet: true,
    keyBosses: 'Deathwheel, The Crimson Mare, Projector, Nero',
    spoilerSafeKeyBosses: 'Deathwheel, INTERmission Ch. 2 Mech Boss, Projector, INTERmission Final Boss',
    bossTactics: [
      'Equip Firebird Armlet on Sonon for innate Reprieve across the 12-battle gauntlet; hit Deathwheel from behind with 0-MP Fire, Ice, or Wind Ninjutsu (it resists Lightning), then switch to Lightning Ninjutsu against The Crimson Mare.',
      'Against The Crimson Mare, clear Sentry Launchers, hit the exposed cockpit with Fire to pressure the mech, destroy both Makocannons in Phase 2, and dodge sweeps with Brumal Form.',
      'Against Diabolic Creation & Projector, save ATB while finishing Ice-weak Diabolic Creation, then hit Projector’s exposed core with Fire/Ice/Wind Ninjutsu + Synergized Windstorm + Synergized Art of War (Projector resists Lightning).',
      'Against Nero, equip Ribbon or Healing Carcanet, evade Creeping Darkness with Brumal Form, pressure with Throw + Windstorm, and save Synergized Art of War or Bloodbath to shatter Phase 4 Abyssal Wings.',
    ],
    recommendedMateria: [
      'Magnify + Healing',
      'Magnify + Barrier (Manawall)',
      'Synergy + Wind or Ice',
      'Prayer',
      'Chakra',
      'Revival',
    ],
  },
];

export const COMBAT_SIM_MASTER_LOADOUTS: readonly CombatSimMasterLoadout[] = [
  {
    id: 'hm-sim-top-secrets',
    name: 'Three-Person Team vs. Top Secrets',
    spoilerSafeName: 'Three-Person Team vs. Top Secrets (Base Endgame Gauntlet)',
    shortTabLabel: 'Base Top Secrets',
    spoilerSafeShortTabLabel: 'Base Top Secrets',
    campaign: 'Base Game',
    unlockRequirements:
      'Chapter 17 Hard Combat Simulator (Chapter Select). Requires all 20 Chadley Battle Intel reports, all 11 Corneo Colosseum bouts, and all 13 prior Base Combat Simulator challenges.',
    betweenRoundRecovery:
      '50% HP and 30% MP restored between rounds on Hard Mode (the in-game description lists 50% MP, but verified Hard Mode recovery is 30% MP).',
    reward:
      '1× Götterdämmerung (starts every fight with a full Limit gauge and gradually refills Limit) + Ultimate Weapon Gold trophy.',
    keyMechanics: [
      'Only 1 Summon total is permitted across all 5 rounds — save it for Round 4 (Bahamut + Ifrit) or Round 5.',
      'Equip 2× maxed Elemental + Fire on Armor (2 party members) so Round 4 Ifrit and Round 5 Pride and Joy Prototype floor fire pools heal your team instead of draining MP.',
      'Survive Bahamut’s 9,999 Megaflare with Manawall (Magnify + Barrier), Weapon Level 6 Reprieve, or Revival Earrings — or interrupt his countdowns before zero.',
    ],
    partyBuilds: [
      {
        id: 'build-ts-safe',
        label: 'Cloud + Aerith + Barret (Safe Consistency)',
        summary:
          'Balanced survival setup with Barret’s Lifesaver and Barrier (Manawall), Aerith’s Magnify + Healing, Arcane Ward double-casts, and Soul Drain MP loop, plus Cloud’s Counterstance and Elemental + Fire armor.',
        members: [
          {
            character: 'Cloud',
            weapon: 'Buster Sword or Twin Stinger (6 slots, Reprieve)',
            armor: 'Chain Bangle (4 slots)',
            accessory: 'Champion Belt',
            materia:
              'Elemental + Fire (Armor — maxed), Lightning, Healing, Prayer, Steadfast Block, Revival, HP Up ×2, Bahamut',
          },
          {
            character: 'Aerith',
            weapon: 'Reinforced Staff or Mythril Rod (6 slots, Reprieve)',
            armor: 'Force Bracelet (4 slots)',
            accessory: 'Healing Carcanet or Circlet',
            materia:
              'Elemental + Fire (Armor — maxed), Magnify + Healing, Lightning, Magic Up ×2, MP Up, HP Up, Revival, Shiva',
          },
          {
            character: 'Barret',
            weapon: 'Big Bertha (6 slots, Reprieve)',
            armor: 'Supreme Bracer or Geometric Bracelet (4 slots)',
            accessory: 'Revival Earrings or Champion Belt',
            materia:
              'Barrier (Manawall), Time (Haste / Stop), Lightning, Chakra, Prayer, Steadfast Block, HP Up ×2, Leviathan',
          },
        ],
      },
      {
        id: 'build-ts-fast',
        label: 'Cloud + Tifa + Aerith (Fast Stagger)',
        summary:
          'High-speed stagger setup that pairs Tifa’s Unbridled Strength and True Strike multiplier climbs with Aerith’s Arcane Ward double-casts to clear Bahamut before Megaflare.',
        members: [
          {
            character: 'Cloud',
            weapon: 'Twin Stinger or Mythril Saber (6 slots, Reprieve)',
            armor: 'Chain Bangle (4 slots)',
            accessory: 'Transference Module or Champion Belt',
            materia:
              'Elemental + Fire (Armor — maxed), Fire, Lightning, Healing, First Strike, Steadfast Block, HP Up ×2, Bahamut',
          },
          {
            character: 'Tifa',
            weapon: 'Metal Knuckles or Sonic Strikers (6 slots, Reprieve)',
            armor: 'Force Bracelet (4 slots)',
            accessory: 'Champion Belt',
            materia:
              'Elemental + Fire (Armor — maxed), Time (Stop / Haste), Parry, Skill Master, ATB Assist, Prayer, Revival, HP Up ×2',
          },
          {
            character: 'Aerith',
            weapon: 'Mythril Rod (6 slots)',
            armor: 'Geometric Bracelet (4 slots)',
            accessory: 'Circlet or Healing Carcanet',
            materia:
              'Magnify + Healing (or Magnify + Barrier), Fire, Lightning, Magic Up ×2, MP Up ×2, Revival, First Strike, Leviathan',
          },
        ],
      },
    ],
    roundsOrPhases: [
      {
        id: 'ts-r1',
        title: 'Round 1: Shiva',
        spoilerSafeTitle: 'Round 1: Shiva',
        badge: 'Round 1 of 5',
        weaknessOrRule: 'Weak to Fire · Vulnerable to Stop',
        tactics: [
          'Open immediately with Fire spells before Shiva raises Frost Familiars; casting Stop holds her in place for an easy stagger.',
          'When Frost Familiars appear, clear them cheaply with Level 1 Fire instead of wasting heavy Firaga MP into absorbed hits.',
          'Guard Whiteout rather than chasing her across the arena, and refill Aerith’s MP with Soul Drain during stagger.',
        ],
      },
      {
        id: 'ts-r2',
        title: 'Round 2: Fat Chocobo',
        spoilerSafeTitle: 'Round 2: Fat Chocobo',
        badge: 'Round 2 of 5',
        weaknessOrRule: 'No elemental weakness · Clear Plush Tonberries immediately',
        tactics: [
          'Clear Moogle’s summoned helpers — especially Plush Tonberries — immediately with Triple Slash before Chef’s Knife can knock out an ally.',
          'Use this round to recover MP with Prayer, Chakra, and Aerith’s Soul Drain while building stagger through physical combos.',
          'When staggered, push the damage multiplier high with Tifa’s True Strike and Unbridled Strength finishers (or Cloud’s Infinity’s End).',
        ],
      },
      {
        id: 'ts-r3',
        title: 'Round 3: Leviathan',
        spoilerSafeTitle: 'Round 3: Leviathan',
        badge: 'Round 3 of 5',
        weaknessOrRule: 'Weak to Lightning · Airborne Tidal Roar phase',
        tactics: [
          'Pressure Leviathan’s Dorsal Fin early with Thundaga from Arcane Ward before it lifts off.',
          'Once airborne during Tidal Roar, control Barret or Aerith for steady ranged attacks while steering away from tracking waterspouts.',
          'Apply Manaward or top off party HP with Prayer before Tidal Wave lands, then finish Leviathan cleanly once it returns to the floor.',
        ],
      },
      {
        id: 'ts-r4',
        title: 'Round 4: Bahamut (+ Ifrit at 50% HP)',
        spoilerSafeTitle: 'Round 4: Bahamut (+ Ifrit at 50% HP)',
        badge: 'Round 4 of 5',
        weaknessOrRule: 'Interrupt countdowns · 9,999 Megaflare · Ifrit joins at 50% HP',
        tactics: [
          'Bank ATB for each Bahamut countdown, then interrupt him with heavy spells and Focused skills to trigger Pressure and stagger him before zero.',
          'When Ifrit joins at 50% HP, 2× maxed Elemental + Fire on Armor turns Ifrit’s fire attacks into free healing so you can focus Bahamut down first.',
          'If Bahamut reaches Megaflare (9,999 damage), survive with Manawall, Weapon Level 6 Reprieve, or Revival Earrings, then heal immediately with Prayer.',
        ],
      },
      {
        id: 'ts-r5',
        title: 'Round 5: Pride and Joy Prototype',
        spoilerSafeTitle: 'Round 5: Top Secrets Final Superboss',
        badge: 'Round 5 of 5',
        weaknessOrRule: 'Weak to Lightning · Stay behind legs · Break Right Arm on Catch',
        tactics: [
          'Circle directly behind Pride and Joy Prototype’s legs to avoid Beam Cannon and frontal stomps; Elemental + Fire armor absorbs its floor fire pools.',
          'Swap your active character whenever it turns to grab you, and attack its legs with Lightning to topple and stagger it quickly.',
          'If a teammate gets trapped by Catch, immediately target the Right Arm with Focused skills or Thundaga to force a release.',
        ],
      },
    ],
  },
  {
    id: 'hm-sim-secret-vr',
    name: 'Three-Person Team vs. The Immaculate One',
    spoilerSafeName: 'Three-Person Team vs. Secret Intergrade VR Superboss',
    shortTabLabel: 'Weiss (Intergrade)',
    spoilerSafeShortTabLabel: 'Intergrade Superboss',
    campaign: 'Base Game (Intergrade)',
    unlockRequirements:
      'Intergrade editions only (PS5, PC, Xbox Series X|S, and Switch 2 — not on PS4). Unlocks in Base Game Chapter 17 Hard Combat Simulator after completing Episode INTERmission Chapter 2.',
    betweenRoundRecovery:
      'Single-round superboss duel (94,320 HP). No between-round recovery applies — sustain ATB and MP with Magnify + Haste and Arcane Ward double-casts.',
    reward:
      '2× Götterdämmerung (3 total copies in Base Game) + Corrupter of the Immaculate Silver trophy + Base Enemy Intel #115.',
    keyMechanics: [
      'Weiss takes only 10% damage outside stagger — building Pressure cleanly in Phase 1 and maximizing stagger bonus is essential.',
      'Provoke is completely ineffective: Weiss always locks onto the currently controlled character.',
      'Götterdämmerung still functions at 50% strength (starts at half Limit bar and accelerates Limit charge), though Fury Ring ×3 with Tifa as leader plus Cloud and Aerith is preferred for 1-stagger or Phase 2 finishes.',
      'Roughly every 4 minutes, Weiss Phase Shifts back to Twin Gunblades to cast Immaculate End (9,999 party-wide physical attack).',
    ],
    partyBuilds: [
      {
        id: 'build-weiss-fury',
        label: 'Fury Ring ×3 (1-Stagger or Phase 2 Finish)',
        summary:
          'Preferred speed-consistency build: Tifa (Leader) + Cloud + Aerith wearing Fury Ring ×3 for permanent Berserk boost, aiming to end the fight in one stagger or early Phase 2.',
        members: [
          {
            character: 'Tifa (Leader)',
            weapon: 'Purple Pain or Metal Knuckles (6 slots)',
            armor: 'Chain Bangle (4 slots)',
            accessory: 'Fury Ring',
            materia:
              'Parry (mandatory), ATB Boost, First Strike, Skill Master, ATB Assist, Lightning, HP Up ×2, Revival, Chocobo & Moogle',
          },
          {
            character: 'Cloud',
            weapon: 'Mythril Saber (6 slots)',
            armor: 'Cog Bangle (3 slots)',
            accessory: 'Fury Ring',
            materia:
              'Magnify + Time (Haste), Lightning, First Strike, ATB Stagger, Magic Up, MP Up, HP Up, Revival, Bahamut',
          },
          {
            character: 'Aerith',
            weapon: 'Mythril Rod (6 slots)',
            armor: 'Force Bracelet (4 slots)',
            accessory: 'Fury Ring',
            materia:
              'Lightning, Fire, Magic Up, MP Up ×2, HP Up, Healing, Revival, Leviathan',
          },
        ],
      },
      {
        id: 'build-weiss-gotter',
        label: 'Götterdämmerung (50% Strength) Variant',
        summary:
          'Safer recovery variant using Götterdämmerung (half starting Limit gauge) alongside Barrier and Revival Earrings so you can survive Immaculate End and Phase 3 if needed.',
        members: [
          {
            character: 'Tifa (Leader)',
            weapon: 'Sonic Strikers or Metal Knuckles (6 slots, Reprieve)',
            armor: 'Chain Bangle (4 slots)',
            accessory: 'Champion Belt or Revival Earrings',
            materia:
              'Parry (mandatory), ATB Boost, First Strike, Time, Healing, Revival, HP Up ×2, MP Up, Chocobo & Moogle',
          },
          {
            character: 'Cloud',
            weapon: 'Twin Stinger (6 slots, Reprieve)',
            armor: 'Cog Bangle (3 slots)',
            accessory: 'Götterdämmerung (50% strength)',
            materia:
              'Magnify + Time (Haste), Barrier, Lightning, Healing, First Strike, Magic Up, MP Up, HP Up, Bahamut',
          },
          {
            character: 'Aerith',
            weapon: 'Reinforced Staff (6 slots, Reprieve)',
            armor: 'Force Bracelet (4 slots)',
            accessory: 'Healing Carcanet or Revival Earrings',
            materia:
              'Lightning, Magic Up, MP Up ×2, HP Up ×2, Healing, Revival, Carbuncle or Leviathan',
          },
        ],
      },
    ],
    roundsOrPhases: [
      {
        id: 'weiss-p1',
        title: 'Phase 1: Twin Gunblades',
        spoilerSafeTitle: 'Phase 1: Twin Gunblades',
        badge: 'Stance 1',
        weaknessOrRule: 'Control Tifa · Dodge 3 red unblockables to trigger Pressure',
        tactics: [
          'Open with Cloud’s Magnify + Haste, keep control on Tifa, and read his 3 red-exclamation moves to trigger Pressure: Stab (move directly toward Weiss and press Circle to vault behind him), Crosswise Cleave (dodge sideways or Tifa Parry), and Evisceration (wait for his rush, then delayed backward Parry).',
          'Punish each Pressure window with quick punches and Focused Strike, stacking Unbridled Strength twice and banking full ATB on all three allies right before stagger triggers.',
          'On stagger, place Aerith’s Arcane Ward under Cloud and Aerith, climb past 250% stagger bonus with Tifa’s True Strike, ATB Boost, Rise and Fall, and Omnistrike, and fire continuous Thundaga double-casts.',
        ],
      },
      {
        id: 'weiss-p2',
        title: 'Phase 2: Azul Stance (Blue Heavy Cannon)',
        spoilerSafeTitle: 'Phase 2: Blue Heavy Cannon Stance',
        badge: 'Stance 2',
        weaknessOrRule: 'Physical-immune outside stagger · Weak to Magic · Watch Debilitation',
        tactics: [
          'Weiss becomes immune to physical hits unless staggered, taking heavy damage and interruption from magic instead.',
          'Stand inside Aerith’s Arcane Ward and space Thundaga casts roughly 2 seconds apart across Cloud, Aerith, and Tifa so he stays pinned and falls before reaching Phase 3.',
          'Avoid Debilitation zones (inflicts Slow and Silence) and interrupt Rejuvenation immediately so he does not erase your stagger buildup.',
        ],
      },
      {
        id: 'weiss-p3',
        title: 'Phase 3: Rosso Stance (Crimson Twinblades)',
        spoilerSafeTitle: 'Phase 3: Crimson Twinblade Stance',
        badge: 'Stance 3',
        weaknessOrRule: 'Magic-immune · Heals on every landed melee hit',
        tactics: [
          'Weiss turns immune to magic and recovers HP on every physical hit he lands against your party.',
          'Activate Aerith’s Planet’s Protection Limit Break to nullify all physical damage and completely stop his self-healing.',
          'Dodge his crimson dashes cleanly with Tifa Parry and unleash banked physical Limit Breaks and weapon skills to close the fight.',
        ],
      },
      {
        id: 'weiss-immaculate-end',
        title: 'Phase Shift: Immaculate End (Every ~4 Minutes)',
        spoilerSafeTitle: 'Phase Shift: 9,999 Ultimate Attack (Every ~4 Minutes)',
        badge: 'Ultimate Check',
        weaknessOrRule: 'Shifts back to Twin Gunblades · 9,999 party-wide physical attack',
        tactics: [
          'Roughly every 4 minutes, Weiss Phase Shifts back to Twin Gunblades and winds up Immaculate End for 9,999 physical damage to the whole party.',
          'Survive it with Barrier active and around 8,000 HP, Weapon Level 6 Reprieve, Revival Earrings, or by pushing him into stagger during the wind-up.',
          'Immediately stabilize with Prayer or Magnify + Healing after surviving the hit so his resumed Twin Gunblades rush cannot finish low-HP allies.',
        ],
      },
    ],
  },
  {
    id: 'hm-sim-dlc-top-secrets',
    name: 'Yuffie & Sonon vs. Top Secrets',
    spoilerSafeName: 'Yuffie & Sonon vs. INTERmission Secret VR Gauntlet',
    shortTabLabel: 'INTERmission Top Secrets',
    spoilerSafeShortTabLabel: 'INTERmission Top Secrets',
    campaign: 'INTERmission',
    unlockRequirements:
      'Episode INTERmission Chapter 2 Hard Combat Simulator (Advanced Weaponry Division hallway via Chapter Select after clearing INTERmission once and winning both prior DLC simulator bouts).',
    betweenRoundRecovery:
      '50% HP and 30% MP restored between rounds on Hard Mode (verified 30% MP rather than the 50% listed in-game).',
    reward:
      '2× Götterdämmerung (Episode INTERmission inventory) + Ultimate Weapon 2.0 Silver trophy.',
    keyMechanics: [
      'Equip Firebird Armlet on Sonon for innate Reprieve (survives 1 lethal attack per round at 1 HP).',
      'Round 2 Ramuh ABSORBS Lightning: stay Synergized with L2 so Sonon’s Synergy + Lightning does not auto-cast Thunder and heal him — or swap Sonon to Synergy + Wind or Ice.',
      'In Round 3, stay un-Synergized so Sonon draws enemy focus, press L2 the moment Catch appears to teleport Sonon free, and open Tactical Mode to time Brumal Form’s dodge window for Beam Cannon.',
    ],
    partyBuilds: [
      {
        id: 'build-dlc-ts-lightning',
        label: 'Yuffie + Sonon (Firebird Armlet Reprieve + Ramuh Synergy Control)',
        summary:
          'Fastest Round 3 setup: pairs Sonon’s Firebird Armlet Reprieve with Synergy + Lightning for free Round 3 follow-ups while staying Synergized (L2) in Round 2 so Sonon never heals Ramuh.',
        members: [
          {
            character: 'Yuffie',
            weapon: 'Boomerang (6 slots)',
            armor: 'Chthonian Armlet (4 slots)',
            accessory: 'Gozu Drive or Ribbon',
            materia:
              'Elemental + Wind (Weapon) or Elemental + Fire (Armor), Lightning, Magnify + Healing, First Strike, Parry, HP Up, MP Up, Revival, Ramuh',
          },
          {
            character: 'Sonon',
            weapon: 'Djinn Staff or Indurate Staff (6 slots)',
            armor: 'Firebird Armlet (3 slots — innate Reprieve!)',
            accessory: 'Kindred Cord or Healing Carcanet',
            materia:
              'Synergy + Lightning (stay Synergized in Round 2!), Magnify + Time (Haste), First Strike, Revival, HP Up, MP Up, Ninja Cannonball',
          },
        ],
      },
      {
        id: 'build-dlc-ts-wind',
        label: 'Yuffie + Sonon (Synergy + Wind / Ice Safe Ramuh Variant)',
        summary:
          'Zero-risk Round 2 option: swaps Sonon’s Synergy link to Wind (or Ice) so you can freely toggle Synergy against Ramuh without any chance of accidental Lightning healing.',
        members: [
          {
            character: 'Yuffie',
            weapon: 'Boomerang (6 slots)',
            armor: 'Chthonian Armlet (4 slots)',
            accessory: 'Gozu Drive or Transference Module',
            materia:
              'Elemental + Fire (Armor — absorbs Round 1 Ifrit and Round 3 fire pools), Lightning, Magnify + Healing, First Strike, Parry, HP Up, MP Up, Revival, Ramuh',
          },
          {
            character: 'Sonon',
            weapon: 'Djinn Staff or Indurate Staff (6 slots)',
            armor: 'Firebird Armlet (3 slots — innate Reprieve!)',
            accessory: 'Healing Carcanet or Revival Earrings',
            materia:
              'Synergy + Wind (or Ice), Magnify + Time (Haste), First Strike, Healing, Revival, HP Up, MP Up',
          },
        ],
      },
    ],
    roundsOrPhases: [
      {
        id: 'dlc-ts-r1',
        title: 'Round 1: Bahamut (+ Ifrit at 50% HP)',
        spoilerSafeTitle: 'Round 1: Bahamut (+ Ifrit at 50% HP)',
        badge: 'Round 1 of 3',
        weaknessOrRule: 'Stay airborne · Interrupt countdowns · Dodge Umbral Aura',
        tactics: [
          'Open with Sonon’s Magnify + Haste and evade Bahamut’s opening rush using Brumal Form.',
          'Stay airborne with Throw, Retrieve, and aerial combos; press L2 during Countdowns to interrupt Bahamut with Synergized Windstorm and Synergized Art of War, and back away during Umbral Aura.',
          'Defeat Bahamut before Megaflare (Sonon’s Firebird Armlet Reprieve provides an extra safety net), then swap to Ice Ninjutsu to finish Ifrit.',
        ],
      },
      {
        id: 'dlc-ts-r2',
        title: 'Round 2: Ramuh',
        spoilerSafeTitle: 'Round 2: Ramuh',
        badge: 'Round 2 of 3',
        weaknessOrRule: 'Weak to Wind · ABSORBS Lightning (control Sonon’s Synergy!)',
        tactics: [
          'Ramuh absorbs Lightning: stay Synergized with L2 throughout the fight if Sonon has Synergy + Lightning so he never auto-casts Thunder and heals Ramuh (or equip Synergy + Wind or Ice instead).',
          'Use Wind Ninjutsu (0 MP) and aerial Throw-to-Retrieve chains to track Ramuh across the arena cleanly.',
          'Destroy Sparks quickly in Phase 2 to pressure Ramuh and top off HP with Prayer or Magnify + Healing before Judgment Bolt.',
        ],
      },
      {
        id: 'dlc-ts-r3',
        title: 'Round 3: Pride and Joy Mk 0.5',
        spoilerSafeTitle: 'Round 3: INTERmission Top Secrets Superboss',
        badge: 'Round 3 of 3',
        weaknessOrRule: 'Weak to Lightning · L2 escapes Catch · Tactical Mode Brumal Form vs Beam Cannon',
        tactics: [
          'Stay un-Synergized so Sonon draws enemy focus while firing free Synergy + Lightning follow-ups whenever Yuffie casts Thundaga.',
          'The instant Catch appears, sprint clear and tap L2 to teleport Sonon safely out of the grab; if caught anyway, focus the Right Arm with Throw and Thundaga.',
          'Always keep 1 ATB ready on Yuffie: when Beam Cannon charges, open Tactical Mode to slow the action, hover Brumal Form, and trigger its dodge window right as the twin fireballs reach Yuffie.',
        ],
      },
    ],
  },
];

export function buildHardPlannerSearchEntries(): HardPlannerSearchEntry[] {
  const entries: HardPlannerSearchEntry[] = [
    {
      id: 'hm-rules',
      kind: 'Hard Mode Plan',
      title: 'Hard Mode MP Conservation, Mako Shards & Core Rules',
      spoilerSafeTitle: 'Hard Mode MP Conservation, Mako Shards & Core Rules',
      subtitle:
        'No items, HP-only benches, +40% enemy damage, 2× EXP, 3× AP, Mako Shards reload loop, Prayer, Chakra, Magnify, and 50% HP and 30% MP Sim recovery',
      keywords:
        'hard mode mp conservation mako shards mako shard 10% max mp bench purple chair prayer chakra magnify regen curaga soul drain mp absorption synergy reprieve 30% mp +40% 2x exp 3x ap bike skip',
      targetAnchorId: 'hm-rules',
    },
    {
      id: 'hm-sp-budget',
      kind: 'Hard Mode Plan',
      title: 'SP Manuscript Budget & Ch. 9 Sam vs. Madam M Split',
      spoilerSafeTitle: 'SP Manuscript Budget & Ch. 9 Sam vs. Madam M Split',
      subtitle:
        '356 SP cap, 246 to 250 SP Level 6 unlock, 56 of 56 Base SP Manuscripts + 4 Legacy Books, 28 INTERmission books, and Ch. 9 dual-route rules',
      keywords:
        'sp budget 356 sp 250 sp 246 sp weapon level 6 manuscript 56 base 44 hard 28 intermission 14 pairs legacy limit book chapter 9 sam madam m grungy bandit party never stops dynamite body price of thievery shears counterattack',
      targetAnchorId: 'hm-sp-budget',
    },
  ];

  for (const plan of HARD_MODE_CHAPTER_PLANS) {
    const manuscriptSummary =
      plan.campaign === 'INTERmission'
        ? `${plan.hardManuscriptCount} Hard Pairs (${plan.hardManuscriptBookCount} Books)`
        : `${plan.hardManuscriptCount} Hard ${plan.hardManuscriptCount === 1 ? 'Manuscript' : 'Manuscripts'}`;

    entries.push({
      id: plan.id,
      kind: 'Hard Mode Plan',
      title: `${plan.displayNumber} Hard Mode Plan — ${plan.chapterTitle}`,
      spoilerSafeTitle: `${plan.displayNumber} Hard Mode Plan — ${plan.spoilerSafeChapterTitle}`,
      subtitle: `${manuscriptSummary} · Bosses: ${plan.keyBosses}`,
      keywords: [
        plan.displayNumber,
        plan.campaign,
        plan.chapterTitle,
        plan.keyBosses,
        plan.makoShardBudget,
        plan.exitRule,
        ...plan.manuscriptDrops,
        ...plan.bossTactics,
        ...plan.recommendedMateria,
      ].join(' '),
      targetChapter: plan.chapter,
      targetAnchorId: plan.id,
    });
  }

  for (const sim of COMBAT_SIM_MASTER_LOADOUTS) {
    entries.push({
      id: sim.id,
      kind: 'Sim Loadout',
      title: `${sim.name} — Master Loadout`,
      spoilerSafeTitle: `${sim.spoilerSafeName} — Master Loadout`,
      subtitle: `${sim.campaign} · ${sim.reward}`,
      keywords: [
        sim.name,
        sim.campaign,
        sim.unlockRequirements,
        sim.betweenRoundRecovery,
        sim.reward,
        ...sim.keyMechanics,
        ...sim.partyBuilds.flatMap((b) => [
          b.label,
          b.summary,
          ...b.members.map((m) => `${m.character} ${m.weapon} ${m.armor} ${m.accessory} ${m.materia}`),
        ]),
        ...sim.roundsOrPhases.flatMap((r) => [r.title, r.weaknessOrRule, ...r.tactics]),
      ].join(' '),
      targetChapter: sim.id === 'hm-sim-dlc-top-secrets' ? 20 : 17,
      targetAnchorId: sim.id,
    });
  }

  return entries;
}
