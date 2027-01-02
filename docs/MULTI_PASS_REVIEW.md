# Final Fantasy VII Remake Intergrade — 6-Persona Independent Multi-Pass Review & Remediation Log

Every specialist pass was executed by an independent read-only review subagent (`reviewer` / `security-reviewer`) prior to Browser QA. Every Critical, High, Medium, and Low finding was remediated and re-verified under the full automated gate (`typecheck`, `lint`, `test`, `audit:data`, `audit:missables`, `audit:search`, `build`).

---

## Summary Matrix

| Pass | Specialist Role | Critical | High | Medium | Low | Final Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| Pass 1 | Senior Full-Stack Developer | 0 | 4 | 6 | 5 | **Resolved & Verified** |
| Pass 2 | Principal UI/UX Designer | 0 | 1 | 3 | 2 | **Resolved & Verified** |
| Pass 3 | Veteran FFVII Remake 100% Completionist & Fact-Checker | 0 | 2 | 7 | 4 | **Resolved & Verified** |
| Pass 4 | Application Security Engineer (`security-reviewer`) | 0 | 0 | 2 | 3 | **Resolved & Verified** |
| Pass 5 | Performance Engineer | 0 | 3 | 3 | 1 | **Resolved & Verified** |
| Pass 6 | QA & Accessibility Engineer | 0 | 2 | 3 | 2 | **Resolved & Verified** |
| **Total** | **All 6 Specialist Passes** | **0** | **12** | **24** | **17** | **0 Unresolved Findings** |

---

## Pass 1 — Senior Full-Stack Developer Findings & Fixes

| # | Severity | Location | Finding | Remediation Applied |
| --- | --- | --- | --- | --- |
| 1.1 | High | `src/components/ui/ScratchpadBox.tsx` | Unsaved scratchpad edits in the 350ms debounce window could drop on abrupt tab close/reload (`pagehide` / `visibilitychange`). | Added `pagehide` and `visibilitychange` (`hidden`) listeners calling generation-guarded `flushDraft`. |
| 1.2 | High | `src/lib/syncEngine.ts` | `finishGuestMigration()` removed `:guest` storage before `persistLocal(uid, ...)` was confirmed. | Reordered `loadCloud()`, `adoptCloudState()`, and `resolveConflict()` to confirm `persistLocal(uid, ...)` succeeds before removing `:guest`. |
| 1.3 | High | `src/lib/syncEngine.ts` | Clean reload / concurrent preference updates could overwrite newer remote preferences (`platform`, `routeBookmark`, `theme`, `activeChapter`). | Added field-by-field `mergePreferencesWithBase()` reconciliation against `lastSyncedBase`, and adopted cloud directly on clean reload when `hash(localNow) === persistedMeta.lastSyncedCloudHash`. |
| 1.4 | High | `src/components/ui/ViewBoundary.tsx`, `src/App.tsx` | React 19 caches rejected `React.lazy()` promises permanently, so "Try Again" re-threw the same cached rejection. | Added `onRetry` callback + retryable lazy loader wrapper so "Try Again" genuinely invokes a fresh dynamic `import()`. |
| 1.5 | Medium | `src/index.css` | Sticky two-row masthead obscured top of deep-linked targets on `scrollIntoView({ block: 'start' })`. | Added `scroll-padding-top: 7.5rem;` on `html`. |
| 1.6 | Medium | `src/components/views/TrophiesView.tsx`, `src/data/trophiesAndEditions.ts` | `formatGuideTarget()` checked `targetChapter !== undefined` before `targetView`, mislabeling 24 non-walkthrough CTAs as `"Go to Guide Step · Ch. X"`. | Branched on `ach.targetView === 'walkthrough' && ach.targetChapter !== undefined` first so every CTA labels its exact destination view; aligned `ach-50`. |
| 1.7 | Medium | `src/components/views/BranchesAndJobsView.tsx`, `src/components/views/CollectiblesAndSimView.tsx` | Deep-linking mutated persisted global `hideCompleted` preference. | Added local `forcedVisibleId` bypass state on `pendingNav` so jumped completed items display without altering saved preferences. |
| 1.8 | Medium | `src/components/ui/BackupModal.tsx` | Concurrent file reads / reset clicks shared `sessionRef` without per-op bumping; clipboard failure used import error message. | Bumped `sessionRef.current` on every file-change/reset, disabled file input & reset buttons while `busy`, and added dedicated clipboard fallback to `pasteText`. |
| 1.9 | Medium | `src/components/ui/SpoilerText.tsx`, `src/components/views/CampaignWalkthroughView.tsx` | Per-item spoiler reveal state persisted across chapter navigation (`Ch. 17 -> Ch. 18`). | Reset `localRevealed` / `revealed` whenever `text`/`safeText`/`realText` changes and added `key={activeChapter}` on walkthrough chapter spoiler header. |
| 1.10 | Medium | `src/components/views/CommandHubView.tsx`, `src/components/views/CampaignWalkthroughView.tsx` | Legacy/imported `routeBookmark` slugs failed silently without `fallbackId` and displayed raw slug text. | Reconciled bookmark step IDs against `CAMPAIGN_WALKTHROUGH` and added `fallbackId: 'walkthrough-chapter-heading'` on bookmark jump. |
| 1.11 | Low | `src/App.tsx` | `navigateTo` skipped `scrollTo(0, 0)` if `chapter` was set on non-walkthrough views without `anchorId`. | Scoped scroll skip to `anchorId || view === 'walkthrough'`. |
| 1.12 | Low | `src/components/ui/AuthSyncModal.tsx` | Client signup validation checked `password.length < 10` instead of `password.trim().length < 10`; tabs stayed active while `busy`. | Aligned validation to `password.trim().length < 10` and disabled tabs/inputs while `busy`. |
| 1.13 | Low | `src/components/views/GearMateriaShopsView.tsx` | Currency items (`Moogle Medal`, `Condor Coin`) displayed `"Available at Shops"` instead of `"Spent / Used at Shops"`. | Updated heading conditionally for `Currency & Key Item` price-column matches. |
| 1.14 | Low | `src/data/progressIds.ts` | `Math.round()` rounded `484/485` up to `100%`. | Clamped percentages to `<= 99` whenever `done < total`. |
| 1.15 | Low | `BackupModal.tsx`, `src/index.css`, `src/lib/storage.ts` | Unused `fileInputRef`, unused `.mako-plate-elevated`, duplicated `VALID_NOTE_KEYS` / `VALID_WATCHPOINT_IDS`. | Removed dead ref/CSS class and imported/re-exported canonical arrays from `src/data/progressIds.ts`. |

---

## Pass 2 — Principal UI/UX Designer Findings & Fixes

| # | Severity | Location | Finding | Remediation Applied |
| --- | --- | --- | --- | --- |
| 2.1 | High | `src/data/campaignWalkthrough.ts`, `src/components/views/CampaignWalkthroughView.tsx` | 91/163 Enemy Intel entries, 7 INTERmission weapons (`wpn-25..31`), and Ch. 9 Sam/Madam M recipes were not embedded inline in walkthrough steps. | Mapped all **163/163** Enemy Intel entries and **31/31** weapons across `step-01..28` (enforced by `audit:data`) and added an inline collapsible `SAM_MADAM_M_RECIPES` drawer inside `step-11`. |
| 2.2 | Medium | `src/components/views/TrophiesView.tsx` | Non-walkthrough trophy CTAs labeled `"Go to Guide Step"`. | Fixed `formatGuideTarget()` (see 1.6). |
| 2.3 | Medium | `src/components/views/*` | HUD masthead sector kickers (`Sector 05`–`07`) were off-by-one from navigation tabs (`S4`–`S6`). | Aligned kickers (`Sector 1`, `Sector 4`, `Sector 5`, `Sector 6`) 1:1 with `S0`–`S6`. |
| 2.4 | Medium | `index.html`, `public/theme-init.js`, `src/components/views/CommandHubView.tsx` | Light Mode flashed dark on reload; `opacity-85` on reviewed watchpoints dropped 11px amber cutoff contrast to `4.29:1` (< `4.5:1`). | Added external same-origin `public/theme-init.js` loaded in `<head>` (strict `script-src 'self'` compliant) and removed `opacity-85` (`5.90:1` AA restored). |
| 2.5 | Low | `src/data/campaignWalkthrough.ts:725` | Raw identifier `(step-22)` leaked in `step-28` copy. | Reworded to `(Step 22)`. |
| 2.6 | Low | `BranchesAndJobsView.tsx`, `CollectiblesAndSimView.tsx`, `GearMateriaShopsView.tsx`, `BackupModal.tsx` | Two `<h1>`s omitted `uppercase tracking-wide`; `GearMateriaShopsView` lacked zero-match empty states; `Confirm Reset` used teal `.mako-btn-primary`. | Unified `<h1>` typography, added zero-match reset plates to all 6 Arsenal tabs, and styled `Confirm Reset` in crimson danger tokens. |

---

## Pass 3 — Veteran FFVII Remake 100% Completionist & Fact-Checker Findings & Fixes

| # | Severity | Location | Finding | Remediation Applied |
| --- | --- | --- | --- | --- |
| 3.1 | High | `src/data/campaignWalkthrough.ts:507` | Recommended impossible `Elemental + Poison` link for Specimen H0512 (Elemental only links with Fire/Ice/Lightning/Wind in FF7R). | Corrected to **`Warding + Poison` on armor (or Star Pendant)**. |
| 3.2 | High | `src/components/views/EnemyIntelBestiaryView.tsx:398`, `index.html:10` | `{trap.chapter}` exposed `The Crimson Mare` unredacted; `index.html` `<meta name="description">` named `Weiss`. | Wrapped `{trap.chapter}` in `<SpoilerText>` and replaced `Weiss` in `index.html` meta description with `Post-INTERmission Simulator Superboss`. |
| 3.3 | Medium | `src/lib/spoiler.ts`, `src/data/enemyIntelBestiary.ts`, `scripts/audit-*.mjs` | Standalone `Harbinger`, `Viridi`/`Croceo`, `Corrupter of the Immaculate`, `Immaculate End`, `Darkstar`, `Scarlet`/`the Mare`, `Azul`/`Rosso`, and `Edge of Creation`/`Singularity` leaked under `spoilerSafe: true`. | Expanded `SPOILER_REPLACEMENTS` (preserving Music Disc #31 `"Scarlet's Theme"`), added `spoilerSafeName` on `ei-080`, scrubbed `ei-109..115`, and enforced all terms in `audit:missables`, `audit:search`, and `tests/search.test.ts`. |
| 3.4 | Medium | `branchesAndJobs.ts`, `campaignWalkthrough.ts`, `gearMateriaShops.ts` | Conflated `Corneo's Vault Key` acquisition with the Sewer 3rd vault. | Corrected across all 3 files: Kyrie gives `Corneo's Vault Key` + `Johnny's Wallet` directly upon finishing `Tomboy Bandit` (`job-21`), unlocking Vaults #1 & #2 immediately; only Vault #3 (Sewers — Emerald Tiara/Sahagin Prince) waits for the drain console after Mischievous Shoat; all 3 Tiaras return to **Marle**. |
| 3.5 | Medium | `src/data/gearMateriaShops.ts` | Bonus gear referenced `System → DLC menu` and labeled `Cacstar` universally free on PS5. | Updated Intergrade bonus claim path to **`System → Gift Box`** (noting PS4 Base used `System → DLC`) and documented `Cacstar`'s PS5 pre-order / separate PS Store add-on status vs. bundled free on PC/Xbox/Switch 2. |
| 3.6 | Medium | `trophiesAndEditions.ts`, `branchesAndJobs.ts`, `campaignWalkthrough.ts` | Over-strict wording implied all Ch. 3/8/9 jobs must be redone for `Divine Gratitude`. | Clarified that completing all **9 Chapter 14 Odd Jobs in a single Ch. 14 run** spawns the Guardian Angel letter on Chapter Select cleanup (and happens naturally on a 24-job first run). |
| 3.7 | Medium | `src/data/collectiblesAndSim.ts` | INTERmission Play Log marked Flyers/Fort Condor/DLC Weapon Abilities as `verifiedInPlayLog: false` and omitted `Cacstar` `6` vs. `7` distinction. | Marked Flyers (`6/6`), Fort Condor Boards & Normal/Hard Wins, and DLC Weapon Abilities (`6/6` base; `7` w/ `Cacstar`) as `verifiedInPlayLog: true`, separating Shinra Box Buster Materia (`6/6`) as a `100% Tracker Goal`. |
| 3.8 | Medium | `src/data/collectiblesAndSim.ts:555` | `ms-02.chapter` listed `Ch. 9 / Ch. 14`, clashing with `CHAPTER_META`'s `5` (Ch. 9) / `15` (Ch. 14) split. | Updated `ms-02.chapter` to `'Ch. 14 (or Ch. 9 via Chapter Select)'`. |
| 3.9 | Medium | `src/components/views/GearMateriaShopsView.tsx` | Passed possibly-undefined `enemy.spoilerSafeName` as `safeText`. | Standardized to `safeText={enemy.spoilerSafeName ?? enemy.name}`. |
| 3.10–3.13 | Low | `branchesAndJobs.ts`, `campaignWalkthrough.ts`, `chapterMeta.ts`, `enemyIntelBestiary.ts`, `scripts/audit-missables.mjs` | Tifa Violet/Indigo Dress & Tifa's apartment (Room 201), Ch. 6 ground pickup (not chest), Malboro Toad warning in `Bad Breath` tip, stale `HubDashboardView.tsx` path in `audit-missables.mjs`. | Fixed all 4 items verbatim. |

---

## Pass 4 — Application Security Engineer (`security-reviewer`) Findings & Fixes

| # | Severity | Location | Finding | Remediation Applied |
| --- | --- | --- | --- | --- |
| 4.1 | Medium | `src/lib/syncEngine.ts` | Cross-tab `applyExternalSyncMeta` / `applyExternalStorageState` could advance `lastSyncedCloudHash` while an unresolved guest-migration conflict (`persistUid !== activeUid`) was open. | Guarded both methods on `this.persistUid === uid` and blocked adopting `meta` while `activeConflict` is open unless `hash(latestState) === meta.lastSyncedCloudHash`; added regression test. |
| 4.2 | Medium | `src/lib/syncEngine.ts` | Partial `SEC-01` gap on account switch: `handleAuthChange` did not await `activeDrainPromise` and `writeInFlight` was unscoped. | Scoped `writeInFlightGen` / `writeInFlightUid` in `isCleanlySynced()` and awaited `activeDrainPromise` inside `handleAuthChange` with post-await generation check; added `SEC-01` account-switch regression tests. |
| 4.3 | Low | `src/hooks/useGuideProgress.tsx` | `signOut()` did not re-check `authGeneration` after `Promise.race([drainCloudWrites(), deadline])`. | Captured `startGen` before `Promise.race` and returned early if `authGeneration` changed. |
| 4.4 | Low | `.gitignore` | Mode-specific `.env.<mode>` files (e.g., `.env.production`) were not ignored. | Updated `.gitignore` to `.env`, `.env.*`, `!.env.example`. |
| 4.5 | Low | `src/components/ui/AuthSyncModal.tsx`, `.github/workflows/deploy.yml` | Email state lingered after in-modal sign-out; CI build step passed 4 of 7 Firebase secrets. | Cleared `email` & `password` on sign-out/close and wired all 7 `VITE_FIREBASE_*` secrets in `deploy.yml`. |

---

## Pass 5 — Performance Engineer Findings & Fixes

| # | Severity | Location | Finding | Remediation Applied |
| --- | --- | --- | --- | --- |
| 5.1 | High | `src/components/views/GearMateriaShopsView.tsx`, `src/data/bestiaryDropLookup.ts` | Static import of `ENEMY_INTEL_BESTIARY` pulled the entire `89.5 KB` Bestiary chunk into Gear & Shops. | Extracted zero-import `src/data/bestiaryDropLookup.ts` (~2.5 KB) verified against `ENEMY_INTEL_BESTIARY` by `audit:data`; `GearMateriaShopsView` no longer imports `enemyIntelBestiary`. |
| 5.2 | High | `src/components/views/CampaignWalkthroughView.tsx` | Closed `<details>` drawers eagerly mounted all sub-dossier trees and volatile `isChecked` defeated `memo`. | Converted `InlineDossierDrawer` to lazy-mount drawer bodies only when `open === true` and minimized re-render churn. |
| 5.3 | High | `EnemyIntelBestiaryView.tsx`, `GearMateriaShopsView.tsx`, `CollectiblesAndSimView.tsx`, `TrophiesView.tsx` | Filtering re-ran 34 spoiler regexes + `NFKD` folding across entire catalogs on every keystroke and checkbox click. | Precomputed and cached folded haystacks per `spoilerSafe` boolean and split `hideCompleted`/`hideAssessed`/`hideEarned` from text filtering. |
| 5.4 | Medium | `src/components/ui/SpoilerText.tsx`, all views | `SpoilerRevealTitle` and context-backed `SpoilerText` subscribed every card title to `GuideProgressContext`. | Added optional `spoilerSafe?: boolean` prop on `SpoilerRevealTitle` and passed explicit `spoilerSafe={spoilerSafe}` across all views. |
| 5.5 | Medium | Paginated views (`Bestiary`, `Collectibles`, `Gear`, `Trophies`) | `pendingNav` permanently expanded pagination to 100% even for item #1. | Computed exact minimal `PAGE_SIZE` multiple covering target index. |
| 5.6 | Medium | `src/components/svg/*.tsx` | Four 400–550 line static SVGs were un-memoized. | Wrapped all 4 SVGs in `React.memo` and hoisted `immediateItems` to module scope. |
| 5.7 | Low | `BranchesAndJobsView.tsx`, `GearMateriaShopsView.tsx` | Repeated render-time grouping of `BRIDAL_DRESSES` and item-to-bestiary resolution. | Hoisted `DRESSES_BY_CHARACTER` and `ENEMIES_BY_ITEM_ID` to module scope. |

---

## Pass 6 — QA & Accessibility Engineer Findings & Fixes

| # | Severity | Location | Finding | Remediation Applied |
| --- | --- | --- | --- | --- |
| 6.1 | High | `src/components/ui/CommandPalette.tsx` | Nested `<button>` inside `<li role="option">` violated WAI-ARIA combobox semantics and injected up to 40 extra Tab stops. | Removed nested `<button>` and placed click/hover/visual styling directly on `<li role="option">`. |
| 6.2 | High | `src/components/ui/BackupModal.tsx` | Hidden `.sr-only` file `<input>` lacked visible focus ring on its `<label>` (WCAG 2.4.7). | Added `peer sr-only` on `<input>` and `peer-focus-visible:outline` on `<label>`. |
| 6.3 | Medium | `src/components/views/CommandHubView.tsx` | `"Open Trophies →"` button was ~16px tall (< 44px touch target). | Applied `mako-btn-ghost mako-touch`. |
| 6.4 | Medium | `BranchesAndJobsView.tsx`, `CollectiblesAndSimView.tsx`, `GearMateriaShopsView.tsx` | Unmounted inactive tabpanels left dangling `aria-controls` IDREFs; `#collectibles-panel-playlog` lacked `tabIndex={0}`. | Guarded `aria-controls={selected ? ... : undefined}` on all 3 tablists and added `tabIndex={0}` on `#collectibles-panel-playlog`. |
| 6.5 | Medium | `src/components/views/CampaignWalkthroughView.tsx` | `aria-pressed` Bookmark and Hide Completed buttons mutated their accessible names on toggle. | Added stable `aria-label` attributes with `<span aria-hidden="true">` visual text. |
| 6.6 | Low | `src/App.tsx` | Skip-to-main link remained outside `inert` background regions during modals/drawer. | Added `inert={effectiveOverlay !== 'none'}` to the skip link. |
| 6.7 | Low | `EnemyIntelBestiaryView.tsx`, `TrophiesView.tsx` | `<h2>`/`<h3>` inside `<summary>` lost heading semantics and omitted Safari `::-webkit-details-marker` suppression. | Replaced inner headings inside `<summary>` with styled `<span>` and added `[&::-webkit-details-marker]:hidden`. |

---

## T3-15 GameFAQs Deepening Multi-Pass Review & Remediation (2027-01-01)

Two independent specialist reviewers audited T3-15 (`hardModePlanner.ts`, `HardModeSimPlannerPanel.tsx`, `CollectiblesAndSimView.tsx`, `search.ts`, `SpoilerText.tsx`, `vite.config.ts`, `scripts/audit-*.mjs`, and all 8 edited data/SVG files):
- **`FF7RCodeUXFactReviewer`** (`reviewer`, `@slow`): 1 Critical, 5 High, 3 Medium, 1 Low — **all 10 remediated and verified**.
- **`FF7RSecurityReviewer`** (`security-reviewer`, `@plan`): 0 Critical, 1 High, 4 Medium, 1 Low — **all 6 remediated and verified**.

### T3-15 Remediated Findings
1. **[Critical / High · `audit-missables.mjs` & Spoiler Lists (`H-01`)]:** Updated `scripts/audit-missables.mjs` to iterate `plan.manuscriptDrops[]`, `plan.recommendedMateria[]`, `plan.exitRule`, `HARD_MODE_CORE_RULES`, `sim.shortTabLabel`, `sim.unlockRequirements`, `sim.betweenRoundRecovery`, `sim.keyMechanics[]`, `sim.partyBuilds[]`, and `sim.roundsOrPhases[]` (`rp.title`/`rp.weaknessOrRule`/`rp.tactics[]`), and synchronized banned spoiler patterns across `audit-missables.mjs` and `audit-search.mjs` (adding `Pride and Joy`, `Immaculate`, `Rubrum`, `Rufus`, `Zack`).
2. **[Medium · DOM Spoiler ID Leak (`M-01`)]:** Renamed `'hm-sim-weiss'` → `'hm-sim-secret-vr'` across data, panel, search, and tests so zero spoiler words leak into DOM `id` or `aria-activedescendant`, and added `id`/`targetAnchorId` checks to `audit-search.mjs` and `tests/hardModePlanner.test.ts`.
3. **[High · Deep-Link Nonce & Scroll Timing]:** Replaced stale `plannerFocusAnchor` string state in `CollectiblesAndSimView.tsx` with nonce-keyed `focusRequest` derived from `pendingNav`, initialized `selectedGauntletId` from `focusRequest` in `HardModeSimPlannerPanel.tsx`, and removed competing smooth-scroll `rAF` so repeat jumps to the same anchor and tab switches work cleanly.
4. **[High · Boss Order, Affinities & Materia Slot/Copy Caps]:** Fixed Ch. 16 order (`Specimen H0512` first, then Hojo's 2-wave elevator ambush with `2× Armored Shock Troopers`), removed `Stop` on Stop-immune `Jenova Dreamweaver` in Ch. 17, fixed Hard Mode elemental weaknesses (`Deathwheel` & `Projector` resist Lightning → Fire/Ice/Wind; Hard `Valkyrie` = Wind only; `Venomantis` = Ice; `Hellhound` red = Ice, purple = Cure/Healing; `Bomb` non-Fire physical/magic), and trimmed all 6 Simulator party builds to exact weapon+armor slot totals (`Firebird Armlet` = 3 slots, `Cog Bangle` = 3, `Chain Bangle`/`Force Bracelet`/`Geometric Bracelet` = 4) and Base copy caps (`≤2 Magic Up`, `≤1 ATB Boost`, `≤2 First Strike`, `≤1 Magnify`).
5. **[Medium / Low · Security, Audits & A11y (`M-02`, `M-03`, `L-01`)]:** Upgraded `scripts/audit-data.mjs --dist` cold-load check to `esbuild` metafile ESM graph analysis (`import-statement` + `export-from-statement`), added `hardModePlanner` to dev-jargon scan, expanded static XSS/`.style` audit to `src/` + `public/`, enforced all 8 strict CSP directives in `dist/index.html`, redacted `itemLabel` in `SpoilerRevealTitle` (`SpoilerText.tsx`), removed `min-h-9` touch-target override and nested `<button>` hazards in `HardModeSimPlannerPanel.tsx`, added `<SpoilerRevealTitle>` on planner headings, aligned `shortTabLabel`, replaced remaining `"burning him down"`/`"trash"`/`"adds"` phrasing, added Xbox/Switch 2 to Intergrade unlock text, and added loading `tabIndex={0}` on `collectibles-panel-hard-planner`.

**T3-15 Final Verdict:** **0 Critical · 0 High · 0 Medium · 0 Low unresolved findings.**
