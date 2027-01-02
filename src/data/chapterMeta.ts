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
      'Follow Avalanche into Mako Reactor 1, plant the bomb, and escape past Scorpion Sentinel.',
  },
  {
    chapter: 2,
    campaign: 'Base',
    displayNumber: 'Ch. 2',
    title: 'Fateful Encounters',
    keyBosses: 'The Huntsman',
    oddJobsCount: 0,
    musicDiscsCount: 0,
    manuscriptsCount: 1,
    summary:
      'Take the yellow flower, search the streets of Sector 8 for gear, and fight past Shinra to the train.',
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
      'Explore the Sector 7 Slums with Tifa. Meet Chadley, look for four Music Discs, and try to beat Wedge at darts in seven throws or fewer. Finish all six Odd Jobs if you want to choose Tifa’s outfit.',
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
      'Ride to the Sector 7 Plate with Jessie, Biggs, and Wedge. Finish the chase with over 75% bike HP for Biker Boy (over 80% earns Jessie’s best praise and cheek kiss). Back in the slums, talk to Wedge if you beat his darts score.',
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
      'Follow Corkscrew Tunnel after jumping off the train. Buy Music Disc #28, Stamp, in Section E and use Lightning against Crab Warden to win Tifa’s Metal Knuckles.',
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
      'Turn off the three sun lamps on the Sector 4 Plate. Take the side lifts for Elemental Materia, Music Disc #18, and Chocobo & Moogle Materia before you leave.',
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
      'Use reactor keycards to weaken Airbuster. Take Sonic Strikers, match the optional levers four times to get Magic Up, and use the required security door to reach the shop for Disc #02.',
  },
  {
    chapter: 8,
    campaign: 'Base',
    displayNumber: 'Ch. 8',
    title: 'Budding Bodyguard',
    keyBosses: 'Reno, Rude',
    oddJobsCount: 6,
    musicDiscsCount: 5,
    manuscriptsCount: 10,
    summary:
      'Reunite with Aerith and explore the Sector 5 Slums. Visit Moggie, collect five Music Discs, and choose whether to finish 0–2, 3–5, or all six Odd Jobs for Aerith’s dress.',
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
      'Pick up Magnify Materia in the Collapsed Expressway and head to Wall Market. Choose between Chocobo Sam’s and Madam M’s jobs, face Hell House, and collect seven Music Discs, including one from dance practice.',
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
      'Choose who Cloud wakes first, use Fire against Abzu, and look for Feathered Gloves, Warding Materia, and Music Disc #09 in the sewers.',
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
      'Search the Train Graveyard for Mythril Rod and Music Disc #06. Defeat Ghoul for Subversion Materia, then steal Aerith’s Bladed Staff from Eligor before you win the fight.',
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
      'Climb the Sector 7 Support Pillar to help Avalanche. Bring Steal Materia for Reno’s Magician’s Bracelet and Rude’s Heavy-Duty Bracer.',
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
      'Buy Big Bertha and Disc #15 at Evergreen Park. Search the Underground Test Site for Disc #14, Warding Materia, and Healing Carcanet, then use Ice to defeat Failed Experiment.',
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
      'This is your last chance to explore the slums before climbing to the Plate. See your Chapter 14 scene, play Pull-Ups and Hard Whack-a-Box, and finish all nine Odd Jobs in one run for the second Elemental Materia and Divine Gratitude.',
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
      'Climb the wreckage of the Sector 7 Plate. Look for Music Disc #05, Time Materia, Enchanted Ring, and Magician’s Bracelet, then use Wind magic against The Valkyrie.',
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
      'Find Purple Pain while Tifa climbs across the lobby and pay Hart 10,000 Gil for Barret’s EKG Cannon. On 63F, visit the Combat Simulator and collect the last Music Disc before facing Specimen H0512.',
  },
  {
    chapter: 17,
    campaign: 'Base',
    displayNumber: 'Ch. 17',
    title: 'Deliverance from Chaos',
    keyBosses:
      'Brain Pod, Swordipede, Jenova Dreamweaver, Rufus & Darkstar, The Arsenal',
    spoilerSafeBosses:
      'Brain Pod, Swordipede, Late-game experimental entity, Late-game executive duel, Heavy assault mech',
    oddJobsCount: 0,
    musicDiscsCount: 0,
    manuscriptsCount: 8,
    summary:
      'Escape Hojo’s Lab and The Drum. Search the wards for Reinforced Staff, Twin Stinger, Chain Bangle, and Force Bracelet before heading up to the roof.',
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
      'Escape Midgar on the expressway and face the final bosses. After the credits, mark the finale complete to see what you can do next.',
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
      'Explore the Sector 7 Slums with Yuffie. Find all six Happy Turtle flyers, face Chadley’s summon, and beat all seven Fort Condor opponents before you board the train.',
  },
  {
    chapter: 20,
    campaign: 'INTERmission',
    displayNumber: 'DLC Ch. 2',
    title: 'Covert Ops',
    keyBosses:
      'Deathwheel, The Crimson Mare, Projector, Nero',
    spoilerSafeBosses:
      'Deathwheel, INTERmission mech boss, Projector, INTERmission final boss',
    oddJobsCount: 0,
    musicDiscsCount: 0,
    manuscriptsCount: 8,
    summary:
      'Search Shinra’s Advanced Weaponry Division for Ribbon. Score 20,000 on Basic and 50,000 on SOLDIER in Shinra Box Buster for Materia Maven. After the finale, you can replay the episode or try the Combat Simulator.',
  },
];

export const CRITICAL_WATCHPOINTS: CriticalWatchpoint[] = [
  {
    id: 'wp-chapter-select-dress-lockin',
    chapterLabel: 'Ch. 3 / 8 / 9 / 14',
    title: 'Finish the Chapter to Save Your Choices',
    severity: 'critical',
    recoveryStatus: 'single-run-lockin',
    cutoff: 'Before leaving a chapter after choosing a route',
    summary:
      'Weapons, Materia, Music Discs, and manuscripts save when you pick them up. Dress choices and the choices that affect the Chapter 14 scene only save when you finish the chapter in which you make them.',
    action:
      'Finish Chapter 3 for Tifa’s outfit, Chapter 8 for Aerith’s, and Chapter 9 for Cloud’s. If you want to change who you woke first in the sewers, finish Chapter 10 before returning to Chapter 14.',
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
    title: 'Hard Mode: No Items or MP From Benches',
    severity: 'critical',
    cutoff: 'Before entering any Hard Mode chapter',
    summary:
      'Without Streamlined Progression assists, you can’t use items inside or outside battle on Hard Mode. Benches restore HP, but not MP.',
    action:
      'Use Prayer or Chakra to heal without MP. Break Shinra boxes for Mako Shards, or recover MP with Aerith’s Soul Drain and MP Absorption. Save your spells for the fights that need them.',
    targetView: 'walkthrough',
    targetChapter: 18,
    targetAnchorId: 'step-24',
  },
  {
    id: 'wp-ch9-sam-madam-branch-split',
    chapterLabel: 'Ch. 9',
    title: 'Mutually Exclusive Sam vs. Madam M Odd Jobs (24 of 26 Max Per Run)',
    severity: 'critical',
    recoveryStatus: 'single-run-lockin',
    cutoff: 'Wall Market choices & massage course before the Colosseum',
    summary:
      'Chapter 9 locks you into either Chocobo Sam’s 2 jobs or Madam M’s 2 jobs alongside shared Burning Thighs. One run can complete at most 24 of 26 Odd Jobs, and two Hard Mode Ch. 9 runs are required to earn all three Cloud manuscripts.',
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
    title: 'Biker Boy Is Valid on Easy — Over 75% HP (Over 80% for Best Praise)',
    severity: 'warning',
    recoveryStatus: 'chapter-select',
    cutoff: 'End of the Chapter 4 Motor Chase sequence',
    summary:
      'Biker Boy does not require Normal or Hard difficulty—Easy is completely valid and much more forgiving. Over 75% remaining bike HP unlocks the trophy; over 80% earns Jessie’s best praise and cheek kiss.',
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
