// Strictly ZERO runtime imports: type-only imports keep chapter metadata lightweight.
import type { ChapterMeta, CriticalWatchpoint } from '../types/guide';

export const CHAPTER_META: ChapterMeta[] = [
  {
    chapter: 1,
    campaign: 'Base',
    displayNumber: 'Ch. 1',
    title: 'The Destruction of Mako Reactor 1',
    keyBosses: 'Scorpion Sentinel',
    oddJobsCount: 0,
    musicDiscsCount: 0,
    manuscriptsCount: 1,
    summary:
      'Infiltrate Mako Reactor 1 with Avalanche, learn ATB, Assess, and stagger fundamentals, and defeat Scorpion Sentinel (Hard Mode drops Sharpshooter’s Companion Vol. IV).',
  },
  {
    chapter: 2,
    campaign: 'Base',
    displayNumber: 'Ch. 2',
    title: 'Fateful Encounters',
    keyBosses: 'The Huntsman (Hard Mode Manuscript encounter)',
    oddJobsCount: 0,
    musicDiscsCount: 0,
    manuscriptsCount: 1,
    summary:
      'Escape burning Sector 8 streets, receive the yellow flower, and fight past Shinra blockades to the Sector 7 train (Hard Mode The Huntsman drops The Art of Swordplay Vol. IV).',
  },
  {
    chapter: 3,
    campaign: 'Base',
    displayNumber: 'Ch. 3',
    title: 'Home Sweet Slum',
    keyBosses: 'Side-job targets only (Doomrats, Wrath Hound, Cerulean Drake)',
    oddJobsCount: 6,
    musicDiscsCount: 4,
    manuscriptsCount: 2,
    summary:
      'First major free-roam hub in Sector 7 Slums. Beat Wedge’s Darts score in 7 darts or fewer, unlock Chadley’s Battle Intel, collect 4 Music Discs (Disc #04 is also available in Ch. 4), and complete all 6 Odd Jobs to lock in Tifa’s dress choice.',
  },
  {
    chapter: 4,
    campaign: 'Base',
    displayNumber: 'Ch. 4',
    title: 'Mad Dash',
    keyBosses: 'Roche, Enigmatic Spectre',
    spoilerSafeBosses: 'Roche, Mysterious Entity',
    oddJobsCount: 0,
    musicDiscsCount: 0,
    manuscriptsCount: 2,
    summary:
      'Complete the Sector 7 Plate raid with Jessie, Biggs, and Wedge. Clear Motor Chase with 80%+ bike HP (Easy is valid) for Biker Boy, collect Wedge’s Luck Up Materia, and duel Roche on foot (Disc #04 remains purchasable at the station if missed in Ch. 3).',
  },
  {
    chapter: 5,
    campaign: 'Base',
    displayNumber: 'Ch. 5',
    title: 'Dogged Pursuit',
    keyBosses: 'Crab Warden',
    oddJobsCount: 0,
    musicDiscsCount: 1,
    manuscriptsCount: 1,
    summary:
      'Traverse Corkscrew Tunnel after jumping from the Sector 4 train, buy Music Disc #28 (Stamp) in Section E, and dismantle Crab Warden with Lightning magic for Tifa’s Metal Knuckles.',
  },
  {
    chapter: 6,
    campaign: 'Base',
    displayNumber: 'Ch. 6',
    title: 'Light the Way',
    keyBosses: 'Timed ventilation-room encounter (no named story boss)',
    oddJobsCount: 0,
    musicDiscsCount: 1,
    manuscriptsCount: 1,
    summary:
      'Power down all three Sector 4 Plate sun lamps to reach the optional ventilation fan challenge for Chocobo & Moogle Materia, grab the first Elemental Materia, and claim Tifa’s only field-pickup Hard Mode Manuscript.',
  },
  {
    chapter: 7,
    campaign: 'Base',
    displayNumber: 'Ch. 7',
    title: 'A Trap Is Sprung',
    keyBosses: 'Airbuster',
    oddJobsCount: 0,
    musicDiscsCount: 1,
    manuscriptsCount: 1,
    summary:
      'Sabotage Airbuster’s parts inside Mako Reactor 5, sync the switches four times for In Lockstep and Magic Up, and buy Disc #02 at the Gate Office after the required first sync. Grab Sonic Strikers before the boss.',
  },
  {
    chapter: 8,
    campaign: 'Base',
    displayNumber: 'Ch. 8',
    title: 'Budding Bodyguard',
    keyBosses: 'Reno, Rude (optional VR: Shiva)',
    oddJobsCount: 6,
    musicDiscsCount: 5,
    manuscriptsCount: 10,
    summary:
      'Reunite with Aerith in Sector 5 Slums. Unlock Moggie’s Moogle Emporium (all four Vol. I Manuscripts and Silver Staff), clear Normal Whack-a-Box, grab 5 Music Discs (Disc #23 is also available in Ch. 14), and control your Odd Job count (0–2 / 3–5 / 6) to set Aerith’s dress.',
  },
  {
    chapter: 9,
    campaign: 'Base',
    displayNumber: 'Ch. 9',
    title: 'The Town That Never Sleeps',
    keyBosses: 'Hell House (optional VR: Fat Chocobo)',
    oddJobsCount: 5,
    musicDiscsCount: 7,
    manuscriptsCount: 5,
    summary:
      'Cross the Collapsed Expressway (Magnify Materia) into Wall Market. Manage the signed Chocobo Sam vs. Madam M scoring branch (only 3 of 5 Odd Jobs are playable per run), grab 7 Music Discs including Dance Practice #26, survive Hell House, and view all three bridal dresses.',
  },
  {
    chapter: 10,
    campaign: 'Base',
    displayNumber: 'Ch. 10',
    title: 'Rough Waters',
    keyBosses: 'Abzu',
    oddJobsCount: 0,
    musicDiscsCount: 1,
    manuscriptsCount: 1,
    summary:
      'Choose whether Cloud wakes Tifa or Aerith first (+1 tiebreaker for Chapter 14 Resolutions), burn Abzu with Fire magic, pick up Tifa’s Feathered Gloves, Warding Materia #1, and Music Disc #09 in the sewers.',
  },
  {
    chapter: 11,
    campaign: 'Base',
    displayNumber: 'Ch. 11',
    title: 'Haunted',
    keyBosses: 'Ghoul, Eligor',
    oddJobsCount: 0,
    musicDiscsCount: 1,
    manuscriptsCount: 2,
    summary:
      'Navigate the haunted Train Graveyard, grab Mythril Rod and Music Disc #06, defeat Ghoul for Subversion Materia, and equip Steal Materia before Eligor to steal Aerith’s Bladed Staff.',
  },
  {
    chapter: 12,
    campaign: 'Base',
    displayNumber: 'Ch. 12',
    title: 'Fight for Survival',
    keyBosses: 'Reno & Rude',
    oddJobsCount: 0,
    musicDiscsCount: 0,
    manuscriptsCount: 1,
    summary:
      'Ascend the Sector 7 Support Pillar to defend Avalanche, steal Magician’s Bracelet from Reno and Heavy-Duty Bracer from Rude, and earn Barret’s Vol. VII Manuscript on Hard Mode.',
  },
  {
    chapter: 13,
    campaign: 'Base',
    displayNumber: 'Ch. 13',
    title: 'A Broken World',
    keyBosses: 'Failed Experiment',
    oddJobsCount: 0,
    musicDiscsCount: 2,
    manuscriptsCount: 1,
    summary:
      'Regroup at Evergreen Park (buy Big Bertha and Disc #15), descend into the Underground Test Site (Disc #14, Warding Materia #2, Healing Carcanet), and defeat Failed Experiment with Ice magic (steal Poison Materia).',
  },
  {
    chapter: 14,
    campaign: 'Base',
    displayNumber: 'Ch. 14',
    title: 'In Search of Hope',
    keyBosses: 'Abzu & Abzu Shoats (optional VR: Leviathan & Bahamut; side bosses)',
    oddJobsCount: 9,
    musicDiscsCount: 6,
    manuscriptsCount: 15,
    summary:
      'Final free-roam hub before climbing to the Plate. Watch one of 3 Chapter 14 Resolutions, finish all 9 Odd Jobs for Divine Gratitude and the second Elemental Materia, clear Pull-Ups and Hard Whack-a-Box, sweep all 11 Colosseum bouts, and collect 6 Music Discs (Disc #23 also available here).',
  },
  {
    chapter: 15,
    campaign: 'Base',
    displayNumber: 'Ch. 15',
    title: 'The Day Midgar Stood Still',
    keyBosses: 'The Valkyrie',
    oddJobsCount: 0,
    musicDiscsCount: 1,
    manuscriptsCount: 1,
    summary:
      'Scale the wreckage of the Sector 7 Plate, buy Music Disc #05 (Lurking in the Darkness) and Time Materia, loot Enchanted Ring and Magician’s Bracelet, and bring down The Valkyrie using Wind magic (and Lightning on Normal/Easy; Hard Mode is Wind ONLY).',
  },
  {
    chapter: 16,
    campaign: 'Base',
    displayNumber: 'Ch. 16',
    title: 'The Belly of the Beast',
    keyBosses: 'Specimen H0512',
    oddJobsCount: 0,
    musicDiscsCount: 1,
    manuscriptsCount: 1,
    summary:
      'Infiltrate Shinra Headquarters, grab Tifa’s Purple Pain during her solo lobby traversal, pay Hart 10,000 Gil for Barret’s EKG Cannon, unlock Normal Combat Simulator bouts and Disc #31 on 63F, and defeat Specimen H0512.',
  },
  {
    chapter: 17,
    campaign: 'Base',
    displayNumber: 'Ch. 17',
    title: 'Deliverance from Chaos',
    keyBosses:
      'Brain Pod, Swordipede, Jenova Dreamweaver, Rufus & Darkstar, The Arsenal (postgame VR: Pride and Joy Prototype, Weiss)',
    spoilerSafeBosses:
      'Brain Pod, Swordipede, Late-game experimental entity, Late-game executive duel, Heavy assault mech (postgame VR superbosses)',
    oddJobsCount: 0,
    musicDiscsCount: 0,
    manuscriptsCount: 8,
    summary:
      'Escape Hojo’s Lab and The Drum across five major boss encounters, looting Reinforced Staff, Twin Stinger, Chain Bangle, and Force Bracelet. Via Chapter Select, Hojo’s simulator hosts all Hard Mode VR trials and postgame superbosses.',
  },
  {
    chapter: 18,
    campaign: 'Base',
    displayNumber: 'Ch. 18',
    title: 'Destiny’s Crossroads',
    keyBosses: 'Motor Ball, Whisper Harbinger, Whisper Bahamut, Sephiroth',
    spoilerSafeBosses: 'Motor Ball, Late-game sequence boss, Chapter 18 final boss',
    oddJobsCount: 0,
    musicDiscsCount: 0,
    manuscriptsCount: 2,
    summary:
      'Escape along the Midgar Expressway against Motor Ball and confront the climactic sequence of bosses. Clearing Chapter 18 unlocks Chapter Select (2× EXP, 3× AP), the Play Log, and Hard Mode.',
  },
  {
    chapter: 19,
    campaign: 'INTERmission',
    displayNumber: 'DLC Ch. 1',
    title: 'Wutai’s Finest',
    keyBosses: 'Horned Cripshay, Levrikon, Gigantipede (optional VR: Ramuh)',
    spoilerSafeBosses: 'Horned Cripshay, Levrikon, Gigantipede (optional VR summon)',
    oddJobsCount: 0,
    musicDiscsCount: 0,
    manuscriptsCount: 20,
    summary:
      'Yuffie and Sonon operate in Sector 7 Slums. Complete all 6 Happy Turtle Flyers, Chadley’s VR challenge, and all 7 Fort Condor opponents BEFORE boarding the train. Hard Mode awards 10 paired drops (20 individual Ninja + Staff books).',
  },
  {
    chapter: 20,
    campaign: 'INTERmission',
    displayNumber: 'DLC Ch. 2',
    title: 'Covert Ops',
    keyBosses:
      'Deathwheel, The Crimson Mare, Projector, Nero (postgame VR: Pride and Joy Mk 0.5)',
    spoilerSafeBosses:
      'Deathwheel, INTERmission antagonist mech boss, Projector, INTERmission final boss (postgame VR superboss)',
    oddJobsCount: 0,
    musicDiscsCount: 0,
    manuscriptsCount: 8,
    summary:
      'Infiltrate Shinra’s Advanced Weaponry Division, score 20,000 (Basic) and 50,000 exact (SOLDIER) in Shinra Box Buster for Materia Maven, loot Ribbon, and clear the episode to unlock Hard Mode, 4 paired Hard boss drops (8 books), and DLC Top Secrets.',
  },
];

export const CRITICAL_WATCHPOINTS: CriticalWatchpoint[] = [
  {
    id: 'wp-chapter-select-dress-lockin',
    chapterLabel: 'Ch. 3 / 8 / 9 / 14',
    title: 'Chapter Select Choices Only Lock In on Full Chapter Completion',
    severity: 'critical',
    recoveryStatus: 'single-run-lockin',
    cutoff: 'Before jumping to another chapter via Chapter Select',
    summary:
      'Weapons, materia, music discs, and manuscripts persist the moment you acquire them, but narrative branch flags (Tifa, Aerith, and Cloud dresses plus Chapter 14 Resolutions) only overwrite your saved state when you finish the entire source chapter.',
    action:
      'Finish all of Ch. 3 for Tifa’s dress, all of Ch. 8 for Aerith’s dress, all of Ch. 9 for Cloud’s dress, and all of Ch. 10 if changing the wake-first tiebreaker before loading Ch. 9 or Ch. 14.',
    targetView: 'branches',
    targetChapter: 9,
    targetAnchorId: 'bridal-dresses',
  },
  {
    id: 'wp-eligor-bladed-staff-steal',
    chapterLabel: 'Ch. 11',
    title: 'Steal Aerith’s Bladed Staff from Eligor',
    severity: 'critical',
    recoveryStatus: 'chapter-select',
    cutoff: 'Before defeating Eligor in the Train Graveyard',
    summary:
      'Eligor is the only source of Aerith’s Bladed Staff (Lustrous Shield), which is mandatory for Weapons Expert. Unlike several missed chest weapons, it does not appear in later shops on your first playthrough.',
    action:
      'Equip Steal Materia (unlocked via Battle Intel #07) before entering the Rail Yard. If the boss begins without Steal equipped, restart from the pre-battle checkpoint and equip it first.',
    targetView: 'walkthrough',
    targetChapter: 11,
    targetAnchorId: 'step-14',
  },
  {
    id: 'wp-hard-mode-mp-no-items',
    chapterLabel: 'Hard Mode (Base & DLC)',
    title: 'Traditional Hard Mode Disables Items & Bench MP Recovery',
    severity: 'critical',
    cutoff: 'Before entering any Hard Mode chapter',
    summary:
      'When optional 2026 Streamlined Progression assists are turned off, Hard Mode forbids using items in or out of combat, and rest benches restore HP only—never MP.',
    action:
      'Rely on Prayer, Chakra, Magnify + Healing, MP Absorption, Aerith’s Soul Drain, and smashing Shinra boxes for Mako Shards. Conserve MP for bosses and end-of-chapter gauntlets.',
    targetView: 'walkthrough',
    targetChapter: 18,
    targetAnchorId: 'step-24',
  },
  {
    id: 'wp-ch9-sam-madam-branch-split',
    chapterLabel: 'Ch. 9',
    title: 'Mutually Exclusive Sam vs. Madam M Odd Jobs (24/26 Max Per Run)',
    severity: 'critical',
    recoveryStatus: 'single-run-lockin',
    cutoff: 'Wall Market choices & massage course before the Colosseum',
    summary:
      'Chapter 9 locks you into either Chocobo Sam’s 2 jobs or Madam M’s 2 jobs alongside shared Burning Thighs. One run can complete at most 24/26 Odd Jobs, and two Hard Mode Ch. 9 runs are required to earn all three Cloud manuscripts.',
    action:
      'Follow one of the guaranteed Sam (+6.5) or Madam M (-4.5) scoring recipes so Sam’s half-point coin flip never swings you onto the wrong branch. Remember The Johnny Experience requires Sam’s branch.',
    targetView: 'branches',
    targetChapter: 9,
    targetAnchorId: 'sam-madam-m',
  },
  {
    id: 'wp-intermission-train-cutoff',
    chapterLabel: 'DLC Ch. 1',
    title: 'Finish All Flyers & Fort Condor Matches Before Boarding the Train',
    severity: 'critical',
    recoveryStatus: 'single-run-lockin',
    cutoff: 'Before boarding the Sector 7 train to Shinra HQ',
    summary:
      'Boarding the train closes Sector 7 Slums for the remainder of Episode INTERmission. Any unfinished Happy Turtle Flyers (6) or Fort Condor matches (7 Normal / 7 Hard) force a DLC Ch. 1 Chapter Select replay.',
    action:
      'Wait for Sonon to join before grabbing Flyer #6 in the Abandoned Talagger Factory, return all 6 flyers to Old Snapper for Magnify Materia, and defeat Grandmaster Chadley before advancing.',
    targetView: 'branches',
    targetChapter: 19,
    targetAnchorId: 'intermission-activities',
  },
  {
    id: 'wp-2026-max-materia-warning',
    chapterLabel: 'All Chapters (2026 Update)',
    title: 'Earn Materia for Beginners Before Enabling Max Materia Levels',
    severity: 'warning',
    recoveryStatus: 'permanent-save-trap',
    cutoff: 'Before enabling Streamlined Progression → Max Materia Levels',
    summary:
      'The January 2026 Streamlined Progression assists do not disable trophies or achievements generally, but Max Materia Levels permanently maxes every materia orb, blocking Materia for Beginners from triggering afterward on that save.',
    action:
      'Level up at least one orb of materia naturally during early chapters so Materia for Beginners unlocks before ever turning on the Max Materia Levels assist.',
    targetView: 'trophies',
    targetChapter: 1,
    targetAnchorId: 'ach-27',
  },
  {
    id: 'wp-biker-boy-easy-80hp',
    chapterLabel: 'Ch. 4',
    title: 'Biker Boy Is Valid on Easy — Aim for 80%+ Remaining HP',
    severity: 'warning',
    recoveryStatus: 'chapter-select',
    cutoff: 'End of the Chapter 4 Motor Chase sequence',
    summary:
      'Biker Boy does not require Normal or Hard difficulty—Easy is completely valid and much more forgiving. Finishing with 80%+ HP guarantees Jessie’s highest praise tier.',
    action:
      'Brake or weave around soldier bombs, shock drones, and Roche’s electric waves. On Hard Mode replays, pause and skip both bike chases since neither drops a Manuscript.',
    targetView: 'walkthrough',
    targetChapter: 4,
    targetAnchorId: 'step-05',
  },
  {
    id: 'wp-weiss-base-ch17-party',
    chapterLabel: 'Ch. 17 (Post-INTERmission)',
    title: 'Post-INTERmission Superboss Is Fought in Base Ch. 17 (3-Person Party)',
    severity: 'warning',
    cutoff: 'After clearing Episode INTERmission Ch. 2',
    summary:
      'Clearing Episode INTERmission unlocks the extra Intergrade superboss inside the Base Campaign Chapter 17 Shinra Combat Simulator—not Yuffie’s DLC simulator—using a three-person Base party.',
    action:
      'Load Base Campaign Chapter 17 via Chapter Select (the upper simulator challenges are always locked to Hard) to challenge the post-INTERmission superboss and earn 2× Götterdämmerung.',
    targetView: 'collectibles',
    targetChapter: 17,
    targetAnchorId: 'sim-26',
  },
];
