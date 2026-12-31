import type {
  BridalDressEntry,
  FortCondorOpponentEntry,
  HappyTurtleFlyerEntry,
  OddJobEntry,
  ResolutionEntry,
  SamMadamMDecision,
} from '../types/guide';

export interface MinigameGuideEntry {
  id: string;
  name: string;
  campaign: 'Base' | 'INTERmission';
  chapterLabel: string;
  rulesAndThresholds: string;
  rewards: string;
  trophyName?: string;
  tip: string;
}

export interface SamMadamMRecipe {
  route: 'Chocobo Sam' | 'Madam M';
  totalScore: string;
  steps: string[];
  exclusiveJobs: string[];
  notes: string;
}

export const ODD_JOBS: OddJobEntry[] = [
  // Chapter 3 — 6 Odd Jobs
  {
    id: 'job-01',
    number: 1,
    chapter: 3,
    name: 'Lost Friends',
    client: 'Betty',
    location: 'Sector 7 Slums – Residential Area (outside Seventh Heaven)',
    objective:
      'Find Betty’s 3 missing cats around Sector 7 Slums (along the path toward Stargazer Heights, outside Seventh Heaven, and past the low crawlspace in the Residential Area alley).',
    reward: 'Maiden’s Kiss + full HP/MP recovery',
    notes: 'Contributes +2 toward Tifa’s Ch. 14 Resolution and counts toward unlocking Alone at Last.',
  },
  {
    id: 'job-02',
    number: 2,
    chapter: 3,
    name: 'Rat Problem',
    client: 'Item Shop Owner',
    location: 'Sector 7 Slums – Residential Area Item Shop',
    objective:
      'Clear the Wererats in the fenced lot northeast of the Item Shop, report back, then return to defeat the Doomrats.',
    reward: '5× Hi-Potion + Cleansing Materia discounted to 300 Gil',
    hardModeManuscript: 'The Art of Swordplay Vol. V (Cloud — Doomrats)',
    notes: 'Buy the discounted Cleansing Materia right after clearing.',
  },
  {
    id: 'job-03',
    number: 3,
    chapter: 3,
    name: 'On the Prowl',
    client: 'Wymer',
    location: 'Sector 7 Slums – Residential Area (Scrap Boulevard gate)',
    objective:
      'Track the Wrath Hound deep into Scrap Boulevard and defeat it (use Ice magic to pressure and stagger quickly).',
    reward: 'Elixir + full HP/MP recovery',
    hardModeManuscript: 'Way of the Fist Vol. IV (Tifa — Wrath Hound)',
    notes: 'Unlocks after clearing Rat Problem and speaking to Wymer.',
  },
  {
    id: 'job-04',
    number: 4,
    chapter: 3,
    name: 'Chadley’s Report',
    client: 'Chadley',
    location: 'Sector 7 Slums – Residential Area (south of Seventh Heaven)',
    objective:
      'Equip the gifted Assess Materia and Assess 2 distinct enemy types (e.g., Wererat and Gorger), then report back to Chadley.',
    reward: 'Unlocks Battle Intel Reports & Auto-Cure Materia in Chadley’s shop',
    notes: 'Starts the 20-report Battle Intel progression required for Intelligence Agent and Top Secrets.',
  },
  {
    id: 'job-05',
    number: 5,
    chapter: 3,
    name: 'Nuisance in the Factory',
    client: 'Scrap Shop Owner',
    location: 'Sector 7 Slums – Residential Area Scrap Shop',
    objective:
      'Enter the Abandoned Talagger Factory northeast of Sector 7 and eliminate the Lesser Drakes (use Wind and Ice).',
    reward: '500 Gil + full HP/MP recovery',
    notes: 'Unlocks Just Flew In from the Graveyard once turned in.',
  },
  {
    id: 'job-06',
    number: 6,
    chapter: 3,
    name: 'Just Flew In from the Graveyard',
    client: 'Gwen',
    location: 'Sector 7 Slums – Residential Area (near Neighborhood Watch)',
    objective:
      'Retrieve the Watch Security Key and defeat the Cerulean Drake inside the locked back room of the Abandoned Talagger Factory.',
    reward: 'Star Bracelet + full HP/MP recovery',
    notes:
      'Cerulean Drake casts Icy Aura—an ideal Chapter Select target to learn Algid Aura once you unlock Enemy Skill Materia.',
  },

  // Chapter 8 — 6 Odd Jobs
  {
    id: 'job-07',
    number: 7,
    chapter: 8,
    name: 'The Mysterious Moogle Merchant',
    client: 'Moggie',
    location: 'Sector 5 Slums – Children’s Secret Hideout',
    objective:
      'Purchase the Moogle Emporium Membership Card for 1 Moogle Medal from Moggie.',
    reward:
      'Unlocks Moogle Emporium (Silver Staff, Whistlewind Scarf, Music Disc #20 Gold Saucer, and all four Vol. I Manuscripts)',
    notes: 'Buy all four Vol. I Manuscripts (5 Moogle Medals each) and Silver Staff (2 Medals) as soon as possible.',
  },
  {
    id: 'job-08',
    number: 8,
    chapter: 8,
    name: 'Weapons on a Rampage',
    client: 'Scrap Shop Owner',
    location: 'Sector 5 Slums – Center District',
    objective:
      'Destroy the Mark II Monodrives patrolling Nuts ’n’ Bolts Hills / Twilight Valley (match physical or magic attacks against their shifting shields).',
    reward: 'Protective Boots + full HP/MP recovery',
    hardModeManuscript: 'Telluric Scriptures Vol. V (Aerith — Mark II Monodrives)',
    notes: 'Hard Mode manuscript drops on defeat even if you skip turning the job in to manage Aerith’s dress count.',
  },
  {
    id: 'job-09',
    number: 9,
    chapter: 8,
    name: 'Paying Respects',
    client: 'Old Man',
    location: 'Sector 5 Slums – Center District',
    objective:
      'Buy the Graveyard Key from Moggie (1 Moogle Medal), unlock the scrapyard graveyard, and defeat the Venomantises.',
    reward: 'Studded Bracer + full HP/MP recovery',
    hardModeManuscript: 'Telluric Scriptures Vol. VIII (Aerith — Venomantises)',
    notes: 'Ice magic pressures Venomantises quickly; beware Poison.',
  },
  {
    id: 'job-10',
    number: 10,
    chapter: 8,
    name: 'Kids on Patrol',
    client: 'Ms. Folia',
    location: 'Sector 5 Slums – Leaf House',
    objective:
      'Locate all 5 wooden-sword patrol kids around Sector 5 Slums, then defeat the Toad King / Hedgehog Pie King back at the Secret Hideout.',
    reward: 'Nail Bat (Cloud weapon) + full HP/MP recovery',
    hardModeManuscript: 'Telluric Scriptures Vol. VI (Aerith — Hedgehog Pie King)',
    notes: 'Hedgehog Pie King is immune to most control statuses; focus Ice magic and Aerith’s Arcane Ward.',
  },
  {
    id: 'job-11',
    number: 11,
    chapter: 8,
    name: 'A Verified Hero',
    client: 'Sarah',
    location: 'Sector 5 Slums – Children’s Secret Hideout',
    objective:
      'Score at least 10,000 points in Normal Whack-a-Box (aim for 30,000 to claim every reward tier and Crate Annihilator).',
    reward: 'Elixir (10k), Crescent Moon Charm (20k), Spectral Cogwheel (30k) + Moogle Medals',
    notes: 'Use Iron Blade’s Triple Slash on large 1,500-point blue boxes and prioritize red +10s time boxes.',
  },
  {
    id: 'job-12',
    number: 12,
    chapter: 8,
    name: 'The Angel of the Slums',
    client: 'Damon (Reporter)',
    location: 'Sector 5 Slums – Center District',
    objective:
      'Speak with Mireille at Lookout Point, then defeat the Chromogger in the Bandit’s Den (Lightning-weak) and retrieve the Calling Card.',
    reward: '2,000 Gil + full HP/MP recovery',
    hardModeManuscript: 'Telluric Scriptures Vol. VII (Aerith — Chromogger)',
    notes: 'Unlocks after clearing Paying Respects and Kids on Patrol; sets up the Ch. 14 Divine Gratitude letter.',
  },

  // Chapter 9 — 5 Total Odd Jobs (1 Shared + 2 Chocobo Sam + 2 Madam M; max 3 per run)
  {
    id: 'job-13',
    number: 13,
    chapter: 9,
    branch: 'Shared',
    name: 'Burning Thighs',
    client: 'Jules',
    location: 'Wall Market – Gym',
    objective:
      'Defeat Ronnie in Trainee Squats to finish the Odd Job; continue through Amateur (Jay) and Pro (Jules) for all prizes and Sultan of Squat.',
    reward: '3× Mega-Potion (Trainee), Luck Up Materia (Amateur), Champion Belt (Pro)',
    notes: 'Always available regardless of whether you trigger Chocobo Sam’s or Madam M’s branch.',
  },
  {
    id: 'job-14',
    number: 14,
    chapter: 9,
    branch: 'Chocobo Sam',
    name: 'The Party Never Stops',
    client: 'Clothes Shop Owner’s Son',
    location: 'Wall Market – Clothes Shop (south alley)',
    objective:
      'Team up with Johnny across Wall Market: (1) Inn Vending Machine (30+ Assessed awards all 3 drinks + Moogle Medal; 15–29 = Phoenix Down; 0–14 = Smelling Salts); (2) Restaurant (Stove=Fire / Fridge=Ice / Power Supply=Lightning — Lv. 3 Materia awards a Moogle Medal!); (3) Pharmacist (Lv. 3 Cleansing awards all 3 medicines for patients in Drunkard’s Den bathroom, alley S of Honeybee Inn, and alley E of Pharmacy → Sedative, Celeris, 3× Big Bombers).',
    reward: 'Full HP/MP recovery + bonus Moogle Medals/consumables + unlocks A Dynamite Body',
    notes: 'Chocobo Sam route exclusive. Mandatory for The Johnny Experience trophy. Level Cleansing Materia from Ch. 3 onward to claim all 3 Pharmacist medicines.',
  },
  {
    id: 'job-15',
    number: 15,
    chapter: 9,
    branch: 'Chocobo Sam',
    name: 'A Dynamite Body',
    client: 'Chocobo Sam',
    location: 'Wall Market – Sam’s Delivery (after The Party Never Stops)',
    objective:
      'Enter the Corneo Colosseum special match and defeat 2× Bombs (Fire-immune; burst while inflating to pressure and avoid Self-Destruct).',
    reward: 'Arcane Scepter (Aerith weapon)',
    hardModeManuscript: 'The Art of Swordplay Vol. X (Cloud — 2× Bombs)',
    notes: 'Chocobo Sam route exclusive. Completing all 3 Sam-route jobs locks in Cloud’s Sam-branch dress.',
  },
  {
    id: 'job-16',
    number: 16,
    chapter: 9,
    branch: 'Madam M',
    name: 'The Price of Thievery',
    client: 'Mireille',
    location: 'Wall Market – East alley near Madam M’s Parlor',
    objective:
      'Return to the Collapsed Expressway and defeat Beck, Burke, Butch, and a Grungy Bandit to recover Mireille’s stolen wares.',
    reward: 'Full HP/MP recovery + unlocks Shears’ Counterattack',
    hardModeManuscript: 'The Art of Swordplay Vol. VIII (Cloud — Beck, Burke, Butch)',
    notes: 'Madam M route exclusive. Great spot to steal a Champion Belt from Grungy Bandit.',
  },
  {
    id: 'job-17',
    number: 17,
    chapter: 9,
    branch: 'Madam M',
    name: 'Shears’ Counterattack',
    client: 'Madam M',
    location: 'Wall Market – Madam M’s Parlor (after The Price of Thievery)',
    objective:
      'Enter the Corneo Colosseum special match and destroy the Jury-Rigged Cutter (weak to Lightning).',
    reward: 'Arcane Scepter (Aerith weapon)',
    hardModeManuscript: 'The Art of Swordplay Vol. IX (Cloud — Jury-Rigged Cutter)',
    notes: 'Madam M route exclusive. Completing all 3 Madam M-route jobs locks in Cloud’s Madam M-branch dress.',
  },

  // Chapter 14 — 9 Odd Jobs
  {
    id: 'job-18',
    number: 18,
    chapter: 14,
    name: 'Chocobo Search',
    client: 'Chocobo Sam’s Stablehand',
    location: 'Sector 5 Slums – Outskirts (Chocobo Stop)',
    objective:
      'Calm 3 runaway Chocobos: (1) Sanctuary Way north of Sector 5 Station (no combat); (2) Nuts ’n’ Bolts Hills east fork down the ladder (Rust Drake); (3) Collapsed Expressway – Old Bypass (3× Trypapolises — remove Elemental weapon links, cast Bio, and damage them while Dancing to spawn Proto-Trypapolis clones whose defeat strips 30% HP each!).',
    reward: 'Sam’s Delivery Lifetime Pass (free Chocobo fast travel)',
    hardModeManuscript:
      'Sharpshooter’s Companion Vol. XI (Barret — Rust Drake) & Way of the Fist Vol. XI (Tifa — Trypapolises)',
    notes: 'Awards TWO Hard Mode Manuscripts in one quest! Do this early for free fast travel across Ch. 14.',
  },
  {
    id: 'job-19',
    number: 19,
    chapter: 14,
    name: 'Missing Children',
    client: 'Ms. Folia',
    location: 'Sector 5 Slums – Leaf House',
    objective:
      'Rescue the children trapped in the Sector 5 Graveyard by defeating 2× Phantoms (Fire-weak; switch physical/magic attacks around Shield/Reflect).',
    reward: 'Time Materia',
    hardModeManuscript: 'Way of the Fist Vol. X (Tifa — Phantoms)',
    notes: 'Equip Enemy Skill Materia here to learn Spirit Siphon from Phantom’s Essence Drain.',
  },
  {
    id: 'job-20',
    number: 20,
    chapter: 14,
    name: 'Corneo’s Secret Stash',
    client: 'Damon (Reporter)',
    location: 'Sector 5 Slums – Sanctuary Way (outside Aerith’s house; or outside Sector 5 Church if Tomboy Bandit is already active)',
    objective:
      'Obtain Corneo’s Vault Key directly from Kyrie upon completing Tomboy Bandit to open Vault #1 (Steel Mountain — Ruby Tiara, Prayer Materia & Circlet) and Vault #2 (Collapsed Expressway — Diamond Tiara) immediately, then drain the flooded Sewer passage after Mischievous Shoat to open Vault #3 (Sewers — Emerald Tiara, Elixir, Enfeeblement Ring & Sahagin Prince) and return all 3 Tiaras to Marle.',
    reward: 'The Art of Swordplay Vol. III (Cloud, Any Difficulty) + Prayer Materia & Circlet in Vault #1 (Steel Mountain)',
    hardModeManuscript: 'Way of the Fist Vol. XII (Tifa — Sahagin Prince in Vault #3)',
    notes:
      'Prayer Materia and Circlet are in Vault #1 (Steel Mountain), NOT Vault #3 (Sewers). Turn all 3 Tiaras in to Marle in Sector 6 Evergreen Park (Tifa’s former Sector 7 apartment landlady — NOT Mireille near Steel Mountain Lookout Point).',
    routeSteps: [
      'Quest Start & Key: Speak with Damon outside Aerith’s house (or in front of the Sector 5 Church if Tomboy Bandit is already active), then complete Tomboy Bandit so Kyrie hands over Corneo’s Vault Key directly.',
      'Vault #1 — Steel Mountain (Sector 5): Head east past the Lesser Drakes to the Steel Mountain Chocobo Stop (east of Sector 5 Station) and open the red/gold dragon gate immediately north of the stop. Loot Prayer Materia (glowing orb on the ground), Ruby Tiara, Circlet, 3× Molotov Cocktails, 4× Adrenalines, 2× Moogle Medals, 2× Maiden’s Kisses, 3,000 Gil, and high-value Corneo boxes (Elixirs / Moogle Medals).',
      'Vault #2 — Collapsed Expressway (Sector 6): Fast-travel to Collapsed Expressway – Entrance, head east into the tunnel, and take the left (north) fork immediately inside the entrance to open the dragon gate for Diamond Tiara, 2× Moogle Medals, and Corneo boxes.',
      'Vault #3 — Sewers (Former Disposal Area in the Old Trunk Line – Control Section): Water blocks the steps during your first pass. Continue the main Ch. 14 Sewer chase until you defeat Mischievous Shoat; right before following Leslie up the ladder, flip the console to the right of the ladder to drain the water. Backtrack down the cleared steps, defeat 2× Sahagins + Sahagin Prince (Hard Mode: Way of the Fist Vol. XII; roll away from Salientian Curse Toad AoE and punish Counterattack Mode with Fire), and loot Emerald Tiara, Elixir, and Enfeeblement Ring.',
      'Sewer Backtracking Recovery (if missed): Re-enter the Sewers via the ladder near Don Corneo’s Mansion in the Urban Advancement District, proceed past the activated middle doors, and watch the minimap around Level 6 / Old Aqueduct for a left-side branch before the upper narrow duct (squeezing through that upper duct loops back to the entrance).',
      'Turn-In: After returning to the surface, hand all 3 Tiaras to Marle in Sector 6 Evergreen Park (Tifa’s former apartment landlady — NOT Mireille at Steel Mountain Lookout Point) for The Art of Swordplay Vol. III.',
    ],
  },
  {
    id: 'job-21',
    number: 21,
    chapter: 14,
    name: 'Tomboy Bandit',
    client: 'Johnny',
    location: 'Sector 5 Undercity Station',
    objective:
      'Confront Kyrie at the Sector 5 Church, defeat Beastmaster & Hellhound in the Corneo Colosseum special match, receive both Johnny’s Wallet and Corneo’s Vault Key directly from Kyrie, and return Johnny’s Wallet to Johnny.',
    reward: 'Johnny’s Wallet & Corneo’s Vault Key (immediately unlocks Steel Mountain & Collapsed Expressway vaults for Corneo’s Secret Stash)',
    hardModeManuscript: 'The Art of Swordplay Vol. XI (Cloud — Beastmaster & Hellhound)',
    notes:
      'Final Johnny event for The Johnny Experience (if Sam’s Ch. 9 route was also witnessed). Kyrie’s Corneo’s Vault Key stays with you to unlock all 3 vaults before turning the 3 Tiaras in to Marle.',
  },
  {
    id: 'job-22',
    number: 22,
    chapter: 14,
    name: 'Secret Medicine',
    client: 'Doctor',
    location: 'Sector 5 Slums – Center District',
    objective:
      'Collect 3 ingredients: Moogle’s Mortar (1 Moogle Medal from Moggie), Medicinal Flowers (Sector 5 Church), and Behemoth Horn (from Subterranean Menace).',
    reward: 'Telluric Scriptures Vol. III (Aerith, Any Difficulty)',
    notes: 'Pair directly with Subterranean Menace so you grab the Behemoth Horn in one trip.',
  },
  {
    id: 'job-23',
    number: 23,
    chapter: 14,
    name: 'Subterranean Menace',
    client: 'Wymer',
    location: 'Sector 6 – Evergreen Park',
    objective:
      'Descend into the Underground Test Site and defeat the Type-0 Behemoth (cripple Upper & Lower Body before focusing its Horns; steal Enchanted Ring).',
    reward: 'Wrecking Ball (Barret weapon) + Behemoth Horn',
    hardModeManuscript: 'Sharpshooter’s Companion Vol. X (Barret — Type-0 Behemoth)',
    notes: 'Avoid casting offensive magic while Type-0 Behemoth’s horns are intact—it counters with heavy magic.',
  },
  {
    id: 'job-24',
    number: 24,
    chapter: 14,
    name: 'The Power of Music',
    client: 'Betty',
    location: 'Wall Market – Square beside the Jukebox',
    objective:
      'Acquire and play 3 specific Music Discs on the Wall Market jukebox: #12 Fight On! (Colosseum Souvenir Shop), #16 Good Night, Until Tomorrow (Hotel Lobby NPC), and #30 Stand Up (alley left of Honeybee Inn).',
    reward: 'Sharpshooter’s Companion Vol. III (Barret, Any Difficulty)',
    notes: 'All 3 required discs are located right inside Wall Market.',
  },
  {
    id: 'job-25',
    number: 25,
    chapter: 14,
    name: 'Malicious Goons',
    client: 'Madam M',
    location: 'Wall Market – Outside Madam M’s Parlor',
    objective:
      'Travel to the Bandit’s Den along S6-5 Road and defeat the Tonberry (beware instant-death Chef’s Knife and Scourge bind—equip Revival Earrings or Warding + Subversion).',
    reward: '3,000 Gil + full HP/MP recovery',
    hardModeManuscript: 'Sharpshooter’s Companion Vol. IX (Barret — Tonberry)',
    notes: 'Bait Chef’s Knife from behind and punish during recovery.',
  },
  {
    id: 'job-26',
    number: 26,
    chapter: 14,
    name: 'Wavering Heart',
    client: 'Andrea Rhodea / Jay',
    location: 'Wall Market – Gym',
    objective:
      'Win Trainee Pull-Ups to complete the Odd Job; continue to Amateur (Jay) for Magic Up Materia and Pro (Jules) for Champion Belt and Peeress of Pull-Ups.',
    reward: 'Way of the Fist Vol. III (Tifa, Any Difficulty) + Magic Up Materia (Amateur) + Champion Belt (Pro)',
    notes:
      'Completing all 9 Ch. 14 Odd Jobs in a single Ch. 14 run triggers the Guardian Angel letter for Divine Gratitude and the second Elemental Materia (natural on a 24-job first pass; on Chapter Select cleanup, only Ch. 14’s 9 jobs are required).',
  },
];

export const BRIDAL_DRESSES: BridalDressEntry[] = [
  // Tifa — 3 Dresses (Chapter 3)
  {
    id: 'dress-01',
    character: 'Tifa',
    name: 'Mature / Refined (Intergrade) — Default Violet / Indigo Dress',
    sourceChapter: 3,
    requirement:
      'Complete all 6 Ch. 3 Odd Jobs to unlock Alone at Last and choose Mature (PS4 wording) / Refined (Intergrade wording)—OR complete fewer than 6 Ch. 3 jobs / skip Alone at Last (automatically defaults to this dress).',
    lockInRule:
      'You MUST finish all of Chapter 3 to save Tifa’s choice, then play Chapter 9 through the Corneo Mansion outfit sequence to register the dress for Dressed to the Nines.',
  },
  {
    id: 'dress-02',
    character: 'Tifa',
    name: 'Sporty — Leopard-Print Cheongsam',
    sourceChapter: 3,
    requirement:
      'Complete all 6 Ch. 3 Odd Jobs to unlock the purple Alone at Last Discovery in Tifa’s apartment (Stargazer Heights), then select Sporty.',
    lockInRule:
      'You MUST finish all of Chapter 3 after selecting Sporty, then play Chapter 9 through the outfit reveal sequence to register it.',
  },
  {
    id: 'dress-03',
    character: 'Tifa',
    name: 'Exotic — Black Kimono-Style Dress',
    sourceChapter: 3,
    requirement:
      'Complete all 6 Ch. 3 Odd Jobs to unlock the purple Alone at Last Discovery in Tifa’s apartment (Stargazer Heights), then select Exotic.',
    lockInRule:
      'You MUST finish all of Chapter 3 after selecting Exotic, then play Chapter 9 through the outfit reveal sequence to register it.',
  },

  // Aerith — 3 Dresses (Chapter 8)
  {
    id: 'dress-04',
    character: 'Aerith',
    name: 'Simple Pink Dress',
    sourceChapter: 8,
    requirement: 'Complete 0–2 Odd Jobs in Chapter 8.',
    lockInRule:
      'You MUST finish all of Chapter 8 with 0–2 completed jobs so Chapter Select commits the new state, then play Chapter 9 through Aerith’s dress reveal.',
  },
  {
    id: 'dress-05',
    character: 'Aerith',
    name: 'Long Pink Dress',
    sourceChapter: 8,
    requirement: 'Complete 3–5 Odd Jobs in Chapter 8.',
    lockInRule:
      'You MUST finish all of Chapter 8 with 3–5 completed jobs to commit the state, then play Chapter 9 through Aerith’s dress reveal.',
  },
  {
    id: 'dress-06',
    character: 'Aerith',
    name: 'Red Dress',
    sourceChapter: 8,
    requirement: 'Complete all 6 Odd Jobs in Chapter 8.',
    lockInRule:
      'You MUST finish all of Chapter 8 with all 6 jobs completed to commit the state, then play Chapter 9 through Aerith’s dress reveal.',
  },

  // Cloud — 3 Dresses (Chapter 9)
  {
    id: 'dress-07',
    character: 'Cloud',
    name: 'Simple Black Dress',
    sourceChapter: 9,
    requirement: 'Complete 0 Odd Jobs in Chapter 9 (skip Burning Thighs and both Sam/Madam M routes).',
    lockInRule:
      'Play Chapter 9 through the Honeybee Inn makeover and Corneo Mansion reveal; finish Chapter 9 to commit your Chapter 9 state.',
  },
  {
    id: 'dress-08',
    character: 'Cloud',
    name: 'Blue & Black Corset Dress (Chocobo Sam Route)',
    sourceChapter: 9,
    requirement:
      'Trigger Chocobo Sam’s branch (positive signed score) and complete all 3 jobs: Burning Thighs, The Party Never Stops, and A Dynamite Body.',
    lockInRule:
      'Play Chapter 9 through the Honeybee Inn makeover and Corneo Mansion reveal; finish Chapter 9 to lock in the branch.',
  },
  {
    id: 'dress-09',
    character: 'Cloud',
    name: 'Lavender & Black Dress (Madam M Route)',
    sourceChapter: 9,
    requirement:
      'Trigger Madam M’s branch (negative signed score) and complete all 3 jobs: Burning Thighs, The Price of Thievery, and Shears’ Counterattack.',
    lockInRule:
      'Play Chapter 9 through the Honeybee Inn makeover and Corneo Mansion reveal; finish Chapter 9 to lock in the branch.',
  },
];

export const CH14_RESOLUTIONS: ResolutionEntry[] = [
  {
    id: 'res-01',
    character: 'Tifa',
    title: 'Tifa’s Resolution Scene',
    pointFormula:
      '+2 per completed Ch. 3 Odd Job (max 12) plus +1 if Cloud wakes Tifa first in Ch. 10. Plays if Tifa has at least 6 points and outscores Aerith.',
    recommendedRecipe:
      'Complete 3–6 Odd Jobs in Ch. 3 (more than Aerith’s Ch. 8 count) and finish Ch. 3. If both have 6 jobs (12–12 tie), wake Tifa first in Ch. 10 and finish Ch. 10 before loading Ch. 14.',
  },
  {
    id: 'res-02',
    character: 'Aerith',
    title: 'Aerith’s Resolution Scene',
    pointFormula:
      '+2 per completed Ch. 8 Odd Job (max 12) plus +1 if Cloud wakes Aerith first in Ch. 10. Plays if Aerith has at least 6 points and outscores Tifa.',
    recommendedRecipe:
      'Complete 3–6 Odd Jobs in Ch. 8 (more than Tifa’s Ch. 3 count) and finish Ch. 8. If both have 6 jobs (12–12 tie), wake Aerith first in Ch. 10 and finish Ch. 10 before loading Ch. 14.',
  },
  {
    id: 'res-03',
    character: 'Barret',
    title: 'Barret’s Resolution Scene',
    pointFormula:
      'Plays whenever BOTH Tifa and Aerith have fewer than 6 points (0–2 Odd Jobs in Ch. 3 and 0–2 Odd Jobs in Ch. 8; even with the Ch. 10 +1 tiebreak, max 5 < 6).',
    recommendedRecipe:
      'Combine with your default/simple dress cleanup: finish Ch. 3 with 0–2 jobs and finish Ch. 8 with 0–2 jobs, then load Ch. 14 to witness Barret’s scene automatically.',
  },
];

// Signed convention: Positive (+) = Chocobo Sam, Negative (-) = Madam M, 0 = Neutral.
// Sam's coin flip contributes a half-point (+1.5 or +0.5), making a 0 tie impossible.
export const SAM_MADAM_M_DECISIONS: SamMadamMDecision[] = [
  {
    id: 'dec-01',
    prompt: '1. Describing Tifa to Chocobo Sam at the Wall Market entrance',
    samOption: { label: '“She’s in great shape.”', delta: 1 },
    madamOption: { label: '“She’s great at handling the books.”', delta: -1 },
    neutralOption: { label: '“She’s a great fighter.”', delta: 0 },
  },
  {
    id: 'dec-02',
    prompt: '2. Responding to the barker outside the Wall Market Inn',
    samOption: { label: '“No, thanks.”', delta: 1 },
    madamOption: { label: '“How much?”', delta: -1 },
    neutralOption: { label: '“Back off.” or ignore the barker', delta: 0 },
  },
  {
    id: 'dec-03',
    prompt: '3. Vagabond Johnny Discovery outside Honeybee Inn',
    samOption: { label: 'Answer “Yeah.”', delta: 1 },
    madamOption: { label: 'Answer “No.” or ignore Johnny', delta: 0 },
  },
  {
    id: 'dec-04',
    prompt: '4. Chocobo Sam’s double-headed coin wager',
    samOption: { label: 'Call “Heads” or “Tails” (willingness to wager)', delta: 1.5 },
    madamOption: { label: 'Say “No deal.” (lowest Sam score; prevents ties)', delta: 0.5 },
  },
  {
    id: 'dec-05',
    prompt: '5. Madam M’s hand massage course',
    samOption: { label: 'Poor Man’s Course (100 Gil) or leave', delta: 0 },
    madamOption: { label: 'Luxury Course (3,000 Gil)', delta: -2 },
    neutralOption: { label: 'Standard Course (1,000 Gil — leans Madam M)', delta: -1 },
  },
  {
    id: 'dec-06',
    prompt: '6. Reacting to Aerith’s new outfit outside Madam M’s Parlor',
    samOption: { label: '“It’s alright.”', delta: 1 },
    madamOption: { label: '“Does it matter what I think?”', delta: -1 },
    neutralOption: { label: '“Looks comfortable.”', delta: 0 },
  },
  {
    id: 'dec-07',
    prompt: '7. Mystery drink in the Underground Colosseum waiting room',
    samOption: { label: '“I’ll taste it.”', delta: 1 },
    madamOption: { label: 'Decline or ignore the drink', delta: 0 },
  },
];

export const SAM_MADAM_M_RECIPES: SamMadamMRecipe[] = [
  {
    route: 'Chocobo Sam',
    totalScore: '+6.5 (Guaranteed Sam Lock)',
    steps: [
      'Tell Sam “She’s in great shape.” (+1)',
      'Tell the Inn barker “No, thanks.” (+1)',
      'Trigger Vagabond Johnny and answer “Yeah.” (+1)',
      'Call “Heads” or “Tails” on Sam’s coin (+1.5)',
      'Pick Poor Man’s Course (100 Gil) at Madam M’s (0)',
      'Tell Aerith “It’s alright.” (+1)',
      'Drink the Colosseum waiting-room beverage (+1)',
    ],
    exclusiveJobs: ['The Party Never Stops', 'A Dynamite Body'],
    notes:
      'Required for The Johnny Experience trophy, Cloud’s Sam-branch dress, and Hard Mode Manuscript The Art of Swordplay Vol. X.',
  },
  {
    route: 'Madam M',
    totalScore: '-4.5 (Guaranteed Madam M Lock)',
    steps: [
      'Tell Sam “She’s great at handling the books.” (-1)',
      'Ask the Inn barker “How much?” (-1)',
      'Ignore Johnny or answer “No.” (0)',
      'Refuse Sam’s coin with “No deal.” (+0.5)',
      'Pay for the Luxury Course (3,000 Gil) at Madam M’s (-2)',
      'Tell Aerith “Does it matter what I think?” (-1)',
      'Skip the Colosseum waiting-room drink (0)',
    ],
    exclusiveJobs: ['The Price of Thievery', 'Shears’ Counterattack'],
    notes:
      'Required for Cloud’s Madam M-branch dress and two Hard Mode Manuscripts: The Art of Swordplay Vol. VIII & Vol. IX.',
  },
];

export const HAPPY_TURTLE_FLYERS: HappyTurtleFlyerEntry[] = [
  {
    id: 'flyer-01',
    number: 1,
    hint: 'Some kids hid one somewhere',
    location: 'Sector 7 Slums – South-central Residential Area playground',
    tip: 'Listen for the Happy Turtle jingle and sprint straight through the stacked cardboard boxes to grab the hidden flyer.',
  },
  {
    id: 'flyer-02',
    number: 2,
    hint: 'Near Old Snapper’s friend’s apartment',
    location: 'Sector 7 Slums – Stargazer Heights 2F (Cloud & Tifa’s apartment)',
    tip: 'Make a quick manual save before slipping past the red obstacle: wait until the guard dog sleeps, stand slightly back from the wall past the red barrier, and tilt the camera UP until the grab prompt appears (also opens the rooftop ladder to Chakra Materia).',
  },
  {
    id: 'flyer-03',
    number: 3,
    hint: 'Floating through the air',
    location: 'Sector 7 Slums – Southeast alley near Wedge and the neighborhood kids',
    tip: 'Vault the crate behind the fenced grate and throw Yuffie’s shuriken (△) to pop the floating turtle balloon, then collect the dropped flyer — and open the SW corner chest here for Fort Condor Unit: Riot Trooper Barracks!',
  },
  {
    id: 'flyer-04',
    number: 4,
    hint: 'A cat took one on Culvert Street',
    location: 'Sector 7 Slums – North-central / northwest junkyard behind Culvert Street',
    tip: 'Chase the fleeing cat into the junkyard filled with decoy cats; inspect the real cat at the far back behind the oil barrels next to a chest.',
  },
  {
    id: 'flyer-05',
    number: 5,
    hint: 'On the town bulletin board',
    location: 'Sector 7 Slums – Pillar Plaza (east road toward the train station and Roche)',
    tip: 'Check the Sector 7 bulletin board; the Happy Turtle flyer is partially tucked under a Shinra notice.',
  },
  {
    id: 'flyer-06',
    number: 6,
    hint: 'Near the old Talagger factory',
    location: 'Sector 7 Slums – Abandoned Talagger Factory (northeast back room)',
    tip: 'Wait until Sonon joins your party before fighting the 2× Venomantis guarding the back room. Smash the left crates for Flyer #6 (and pick up First Strike Materia nearby), then return to Old Snapper for Magnify Materia BEFORE boarding the train.',
  },
];

export const FORT_CONDOR_OPPONENTS: FortCondorOpponentEntry[] = [
  // Normal Difficulty — 7 Opponents (DLC Ch. 1, before boarding train)
  {
    id: 'fc-n-01',
    difficulty: 'Normal',
    order: 1,
    name: 'Kyrie Canaan',
    rank: 'Rank 1',
    location: 'NW Residential Area (between Stargazer Heights & Seventh Heaven)',
    boardUsed: 'Battalion Board I',
    reward: 'Elite Security Officer unit, Condor Coin ×2 (+ Battalion Board I if last Rank 1)',
    strategy:
      'Kyrie favors Vanguard (Red) units. Counter with Defense (Blue) Riot Troopers and Blast-Rays, then push a single lane once her ATB stalls.',
  },
  {
    id: 'fc-n-02',
    difficulty: 'Normal',
    order: 2,
    name: 'Johnny',
    rank: 'Rank 1',
    location: 'Center Residential Area (near the rest bench)',
    boardUsed: 'Sorcerer Board II',
    reward: 'Elite Riot Trooper unit, Condor Coin ×2 (+ Sorcerer Board II if last Rank 1)',
    strategy:
      'Johnny leans on offensive materia and mixed frontline units. Bait his Fire/Blizzard casts with cheap 1–2 ATB units before dropping heavy attackers.',
  },
  {
    id: 'fc-n-03',
    difficulty: 'Normal',
    order: 3,
    name: 'Shinra Middle Manager',
    rank: 'Rank 1',
    location: 'NE Residential Area (path toward the station)',
    boardUsed: 'Assassin Board I',
    reward: 'Elite Grenadier unit, Condor Coin ×2 (+ Assassin Board I if last Rank 1)',
    strategy:
      'Expect brisk ATB deployment and Ranged (Green) pressure. Answer Ranged spawns with Vanguard (Red) Guard Dogs and Security Officers to shred his outposts.',
  },
  {
    id: 'fc-n-04',
    difficulty: 'Normal',
    order: 4,
    name: 'Jessie Rasberry',
    rank: 'Rank 2',
    location: 'Outside Seventh Heaven',
    boardUsed: 'Battalion Board II',
    reward: 'Grenadier Barracks unit, Condor Coin ×3 (+ Assassin Board II if last Rank 2)',
    strategy:
      'Jessie spawns heavy waves and heals with Cure/Barrier. Deploy Barracks units early to win the attrition battle and overwhelm one lane.',
  },
  {
    id: 'fc-n-05',
    difficulty: 'Normal',
    order: 5,
    name: 'Roche',
    rank: 'Rank 2',
    location: 'Pillar Plaza (east of Sector 7)',
    boardUsed: 'Assassin Board II',
    reward: 'Elite Helitrooper unit, Condor Coin ×3 (+ Battalion Board II if last Rank 2)',
    strategy:
      'Roche rushes fast aerial and Vanguard squads with Slow/Aero support. Hold Defense (Blue) units near your outpost, counter-push his weak lane, and protect your frontline.',
  },
  {
    id: 'fc-n-06',
    difficulty: 'Normal',
    order: 6,
    name: 'Wedge',
    rank: 'Rank 3',
    location: 'SE Residential Area (outside the house with cats)',
    boardUsed: 'Battalion Board III',
    reward: 'Armored Shock Trooper unit, Condor Coin ×3, Battalion Board III',
    strategy:
      'Wedge plays a sturdy defensive game with Regen and Poison. Use Assassin Board II or Battalion Board II, place a Barracks in the back, and focus down his tanky Armored units with matching color counters.',
  },
  {
    id: 'fc-n-07',
    difficulty: 'Normal',
    order: 7,
    name: 'Grandmaster Chadley',
    rank: 'Rank 4 (Grandmaster)',
    location: 'Outside Neighborhood Watch (unlocked after beating Wedge)',
    boardUsed: 'Grandmaster Board',
    reward: 'AP Up Materia, Condor Coin ×4, 10,000 Gil (unlocks Grandmaster Board at Old Snapper & Game, Set, Master)',
    strategy:
      'Chadley has fast 3/3 ATB speed and Stop/Thunder/Aero materia. Buy Assassin Board I + Barracks/Facility units from Old Snapper first (Easy difficulty is permitted for Game, Set, Master), let Chadley deploy first, answer with direct triangle counters (Red > Green > Blue > Red), and push a Barracks-backed lane into his HQ before boarding the train.',
  },

  // Hard Difficulty — 7 Opponents (Unlocked after clearing INTERmission Ch. 2; HQ-only win rule, 1-min Sudden Death)
  {
    id: 'fc-h-01',
    difficulty: 'Hard',
    order: 1,
    name: 'Kyrie Canaan (Hard)',
    rank: 'Rank 5 (Hard)',
    location: 'NW Residential Area (DLC Ch. 1 Hard / Chapter Select)',
    boardUsed: 'Altered Battalion Board I (3/3 ATB)',
    reward: 'Secrets of the Ninja Vol. I (Yuffie) + Secrets of the Staff Vol. I (Sonon)',
    strategy:
      'Hard rules: outposts do NOT count on timeout—only destroying the enemy HQ wins, and Sudden Death caps at 1 minute. Use Grandmaster Board or Assassin Board III, plant Security/Riot Barracks early, and counter her Vanguard spam with Defense units.',
  },
  {
    id: 'fc-h-02',
    difficulty: 'Hard',
    order: 2,
    name: 'Johnny (Hard)',
    rank: 'Rank 5 (Hard)',
    location: 'Center Residential Area (DLC Ch. 1 Hard / Chapter Select)',
    boardUsed: 'Altered Sorcerer Board II (3/3 ATB)',
    reward: 'Secrets of the Ninja Vol. III (Yuffie) + Secrets of the Staff Vol. III (Sonon), Condor Coin ×2',
    strategy:
      'HQ-only victory with 1-minute Sudden Death. Bait Johnny’s altered spell barrage with low-ATB Vanguard/Defense units, then drop Slug-Ray Facility and Cutter/Sweeper pushes straight toward his HQ.',
  },
  {
    id: 'fc-h-03',
    difficulty: 'Hard',
    order: 3,
    name: 'Shinra Middle Manager (Hard)',
    rank: 'Rank 5 (Hard)',
    location: 'NE Residential Area (DLC Ch. 1 Hard / Chapter Select)',
    boardUsed: 'Altered Assassin Board I (3/3 ATB)',
    reward: 'Secrets of the Ninja Vol. II (Yuffie) + Secrets of the Staff Vol. II (Sonon), Condor Coin ×2',
    strategy:
      'Note manuscript numbering: Shinra Middle Manager awards Vol. II while Johnny awards Vol. III. Counter his fast Ranged pushes with Guard Dogs and Elite Security Officers, then commit everything to one lane to topple his HQ.',
  },
  {
    id: 'fc-h-04',
    difficulty: 'Hard',
    order: 4,
    name: 'Jessie Rasberry (Hard)',
    rank: 'Rank 5 (Hard)',
    location: 'Outside Seventh Heaven (DLC Ch. 1 Hard / Chapter Select)',
    boardUsed: 'Altered Battalion Board II (3/3 ATB)',
    reward: 'Secrets of the Ninja Vol. IV (Yuffie) + Secrets of the Staff Vol. IV (Sonon), Condor Coin ×3',
    strategy:
      'Match Jessie’s Barracks output with Assassin Board III (10 start ATB, 3/3 speed) and dual Barracks—wait for her units to cross midfield, drop direct color counters right on top of them, and snowball into her HQ.',
  },
  {
    id: 'fc-h-05',
    difficulty: 'Hard',
    order: 5,
    name: 'Roche (Hard)',
    rank: 'Rank 5 (Hard)',
    location: 'Pillar Plaza (DLC Ch. 1 Hard / Chapter Select)',
    boardUsed: 'Altered Assassin Board II (3/3 ATB)',
    reward: 'Secrets of the Ninja Vol. V (Yuffie) + Secrets of the Staff Vol. V (Sonon), Condor Coin ×3',
    strategy:
      'Roche floods fast aerial and Vanguard units on a 3/3 ATB board. Anchor with Riot Trooper Barracks and Slug-Ray Facility, defend the first rush, then deploy Cutter + Guard Dogs down the open lane to shatter his HQ before Sudden Death expires.',
  },
  {
    id: 'fc-h-06',
    difficulty: 'Hard',
    order: 6,
    name: 'Wedge (Hard)',
    rank: 'Rank 5 (Hard)',
    location: 'SE Residential Area (DLC Ch. 1 Hard / Chapter Select)',
    boardUsed: 'Altered Battalion Board III (3/3 ATB)',
    reward: 'Secrets of the Ninja Vol. VI (Yuffie) + Secrets of the Staff Vol. VI (Sonon), Condor Coin ×3',
    strategy:
      'Wedge stalls heavily to run out the 1-minute Sudden Death clock. Do not split lanes: stack Barracks + M.O.T.H. Unit / Sweeper down one side and use Grandmaster Board’s Stop/Thunder materia to break his defensive cluster at his HQ.',
  },
  {
    id: 'fc-h-07',
    difficulty: 'Hard',
    order: 7,
    name: 'Grandmaster Chadley (Hard)',
    rank: 'Grandmaster (Hard)',
    location: 'Outside Neighborhood Watch (DLC Ch. 1 Hard / Chapter Select)',
    boardUsed: 'Altered Grandmaster Board (3/3 ATB)',
    reward:
      'Secrets of the Ninja Vol. VII (Yuffie) + Secrets of the Staff Vol. VII (Sonon), 30,000 Gil (unlocks Condor Queen)',
    strategy:
      'Hardest board match (HQ-only victory within 3:00 + 1:00 Sudden Death max). Proven Grandmaster Rush Deck: equip Grandmaster Board (or Assassin Board III), drop Grenadier Barracks in one lane, send a Shock Trooper down the opposite lane to engage the outpost, then deploy a Guard Dog as far forward in the center lane as possible so it charges straight into Chadley’s HQ. Chain Shock Troopers + Guard Dogs and cast Thunder/attack materia directly onto the HQ.',
  },
];

export const BASE_AND_DLC_MINIGAMES: MinigameGuideEntry[] = [
  {
    id: 'mini-darts',
    name: 'Seventh Heaven Darts',
    campaign: 'Base',
    chapterLabel: 'Ch. 3 (reward collected at the end of Ch. 4)',
    rulesAndThresholds:
      'Classic 301 countdown finishing on exact 0. Beat Wedge’s #1 record of 8 darts by finishing in 7 darts or fewer (6-dart route: 5× Bullseye [250] + Triple-17 [51], or 11 + Double-20; the board highlights exact-zero winning tiles in yellow).',
    rewards: 'Luck Up Materia (handed over by Wedge at the END of Ch. 4 in Seventh Heaven after defeating Enigmatic Spectre)',
    trophyName: 'Heavenly Dart Player',
    tip: 'Aim when the shrinking reticle slows to its tightest golden ring; practice 1–2 games right while waiting for Tifa.',
  },
  {
    id: 'mini-bike-chase',
    name: 'Motor Chase (Ch. 4 Bike Escape)',
    campaign: 'Base',
    chapterLabel: 'Ch. 4',
    rulesAndThresholds:
      'Finish the motorcycle escape with 80%+ remaining HP (75%+ minimum band) to earn Jessie’s top praise. Easy difficulty is completely valid.',
    rewards: 'Unlocks Biker Boy trophy; skippable in Chapter Select / Hard Mode (drops no Manuscript)',
    trophyName: 'Biker Boy',
    tip: 'Use ramps to charge Spinning Slash, brake to dodge soldier bombs, weave around shock drones, and stay wide during Roche’s electric waves.',
  },
  {
    id: 'mini-whack-normal',
    name: 'Whack-a-Box (Normal)',
    campaign: 'Base',
    chapterLabel: 'Ch. 8 (A Verified Hero)',
    rulesAndThresholds:
      '30-second starting timer (independent of story difficulty). Smash Red boxes (+10s) and Large Blue 1,500-point crates to clear 30,000 points.',
    rewards: '10,000: Elixir | 20,000: Crescent Moon Charm | 30,000: Spectral Cogwheel (+ 1 Moogle Medal per run)',
    trophyName: 'Crate Annihilator',
    tip: 'Equip Iron Blade and spam Triple Slash on clusters and Braver/Infinity’s End on 1,500-point crates; route through every Red +10s crate first.',
  },
  {
    id: 'mini-squats',
    name: 'Wall Market Squats',
    campaign: 'Base',
    chapterLabel: 'Ch. 9 (Burning Thighs)',
    rulesAndThresholds:
      'Clockwise △ → ○ → × → □ rhythm; ties count as losses. Clear Trainee (Ronnie), Amateur (Jay), and Pro (Jules).',
    rewards: 'Trainee: 3× Mega-Potion | Amateur: Luck Up Materia | Pro: Champion Belt',
    trophyName: 'Sultan of Squat',
    tip: 'Mute background music in Audio Settings so only the button-chime and fatigue cues remain audible; mash 6 rapid presses on fatigue prompts.',
  },
  {
    id: 'mini-dance',
    name: 'Honeybee Inn Dance-Off',
    campaign: 'Base',
    chapterLabel: 'Ch. 9',
    rulesAndThresholds:
      'Practice tutorial: score 10× “Great” for Music Disc #26 (repeatable before starting main stage). Main stage: ~22–24+ Greats earns Andrea’s top gift.',
    rewards: 'Practice: Music Disc #26 (Let the Battles Begin! -REMAKE-) | Main Stage: Andrea’s Earrings',
    trophyName: 'Dancing Queen',
    tip: 'Make a manual save outside Honeybee Inn before starting; reload immediately if Aerith does not cheer enthusiastically after the routine.',
  },
  {
    id: 'mini-whack-hard',
    name: 'Whack-a-Box (Hard)',
    campaign: 'Base',
    chapterLabel: 'Ch. 14',
    rulesAndThresholds:
      '90-second starting timer (separate from story difficulty). Reach 30,000 points (48,200 max possible) using tighter crate routing.',
    rewards: '30,000: Transference Module (+ 1 Moogle Medal per entry — start and immediately quit to farm Moogle Medals rapidly!)',
    trophyName: 'Whack-a-Box Wunderkind',
    tip: 'Immediately turn around at spawn to whack the hidden Red +10s time box tucked BEHIND and to your LEFT! Equip Hardedge or Buster Sword with First Strike + ATB Boost; use Infinity’s End on 1,500-point crates and Triple Slash on clusters.',
  },
  {
    id: 'mini-pullups',
    name: 'Wall Market Pull-Ups',
    campaign: 'Base',
    chapterLabel: 'Ch. 14 (Wavering Heart)',
    rulesAndThresholds:
      'Two timed rounds with changing cross-shaped button sequences; ties lose. Defeat Trainee (Andrea / Ronnie), Amateur (Jay), and Pro (Jules — typically ~45 pull-ups total, 18+ in Round 1).',
    rewards: 'Trainee: Way of the Fist Vol. III | Amateur: Magic Up Materia | Pro: Champion Belt',
    trophyName: 'Peeress of Pull-Ups',
    tip: 'Never falling matters more than blind speed—Jules usually slips once late in Round 2, while even one player fall costs too much tempo. Mute BGM to lock onto the rhythm.',
  },
  {
    id: 'mini-fort-condor',
    name: 'Fort Condor (Normal & Hard)',
    campaign: 'INTERmission',
    chapterLabel: 'DLC Ch. 1 (before boarding train)',
    rulesAndThresholds:
      'Triangle: Vanguard (Red) > Ranged (Green) > Defense (Blue) > Vanguard (Red). Normal (Easy allowed): beat 7 opponents through Grandmaster Chadley (more towers at 3:00 wins). Hard: HQ destruction ONLY, 1-minute Sudden Death cap.',
    rewards:
      'Normal: AP Up Materia + Grandmaster Board | Hard: 7 paired Ninja + Staff Manuscripts (14 books total) + 30,000 Gil',
    trophyName: 'Game, Set, Master (Normal) / Condor Queen (Hard)',
    tip: 'Hard Rush Deck (Grandmaster Board or Assassin Board III): place Grenadier Barracks in one gap, send Shock Trooper down the opposite side to pull the outpost, drop Guard Dog as far forward in the center as possible to bee-line the HQ, then spam Shock Troopers + Guard Dogs and Thunder onto the HQ. Rotate the Northern Junk Shop’s 4 stock sets by starting and forfeiting a match with Jessie to buy all 3 shop-exclusive units (28/28 Play Log).',
  },
  {
    id: 'mini-box-buster',
    name: 'Shinra Box Buster!',
    campaign: 'INTERmission',
    chapterLabel: 'DLC Ch. 2 (B14 Training Room)',
    rulesAndThresholds:
      'Independent of story difficulty. Basic Training: 5,000 / 10,000 / 20,000 (30k max). SOLDIER Training: 10,000 / 30,000 / 50,000 EXACT (must destroy every single box on the course).',
    rewards:
      'Basic: ATB Assist (5k), ATB Boost (10k), ATB Stagger (20k) | SOLDIER: Magnify (10k), Gil Up (30k), EXP Up (50k)',
    trophyName: 'Materia Maven',
    tip: 'Equip Steel Reaper (Banishment III) + First Strike + ATB Boost. Grab the hidden +10s red crate right of spawn, use Throw + Windstorm on metal crates, and unleash Banishment III to wipe the final cluster.',
  },
];
