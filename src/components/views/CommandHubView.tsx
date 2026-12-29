import { useMemo, type ComponentType } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Monitor,
  Play,
  ShieldAlert,
} from 'lucide-react';
import { CHAPTER_META, CRITICAL_WATCHPOINTS } from '../../data/chapterMeta';
import { ALL_STEP_IDS, getPlaystyleProgress, getProgressSummary } from '../../data/progressIds';
import { usePlaystyleMode } from '../../hooks/useCompanionMode';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { safeTitle } from '../../lib/spoiler';
import { parseRouteBookmark } from '../../lib/storage';
import type { ActiveView, ChapterMeta, GuidePlatform } from '../../types/guide';
import { ChapterSelectAndDressSvg } from '../svg/ChapterSelectAndDressSvg';
import { MidgarSectorPlateSvg } from '../svg/MidgarSectorPlateSvg';
import { AtbStaggerGauge } from '../ui/AtbStaggerGauge';
import { MainMenuTitleLockup } from '../ui/GameEmblem';
import {
  AssessReticleIcon,
  BridalRibbonIcon,
  BusterSwordIcon,
  ChadleyPrismIcon,
  LinkedMateriaOrbsIcon,
  MateriaOrbIcon,
  MenuCursorIcon,
  MidgarReactorIcon,
  PlayLogTrophyIcon,
  WeaponRackIcon,
} from '../ui/GameIcons';
import { MakoCheckbox } from '../ui/MakoCheckbox';
import { PlaystyleSelector } from '../ui/PlaystyleSelector';
import { RecoveryBadge } from '../ui/RecoveryBadge';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerText } from '../ui/SpoilerText';

interface PlatformOption {
  id: GuidePlatform;
  label: string;
  badge: string;
  scopeNote: string;
  achievementNoun: string;
}

const PLATFORM_OPTIONS: readonly PlatformOption[] = [
  {
    id: 'ps5',
    label: 'PS5 Intergrade',
    badge: '63 Trophies',
    achievementNoun: 'Trophies',
    scopeNote:
      '63 Trophies total (54 Base including Master of Fate Platinum + 9 Episode INTERmission DLC). Master of Fate requires the 53 Base trophies; Episode INTERmission and Weiss are tracked in the separate DLC trophy pack.',
  },
  {
    id: 'pc',
    label: 'PC (Steam/Epic)',
    badge: '63 Achievements',
    achievementNoun: 'Achievements',
    scopeNote:
      '63 unified Achievements (Base + Episode INTERmission). Master of Fate requires all 62 other achievements, including Episode INTERmission and Weiss.',
  },
  {
    id: 'xbox',
    label: 'Xbox Series X|S',
    badge: '63 · 1,000G',
    achievementNoun: 'Achievements',
    scopeNote:
      '63 unified Achievements / 1,000G (Base + Episode INTERmission). Master of Fate requires all 62 other achievements, including Episode INTERmission and Weiss.',
  },
  {
    id: 'switch2',
    label: 'Switch 2 Intergrade',
    badge: '63 Milestones',
    achievementNoun: 'Play Log Milestones',
    scopeNote:
      'Full Intergrade content (Base Ch. 1–18, Episode INTERmission Ch. 1–2, Weiss, and 2026 Streamlined Progression) tracked via 63 in-guide milestones alongside the in-game Base & INTERmission Play Logs.',
  },
  {
    id: 'ps4',
    label: 'PS4 Base',
    badge: '54 Base Trophies',
    achievementNoun: 'Base Trophies',
    scopeNote:
      '54 Base Trophies (53 Base + Master of Fate Platinum) covering Base Campaign Ch. 1–18, 114 Enemy Intel, and 25 Combat Bouts. Episode INTERmission and Weiss are Intergrade exclusives and do not exist on PS4.',
  },
];

const BASE_CHAPTERS: readonly ChapterMeta[] = CHAPTER_META.filter(
  (chapter) => chapter.campaign === 'Base',
);
const INTERMISSION_CHAPTERS: readonly ChapterMeta[] = CHAPTER_META.filter(
  (chapter) => chapter.campaign === 'INTERmission',
);
const CHAPTER_BY_NUMBER = new Map<number, ChapterMeta>(
  CHAPTER_META.map((chapter) => [chapter.chapter, chapter]),
);

const QUICK_LAUNCH_VIEWS: readonly {
  view: ActiveView;
  label: string;
  sectorCode: string;
  icon: ComponentType<{ className?: string }>;
}[] = [
  { view: 'branches', label: 'Branches & Dresses', sectorCode: 'S2', icon: BridalRibbonIcon },
  { view: 'collectibles', label: 'Collectibles & Sim', sectorCode: 'S3', icon: ChadleyPrismIcon },
  { view: 'bestiary', label: 'Enemy Intel', sectorCode: 'S4', icon: AssessReticleIcon },
  { view: 'arsenal', label: 'Gear & Shops', sectorCode: 'S5', icon: WeaponRackIcon },
  { view: 'trophies', label: 'Trophies & Editions', sectorCode: 'S6', icon: PlayLogTrophyIcon },
];

const VALID_STEP_IDS = new Set<string>(ALL_STEP_IDS);

function formatValidStepLabel(stepId: string): string | null {
  if (!VALID_STEP_IDS.has(stepId)) return null;
  return `Step ${Number(stepId.slice(5))}`;
}

export function CommandHubView({
  onNavigateView,
}: {
  onNavigateView: (view: ActiveView, chapter?: number, anchorId?: string) => void;
}) {
  const { state, setPlatform, toggleReviewedWatchpoint } = useGuideProgress();
  const { playstyle, setPlaystyle } = usePlaystyleMode();
  const { platform, activeChapter, routeBookmark, reviewedWatchpoints, spoilerSafe } =
    state.preferences;

  const summary = useMemo(
    () => getProgressSummary(state.checked, platform),
    [state.checked, platform],
  );

  const playstyleProgress = useMemo(
    () => getPlaystyleProgress(state.checked, platform, playstyle),
    [state.checked, platform, playstyle],
  );

  const activePlatformOption =
    PLATFORM_OPTIONS.find((opt) => opt.id === platform) ?? PLATFORM_OPTIONS[0]!;

  const isPs4Base = platform === 'ps4';
  const activeChapterMeta = CHAPTER_BY_NUMBER.get(activeChapter) ?? CHAPTER_META[0]!;
  const parsedBookmark = useMemo(() => parseRouteBookmark(routeBookmark), [routeBookmark]);
  const bookmarkedChapterMeta = parsedBookmark
    ? CHAPTER_BY_NUMBER.get(parsedBookmark.chapter) ?? null
    : null;
  const bookmarkStepLabel = parsedBookmark ? formatValidStepLabel(parsedBookmark.stepId) : null;

  const reviewedCount = useMemo(() => {
    let count = 0;
    for (const wp of CRITICAL_WATCHPOINTS) {
      if (reviewedWatchpoints.includes(wp.id)) count += 1;
    }
    return count;
  }, [reviewedWatchpoints]);

  const manuscriptBooksDone = isPs4Base
    ? summary.baseManuscriptsDone
    : summary.baseManuscriptsDone + summary.dlcManuscriptBooksDone;
  const manuscriptBooksTotal = isPs4Base
    ? summary.baseManuscriptsTotal
    : summary.baseManuscriptsTotal + summary.dlcManuscriptBooksTotal;

  const bestiaryDone = isPs4Base
    ? summary.baseBestiaryDone
    : summary.baseBestiaryDone + summary.dlcBestiaryDone;
  const bestiaryTotal = isPs4Base
    ? summary.baseBestiaryTotal
    : summary.baseBestiaryTotal + summary.dlcBestiaryTotal;

  const branchDone = summary.jobsDone + summary.dressesDone + summary.resolutionsDone;
  const branchTotal = summary.jobsTotal + summary.dressesTotal + summary.resolutionsTotal;

  const collectibleDone = summary.discsDone + summary.intelDone + manuscriptBooksDone;
  const collectibleTotal = summary.discsTotal + summary.intelTotal + manuscriptBooksTotal;

  const intermissionActivitiesDone = summary.flyersDone + summary.fortCondorDone;
  const intermissionActivitiesTotal = summary.flyersTotal + summary.fortCondorTotal;

  return (
    <div className="space-y-6">
      {/* Main-Menu Meteor Title-Screen Hero Lockup + Tactical Play Log Telemetry */}
      <section className="mako-plate mako-hud-rule overflow-hidden">
        <MainMenuTitleLockup
          platformLabel={activePlatformOption.label}
          platformBadge={activePlatformOption.badge}
        />

        <div className="flex flex-col gap-4 px-4 py-4 sm:px-6 sm:py-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 space-y-2.5">
            <p className="max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
              Complete 100% Play Log and completion route spanning the Base Campaign (Ch. 1–18),
              Episode INTERmission (DLC Ch. 1–2), Hard Mode Manuscripts, Bridal Dress &amp;
              Chapter 14 Resolution lock-ins, Enemy Intel Bestiary, and Shinra Combat Simulator
              trials—with inline step dossiers so you never lose your place.
            </p>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-semibold text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <LinkedMateriaOrbsIcon className="h-3.5 w-5" />
                <span>Linked Materia Slots</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <MateriaOrbIcon tone="magic" className="h-3.5 w-3.5" />
                <MateriaOrbIcon tone="command" className="h-3.5 w-3.5" />
                <MateriaOrbIcon tone="support" className="h-3.5 w-3.5" />
                <MateriaOrbIcon tone="complete" className="h-3.5 w-3.5" />
                <MateriaOrbIcon tone="summon" className="h-3.5 w-3.5" />
                <span className="ml-0.5">5 Canonical Materia Colors</span>
              </span>
            </div>
          </div>

          <div className="mako-inset flex shrink-0 items-center gap-3.5 px-4 py-3 sm:min-w-[300px]">
            <MidgarSectorPlateSvg size={68} className="hidden shrink-0 sm:block" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--accent-mako-strong)]">
                  {playstyleProgress.shortLabel} Target
                </span>
                <span className="font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                  {playstyleProgress.percent}%
                </span>
              </div>
              <AtbStaggerGauge
                value={playstyleProgress.done}
                max={playstyleProgress.total}
                variant="atb"
                size="md"
                showScaleTags
                ariaLabel={`${playstyleProgress.label} progress: ${playstyleProgress.done} of ${playstyleProgress.total}`}
              />
              <span className="block font-mono text-xs tabular-nums text-[var(--text-muted)]">
                {playstyleProgress.done} / {playstyleProgress.total} in active mode
                {playstyle !== '100%'
                  ? ` · ${summary.overallDone}/${summary.overallTotal} Play Log`
                  : ''}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Platform / Edition Selector */}
      <section className="mako-plate p-4 sm:p-5" aria-labelledby="hub-platform-heading">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2
            id="hub-platform-heading"
            className="inline-flex items-center gap-2 font-hud text-base font-bold uppercase tracking-wider text-[var(--text-primary)]"
          >
            <Monitor className="h-4 w-4 text-[var(--accent-cyan-strong)]" aria-hidden="true" />
            <span>Platform &amp; Edition Target</span>
          </h2>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            Adjusts Trophy / Bestiary / Play Log totals live
          </span>
        </div>

        <div
          role="group"
          aria-label="Select platform edition"
          className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5"
        >
          {PLATFORM_OPTIONS.map((opt) => {
            const active = platform === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setPlatform(opt.id)}
                className={`mako-touch flex flex-col items-start justify-center px-3 py-2 text-left transition-colors ${
                  active ? 'mako-btn-active' : 'mako-btn-ghost'
                }`}
              >
                <span className="text-xs font-bold">{opt.label}</span>
                <span
                  className={`font-mono text-[11px] ${
                    active ? 'text-[var(--accent-mako-strong)]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {opt.badge}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mako-callout-cyan mt-3 p-3 text-xs leading-relaxed text-[var(--text-primary)]">
          <span className="font-mono font-bold uppercase tracking-wider text-[var(--accent-cyan-strong)]">
            Active Scope ({activePlatformOption.label}):{' '}
          </span>
          <SpoilerText text={activePlatformOption.scopeNote} spoilerSafe={spoilerSafe} />
        </div>
      </section>

      {/* Playstyle Mode Selector (Local-Only Device Preference) */}
      <section className="mako-plate p-4 sm:p-5" aria-label="Playstyle completion mode selector">
        <PlaystyleSelector
          playstyle={playstyle}
          onSelect={setPlaystyle}
          progress={playstyleProgress}
        />
      </section>

      {/* Resume / Quick Launch Strip */}
      <section className="mako-plate p-4 sm:p-5" aria-labelledby="hub-launch-heading">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2
            id="hub-launch-heading"
            className="inline-flex items-center gap-2 font-hud text-base font-bold uppercase tracking-wider text-[var(--text-primary)]"
          >
            <MidgarReactorIcon className="h-4 w-4 text-[var(--accent-mako-strong)]" />
            <span>Resume &amp; Quick Launch</span>
          </h2>
          {parsedBookmark && bookmarkedChapterMeta && (
            <span className="mako-badge-amber rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
              Saved Bookmark: {bookmarkedChapterMeta.displayNumber}
              {bookmarkStepLabel ? ` · ${bookmarkStepLabel}` : ''}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {parsedBookmark && bookmarkedChapterMeta && (
            <button
              type="button"
              onClick={() =>
                onNavigateView(
                  'walkthrough',
                  parsedBookmark.chapter,
                  bookmarkStepLabel ? parsedBookmark.stepId : undefined,
                )
              }
              className="mako-btn-primary mako-touch inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm"
            >
              <Bookmark className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Resume Bookmark: {bookmarkedChapterMeta.displayNumber}
                {bookmarkStepLabel ? ` (${bookmarkStepLabel})` : ''}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigateView('walkthrough', activeChapterMeta.chapter)}
            className={`${
              parsedBookmark ? 'mako-btn-active' : 'mako-btn-primary'
            } mako-touch inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm`}
          >
            <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Continue {activeChapterMeta.displayNumber}:{' '}
              <SpoilerText
                safeText={activeChapterMeta.spoilerSafeTitle ?? activeChapterMeta.title}
                realText={activeChapterMeta.title}
                spoilerSafe={spoilerSafe}
              />
            </span>
          </button>

          {QUICK_LAUNCH_VIEWS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => onNavigateView(item.view)}
                className="mako-menu-row mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-bold"
              >
                <span className="mako-menu-cursor" aria-hidden="true">
                  <MenuCursorIcon className="h-3 w-3.5" />
                </span>
                <span className="font-mono text-[10px] text-[var(--text-muted)]">
                  {item.sectorCode}
                </span>
                <Icon className="h-4 w-4 text-[var(--accent-mako-strong)]" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Live Telemetry KPI Grid */}
      <section className="space-y-3" aria-labelledby="hub-telemetry-heading">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="hub-telemetry-heading"
            className="font-hud text-lg font-bold uppercase tracking-wider text-[var(--text-primary)]"
          >
            Live Telemetry — Play Log &amp; Completion Counters
          </h2>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            {isPs4Base ? 'PS4 Base Scope (Ch. 1–18)' : 'Intergrade Full Scope (Base + INTERmission)'}
          </span>
        </div>

        {/* Primary Overall & Trophy Progress Meters */}
        <div className="grid gap-3 md:grid-cols-2">
          <div className="mako-chamfer p-4 sm:p-5">
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <span className="font-hud text-sm font-bold uppercase tracking-wider text-[var(--accent-mako-strong)]">
                {playstyleProgress.label}
              </span>
              <span className="font-mono text-sm font-bold tabular-nums text-[var(--text-primary)]">
                {playstyleProgress.done}/{playstyleProgress.total} ({playstyleProgress.percent}%)
              </span>
            </div>
            <AtbStaggerGauge
              value={playstyleProgress.done}
              max={playstyleProgress.total}
              variant="atb"
              size="lg"
              showScaleTags
              ariaLabel={`${playstyleProgress.label}: ${playstyleProgress.done} of ${playstyleProgress.total}`}
            />
            <p className="mt-2.5 text-xs text-[var(--text-secondary)]">
              {playstyle === '100%'
                ? `Tracks every story milestone, Odd Job, dress, resolution, collectible, combat bout, Base weapon ability, Enemy Intel assessment, and core ${activePlatformOption.achievementNoun.toLowerCase()}.`
                : `Active ${playstyleProgress.shortLabel} target (${playstyleProgress.stepsDone}/${playstyleProgress.stepsTotal} route steps). Lifetime 100% Play Log: ${summary.overallDone}/${summary.overallTotal} (${summary.overallPercent}%).`}
            </p>
          </div>

          <div className="mako-chamfer border-l-[var(--accent-amber)] p-4 sm:p-5">
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <span className="font-hud text-sm font-bold uppercase tracking-wider text-[var(--accent-amber-strong)]">
                Platform {activePlatformOption.achievementNoun}
              </span>
              <span className="font-mono text-sm font-bold tabular-nums text-[var(--text-primary)]">
                {summary.platformAchDone}/{summary.platformAchTotal} ({summary.platformPercent}%)
              </span>
            </div>
            <AtbStaggerGauge
              value={summary.platformAchDone}
              max={summary.platformAchTotal}
              variant="stagger"
              size="lg"
              showScaleTags
              ariaLabel={`Platform ${activePlatformOption.achievementNoun}: ${summary.platformAchDone} of ${summary.platformAchTotal}`}
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
              <span className="font-mono tabular-nums">
                Base: {summary.baseAchDone}/{summary.baseAchTotal}
                {!isPs4Base && ` · INTERmission: ${summary.dlcAchDone}/${summary.dlcAchTotal}`}
              </span>
              <button
                type="button"
                onClick={() => onNavigateView('trophies')}
                className="mako-btn-ghost mako-touch inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold"
              >
                Open Trophies →
              </button>
            </div>
          </div>
        </div>

        {/* 6-Card Category Telemetry Matrix */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {/* 1. Story Steps */}
          <div className="mako-chamfer flex flex-col justify-between gap-2.5 p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-hud text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  <BusterSwordIcon className="h-4 w-4 text-[var(--accent-mako-strong)]" />
                  <span>Story Steps</span>
                </span>
                <span className="font-mono text-xs font-bold tabular-nums text-[var(--accent-mako-strong)]">
                  {summary.stepsDone}/{summary.stepsTotal}
                </span>
              </div>
              <AtbStaggerGauge
                value={summary.stepsDone}
                max={summary.stepsTotal}
                variant="atb"
                ariaLabel={`Story steps completed: ${summary.stepsDone} of ${summary.stepsTotal}`}
              />
              <p className="text-xs text-[var(--text-secondary)]">
                24 Base Campaign &amp; Hard postgame steps + 4 Episode INTERmission steps.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateView('walkthrough', activeChapterMeta.chapter)}
              className="mako-btn-ghost mako-touch inline-flex w-full items-center justify-between px-3 py-1.5 text-xs font-bold"
            >
              <span>Open Walkthrough</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* 2. Odd Jobs, Dresses & Resolutions */}
          <div className="mako-chamfer border-l-[var(--accent-amber)] flex flex-col justify-between gap-2.5 p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-hud text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  <BridalRibbonIcon className="h-4 w-4 text-[var(--accent-amber-strong)]" />
                  <span>Jobs, Dresses &amp; Ch. 14</span>
                </span>
                <span className="font-mono text-xs font-bold tabular-nums text-[var(--accent-amber-strong)]">
                  {branchDone}/{branchTotal}
                </span>
              </div>
              <AtbStaggerGauge
                value={branchDone}
                max={branchTotal}
                variant="stagger"
                ariaLabel={`Odd Jobs, Dresses and Resolutions: ${branchDone} of ${branchTotal}`}
              />
              <dl className="grid grid-cols-3 gap-1.5 pt-0.5 text-center font-mono text-[11px]">
                <div className="mako-inset px-1.5 py-1">
                  <dt className="text-[10px] text-[var(--text-muted)]">Odd Jobs</dt>
                  <dd className="font-bold tabular-nums text-[var(--text-primary)]">
                    {summary.jobsDone}/{summary.jobsTotal}
                  </dd>
                </div>
                <div className="mako-inset px-1.5 py-1">
                  <dt className="text-[10px] text-[var(--text-muted)]">Dresses</dt>
                  <dd className="font-bold tabular-nums text-[var(--text-primary)]">
                    {summary.dressesDone}/{summary.dressesTotal}
                  </dd>
                </div>
                <div className="mako-inset px-1.5 py-1">
                  <dt className="text-[10px] text-[var(--text-muted)]">Ch. 14</dt>
                  <dd className="font-bold tabular-nums text-[var(--text-primary)]">
                    {summary.resolutionsDone}/{summary.resolutionsTotal}
                  </dd>
                </div>
              </dl>
            </div>
            <button
              type="button"
              onClick={() => onNavigateView('branches')}
              className="mako-btn-ghost mako-touch inline-flex w-full items-center justify-between px-3 py-1.5 text-xs font-bold"
            >
              <span>Open Branches &amp; Jobs</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* 3. Discs, Battle Intel & Manuscripts */}
          <div className="mako-chamfer border-l-[var(--accent-cyan)] flex flex-col justify-between gap-2.5 p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-hud text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  <ChadleyPrismIcon className="h-4 w-4 text-[var(--accent-cyan-strong)]" />
                  <span>Discs, Intel &amp; Books</span>
                </span>
                <span className="font-mono text-xs font-bold tabular-nums text-[var(--accent-cyan-strong)]">
                  {collectibleDone}/{collectibleTotal}
                </span>
              </div>
              <AtbStaggerGauge
                value={collectibleDone}
                max={collectibleTotal}
                variant="cyan"
                ariaLabel={`Music Discs, Battle Intel and Manuscripts: ${collectibleDone} of ${collectibleTotal}`}
              />
              <dl className="grid grid-cols-3 gap-1.5 pt-0.5 text-center font-mono text-[11px]">
                <div className="mako-inset px-1.5 py-1">
                  <dt className="text-[10px] text-[var(--text-muted)]">Discs</dt>
                  <dd className="font-bold tabular-nums text-[var(--text-primary)]">
                    {summary.discsDone}/{summary.discsTotal}
                  </dd>
                </div>
                <div className="mako-inset px-1.5 py-1">
                  <dt className="text-[10px] text-[var(--text-muted)]">Intel</dt>
                  <dd className="font-bold tabular-nums text-[var(--text-primary)]">
                    {summary.intelDone}/{summary.intelTotal}
                  </dd>
                </div>
                <div className="mako-inset px-1.5 py-1">
                  <dt className="text-[10px] text-[var(--text-muted)]">Books</dt>
                  <dd className="font-bold tabular-nums text-[var(--text-primary)]">
                    {manuscriptBooksDone}/{manuscriptBooksTotal}
                  </dd>
                </div>
              </dl>
            </div>
            <button
              type="button"
              onClick={() => onNavigateView('collectibles')}
              className="mako-btn-ghost mako-touch inline-flex w-full items-center justify-between px-3 py-1.5 text-xs font-bold"
            >
              <span>Open Collectibles</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* 4. Combat Simulator & Colosseum */}
          <div className="mako-chamfer border-l-[var(--accent-cyan)] flex flex-col justify-between gap-2.5 p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-hud text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  <MateriaOrbIcon tone="summon" className="h-4 w-4" />
                  <span>Combat Sim &amp; Colosseum</span>
                </span>
                <span className="font-mono text-xs font-bold tabular-nums text-[var(--accent-cyan-strong)]">
                  {summary.simsDone}/{summary.simsTotal}
                </span>
              </div>
              <AtbStaggerGauge
                value={summary.simsDone}
                max={summary.simsTotal}
                variant="cyan"
                ariaLabel={`Combat Simulator and Colosseum bouts: ${summary.simsDone} of ${summary.simsTotal}`}
              />
              <p className="text-xs text-[var(--text-secondary)]">
                11 Corneo Colosseum bouts + {isPs4Base ? '14 Base' : '15 Base/Intergrade + 3 DLC'}{' '}
                Shinra Combat Simulator challenges.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateView('collectibles', undefined, 'sim-01')}
              className="mako-btn-ghost mako-touch inline-flex w-full items-center justify-between px-3 py-1.5 text-xs font-bold"
            >
              <span>Open Combat Bouts</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* 5. Enemy Intel Bestiary & Base Weapons */}
          <div className="mako-chamfer flex flex-col justify-between gap-2.5 p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-hud text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  <AssessReticleIcon className="h-4 w-4 text-[var(--accent-mako-strong)]" />
                  <span>Enemy Intel &amp; Weapons</span>
                </span>
                <span className="font-mono text-xs font-bold tabular-nums text-[var(--accent-mako-strong)]">
                  {bestiaryDone}/{bestiaryTotal}
                </span>
              </div>
              <AtbStaggerGauge
                value={bestiaryDone + summary.weaponsDone}
                max={bestiaryTotal + summary.weaponsTotal}
                variant="atb"
                ariaLabel={`Enemy Intel and Base Weapons: ${bestiaryDone + summary.weaponsDone} of ${bestiaryTotal + summary.weaponsTotal}`}
              />
              <dl className="grid grid-cols-2 gap-1.5 pt-0.5 text-center font-mono text-[11px]">
                <div className="mako-inset px-1.5 py-1">
                  <dt className="text-[10px] text-[var(--text-muted)]">
                    Bestiary ({isPs4Base ? 'Base' : 'Base+DLC'})
                  </dt>
                  <dd className="font-bold tabular-nums text-[var(--text-primary)]">
                    {summary.baseBestiaryDone}/{summary.baseBestiaryTotal}
                    {!isPs4Base && ` + ${summary.dlcBestiaryDone}/${summary.dlcBestiaryTotal}`}
                  </dd>
                </div>
                <div className="mako-inset px-1.5 py-1">
                  <dt className="text-[10px] text-[var(--text-muted)]">Base Weapons</dt>
                  <dd className="font-bold tabular-nums text-[var(--text-primary)]">
                    {summary.weaponsDone}/{summary.weaponsTotal}
                  </dd>
                </div>
              </dl>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => onNavigateView('bestiary')}
                className="mako-btn-ghost mako-touch inline-flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-bold"
              >
                <span>Bestiary</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateView('arsenal')}
                className="mako-btn-ghost mako-touch inline-flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-bold"
              >
                <span>Arsenal</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* 6. INTERmission Flyers & Fort Condor */}
          <div className="mako-chamfer border-l-[var(--accent-violet)] flex flex-col justify-between gap-2.5 p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-hud text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  <MateriaOrbIcon tone="complete" className="h-4 w-4" />
                  <span>INTERmission Side Ops</span>
                </span>
                <span className="font-mono text-xs font-bold tabular-nums text-[var(--accent-violet-strong)]">
                  {intermissionActivitiesDone}/{intermissionActivitiesTotal}
                </span>
              </div>
              <AtbStaggerGauge
                value={intermissionActivitiesDone}
                max={intermissionActivitiesTotal}
                variant="violet"
                ariaLabel={`INTERmission Flyers and Fort Condor: ${intermissionActivitiesDone} of ${intermissionActivitiesTotal}`}
              />
              <dl className="grid grid-cols-2 gap-1.5 pt-0.5 text-center font-mono text-[11px]">
                <div className="mako-inset px-1.5 py-1">
                  <dt className="text-[10px] text-[var(--text-muted)]">Turtle Flyers</dt>
                  <dd className="font-bold tabular-nums text-[var(--text-primary)]">
                    {summary.flyersDone}/{summary.flyersTotal}
                  </dd>
                </div>
                <div className="mako-inset px-1.5 py-1">
                  <dt className="text-[10px] text-[var(--text-muted)]">Fort Condor</dt>
                  <dd className="font-bold tabular-nums text-[var(--text-primary)]">
                    {summary.fortCondorDone}/{summary.fortCondorTotal}
                  </dd>
                </div>
              </dl>
            </div>
            <button
              type="button"
              onClick={() => onNavigateView('branches', 19, 'intermission-activities')}
              className="mako-btn-ghost mako-touch inline-flex w-full items-center justify-between px-3 py-1.5 text-xs font-bold"
            >
              <span>{isPs4Base ? 'View DLC Guide (Intergrade)' : 'Open Flyers & Fort Condor'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Critical Watchpoints Panel */}
      <section className="mako-plate p-4 sm:p-5" aria-labelledby="hub-watchpoints-heading">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h2
              id="hub-watchpoints-heading"
              className="inline-flex items-center gap-2 font-hud text-lg font-bold uppercase tracking-wider text-[var(--text-primary)]"
            >
              <ShieldAlert
                className="h-5 w-5 text-[var(--accent-crimson-strong)]"
                aria-hidden="true"
              />
              <span>Critical Cutoffs &amp; Tactical Watchpoints</span>
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Confirm these 8 verified progression traps before locking a chapter or toggling 2026
              assists.
            </p>
          </div>
          <span
            className={`rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold tabular-nums ${
              reviewedCount === CRITICAL_WATCHPOINTS.length
                ? 'mako-badge-teal'
                : 'mako-badge-amber'
            }`}
          >
            {reviewedCount} / {CRITICAL_WATCHPOINTS.length} Reviewed
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {CRITICAL_WATCHPOINTS.map((wp) => {
            const reviewed = reviewedWatchpoints.includes(wp.id);
            const isCritical = wp.severity === 'critical';
            return (
              <article
                key={wp.id}
                className={`flex flex-col justify-between gap-3 p-3.5 ${
                  reviewed
                    ? 'mako-inset'
                    : isCritical
                      ? 'mako-callout-crimson'
                      : 'mako-callout-amber'
                }`}
              >
                <div className="flex items-start gap-2">
                  <MakoCheckbox
                    checked={reviewed}
                    onChange={() => toggleReviewedWatchpoint(wp.id)}
                    ariaLabel={`Mark watchpoint reviewed: ${wp.title}`}
                  />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          isCritical ? 'mako-badge-crimson' : 'mako-badge-amber'
                        }`}
                      >
                        {isCritical ? 'Critical' : 'Warning'}
                      </span>
                      <span className="mako-badge-muted rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold">
                        {wp.chapterLabel}
                      </span>
                      {wp.recoveryStatus && <RecoveryBadge status={wp.recoveryStatus} compact />}
                      {reviewed && (
                        <span className="mako-badge-teal inline-flex items-center gap-1 rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          <span>Reviewed</span>
                        </span>
                      )}
                    </div>

                    <h3 className="font-hud text-sm font-bold leading-snug text-[var(--text-primary)]">
                      <SpoilerText text={wp.title} spoilerSafe={spoilerSafe} />
                    </h3>

                    <p className="text-[11px] font-semibold text-[var(--accent-amber-strong)]">
                      <AlertTriangle className="mr-1 inline h-3 w-3" aria-hidden="true" />
                      Cutoff: {wp.cutoff}
                    </p>

                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      <SpoilerText text={wp.summary} spoilerSafe={spoilerSafe} />
                    </p>

                    <p className="text-xs font-medium leading-relaxed text-[var(--text-primary)]">
                      <span className="font-bold text-[var(--accent-mako-strong)]">Action: </span>
                      <SpoilerText text={wp.action} spoilerSafe={spoilerSafe} />
                    </p>
                  </div>
                </div>

                <div className="flex justify-end pl-12">
                  <button
                    type="button"
                    onClick={() =>
                      onNavigateView(wp.targetView, wp.targetChapter, wp.targetAnchorId)
                    }
                    className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
                  >
                    <span>Jump to Step</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Bespoke Chapter Select & Dress Lock-In Schematic */}
      <section className="mako-plate p-4 sm:p-5" aria-labelledby="hub-schematic-heading">
        <div className="mb-3 space-y-1">
          <h2
            id="hub-schematic-heading"
            className="font-hud text-lg font-bold uppercase tracking-wider text-[var(--text-primary)]"
          >
            Chapter Select Persistence &amp; Dress Lock-In Schematic
          </h2>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Inventory items, materia, Music Discs, Battle Intel, and Hard Mode Manuscripts save
            immediately when obtained. Narrative branch flags—Tifa’s Ch. 3 dress, Aerith’s Ch. 8
            dress, Cloud’s Ch. 9 Sam/Madam M route, and the Ch. 10 wake-first tiebreaker—only
            commit when you complete the entire source chapter.
          </p>
        </div>
        <ChapterSelectAndDressSvg />
      </section>

      {/* 20-Chapter Sector Matrix Grid */}
      <section className="mako-plate p-4 sm:p-5" aria-labelledby="hub-chapters-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h2
              id="hub-chapters-heading"
              className="font-hud text-lg font-bold uppercase tracking-wider text-[var(--text-primary)]"
            >
              20-Chapter Sector Matrix
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Select any chapter plate to open its step-by-step walkthrough and inline enemy, job,
              collectible, and Hard Mode dossiers.
            </p>
          </div>
          <span className="mako-badge-teal rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold">
            Active: {activeChapterMeta.displayNumber}
          </span>
        </div>

        {/* Base Campaign Ch. 1–18 */}
        <div className="space-y-3">
          <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[var(--accent-mako-strong)]">
            Base Campaign — Chapters 1–18
          </h3>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {BASE_CHAPTERS.map((ch) => {
              const isCurrent = activeChapter === ch.chapter;
              const safeName = safeTitle(ch.title, ch.spoilerSafeTitle, spoilerSafe);
              return (
                <button
                  key={ch.chapter}
                  type="button"
                  aria-current={isCurrent ? 'true' : undefined}
                  aria-label={`Open ${ch.displayNumber}: ${safeName}`}
                  onClick={() => onNavigateView('walkthrough', ch.chapter)}
                  className={`mako-touch flex flex-col items-start justify-between gap-2 p-3 text-left transition-colors ${
                    isCurrent ? 'mako-btn-active' : 'mako-btn-ghost'
                  }`}
                >
                  <div className="w-full space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold uppercase text-[var(--accent-mako-strong)]">
                        {ch.displayNumber}
                      </span>
                      <div className="flex flex-wrap gap-1 font-mono text-[10px]">
                        {ch.oddJobsCount > 0 && (
                          <span className="mako-badge-amber rounded-[2px] px-1.5 py-0.5 font-bold">
                            {ch.oddJobsCount} Jobs
                          </span>
                        )}
                        {ch.musicDiscsCount > 0 && (
                          <span className="mako-badge-cyan rounded-[2px] px-1.5 py-0.5 font-bold">
                            {ch.musicDiscsCount} Discs
                          </span>
                        )}
                        {ch.manuscriptsCount > 0 && (
                          <span className="mako-badge-muted rounded-[2px] px-1.5 py-0.5 font-bold">
                            {ch.manuscriptsCount} MS
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="font-hud text-sm font-bold leading-snug text-[var(--text-primary)]">
                      <SpoilerText
                        safeText={ch.spoilerSafeTitle ?? ch.title}
                        realText={ch.title}
                        spoilerSafe={spoilerSafe}
                      />
                    </p>
                  </div>
                  <p className="line-clamp-2 text-[11px] leading-snug text-[var(--text-muted)]">
                    <span className="font-semibold text-[var(--text-secondary)]">Bosses: </span>
                    <SpoilerText
                      safeText={ch.spoilerSafeBosses ?? ch.keyBosses}
                      realText={ch.keyBosses}
                      spoilerSafe={spoilerSafe}
                    />
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Episode INTERmission DLC Ch. 1–2 */}
        <div className="mt-5 space-y-3 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[var(--accent-violet-strong)]">
              Episode INTERmission — DLC Chapters 1–2 (Yuffie &amp; Sonon)
            </h3>
            {isPs4Base && (
              <span className="mako-badge-violet rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold">
                Intergrade Exclusive (PS5 / PC / Xbox / Switch 2)
              </span>
            )}
          </div>

          <div className="grid gap-2.5 md:grid-cols-2">
            {INTERMISSION_CHAPTERS.map((ch) => {
              const isCurrent = activeChapter === ch.chapter;
              const safeName = safeTitle(ch.title, ch.spoilerSafeTitle, spoilerSafe);
              return (
                <button
                  key={ch.chapter}
                  type="button"
                  aria-current={isCurrent ? 'true' : undefined}
                  aria-label={`Open ${ch.displayNumber}: ${safeName}`}
                  onClick={() => onNavigateView('walkthrough', ch.chapter)}
                  className={`mako-touch flex flex-col items-start justify-between gap-2 p-3.5 text-left transition-colors ${
                    isCurrent ? 'mako-btn-active' : 'mako-btn-ghost'
                  }`}
                >
                  <div className="w-full space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="mako-badge-violet rounded-[2px] px-2 py-0.5 font-mono text-xs font-bold">
                        {ch.displayNumber}
                      </span>
                      <span className="mako-badge-muted rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold">
                        {ch.manuscriptsCount} Hard Books
                      </span>
                    </div>
                    <p className="font-hud text-base font-bold leading-snug text-[var(--text-primary)]">
                      <SpoilerText
                        safeText={ch.spoilerSafeTitle ?? ch.title}
                        realText={ch.title}
                        spoilerSafe={spoilerSafe}
                      />
                    </p>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      <SpoilerText text={ch.summary} spoilerSafe={spoilerSafe} />
                    </p>
                  </div>
                  <p className="text-[11px] leading-snug text-[var(--text-muted)]">
                    <span className="font-semibold text-[var(--text-secondary)]">Key Bosses: </span>
                    <SpoilerText
                      safeText={ch.spoilerSafeBosses ?? ch.keyBosses}
                      realText={ch.keyBosses}
                      spoilerSafe={spoilerSafe}
                    />
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Command Hub Tactical Scratchpad */}
      <ScratchpadBox noteKey="hub-notes" label="Midgar Campaign Scratchpad" />
    </div>
  );
}
