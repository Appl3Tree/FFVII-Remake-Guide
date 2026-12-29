import { memo, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Disc3,
  EyeOff,
  FileText,
  Flame,
  GitBranch,
  Heart,
  ShieldAlert,
  Skull,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import {
  BRIDAL_DRESSES,
  CH14_RESOLUTIONS,
  FORT_CONDOR_OPPONENTS,
  HAPPY_TURTLE_FLYERS,
  ODD_JOBS,
  SAM_MADAM_M_RECIPES,
} from '../../data/branchesAndJobs';
import { CAMPAIGN_WALKTHROUGH } from '../../data/campaignWalkthrough';
import { CHAPTER_META } from '../../data/chapterMeta';
import {
  BATTLE_INTEL_REPORTS,
  COMBAT_BOUTS,
  MUSIC_DISCS,
  WEAPON_MANUSCRIPTS,
} from '../../data/collectiblesAndSim';
import { ENEMY_INTEL_BESTIARY } from '../../data/enemyIntelBestiary';
import { WEAPONS } from '../../data/gearMateriaShops';
import { FF7R_ACHIEVEMENTS } from '../../data/trophiesAndEditions';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { safeTitle } from '../../lib/spoiler';
import { ALL_SCOPES, parseRouteBookmark } from '../../lib/storage';
import type {
  AchievementEntry,
  BattleIntelEntry,
  BossLoadoutGuide,
  BridalDressEntry,
  ChapterMeta,
  CombatBoutEntry,
  EnemyIntelEntry,
  FortCondorOpponentEntry,
  GuidePreferences,
  GuideScopeTag,
  HappyTurtleFlyerEntry,
  ManuscriptEntry,
  MusicDiscEntry,
  OddJobEntry,
  ResolutionEntry,
  WalkthroughStep,
  WeaponEntry,
} from '../../types/guide';
import { AtbStaggerGauge } from '../ui/AtbStaggerGauge';
import { MakoCheckbox } from '../ui/MakoCheckbox';
import { MateriaSocketStrip } from '../ui/MateriaSocketStrip';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerRevealTitle, SpoilerText } from '../ui/SpoilerText';
import { ScopeFilterBar } from '../ui/scopeFilter';
import { matchesScope, SCOPE_OPTIONS } from '../ui/scopeUtils';
import { scheduleAnchorFocus, type NavigationRequest } from '../ui/tabListNav';
import {
  AchievementDossierBody,
  BattleIntelDossierBody,
  BossLoadoutBody,
  CombatBoutDossierBody,
  EnemyIntelDossierBody,
  ManuscriptDossierBody,
  MusicDiscDossierBody,
  OddJobDossierBody,
  RouteGuideBody,
} from './entryBodies';

// Module-level O(1) lookup maps built once on lazy chunk load
const jobMap = new Map<string, OddJobEntry>(ODD_JOBS.map((e) => [e.id, e]));
const dressMap = new Map<string, BridalDressEntry>(BRIDAL_DRESSES.map((e) => [e.id, e]));
const resMap = new Map<string, ResolutionEntry>(CH14_RESOLUTIONS.map((e) => [e.id, e]));
const flyerMap = new Map<string, HappyTurtleFlyerEntry>(
  HAPPY_TURTLE_FLYERS.map((e) => [e.id, e]),
);
const fcMap = new Map<string, FortCondorOpponentEntry>(
  FORT_CONDOR_OPPONENTS.map((e) => [e.id, e]),
);
const discMap = new Map<string, MusicDiscEntry>(MUSIC_DISCS.map((e) => [e.id, e]));
const intelMap = new Map<string, BattleIntelEntry>(
  BATTLE_INTEL_REPORTS.map((e) => [e.id, e]),
);
const msMap = new Map<string, ManuscriptEntry>(WEAPON_MANUSCRIPTS.map((e) => [e.id, e]));
const simMap = new Map<string, CombatBoutEntry>(COMBAT_BOUTS.map((e) => [e.id, e]));
const wpnMap = new Map<string, WeaponEntry>(WEAPONS.map((e) => [e.id, e]));
const achMap = new Map<string, AchievementEntry>(FF7R_ACHIEVEMENTS.map((e) => [e.id, e]));
const enemyMap = new Map<string, EnemyIntelEntry>(ENEMY_INTEL_BESTIARY.map((e) => [e.id, e]));

const stepByIdMap = new Map<string, WalkthroughStep>(CAMPAIGN_WALKTHROUGH.map((s) => [s.id, s]));
const chapterMetaMap = new Map<number, ChapterMeta>(CHAPTER_META.map((c) => [c.chapter, c]));
const stepsByChapterMap = new Map<number, WalkthroughStep[]>();
for (const step of CAMPAIGN_WALKTHROUGH) {
  const existing = stepsByChapterMap.get(step.chapter);
  if (existing) existing.push(step);
  else stepsByChapterMap.set(step.chapter, [step]);
}

const BASE_CHAPTERS = CHAPTER_META.filter((c) => c.campaign === 'Base');
const INTERMISSION_CHAPTERS = CHAPTER_META.filter((c) => c.campaign === 'INTERmission');

const SCOPE_LABEL_MAP = new Map<GuideScopeTag, string>(
  SCOPE_OPTIONS.map((opt) => [opt.id, opt.shortLabel]),
);

const STEP_KIND_META: Record<WalkthroughStep['kind'], { label: string; badgeClass: string }> = {
  story: { label: 'Story Beat', badgeClass: 'mako-badge-teal' },
  'side-hub': { label: 'Side Hub & Jobs', badgeClass: 'mako-badge-cyan' },
  branch: { label: 'Branch Split', badgeClass: 'mako-badge-amber' },
  'hard-postgame': { label: 'Hard & Postgame', badgeClass: 'mako-badge-crimson' },
  intermission: { label: 'Episode INTERmission', badgeClass: 'mako-badge-violet' },
};

function resolveEntries<T>(ids: readonly string[] | undefined, map: Map<string, T>): T[] {
  if (!ids || ids.length === 0) return [];
  const out: T[] = [];
  for (const id of ids) {
    const found = map.get(id);
    if (found) out.push(found);
  }
  return out;
}

interface InlineDossierDrawerProps {
  title: string;
  countLabel: string;
  accentBadgeClass: string;
  alertLabel?: string;
  icon: ReactNode;
  renderBody: () => ReactNode;
}

function InlineDossierDrawer({
  title,
  countLabel,
  accentBadgeClass,
  alertLabel,
  icon,
  renderBody,
}: InlineDossierDrawerProps) {
  const [open, setOpen] = useState(false);

  return (
    <details
      onToggle={(e) => setOpen(e.currentTarget.open)}
      className="group mako-inset overflow-hidden"
    >
      <summary className="mako-touch flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2.5 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 flex-wrap items-center gap-2">
          {icon}
          <span className="font-hud text-sm uppercase tracking-wider">{title}</span>
          <span className={`rounded-[2px] px-2 py-0.5 font-mono text-[11px] ${accentBadgeClass}`}>
            {countLabel}
          </span>
          {alertLabel && (
            <span className="mako-badge-crimson rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold uppercase">
              {alertLabel}
            </span>
          )}
        </span>
        <ChevronDown
          className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      {open && (
        <div className="space-y-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-ground)] p-3">
          {renderBody()}
        </div>
      )}
    </details>
  );
}

interface StepCardProps {
  step: WalkthroughStep;
  spoilerSafe: boolean;
  isBookmarked: boolean;
  checkedMap: Readonly<Record<string, boolean>>;
  toggleChecked: (id: string) => void;
  onToggleBookmark: (step: WalkthroughStep) => void;
}

function areIdListsEqualInCheckedMap(
  ids: readonly string[] | undefined,
  prevMap: Readonly<Record<string, boolean>>,
  nextMap: Readonly<Record<string, boolean>>,
): boolean {
  if (!ids || ids.length === 0) return true;
  for (const id of ids) {
    if (Boolean(prevMap[id]) !== Boolean(nextMap[id])) return false;
  }
  return true;
}

function areStepCardPropsEqual(prev: StepCardProps, next: StepCardProps): boolean {
  if (
    prev.step !== next.step ||
    prev.spoilerSafe !== next.spoilerSafe ||
    prev.isBookmarked !== next.isBookmarked ||
    prev.toggleChecked !== next.toggleChecked ||
    prev.onToggleBookmark !== next.onToggleBookmark
  ) {
    return false;
  }
  if (prev.checkedMap === next.checkedMap) return true;
  const { step } = next;
  if (Boolean(prev.checkedMap[step.id]) !== Boolean(next.checkedMap[step.id])) return false;
  return (
    areIdListsEqualInCheckedMap(step.linkedBestiaryIds, prev.checkedMap, next.checkedMap) &&
    areIdListsEqualInCheckedMap(step.linkedJobIds, prev.checkedMap, next.checkedMap) &&
    areIdListsEqualInCheckedMap(step.linkedDressIds, prev.checkedMap, next.checkedMap) &&
    areIdListsEqualInCheckedMap(step.linkedResolutionIds, prev.checkedMap, next.checkedMap) &&
    areIdListsEqualInCheckedMap(step.linkedFlyerIds, prev.checkedMap, next.checkedMap) &&
    areIdListsEqualInCheckedMap(step.linkedFortCondorIds, prev.checkedMap, next.checkedMap) &&
    areIdListsEqualInCheckedMap(step.linkedDiscIds, prev.checkedMap, next.checkedMap) &&
    areIdListsEqualInCheckedMap(step.linkedIntelIds, prev.checkedMap, next.checkedMap) &&
    areIdListsEqualInCheckedMap(step.linkedManuscriptIds, prev.checkedMap, next.checkedMap) &&
    areIdListsEqualInCheckedMap(step.linkedSimIds, prev.checkedMap, next.checkedMap) &&
    areIdListsEqualInCheckedMap(step.linkedWeaponIds, prev.checkedMap, next.checkedMap) &&
    areIdListsEqualInCheckedMap(step.linkedAchievementIds, prev.checkedMap, next.checkedMap)
  );
}

const WalkthroughStepCard = memo(function WalkthroughStepCard({
  step,
  spoilerSafe,
  isBookmarked,
  checkedMap,
  toggleChecked,
  onToggleBookmark,
}: StepCardProps) {
  const stepDone = Boolean(checkedMap[step.id]);
  const isWallMarketDecisionStep = step.id === 'step-11';
  const kindMeta = STEP_KIND_META[step.kind];

  const enemies = useMemo(() => resolveEntries(step.linkedBestiaryIds, enemyMap), [step.linkedBestiaryIds]);
  const jobs = useMemo(() => resolveEntries(step.linkedJobIds, jobMap), [step.linkedJobIds]);
  const dresses = useMemo(() => resolveEntries(step.linkedDressIds, dressMap), [step.linkedDressIds]);
  const resolutions = useMemo(
    () => resolveEntries(step.linkedResolutionIds, resMap),
    [step.linkedResolutionIds],
  );
  const flyers = useMemo(() => resolveEntries(step.linkedFlyerIds, flyerMap), [step.linkedFlyerIds]);
  const fortCondor = useMemo(
    () => resolveEntries(step.linkedFortCondorIds, fcMap),
    [step.linkedFortCondorIds],
  );
  const discs = useMemo(() => resolveEntries(step.linkedDiscIds, discMap), [step.linkedDiscIds]);
  const intels = useMemo(() => resolveEntries(step.linkedIntelIds, intelMap), [step.linkedIntelIds]);
  const manuscripts = useMemo(
    () => resolveEntries(step.linkedManuscriptIds, msMap),
    [step.linkedManuscriptIds],
  );
  const sims = useMemo(() => resolveEntries(step.linkedSimIds, simMap), [step.linkedSimIds]);
  const weapons = useMemo(() => resolveEntries(step.linkedWeaponIds, wpnMap), [step.linkedWeaponIds]);
  const achievements = useMemo(
    () => resolveEntries(step.linkedAchievementIds, achMap),
    [step.linkedAchievementIds],
  );

  const routeGuides = step.routeGuides ?? [];
  const allBossLoadouts = useMemo<BossLoadoutGuide[]>(() => {
    const out: BossLoadoutGuide[] = [];
    if (step.bossLoadouts) out.push(...step.bossLoadouts);
    for (const bout of sims) {
      if (bout.loadoutGuide) out.push(bout.loadoutGuide);
    }
    return out;
  }, [step.bossLoadouts, sims]);

  const hasAnyDossiers =
    isWallMarketDecisionStep ||
    routeGuides.length > 0 ||
    allBossLoadouts.length > 0 ||
    enemies.length > 0 ||
    jobs.length > 0 ||
    dresses.length > 0 ||
    resolutions.length > 0 ||
    flyers.length > 0 ||
    fortCondor.length > 0 ||
    discs.length > 0 ||
    intels.length > 0 ||
    manuscripts.length > 0 ||
    sims.length > 0 ||
    weapons.length > 0 ||
    achievements.length > 0;

  const enemiesDone = enemies.filter((e) => Boolean(checkedMap[e.id])).length;
  const enemyHasCriticalSteal = enemies.some((e) => Boolean(e.criticalSteal));
  const jobsDone = jobs.filter((j) => Boolean(checkedMap[j.id])).length;
  const dressesDone = dresses.filter((d) => Boolean(checkedMap[d.id])).length;
  const resolutionsDone = resolutions.filter((r) => Boolean(checkedMap[r.id])).length;
  const flyersDone = flyers.filter((f) => Boolean(checkedMap[f.id])).length;
  const fortCondorDone = fortCondor.filter((f) => Boolean(checkedMap[f.id])).length;
  const discsDone = discs.filter((d) => Boolean(checkedMap[d.id])).length;
  const intelsDone = intels.filter((i) => Boolean(checkedMap[i.id])).length;

  const msBooksDone = manuscripts.reduce(
    (sum, ms) => sum + (checkedMap[ms.id] ? ms.bookCount : 0),
    0,
  );
  const msBooksTotal = manuscripts.reduce((sum, ms) => sum + ms.bookCount, 0);
  const msHasPaired = manuscripts.some((ms) => ms.bookCount === 2);

  const simsDone = sims.filter((s) => Boolean(checkedMap[s.id])).length;
  const trackableWeapons = weapons.filter((w) => w.trackableForWeaponsExpert);
  const weaponsDone = trackableWeapons.filter((w) => Boolean(checkedMap[w.id])).length;
  const weaponHasStealWarning = weapons.some((w) => Boolean(w.stealWarning));
  const achDone = achievements.filter((a) => Boolean(checkedMap[a.id])).length;

  const safeStepName = safeTitle(step.title, step.spoilerSafeTitle, spoilerSafe);

  return (
    <article
      id={step.id}
      tabIndex={-1}
      className={`mako-plate space-y-4 p-4 focus:outline-none sm:p-5 ${
        stepDone
          ? 'border-l-[3px] border-l-[var(--accent-mako)]'
          : step.campaign === 'INTERmission'
            ? 'border-l-[3px] border-l-[var(--accent-violet)]'
            : 'border-l-[3px] border-l-[var(--border-control)]'
      }`}
    >
      {/* Step Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-2.5">
          <MakoCheckbox
            checked={stepDone}
            onChange={() => toggleChecked(step.id)}
            ariaLabel={`Mark Step ${step.order} complete: ${safeStepName}`}
          />
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mako-badge-teal rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
                Step {String(step.order).padStart(2, '0')}
              </span>
              <span
                className={`rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold ${kindMeta.badgeClass}`}
              >
                {kindMeta.label}
              </span>
              {step.scopes.map((scope) => (
                <span
                  key={scope}
                  className="mako-badge-muted rounded-[2px] px-1.5 py-0.5 font-mono text-[10px] font-medium"
                >
                  {SCOPE_LABEL_MAP.get(scope) ?? scope}
                </span>
              ))}
            </div>
            <h2 className="font-hud text-lg font-bold leading-snug text-[var(--text-primary)] sm:text-xl">
              <SpoilerRevealTitle
                safeText={step.spoilerSafeTitle ?? step.title}
                realText={step.title}
                itemLabel={`Step ${step.order}`}
                spoilerSafe={spoilerSafe}
              />
            </h2>
          </div>
        </div>

        <button
          type="button"
          aria-pressed={isBookmarked}
          aria-label={`Bookmark Step ${step.order}: ${safeStepName}`}
          onClick={() => onToggleBookmark(step)}
          className={`mako-touch inline-flex shrink-0 items-center gap-1.5 self-start px-3 py-1.5 text-xs font-bold ${
            isBookmarked ? 'mako-btn-active' : 'mako-btn-ghost'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span aria-hidden="true">{isBookmarked ? 'Bookmarked' : 'Bookmark Here'}</span>
        </button>
      </div>

      {/* Critical Warning Banner (always visible; spoiler-safe text protects late-game names) */}
      {step.warningBanner && (
        <div className="mako-callout-crimson flex items-start gap-2.5 p-3 text-xs leading-relaxed text-[var(--text-primary)] sm:text-sm">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-crimson-strong)]"
            aria-hidden="true"
          />
          <p className="font-semibold">
            <SpoilerText text={step.warningBanner} spoilerSafe={spoilerSafe} allowReveal />
          </p>
        </div>
      )}

      {/* Narrative Summary */}
      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
        <SpoilerText text={step.summary} spoilerSafe={spoilerSafe} allowReveal />
      </p>

      {/* Key Actions / Objectives */}
      <div className="mako-inset p-3.5">
        <h3 className="mb-2 font-hud text-xs font-bold uppercase tracking-widest text-[var(--accent-mako-strong)]">
          Tactical Objectives &amp; Checkpoints
        </h3>
        <ul className="space-y-2 text-xs leading-relaxed text-[var(--text-primary)] sm:text-sm">
          {step.objectives.map((objective, idx) => (
            <li key={`${step.id}-obj-${idx}`} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-[1px] bg-[var(--accent-mako)]"
              />
              <span>
                <SpoilerText text={objective} spoilerSafe={spoilerSafe} allowReveal />
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Hard Mode Tactical Notes */}
      {step.hardModeTip && (
        <div className="mako-callout-amber p-3 text-xs leading-relaxed text-[var(--text-primary)]">
          <p>
            <span className="font-hud text-xs font-bold uppercase tracking-wider text-[var(--accent-amber-strong)]">
              Hard Mode Strategy:{' '}
            </span>
            <SpoilerText text={step.hardModeTip} spoilerSafe={spoilerSafe} allowReveal />
          </p>
        </div>
      )}

      {/* 100% Inline Collapsible Dossiers — ZERO Page Redirects */}
      {hasAnyDossiers && (
        <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
          <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
            Inline Step Dossiers — Expand &amp; Check Off Without Leaving This Chapter
          </p>

          {/* Step-by-Step Corridor Puzzles, Vaults & Field Pickups */}
          {routeGuides.length > 0 && (
            <InlineDossierDrawer
              title="Corridor Puzzles, Vaults & Field Pickups"
              countLabel={
                routeGuides.length === 1
                  ? '1 Step-by-Step Route'
                  : `${routeGuides.length} Step-by-Step Routes`
              }
              accentBadgeClass="mako-badge-cyan"
              alertLabel="Exact Route"
              icon={
                <Compass
                  className="h-4 w-4 shrink-0 text-[var(--accent-cyan-strong)]"
                  aria-hidden="true"
                />
              }
              renderBody={() =>
                routeGuides.map((guide) => (
                  <RouteGuideBody key={guide.id} guide={guide} spoilerSafe={spoilerSafe} />
                ))
              }
            />
          )}

          {/* Hard Mode Walls, Top Secrets & Superboss Loadouts */}
          {allBossLoadouts.length > 0 && (
            <InlineDossierDrawer
              title="Hard Mode & Superboss Loadouts"
              countLabel={
                allBossLoadouts.length === 1
                  ? '1 Complete Build'
                  : `${allBossLoadouts.length} Complete Builds`
              }
              accentBadgeClass="mako-badge-crimson"
              alertLabel={step.id === 'step-22' ? '3-Phase Superboss' : 'Gear & Materia'}
              icon={
                <ShieldAlert
                  className="h-4 w-4 shrink-0 text-[var(--accent-crimson-strong)]"
                  aria-hidden="true"
                />
              }
              renderBody={() =>
                allBossLoadouts.map((loadout) => (
                  <BossLoadoutBody key={loadout.id} loadout={loadout} spoilerSafe={spoilerSafe} />
                ))
              }
            />
          )}

          {/* Ch. 9 Wall Market Guaranteed Decision Recipes (step-11) */}
          {isWallMarketDecisionStep && (
            <InlineDossierDrawer
              title="Wall Market Decision Recipes (Chocobo Sam vs. Madam M)"
              countLabel="2 Guaranteed Routes"
              accentBadgeClass="mako-badge-amber"
              alertLabel="Mutually Exclusive"
              icon={
                <GitBranch
                  className="h-4 w-4 shrink-0 text-[var(--accent-amber-strong)]"
                  aria-hidden="true"
                />
              }
              renderBody={() => (
                <div className="grid gap-3 md:grid-cols-2">
                  {SAM_MADAM_M_RECIPES.map((recipe) => {
                    const isSam = recipe.route === 'Chocobo Sam';
                    return (
                      <div
                        key={recipe.route}
                        className={`space-y-2 p-3 text-xs ${
                          isSam ? 'mako-callout-amber' : 'mako-callout-violet'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="font-hud text-base font-bold text-[var(--text-primary)]">
                            {recipe.route} Guaranteed Recipe
                          </h4>
                          <span
                            className={`rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold ${
                              isSam ? 'mako-badge-amber' : 'mako-badge-violet'
                            }`}
                          >
                            {recipe.totalScore}
                          </span>
                        </div>
                        <ol className="list-decimal space-y-1 pl-5 leading-relaxed text-[var(--text-primary)]">
                          {recipe.steps.map((choiceStep) => (
                            <li key={choiceStep}>{choiceStep}</li>
                          ))}
                        </ol>
                        <p className="font-semibold text-[var(--text-primary)]">
                          Exclusive Odd Jobs: {recipe.exclusiveJobs.join(' · ')}
                        </p>
                        <p className="leading-relaxed text-[var(--text-secondary)]">
                          <SpoilerText text={recipe.notes} spoilerSafe={spoilerSafe} />
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            />
          )}

          {/* Enemies & Bosses */}
          {enemies.length > 0 && (
            <InlineDossierDrawer
              title="Enemies & Bosses"
              countLabel={`${enemiesDone}/${enemies.length} Assessed`}
              accentBadgeClass={
                enemiesDone === enemies.length ? 'mako-badge-teal' : 'mako-badge-crimson'
              }
              alertLabel={enemyHasCriticalSteal ? 'Critical Steal' : undefined}
              icon={
                <Skull
                  className="h-4 w-4 shrink-0 text-[var(--accent-crimson-strong)]"
                  aria-hidden="true"
                />
              }
              renderBody={() =>
                enemies.map((enemy) => {
                  const checked = Boolean(checkedMap[enemy.id]);
                  const label = safeTitle(enemy.name, enemy.spoilerSafeName, spoilerSafe);
                  return (
                    <div key={enemy.id} className="mako-plate space-y-2.5 p-3">
                      <div className="flex items-start gap-2">
                        <MakoCheckbox
                          checked={checked}
                          onChange={() => toggleChecked(enemy.id)}
                          ariaLabel={`Mark Enemy Intel assessed: ${label}`}
                        />
                        <div className="min-w-0 flex-1 pt-2">
                          <h4 className="font-hud text-base font-bold text-[var(--text-primary)]">
                            <SpoilerRevealTitle
                              safeText={enemy.spoilerSafeName ?? enemy.name}
                              realText={enemy.name}
                              itemLabel={`Enemy Intel #${enemy.intelNumber}`}
                              spoilerSafe={spoilerSafe}
                            />
                          </h4>
                        </div>
                      </div>
                      <EnemyIntelDossierBody entry={enemy} spoilerSafe={spoilerSafe} />
                    </div>
                  );
                })
              }
            />
          )}

          {/* Odd Jobs */}
          {jobs.length > 0 && (
            <InlineDossierDrawer
              title="Odd Jobs"
              countLabel={`${jobsDone}/${jobs.length} Complete`}
              accentBadgeClass={jobsDone === jobs.length ? 'mako-badge-teal' : 'mako-badge-amber'}
              icon={
                <GitBranch
                  className="h-4 w-4 shrink-0 text-[var(--accent-amber-strong)]"
                  aria-hidden="true"
                />
              }
              renderBody={() =>
                jobs.map((job) => {
                  const checked = Boolean(checkedMap[job.id]);
                  return (
                    <div key={job.id} className="mako-plate space-y-2.5 p-3">
                      <div className="flex items-start gap-2">
                        <MakoCheckbox
                          checked={checked}
                          onChange={() => toggleChecked(job.id)}
                          ariaLabel={`Mark Odd Job complete: ${job.name}`}
                        />
                        <h4 className="pt-2 font-hud text-base font-bold text-[var(--text-primary)]">
                          <SpoilerText text={job.name} spoilerSafe={spoilerSafe} />
                        </h4>
                      </div>
                      <OddJobDossierBody job={job} spoilerSafe={spoilerSafe} />
                    </div>
                  );
                })
              }
            />
          )}

          {/* Bridal Dresses */}
          {dresses.length > 0 && (
            <InlineDossierDrawer
              title="Bridal Dresses"
              countLabel={`${dressesDone}/${dresses.length} Registered`}
              accentBadgeClass={
                dressesDone === dresses.length ? 'mako-badge-teal' : 'mako-badge-violet'
              }
              icon={
                <Sparkles
                  className="h-4 w-4 shrink-0 text-[var(--accent-violet-strong)]"
                  aria-hidden="true"
                />
              }
              renderBody={() =>
                dresses.map((dress) => {
                  const checked = Boolean(checkedMap[dress.id]);
                  return (
                    <div key={dress.id} className="mako-plate space-y-2 p-3">
                      <div className="flex items-start gap-2">
                        <MakoCheckbox
                          checked={checked}
                          onChange={() => toggleChecked(dress.id)}
                          ariaLabel={`Mark Bridal Dress registered: ${dress.character} — ${dress.name}`}
                        />
                        <div className="min-w-0 flex-1 space-y-1 pt-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="mako-badge-violet rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
                              {dress.character}
                            </span>
                            <span className="mako-badge-muted rounded-[2px] px-2 py-0.5 font-mono text-[11px]">
                              Source: Ch. {dress.sourceChapter}
                            </span>
                          </div>
                          <h4 className="font-hud text-base font-bold text-[var(--text-primary)]">
                            {dress.name}
                          </h4>
                        </div>
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                        <span className="font-bold text-[var(--accent-mako-strong)]">Unlock: </span>
                        {dress.requirement}
                      </p>
                      <p className="mako-callout-amber p-2.5 text-xs leading-relaxed text-[var(--text-primary)]">
                        <span className="font-bold text-[var(--accent-amber-strong)]">
                          Lock-In Rule:{' '}
                        </span>
                        {dress.lockInRule}
                      </p>
                    </div>
                  );
                })
              }
            />
          )}

          {/* Chapter 14 Resolutions */}
          {resolutions.length > 0 && (
            <InlineDossierDrawer
              title="Chapter 14 Resolutions"
              countLabel={`${resolutionsDone}/${resolutions.length} Viewed`}
              accentBadgeClass={
                resolutionsDone === resolutions.length ? 'mako-badge-teal' : 'mako-badge-cyan'
              }
              icon={
                <Heart
                  className="h-4 w-4 shrink-0 text-[var(--accent-cyan-strong)]"
                  aria-hidden="true"
                />
              }
              renderBody={() =>
                resolutions.map((res) => {
                  const checked = Boolean(checkedMap[res.id]);
                  return (
                    <div key={res.id} className="mako-plate space-y-2 p-3">
                      <div className="flex items-start gap-2">
                        <MakoCheckbox
                          checked={checked}
                          onChange={() => toggleChecked(res.id)}
                          ariaLabel={`Mark Resolution viewed: ${res.title}`}
                        />
                        <div className="min-w-0 flex-1 space-y-1 pt-1">
                          <span className="mako-badge-cyan rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
                            {res.character}
                          </span>
                          <h4 className="font-hud text-base font-bold text-[var(--text-primary)]">
                            {res.title}
                          </h4>
                        </div>
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        <span className="font-semibold text-[var(--text-primary)]">
                          Point Formula:{' '}
                        </span>
                        {res.pointFormula}
                      </p>
                      <p className="mako-callout-teal p-2.5 text-xs leading-relaxed text-[var(--text-primary)]">
                        <span className="font-bold text-[var(--accent-mako-strong)]">
                          Recommended Recipe:{' '}
                        </span>
                        {res.recommendedRecipe}
                      </p>
                    </div>
                  );
                })
              }
            />
          )}

          {/* INTERmission Happy Turtle Flyers */}
          {flyers.length > 0 && (
            <InlineDossierDrawer
              title="Happy Turtle Flyers (DLC Ch. 1)"
              countLabel={`${flyersDone}/${flyers.length} Found`}
              accentBadgeClass={
                flyersDone === flyers.length ? 'mako-badge-teal' : 'mako-badge-violet'
              }
              icon={
                <FileText
                  className="h-4 w-4 shrink-0 text-[var(--accent-violet-strong)]"
                  aria-hidden="true"
                />
              }
              renderBody={() =>
                flyers.map((flyer) => {
                  const checked = Boolean(checkedMap[flyer.id]);
                  return (
                    <div key={flyer.id} className="mako-plate space-y-1.5 p-3 text-xs">
                      <div className="flex items-start gap-2">
                        <MakoCheckbox
                          checked={checked}
                          onChange={() => toggleChecked(flyer.id)}
                          ariaLabel={`Mark Happy Turtle Flyer #${flyer.number} collected`}
                        />
                        <div className="min-w-0 flex-1 space-y-1 pt-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="mako-badge-violet rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
                              Flyer #{String(flyer.number).padStart(2, '0')}
                            </span>
                            <span className="italic text-[var(--text-muted)]">
                              Old Snapper Hint: “{flyer.hint}”
                            </span>
                          </div>
                          <p className="font-semibold text-[var(--text-primary)]">
                            {flyer.location}
                          </p>
                          <p className="leading-relaxed text-[var(--text-secondary)]">
                            {flyer.tip}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })
              }
            />
          )}

          {/* INTERmission Fort Condor Opponents */}
          {fortCondor.length > 0 && (
            <InlineDossierDrawer
              title="Fort Condor Opponents"
              countLabel={`${fortCondorDone}/${fortCondor.length} Defeated`}
              accentBadgeClass={
                fortCondorDone === fortCondor.length ? 'mako-badge-teal' : 'mako-badge-violet'
              }
              icon={
                <Swords
                  className="h-4 w-4 shrink-0 text-[var(--accent-violet-strong)]"
                  aria-hidden="true"
                />
              }
              renderBody={() =>
                fortCondor.map((fc) => {
                  const checked = Boolean(checkedMap[fc.id]);
                  return (
                    <div key={fc.id} className="mako-plate space-y-2 p-3 text-xs">
                      <div className="flex items-start gap-2">
                        <MakoCheckbox
                          checked={checked}
                          onChange={() => toggleChecked(fc.id)}
                          ariaLabel={`Mark Fort Condor ${fc.difficulty} opponent defeated: ${fc.name}`}
                        />
                        <div className="min-w-0 flex-1 space-y-1 pt-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold ${
                                fc.difficulty === 'Hard' ? 'mako-badge-amber' : 'mako-badge-violet'
                              }`}
                            >
                              {fc.difficulty} #{fc.order} · {fc.rank}
                            </span>
                            <span className="mako-badge-muted rounded-[2px] px-2 py-0.5 font-mono text-[11px]">
                              Board: {fc.boardUsed}
                            </span>
                          </div>
                          <h4 className="font-hud text-base font-bold text-[var(--text-primary)]">
                            {fc.name}
                          </h4>
                        </div>
                      </div>
                      <dl className="grid gap-1.5 sm:grid-cols-2 text-[var(--text-secondary)]">
                        <div>
                          <dt className="font-semibold text-[var(--text-primary)]">Location</dt>
                          <dd>{fc.location}</dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-[var(--text-primary)]">
                            First-Clear Reward
                          </dt>
                          <dd className="font-semibold text-[var(--accent-mako-strong)]">
                            {fc.reward}
                          </dd>
                        </div>
                      </dl>
                      <p className="mako-callout-cyan p-2.5 leading-relaxed text-[var(--text-primary)]">
                        <span className="font-bold text-[var(--accent-cyan-strong)]">
                          Strategy:{' '}
                        </span>
                        {fc.strategy}
                      </p>
                    </div>
                  );
                })
              }
            />
          )}

          {/* Music Discs */}
          {discs.length > 0 && (
            <InlineDossierDrawer
              title="Music Discs"
              countLabel={`${discsDone}/${discs.length} Collected`}
              accentBadgeClass={discsDone === discs.length ? 'mako-badge-teal' : 'mako-badge-cyan'}
              icon={
                <Disc3
                  className="h-4 w-4 shrink-0 text-[var(--accent-cyan-strong)]"
                  aria-hidden="true"
                />
              }
              renderBody={() =>
                discs.map((disc) => {
                  const checked = Boolean(checkedMap[disc.id]);
                  return (
                    <div key={disc.id} className="mako-plate space-y-2 p-3">
                      <div className="flex items-start gap-2">
                        <MakoCheckbox
                          checked={checked}
                          onChange={() => toggleChecked(disc.id)}
                          ariaLabel={`Mark Music Disc #${disc.number} collected: ${disc.title}`}
                        />
                        <h4 className="pt-2 font-hud text-base font-bold text-[var(--text-primary)]">
                          #{String(disc.number).padStart(2, '0')} — {disc.title}
                        </h4>
                      </div>
                      <MusicDiscDossierBody disc={disc} />
                    </div>
                  );
                })
              }
            />
          )}

          {/* Chadley Battle Intel Reports */}
          {intels.length > 0 && (
            <InlineDossierDrawer
              title="Chadley Battle Intel Reports"
              countLabel={`${intelsDone}/${intels.length} Complete`}
              accentBadgeClass={
                intelsDone === intels.length ? 'mako-badge-teal' : 'mako-badge-cyan'
              }
              icon={
                <Sparkles
                  className="h-4 w-4 shrink-0 text-[var(--accent-mako-strong)]"
                  aria-hidden="true"
                />
              }
              renderBody={() =>
                intels.map((intel) => {
                  const checked = Boolean(checkedMap[intel.id]);
                  return (
                    <div key={intel.id} className="mako-plate space-y-2 p-3">
                      <div className="flex items-start gap-2">
                        <MakoCheckbox
                          checked={checked}
                          onChange={() => toggleChecked(intel.id)}
                          ariaLabel={`Mark Battle Intel #${intel.number} complete: ${intel.title}`}
                        />
                        <h4 className="pt-2 font-hud text-base font-bold text-[var(--text-primary)]">
                          Report #{String(intel.number).padStart(2, '0')} — {intel.title}
                        </h4>
                      </div>
                      <BattleIntelDossierBody intel={intel} />
                    </div>
                  );
                })
              }
            />
          )}

          {/* Weapon Manuscripts */}
          {manuscripts.length > 0 && (
            <InlineDossierDrawer
              title="Weapon Manuscripts"
              countLabel={
                msHasPaired
                  ? `${msBooksDone}/${msBooksTotal} Books`
                  : `${msBooksDone}/${msBooksTotal} Collected`
              }
              accentBadgeClass={
                msBooksDone === msBooksTotal ? 'mako-badge-teal' : 'mako-badge-amber'
              }
              icon={
                <BookOpen
                  className="h-4 w-4 shrink-0 text-[var(--accent-amber-strong)]"
                  aria-hidden="true"
                />
              }
              renderBody={() =>
                manuscripts.map((ms) => {
                  const checked = Boolean(checkedMap[ms.id]);
                  return (
                    <div key={ms.id} className="mako-plate space-y-2 p-3">
                      <div className="flex items-start gap-2">
                        <MakoCheckbox
                          checked={checked}
                          onChange={() => toggleChecked(ms.id)}
                          ariaLabel={`Mark Manuscript collected: ${ms.volumeLabel}`}
                        />
                        <h4 className="pt-2 font-hud text-base font-bold text-[var(--text-primary)]">
                          {ms.volumeLabel}
                        </h4>
                      </div>
                      <ManuscriptDossierBody ms={ms} spoilerSafe={spoilerSafe} />
                    </div>
                  );
                })
              }
            />
          )}

          {/* Combat Simulator & Colosseum Bouts */}
          {sims.length > 0 && (
            <InlineDossierDrawer
              title="Combat Simulator & Colosseum Bouts"
              countLabel={`${simsDone}/${sims.length} Cleared`}
              accentBadgeClass={simsDone === sims.length ? 'mako-badge-teal' : 'mako-badge-cyan'}
              icon={
                <Flame
                  className="h-4 w-4 shrink-0 text-[var(--accent-cyan-strong)]"
                  aria-hidden="true"
                />
              }
              renderBody={() =>
                sims.map((bout) => {
                  const checked = Boolean(checkedMap[bout.id]);
                  const label = safeTitle(bout.name, bout.spoilerSafeName, spoilerSafe);
                  return (
                    <div key={bout.id} className="mako-plate space-y-2.5 p-3">
                      <div className="flex items-start gap-2">
                        <MakoCheckbox
                          checked={checked}
                          onChange={() => toggleChecked(bout.id)}
                          ariaLabel={`Mark Combat Bout cleared: ${label}`}
                        />
                        <h4 className="pt-2 font-hud text-base font-bold text-[var(--text-primary)]">
                          <SpoilerRevealTitle
                            safeText={bout.spoilerSafeName ?? bout.name}
                            realText={bout.name}
                            itemLabel={bout.spoilerSafeName ?? bout.name}
                            spoilerSafe={spoilerSafe}
                          />
                        </h4>
                      </div>
                      <CombatBoutDossierBody bout={bout} spoilerSafe={spoilerSafe} />
                    </div>
                  );
                })
              }
            />
          )}

          {/* Weapons Acquired */}
          {weapons.length > 0 && (
            <InlineDossierDrawer
              title="Weapons Acquired"
              countLabel={
                trackableWeapons.length > 0
                  ? `${weaponsDone}/${trackableWeapons.length} Abilities Mastered`
                  : `${weapons.length} Listed`
              }
              accentBadgeClass={
                trackableWeapons.length > 0 && weaponsDone === trackableWeapons.length
                  ? 'mako-badge-teal'
                  : 'mako-badge-cyan'
              }
              alertLabel={weaponHasStealWarning ? 'Steal Required' : undefined}
              icon={
                <Swords
                  className="h-4 w-4 shrink-0 text-[var(--accent-mako-strong)]"
                  aria-hidden="true"
                />
              }
              renderBody={() =>
                weapons.map((wpn) => {
                  const checked = wpn.trackableForWeaponsExpert && Boolean(checkedMap[wpn.id]);
                  return (
                    <div key={wpn.id} className="mako-plate space-y-2 p-3 text-xs">
                      <div className="flex items-start gap-2">
                        {wpn.trackableForWeaponsExpert ? (
                          <MakoCheckbox
                            checked={checked}
                            onChange={() => toggleChecked(wpn.id)}
                            ariaLabel={`Mark weapon ability mastered: ${wpn.name} (${wpn.ability})`}
                          />
                        ) : (
                          <span className="mako-badge-violet mt-1.5 rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold">
                            DLC
                          </span>
                        )}
                        <div className="min-w-0 flex-1 space-y-1 pt-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="mako-badge-teal rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
                              {wpn.character}
                            </span>
                            <span className="mako-badge-cyan rounded-[2px] px-2 py-0.5 font-semibold">
                              Ability: {wpn.ability}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="font-hud text-base font-bold text-[var(--text-primary)]">
                              {wpn.name}
                            </h4>
                            <MateriaSocketStrip
                              linkedPairs={[
                                [
                                  checked ? 'support' : 'empty',
                                  checked ? 'magic' : 'empty',
                                ],
                              ]}
                              singles={[
                                wpn.campaign === 'INTERmission'
                                  ? 'complete'
                                  : checked
                                    ? 'command'
                                    : 'empty',
                              ]}
                            />
                          </div>
                        </div>
                      </div>
                      <p className="leading-relaxed text-[var(--text-secondary)]">
                        <span className="font-semibold text-[var(--text-primary)]">
                          Acquisition:{' '}
                        </span>
                        {wpn.acquisition}
                      </p>
                      {wpn.stealWarning && (
                        <div className="mako-callout-crimson flex items-start gap-2 p-2.5 text-[var(--text-primary)]">
                          <ShieldAlert
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-crimson-strong)]"
                            aria-hidden="true"
                          />
                          <p className="font-semibold">{wpn.stealWarning}</p>
                        </div>
                      )}
                    </div>
                  );
                })
              }
            />
          )}

          {/* Trophies / Achievements */}
          {achievements.length > 0 && (
            <InlineDossierDrawer
              title="Trophies & Achievements"
              countLabel={`${achDone}/${achievements.length} Earned`}
              accentBadgeClass={
                achDone === achievements.length ? 'mako-badge-teal' : 'mako-badge-amber'
              }
              icon={
                <Award
                  className="h-4 w-4 shrink-0 text-[var(--accent-amber-strong)]"
                  aria-hidden="true"
                />
              }
              renderBody={() =>
                achievements.map((ach) => {
                  const checked = Boolean(checkedMap[ach.id]);
                  const label = safeTitle(ach.name, ach.spoilerSafeName, spoilerSafe);
                  return (
                    <div key={ach.id} className="mako-plate space-y-2 p-3">
                      <div className="flex items-start gap-2">
                        <MakoCheckbox
                          checked={checked}
                          onChange={() => toggleChecked(ach.id)}
                          ariaLabel={`Mark trophy earned: ${label}`}
                        />
                        <h4 className="pt-2 font-hud text-base font-bold text-[var(--text-primary)]">
                          <SpoilerRevealTitle
                            safeText={ach.spoilerSafeName ?? ach.name}
                            realText={ach.name}
                            itemLabel={`Trophy #${ach.number}`}
                            spoilerSafe={spoilerSafe}
                          />
                        </h4>
                      </div>
                      <AchievementDossierBody ach={ach} spoilerSafe={spoilerSafe} />
                    </div>
                  );
                })
              }
            />
          )}
        </div>
      )}
    </article>
  );
}, areStepCardPropsEqual);

export function CampaignWalkthroughView({
  pendingNav,
  onConsumeNav,
}: {
  pendingNav: NavigationRequest | null;
  onConsumeNav: () => void;
}) {
  const {
    state,
    toggleChecked,
    setActiveChapter,
    setRouteBookmark,
    setHideCompleted,
    toggleScope,
    updatePreferences,
  } = useGuideProgress();

  const { activeChapter, activeScopes, hideCompleted, routeBookmark, spoilerSafe } =
    state.preferences;

  const [bookmarkJumpAnchor, setBookmarkJumpAnchor] = useState<{
    anchorId: string;
    nonce: number;
  } | null>(null);

  const chapterMeta = chapterMetaMap.get(activeChapter) ?? CHAPTER_META[0]!;
  const prevChapterMeta = chapterMetaMap.get(activeChapter - 1) ?? null;
  const nextChapterMeta = chapterMetaMap.get(activeChapter + 1) ?? null;
  const chapterSteps = useMemo(
    () => stepsByChapterMap.get(activeChapter) ?? [],
    [activeChapter],
  );

  const chapterDoneCount = useMemo(
    () => chapterSteps.filter((step) => Boolean(state.checked[step.id])).length,
    [chapterSteps, state.checked],
  );

  const checkedFilter = hideCompleted ? state.checked : null;

  const visibleSteps = useMemo(
    () =>
      chapterSteps.filter((step) => {
        if (!matchesScope(step.scopes, activeScopes)) return false;
        if (checkedFilter && checkedFilter[step.id]) return false;
        return true;
      }),
    [chapterSteps, activeScopes, checkedFilter],
  );

  const hiddenStepCount = chapterSteps.length - visibleSteps.length;
  const parsedBookmark = useMemo(() => parseRouteBookmark(routeBookmark), [routeBookmark]);
  const bookmarkedChapterMeta = parsedBookmark
    ? chapterMetaMap.get(parsedBookmark.chapter) ?? null
    : null;
  const bookmarkedStep = parsedBookmark ? stepByIdMap.get(parsedBookmark.stepId) ?? null : null;

  // Handle cross-view search & watchpoint deep-link navigation
  useEffect(() => {
    if (!pendingNav || pendingNav.view !== 'walkthrough') return;

    const targetStep = pendingNav.anchorId ? stepByIdMap.get(pendingNav.anchorId) : undefined;
    const targetChapter = pendingNav.chapter ?? targetStep?.chapter;

    const patch: Partial<GuidePreferences> = {};
    if (targetChapter !== undefined && targetChapter !== activeChapter) {
      patch.activeChapter = targetChapter;
    }
    if (targetStep) {
      if (hideCompleted && Boolean(state.checked[targetStep.id])) {
        patch.hideCompleted = false;
      }
      if (!matchesScope(targetStep.scopes, activeScopes)) {
        patch.activeScopes = [...ALL_SCOPES];
      }
    }

    if (Object.keys(patch).length > 0) {
      updatePreferences(patch);
      return;
    }

    if (pendingNav.anchorId) {
      return scheduleAnchorFocus(pendingNav.anchorId, onConsumeNav, {
        fallbackId: 'walkthrough-chapter-heading',
      });
    }

    return scheduleAnchorFocus('walkthrough-chapter-heading', onConsumeNav);
  }, [
    pendingNav,
    activeChapter,
    hideCompleted,
    activeScopes,
    state.checked,
    updatePreferences,
    onConsumeNav,
  ]);

  // Handle in-view "Jump to Bookmark" smooth focus after chapter/filter state updates
  useEffect(() => {
    if (!bookmarkJumpAnchor) return;
    return scheduleAnchorFocus(
      bookmarkJumpAnchor.anchorId,
      () => {
        setBookmarkJumpAnchor(null);
      },
      { fallbackId: 'walkthrough-chapter-heading' },
    );
  }, [bookmarkJumpAnchor]);

  const handleToggleBookmark = useCallback(
    (step: WalkthroughStep) => {
      const value = `ch-${step.chapter}:${step.id}`;
      setRouteBookmark(routeBookmark === value ? '' : value);
    },
    [routeBookmark, setRouteBookmark],
  );

  const handleJumpToBookmark = useCallback(() => {
    if (!parsedBookmark) return;
    const targetStep = stepByIdMap.get(parsedBookmark.stepId);
    const patch: Partial<GuidePreferences> = {};
    if (parsedBookmark.chapter !== activeChapter) {
      patch.activeChapter = parsedBookmark.chapter;
    }
    if (targetStep) {
      if (hideCompleted && Boolean(state.checked[targetStep.id])) {
        patch.hideCompleted = false;
      }
      if (!matchesScope(targetStep.scopes, activeScopes)) {
        patch.activeScopes = [...ALL_SCOPES];
      }
    }
    if (Object.keys(patch).length > 0) {
      updatePreferences(patch);
    }
    setBookmarkJumpAnchor({
      anchorId: targetStep ? targetStep.id : 'walkthrough-chapter-heading',
      nonce: Date.now(),
    });
  }, [parsedBookmark, activeChapter, hideCompleted, activeScopes, state.checked, updatePreferences]);

  const handleResetScopes = useCallback(() => {
    updatePreferences({ activeScopes: [...ALL_SCOPES] });
  }, [updatePreferences]);

  const renderChapterButton = (ch: ChapterMeta) => {
    const chSteps = stepsByChapterMap.get(ch.chapter) ?? [];
    const done = chSteps.filter((s) => Boolean(state.checked[s.id])).length;
    const total = chSteps.length;
    const allDone = total > 0 && done === total;
    const isCurrent = ch.chapter === activeChapter;
    const safeName = safeTitle(ch.title, ch.spoilerSafeTitle, spoilerSafe);

    return (
      <button
        key={ch.chapter}
        type="button"
        aria-current={isCurrent ? 'true' : undefined}
        aria-label={`${ch.displayNumber}: ${safeName} (${done} of ${total} steps complete)`}
        title={`${ch.displayNumber}: ${safeName}`}
        onClick={() => setActiveChapter(ch.chapter)}
        className={`mako-touch flex flex-col items-center justify-center gap-0.5 px-2.5 py-1.5 text-center transition-colors ${
          isCurrent ? 'mako-btn-active' : 'mako-btn-ghost'
        }`}
      >
        <span className="font-mono text-xs font-bold leading-none">{ch.displayNumber}</span>
        <span
          className={`inline-flex items-center gap-0.5 font-mono text-[10px] tabular-nums ${
            allDone
              ? 'font-bold text-[var(--accent-mako-strong)]'
              : 'text-[var(--text-muted)]'
          }`}
        >
          {allDone && <CheckCircle2 className="h-2.5 w-2.5" aria-hidden="true" />}
          <span>
            {done}/{total}
          </span>
        </span>
      </button>
    );
  };

  return (
    <div className="space-y-5">
      {/* Chapter Selector Rail (Base Ch. 1–18 + INTERmission DLC Ch. 1–2) */}
      <nav
        aria-label="Chapter selector"
        className="mako-plate space-y-3 p-3.5 sm:p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-hud text-xs font-bold uppercase tracking-widest text-[var(--accent-mako-strong)]">
            Midgar Sector Route — 20 Chapters
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!prevChapterMeta}
              onClick={() => prevChapterMeta && setActiveChapter(prevChapterMeta.chapter)}
              className="mako-btn-ghost mako-touch inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold disabled:opacity-45"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{prevChapterMeta ? prevChapterMeta.displayNumber : 'Start'}</span>
            </button>
            <button
              type="button"
              disabled={!nextChapterMeta}
              onClick={() => nextChapterMeta && setActiveChapter(nextChapterMeta.chapter)}
              className="mako-btn-ghost mako-touch inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold disabled:opacity-45"
            >
              <span>{nextChapterMeta ? nextChapterMeta.displayNumber : 'End'}</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6 md:grid-cols-9">
            {BASE_CHAPTERS.map(renderChapterButton)}
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--accent-violet-strong)]">
              Episode INTERmission:
            </span>
            <div className="grid flex-1 grid-cols-2 gap-1.5 sm:max-w-xs">
              {INTERMISSION_CHAPTERS.map(renderChapterButton)}
            </div>
          </div>
        </div>
      </nav>

      {/* Active Chapter Header Banner (Single Semantic <h1>) */}
      <section className="mako-plate mako-hud-rule space-y-3 p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 space-y-2">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--accent-mako-strong)]">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sector 1 · Story &amp; Hard Mode Route</span>
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`rounded-[2px] px-2.5 py-0.5 font-mono text-xs font-bold ${
                  chapterMeta.campaign === 'INTERmission'
                    ? 'mako-badge-violet'
                    : 'mako-badge-teal'
                }`}
              >
                {chapterMeta.displayNumber}
              </span>
              <span className="mako-badge-cyan rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
                {chapterMeta.campaign === 'INTERmission'
                  ? 'Episode INTERmission'
                  : 'Base Campaign'}
              </span>
              {chapterMeta.oddJobsCount > 0 && (
                <span className="mako-badge-amber rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
                  {chapterMeta.oddJobsCount} Odd Jobs
                </span>
              )}
              {chapterMeta.musicDiscsCount > 0 && (
                <span className="mako-badge-muted rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
                  {chapterMeta.musicDiscsCount} Music Discs
                </span>
              )}
              {chapterMeta.manuscriptsCount > 0 && (
                <span className="mako-badge-muted rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
                  {chapterMeta.manuscriptsCount}{' '}
                  {chapterMeta.campaign === 'INTERmission' ? 'Hard Books' : 'Manuscripts'}
                </span>
              )}
            </div>

            <h1
              id="walkthrough-chapter-heading"
              tabIndex={-1}
              className="font-hud text-2xl font-bold uppercase tracking-wider text-[var(--text-primary)] focus:outline-none sm:text-3xl"
            >
              <SpoilerRevealTitle
                key={activeChapter}
                safeText={chapterMeta.spoilerSafeTitle ?? chapterMeta.title}
                realText={chapterMeta.title}
                itemLabel={chapterMeta.displayNumber}
                spoilerSafe={spoilerSafe}
              />
            </h1>

            <p className="max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
              <SpoilerText
                key={activeChapter}
                text={chapterMeta.summary}
                spoilerSafe={spoilerSafe}
                allowReveal
              />
            </p>

            <p className="text-xs text-[var(--text-muted)]">
              <span className="font-bold text-[var(--text-primary)]">Key Encounters: </span>
              <SpoilerText
                key={activeChapter}
                safeText={chapterMeta.spoilerSafeBosses ?? chapterMeta.keyBosses}
                realText={chapterMeta.keyBosses}
                spoilerSafe={spoilerSafe}
                allowReveal
              />
            </p>
          </div>

          <div className="mako-inset flex shrink-0 flex-col justify-center gap-1.5 px-4 py-3 sm:min-w-[210px]">
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--accent-mako-strong)]">
                Chapter Progress
              </span>
              <span className="font-mono text-lg font-bold tabular-nums text-[var(--text-primary)]">
                {chapterDoneCount}/{chapterSteps.length}
              </span>
            </div>
            <AtbStaggerGauge
              value={chapterDoneCount}
              max={Math.max(1, chapterSteps.length)}
              variant={chapterMeta.campaign === 'INTERmission' ? 'violet' : 'atb'}
              showScaleTags
              ariaLabel={`${chapterMeta.displayNumber} step progress: ${chapterDoneCount} of ${chapterSteps.length}`}
            />
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              {chapterDoneCount === chapterSteps.length
                ? 'All steps cleared'
                : `${chapterSteps.length - chapterDoneCount} step(s) remaining`}
            </span>
          </div>
        </div>
      </section>

      {/* Filter & Controls Bar */}
      <section className="mako-plate space-y-3 p-4" aria-label="Walkthrough filters and bookmark">
        <ScopeFilterBar
          activeScopes={activeScopes}
          onToggleScope={toggleScope}
          onResetScopes={handleResetScopes}
          caption="Filter chapter steps by campaign track, missable warnings, branch splits, Hard Mode, or Combat Simulator."
        />

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={hideCompleted}
              aria-label="Hide completed steps"
              onClick={() => setHideCompleted(!hideCompleted)}
              className={`mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold ${
                hideCompleted ? 'mako-btn-active' : 'mako-btn-ghost'
              }`}
            >
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span aria-hidden="true">
                {hideCompleted ? 'Hiding Completed Steps' : 'Hide Completed Steps'}
              </span>
            </button>

            {parsedBookmark && bookmarkedChapterMeta && (
              <button
                type="button"
                onClick={handleJumpToBookmark}
                className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[var(--accent-amber-strong)]"
              >
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Jump to Bookmark ({bookmarkedChapterMeta.displayNumber}
                  {bookmarkedStep ? ` · Step ${bookmarkedStep.order}` : ''})
                </span>
              </button>
            )}
          </div>

          <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
            Showing {visibleSteps.length} of {chapterSteps.length} step(s)
            {hiddenStepCount > 0 ? ` (${hiddenStepCount} hidden)` : ''}
          </span>
        </div>
      </section>

      {/* Step Cards */}
      {visibleSteps.length > 0 ? (
        <div className="space-y-4">
          {visibleSteps.map((step) => {
            const isBookmarked = routeBookmark === `ch-${step.chapter}:${step.id}`;
            return (
              <WalkthroughStepCard
                key={step.id}
                step={step}
                spoilerSafe={spoilerSafe}
                isBookmarked={isBookmarked}
                checkedMap={state.checked}
                toggleChecked={toggleChecked}
                onToggleBookmark={handleToggleBookmark}
              />
            );
          })}
        </div>
      ) : (
        <div className="mako-plate flex flex-col items-center justify-center gap-3 p-8 text-center">
          <Trophy className="h-8 w-8 text-[var(--accent-mako-strong)]" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-hud text-lg font-bold uppercase tracking-wider text-[var(--text-primary)]">
              No Visible Steps in {chapterMeta.displayNumber}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Your active scope filters or Hide Completed toggle are hiding {chapterSteps.length}{' '}
              step(s) in this chapter.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {hideCompleted && (
              <button
                type="button"
                onClick={() => setHideCompleted(false)}
                className="mako-btn-primary mako-touch px-3.5 py-2 text-xs"
              >
                Show Completed Steps
              </button>
            )}
            {activeScopes.length < ALL_SCOPES.length && (
              <button
                type="button"
                onClick={handleResetScopes}
                className="mako-btn-ghost mako-touch px-3.5 py-2 text-xs font-bold"
              >
                Reset All Scopes
              </button>
            )}
          </div>
        </div>
      )}

      {/* Bottom Prev / Next Chapter Bar */}
      <div className="mako-plate flex flex-wrap items-center justify-between gap-2 p-3.5">
        <button
          type="button"
          disabled={!prevChapterMeta}
          onClick={() => {
            if (prevChapterMeta) {
              setActiveChapter(prevChapterMeta.chapter);
              window.scrollTo({ top: 0, behavior: 'auto' });
            }
          }}
          className="mako-btn-ghost mako-touch inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold disabled:opacity-45"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>
            {prevChapterMeta
              ? `Previous: ${prevChapterMeta.displayNumber}`
              : 'Beginning of Campaign'}
          </span>
        </button>

        <span className="font-mono text-xs font-bold text-[var(--text-muted)]">
          {chapterMeta.displayNumber} · {chapterDoneCount}/{chapterSteps.length} Complete
        </span>

        <button
          type="button"
          disabled={!nextChapterMeta}
          onClick={() => {
            if (nextChapterMeta) {
              setActiveChapter(nextChapterMeta.chapter);
              window.scrollTo({ top: 0, behavior: 'auto' });
            }
          }}
          className="mako-btn-primary mako-touch inline-flex items-center gap-2 px-3.5 py-2 text-xs disabled:opacity-45"
        >
          <span>
            {nextChapterMeta ? `Next: ${nextChapterMeta.displayNumber}` : 'End of Guide'}
          </span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Chapter Tactical Notes */}
      <ScratchpadBox
        noteKey={activeChapter >= 19 ? 'intermission-notes' : 'walkthrough-notes'}
        label={
          activeChapter >= 19
            ? 'Episode INTERmission Tactical Notes'
            : 'Campaign Walkthrough Tactical Notes'
        }
      />
    </div>
  );
}
