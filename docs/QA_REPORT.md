# Final Fantasy VII Remake Intergrade — Automated Audit & Browser QA Report

## 1. Automated Verification Gate (Post-Remediation Final Run)

| Check | Command | Result | Details |
| --- | --- | --- | --- |
| TypeScript Strict Check | `npm run typecheck` | **PASS** | `tsc -b` — 0 errors |
| ESLint | `npm run lint` | **PASS** | `eslint .` — 0 errors, 0 warnings |
| Unit Tests | `npm test` | **PASS** | **3 test files, 41/41 tests passed** (`storage.test.ts`, `syncEngine.test.ts`, `search.test.ts`) |
| Data Integrity Audit | `npm run audit:data` | **PASS** | 20 chapters, 28 steps, 486 trackable IDs (100% `progressLabels`), **163/163** Enemy Intel & **31/31** Weapons inline-linked in `CAMPAIGN_WALKTHROUGH`, 70 manuscript entries (84 books), 63 trophies, 63/63 `BESTIARY_DROP_LOOKUP` parity, 0 runtime imports in `progressIds.ts`/`chapterMeta.ts`/`bestiaryDropLookup.ts`, static CSP/security/jargon checks clean |
| Missables & Spoiler Audit | `npm run audit:missables` | **PASS** | All 8 watchpoints verified, Eligor `Bladed Staff` Steal warnings intact, Ch. 3/8/9/14/DLC Ch. 1 cutoff banners verified, Sam (`+6.5`) vs. Madam M (`-4.5`) math verified, INTERmission Intel traps & 2026 `Max Materia Levels` warning verified, **0 spoiler leaks across all 16 banned patterns** |
| Search & Spoiler Isolation Audit | `npm run audit:search` | **PASS** | **691 indexed records**, **0 spoiler leaks** across all 10 banned terms + `"Scarlet's Theme"` isolation, all 13 key player queries verified in both spoiler modes (including diacritic-folded `Gotterdammerung` → `Götterdämmerung`) |
| Production Build & SPA Fallback | `npm run build` | **PASS** | `index.js`: `37.89 kB gzip`; `vendor.js`: `69.17 kB gzip`; lazy `firebase.js`: `72.62 kB gzip`; **`GearMateriaShopsView` imports `enemyIntelBestiary`: `false`** (strict chunk isolation verified); `dist/404.html` & `dist/theme-init.js` emitted |

---

## 2. Headless Chromium Real Browser Verification (`vite preview`)

Verified against production build served at `http://127.0.0.1:4188/FFVII-Remake-Guide/`:

### Viewports & Layout Checks
- **Desktop (`1440×900`):** Verified Command Hub (Dark), Campaign Walkthrough Ch. 9 with expanded inline Wall Market Decision Recipes & Enemy Intel drawers (Dark), Branches & Bridal Dresses + Live Sam/Madam M Point Calculator (Dark), Collectibles & Combat Sim (Dark), Enemy Intel Bestiary with INTERmission Traps expanded (Dark), Gear & Shops (Shinra Blueprint Light), and Trophies & Editions (Light). **0 horizontal overflow (`scrollWidth === 1440`), exact 1 `<h1>` per view.**
- **Tablet (`768×1024`):** Verified Command Hub (Dark). **0 horizontal overflow (`scrollWidth === 768`), exact 1 `<h1>`.**
- **Mobile (`390×844`):** Verified Command Hub (Dark), right-slide focus-trapped Sector Terminal Drawer (`#mako-sector-drawer`), and Campaign Walkthrough (Dark). **0 horizontal overflow (`scrollWidth === 390`), exact 1 `<h1>`.**

### Interactive & Visual Evidence Verified
- **Inline-First Walkthrough:** `step-11` renders 5 lazy-mounted collapsible inline `<details>` drawers (Wall Market Decision Recipes, Enemies & Bosses, Music Discs, Weapon Manuscripts, Weapons Acquired) with zero off-page redirects.
- **Ch. 9 Point Calculator:** Guaranteed Sam Recipe → `Chocobo Sam (+6.5)`; Guaranteed Madam M Recipe → `Madam M (-4.5)`.
- **Item → Bestiary Cross-Link:** Clicking `Security Officer` drop chip on `GearMateriaShopsView` Items tab jumps directly to `EnemyIntelBestiaryView` and focuses the matching Enemy Intel card.
- **Trophy CTAs:** Verified accurate destination labels (`Go to Branches & Jobs`, `Go to Collectibles & Sim`, `Go to Gear & Shops`) alongside walkthrough step links.
- **Command Palette (`Ctrl+K`):** `Gotterdammerung` returns `Götterdämmerung` as top hit (15 matches, `0` nested `<button>` inside `[role="option"]`); `Harbinger` returns `0` matches under Spoiler-Safe ON.
- **Persistence & Pre-Paint Theme Bootstrap:** Checked `step-11` and toggled Shinra Blueprint Light Mode; full page reload preserved both `step-11` checked state and Light Mode (`.dark` omitted pre-paint via `public/theme-init.js`).
- **Backup & Auth Modals:** Export copy succeeded cleanly, malformed JSON rejected with plain-English alert, and `AuthSyncModal` displayed `"Automatic Device Saving Is Active"` cleanly when Firebase env vars are absent.
- **Bespoke Inline SVGs Visually Inspected:** `MakoCrestSvg`, `ChapterSelectAndDressSvg`, `SamMadamMDressMatrixSvg`, and `HardModeAndSimProgressionSvg` all verified visually at desktop width — crisp contrast, zero clipped labels, zero text overlap, zero spoiler leaks.
- **Console / Runtime Health:** **0 console errors**, **0 uncaught page errors**, **0 failed network requests** across 72 requests.

---

## 3. T3-15 GameFAQs Deepening Verification (Post-Final-Edit, 2027-01-01)

### Automated Gates
- **`npm run typecheck` (`tsc -b`):** PASS (0 errors)
- **`npm run lint` (`eslint .`):** PASS (0 errors, 0 warnings)
- **`npm test` (`vitest run`):** PASS — 5 test files, **54/54 tests passed** (`storage`, `syncEngine`, `companionMode`, `search` [716 records], `hardModePlanner` [pure-leaf 0 runtime imports, 44 Base Hard + 14 INTERmission pairs = 28 books, 356 SP, spoiler-free IDs & prose, CSP/jargon/slang guards]).
- **`npm run build` + `postbuild`:** PASS — `hard-mode-planner-YpsXkLSM.js` (`56.22 kB` / `17.19 kB` gzip) isolated at `0 B` cold load; `dist/404.html` byte-identical to `dist/index.html`.
- **`npm run audit:ci`:** PASS — `audit-data --dist` (486 canonical IDs intact, pure-leaf checks, `esbuild` metafile transitive cold-load isolation, 8 strict CSP directives, `src/` + `public/` static sink audit), `audit-missables` (0 leaks across all 21 banned spoiler patterns), `audit-search` (716 records, 0 spoiler leaks incl. `id`/`targetAnchorId`, 17/17 player queries verified).
- **`node ff-guides-orchestration/scripts/audit-player-voice.mjs FFVII-Remake-Guide --check`:** PASS — **0 copy candidates**.

### Real Managed Headless Chromium QA (`vite preview` @ `127.0.0.1:4215`)
- **4 Runbook Viewports (Zero Horizontal Overflow):** Desktop `1440×900` (`1440/1440`, Dark & Shinra Blueprint Light), Laptop `1024×768` (`1024/1024`), Tablet `768×1024` (`768/768`), Mobile `390×844` (`390/390`).
- **Cold Load & Lazy Isolation:** Fresh `localStorage.clear()` Hub load reported `coldLazyLeaks: []`, `firebaseLoadedAtAll: false`.
- **Deep-Link, Repeat Jump & Interactive Planner Proof:** `CommandPalette` spoiler probes (`Weiss`, `Sephiroth`, `Nero`, `Pride and Joy`) returned `0`; searching `Debilitation` opened `cmd-opt-hm-sim-secret-vr` and mounted `#hm-sim-secret-vr` (`nestedButtons: 0`, `leaks: []`); repeat deep-link after switching gauntlets worked (`repeatDeepLinkWorked: true`); `INTERmission Ch. 1–2` filter returned 2 cards, empty-state + `"Show All 20 Chapters"` reset returned 20 cards, and INTERmission Top Secrets build switcher toggled cleanly.
- **SVG Visual & Bounds Verification:** `HardModeAndSimProgressionSvg` (31 `<text>` nodes) reported `clips: []`; `SamMadamMDressMatrixSvg` (`• Great shape / Inn No +1 each`) measured `right: 645` vs. `dividerX: 682` (37px margin); all 6 Dark/Light/Tablet/Mobile screenshots visually inspected with zero defects.
- **Runtime Health:** **0 console errors · 0 uncaught page errors · 0 failed network requests.**
