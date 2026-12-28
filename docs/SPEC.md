# Final Fantasy VII Remake Intergrade — Bespoke Design & Engineering Specification

**Repository:** `FFVII-Remake-Guide`  
**`VITE_GUIDE_SLUG`:** `ff7-remake`  
**Vite Base Path:** `/FFVII-Remake-Guide/`  
**Target Editions:** PS5 Intergrade (`54` Base + `9` DLC = `63` Trophies) · Steam / Epic PC (`63` Achievements) · Xbox Series X|S (`63` / `1,000G`) · Nintendo Switch 2 (`Intergrade` Checklist) · PS4 Base (`54` Trophies only)

---

## 1. Bespoke Visual Identity — Midgar Sector Reactor / Shinra Mako Tactical HUD
- **Atmosphere:** Beveled Shinra R&D Mako Terminal & Midgar Sector Plate HUD — 2px crisp industrial plates, Mako Reactor Teal primary beams, Electric Cyan tactical telemetry, Materia color-coded badges (`Teal` Magic, `Amber` Command/Cutoffs, `Cyan` Support, `Violet` Independent/INTERmission, `Crimson` Summon/Boss/Steal).
- **Themes:**
  - **Dark Default (`Midgar Reactor Slate`):** `#060b10` ground, `#0d151e` plates, `#131f2c` elevated strips, `#14c9a8` / `#4ce6c9` Mako Teal, `#38bdf8` Cyan, `#f59e0b` Amber, `#f43f5e` Crimson, `#a78bfa` Violet (`color-scheme: dark`, opaque soft backgrounds preventing nested alpha contrast drops).
  - **Light Mode (`Shinra R&D Blueprint White`):** `#e6eef2` ground, `#f7fafc` plates, `#0a7b68` Deep Mako Teal, `#0369a1` Cyan, `#a15c07` Amber (`color-scheme: light`).
  - **Hardened CSS:** `select option` themed styling, off-screen `iframe[src*='/__/auth/iframe']` CSP hiding rule, zero `backdrop-filter`, zero inline `style=` attributes (`style-src 'self'`).
- **Typography (Self-Hosted `@fontsource`):** `Rajdhani` (`font-hud`), `Inter` (`font-sans`), `JetBrains Mono` (`font-mono`).
- **Navigation Paradigm:** Top Chamfered Shinra Terminal Masthead + Horizontal Sector-Plate Mode Bar (`7` sections) + `<lg` focus-trapped Sector Drawer (`#mako-sector-drawer`) with pre-`inert` + `<Suspense>` focus restoration.

---

## 2. Seven Core Views & Zero-Redirect Architecture
1. **`CommandHubView.tsx` (`hub`):** Dual-Track Telemetry (Platform Trophy/Achievement Track vs. True 100% Play Log Track), 8 Reviewable Critical Watchpoints, Quick Resume Bookmark, 13-Row Clickable Completion Ledger, Base & INTERmission Campaign Briefing Cards, and `ChapterSelectAndDressSvg`.
2. **`CampaignWalkthroughView.tsx` (`walkthrough`):** Sequential **28-Step Campaign Walkthrough** covering all **18 Base Chapters** + **2 Episode INTERmission Chapters** + Hard Mode / Chapter Select milestones with **zero-redirect inline collapsible `<details>` dossiers** for every chapter's Enemy Intel Bosses & Steals, Odd Jobs, Music Discs, Battle Intel, Manuscripts, Minigames, and Trophies.
3. **`BranchesAndJobsView.tsx` (`branches`):** Interactive **Ch. 9 Sam vs. Madam M Point Calculator** (exact signed `+1`/`+1.5`/`+0.5`/`-2` scoring), **9 Bridal Dresses**, **3 Chapter 14 Resolutions** (`+2/job` + Ch. 10 `+1`), all **26 Base Odd Jobs**, **INTERmission Activities** (`6` Happy Turtle Flyers, `7` Normal + `7` Hard Fort Condor Opponents, Shinra Box Buster `20k`/`50k`), and `SamMadamMDressMatrixSvg`.
4. **`CollectiblesAndSimView.tsx` (`collectibles`):** Tabbed checklists for all **31 Music Discs**, all **20 Battle Intel Reports** (+ INTERmission Ramuh), all **84 Weapon Manuscripts** (`56` Base + `14` paired INTERmission Hard drops = `28` books + `4` Legacy Limit Manuals), all **29 Combat Challenges** (`11` Colosseum + `15` Base/Intergrade Sim incl. Weiss + `3` INTERmission Sim incl. Pride and Joy Mk 0.5), and `HardModeAndSimProgressionSvg`.
5. **`EnemyIntelBestiaryView.tsx` (`bestiary`):** Open & searchable by default **Complete 163-Entry Enemy Intel Bestiary** (`115` Base/Intergrade `#001..#115` + separate `48` INTERmission `#001..#048`), separated Elemental Affinities, Status Immunities, Assess Pressure/Stagger mechanics, Steal/Drops, 4 Enemy Skill markers, and `60`-item `"Show More"` pagination.
6. **`GearMateriaShopsView.tsx` (`arsenal`):** Strictly chunk-isolated (zero-import `bestiaryDropLookup.ts` & `textSearch.ts` — NEVER loads `enemyIntelBestiary`) Full Reference Encyclopedia across 4 mounted `role="tabpanel"` tabs: **31 Weapons** (`24` Base checkable for `Weapons Expert` + `4` Yuffie + `3` Sonon), **28 Armor & 37 Accessories** (`21+3+4` & `29+3+5`), **54 Materia** (`12` Magic + `7` Command + `7` Support + `18` Complete + `10` Summons), and **Consumables/Key Items + Concrete Shops** (Vending schedule, Base Vendors, Moogle Emporium, Junk Shop 4-set rotation, INTERmission Shops, Old Snapper Condor Coin Shop) with clickable `"Bestiary Sources"` jumps & concrete shop item links.
7. **`TrophiesView.tsx` (`trophies`):** Platform-scoped **63 Intergrade / 54 PS4 Base** achievements/trophies (`PS5`, `Steam / Epic PC`, `Xbox Series X|S`, `Switch 2`, `PS4 Base`), one-click deep jumps, `2026 Streamlined Progression` `Max Materia Levels` warning, Intergrade vs. PS4 differences, and `Master of Fate` vs. True 100% Play Log comparison.

---

## 3. Data Schema, Trackable IDs (`486`) & Security Contract
- **Zero-import `src/data/progressIds.ts`:** Exports `486` trackable IDs (`28` steps, `26` Odd Jobs, `9` dresses, `3` resolutions, `6` flyers, `14` Fort Condor [7N+7H], `31` discs, `20` Battle Intel, `56` Base Manuscripts + `14` paired INTERmission Manuscript drops [=28 books], `29` Colosseum/Sim bouts, `24` Base Weapons, `115` Base + `48` INTERmission Enemy Intel, `63` Achievements).
- **Storage & Firestore Rules Lockstep:** `schemaVersion: 2`, `guideSlug: 'ff7-remake'`, `MAX_CHECKED_KEYS = 800`, `joined.size() <= 26000`, `VALID_TRACKABLE_ID_SET` allowlist, offline sign-out `lastSyncedBase` retention, `activeDrainPromise` (`SEC-01`), `hasLocalDataToPreserve()` (`SEC-04`), required auth generation on backup import/reset (`SEC-02`), and strict `style-src 'self'` production CSP.
