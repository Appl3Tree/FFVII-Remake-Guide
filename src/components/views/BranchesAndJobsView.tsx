import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Briefcase,
  Calculator,
  CheckCircle2,
  Crown,
  EyeOff,
  Gamepad2,
  GitBranch,
  Heart,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import {
  BASE_AND_DLC_MINIGAMES,
  BRIDAL_DRESSES,
  CH14_RESOLUTIONS,
  FORT_CONDOR_OPPONENTS,
  HAPPY_TURTLE_FLYERS,
  ODD_JOBS,
  SAM_MADAM_M_DECISIONS,
  SAM_MADAM_M_RECIPES,
} from '../../data/branchesAndJobs';
import { getProgressSummary } from '../../data/progressIds';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { ALL_SCOPES } from '../../lib/storage';
import type {
  BridalDressEntry,
  GuideScopeTag,
  OddJobEntry,
  SamMadamMDecision,
} from '../../types/guide';
import { SamMadamMDressMatrixSvg } from '../svg/SamMadamMDressMatrixSvg';
import { AtbStaggerGauge } from '../ui/AtbStaggerGauge';
import { MakoCheckbox } from '../ui/MakoCheckbox';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerText } from '../ui/SpoilerText';
import { ScopeFilterBar } from '../ui/scopeFilter';
import { matchesScope } from '../ui/scopeUtils';
import {
  handleTabListKeyDown,
  scheduleAnchorFocus,
  type NavigationRequest,
} from '../ui/tabListNav';
import { OddJobDossierBody } from './entryBodies';

type BranchTabId = 'dresses' | 'jobs' | 'intermission' | 'minigames';
type DecisionChoice = 'sam' | 'neutral' | 'madam';
type JobChapterFilter = 'all' | 3 | 8 | 9 | 14;
type FortCondorFilter = 'All' | 'Normal' | 'Hard';
type MinigameCampaignFilter = 'All' | 'Base' | 'INTERmission';

const TAB_PREFIX = 'branches';
const BRANCH_TAB_IDS: readonly BranchTabId[] = ['dresses', 'jobs', 'intermission', 'minigames'];

const DRESS_CHARACTERS: readonly {
  character: BridalDressEntry['character'];
  chapterLabel: string;
  ruleSummary: string;
}[] = [
  {
    character: 'Tifa',
    chapterLabel: 'Ch. 3 Lock-In',
    ruleSummary: 'Finish all 6 Ch. 3 Odd Jobs to unlock Alone at Last, choose an outfit, then finish Ch. 3.',
  },
  {
    character: 'Aerith',
    chapterLabel: 'Ch. 8 Lock-In',
    ruleSummary: 'Finish Ch. 8 with 0–2, 3–5, or all 6 Odd Jobs completed to lock in her Ch. 9 gown.',
  },
  {
    character: 'Cloud',
    chapterLabel: 'Ch. 9 Lock-In',
    ruleSummary: 'Complete 0 Ch. 9 jobs, all 3 Chocobo Sam jobs, or all 3 Madam M jobs.',
  },
];

const DRESSES_BY_CHARACTER: Readonly<
  Record<BridalDressEntry['character'], readonly BridalDressEntry[]>
> = {
  Tifa: BRIDAL_DRESSES.filter((d) => d.character === 'Tifa'),
  Aerith: BRIDAL_DRESSES.filter((d) => d.character === 'Aerith'),
  Cloud: BRIDAL_DRESSES.filter((d) => d.character === 'Cloud'),
};

const JOB_CHAPTER_PILLS: readonly { id: JobChapterFilter; label: string }[] = [
  { id: 'all', label: 'All (26)' },
  { id: 3, label: 'Ch. 3 (6)' },
  { id: 8, label: 'Ch. 8 (6)' },
  { id: 9, label: 'Ch. 9 (5)' },
  { id: 14, label: 'Ch. 14 (9)' },
];

function createBaselineDecisions(): Record<string, DecisionChoice> {
  const baseline: Record<string, DecisionChoice> = {};
  for (const dec of SAM_MADAM_M_DECISIONS) {
    if (dec.id === 'dec-05') {
      // Poor Man's Course (0) is the neutral baseline; Standard Course leans Madam M (-1).
      baseline[dec.id] = 'sam';
    } else if (dec.neutralOption) {
      baseline[dec.id] = 'neutral';
    } else {
      baseline[dec.id] = 'madam';
    }
  }
  return baseline;
}

function createRecipeDecisions(route: 'Chocobo Sam' | 'Madam M'): Record<string, DecisionChoice> {
  const choice: DecisionChoice = route === 'Chocobo Sam' ? 'sam' : 'madam';
  const next: Record<string, DecisionChoice> = {};
  for (const dec of SAM_MADAM_M_DECISIONS) {
    next[dec.id] = choice;
  }
  return next;
}

function getDecisionDelta(decision: SamMadamMDecision, choice: DecisionChoice): number {
  if (choice === 'sam') return decision.samOption.delta;
  if (choice === 'neutral' && decision.neutralOption) return decision.neutralOption.delta;
  return decision.madamOption.delta;
}

function formatSignedDelta(value: number): string {
  if (value > 0) return `+${value}`;
  return `${value}`;
}

function getDeltaBadgeClass(delta: number): string {
  if (delta > 0) return 'mako-badge-amber';
  if (delta < 0) return 'mako-badge-violet';
  return 'mako-badge-muted';
}

function getJobScopes(job: OddJobEntry): GuideScopeTag[] {
  const tags: GuideScopeTag[] = ['base-story'];
  if (job.chapter === 3 || job.chapter === 8 || job.chapter === 9) {
    tags.push('branch-choice');
  }
  if (job.hardModeManuscript) {
    tags.push('hard-mode');
  }
  if (job.branch === 'Chocobo Sam' || job.branch === 'Madam M') {
    tags.push('chapter-missable');
  }
  if (job.id === 'job-15' || job.id === 'job-17' || job.id === 'job-21') {
    tags.push('sim-superboss');
  }
  return tags;
}

function resolveBranchTabForAnchor(anchorId: string): BranchTabId {
  if (
    anchorId === 'bridal-dresses' ||
    anchorId === 'sam-madam-m' ||
    anchorId.startsWith('dress-') ||
    anchorId.startsWith('res-') ||
    anchorId.startsWith('dec-')
  ) {
    return 'dresses';
  }
  if (anchorId.startsWith('job-')) return 'jobs';
  if (
    anchorId === 'intermission-activities' ||
    anchorId.startsWith('flyer-') ||
    anchorId.startsWith('fc-')
  ) {
    return 'intermission';
  }
  if (anchorId.startsWith('mg-') || anchorId.startsWith('mini-')) return 'minigames';
  return 'dresses';
}

export function BranchesAndJobsView({
  pendingNav,
  onConsumeNav,
}: {
  pendingNav: NavigationRequest | null;
  onConsumeNav: () => void;
}) {
  const {
    state,
    isChecked,
    toggleChecked,
    setHideCompleted,
    toggleScope,
    updatePreferences,
  } = useGuideProgress();
  const { spoilerSafe, hideCompleted, activeScopes, platform } = state.preferences;

  const [activeTab, setActiveTab] = useState<BranchTabId>('dresses');
  const [decisions, setDecisions] = useState<Record<string, DecisionChoice>>(
    createBaselineDecisions,
  );
  const [jobChapterFilter, setJobChapterFilter] = useState<JobChapterFilter>('all');
  const [jobQuery, setJobQuery] = useState('');
  const [fcDifficultyFilter, setFcDifficultyFilter] = useState<FortCondorFilter>('All');
  const [minigameCampaignFilter, setMinigameCampaignFilter] =
    useState<MinigameCampaignFilter>('All');
  const [forcedVisibleId, setForcedVisibleId] = useState<string | null>(null);

  const jobSearchId = useId();

  const summary = useMemo(
    () => getProgressSummary(state.checked, platform),
    [state.checked, platform],
  );

  const handleResetScopes = useCallback(() => {
    updatePreferences({ activeScopes: [...ALL_SCOPES] });
  }, [updatePreferences]);

  useEffect(() => {
    if (!pendingNav || pendingNav.view !== 'branches') return;
    if (!pendingNav.anchorId) {
      onConsumeNav();
      return;
    }

    const anchorId = pendingNav.anchorId;
    const targetTab = resolveBranchTabForAnchor(anchorId);
    setActiveTab(targetTab);
    setJobChapterFilter('all');
    setJobQuery('');
    setFcDifficultyFilter('All');
    setMinigameCampaignFilter('All');
    setForcedVisibleId(anchorId);

    if (targetTab === 'jobs') {
      const targetJob = ODD_JOBS.find((j) => j.id === anchorId);
      if (targetJob && !matchesScope(getJobScopes(targetJob), activeScopes)) {
        updatePreferences({ activeScopes: [...ALL_SCOPES] });
      }
    }

    return scheduleAnchorFocus(anchorId, onConsumeNav);
  }, [pendingNav, onConsumeNav, activeScopes, updatePreferences]);

  const calculatorTotal = useMemo(() => {
    let total = 0;
    for (const dec of SAM_MADAM_M_DECISIONS) {
      const choice = decisions[dec.id] ?? 'madam';
      total += getDecisionDelta(dec, choice);
    }
    return total;
  }, [decisions]);

  const isSamRoute = calculatorTotal > 0;

  const checkedFilter = hideCompleted ? state.checked : null;

  const matchingJobs = useMemo(() => {
    const q = jobQuery.trim().toLowerCase();
    return ODD_JOBS.filter((job) => {
      if (jobChapterFilter !== 'all' && job.chapter !== jobChapterFilter) return false;
      if (!matchesScope(getJobScopes(job), activeScopes)) return false;
      if (!q) return true;
      const hay = [
        `#${job.number}`,
        `ch ${job.chapter}`,
        `chapter ${job.chapter}`,
        job.name,
        job.client,
        job.location,
        job.objective,
        job.reward,
        job.branch ?? '',
        job.hardModeManuscript ?? '',
        job.notes ?? '',
        (job.routeSteps ?? []).join(' '),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [jobChapterFilter, jobQuery, activeScopes]);

  const filteredJobs = useMemo(
    () =>
      checkedFilter
        ? matchingJobs.filter((job) => job.id === forcedVisibleId || !checkedFilter[job.id])
        : matchingJobs,
    [matchingJobs, checkedFilter, forcedVisibleId],
  );

  const visibleFlyers = useMemo(
    () =>
      checkedFilter
        ? HAPPY_TURTLE_FLYERS.filter(
            (flyer) => flyer.id === forcedVisibleId || !checkedFilter[flyer.id],
          )
        : HAPPY_TURTLE_FLYERS,
    [checkedFilter, forcedVisibleId],
  );

  const visibleFortCondor = useMemo(
    () =>
      FORT_CONDOR_OPPONENTS.filter((fc) => {
        if (fcDifficultyFilter !== 'All' && fc.difficulty !== fcDifficultyFilter) return false;
        if (checkedFilter && fc.id !== forcedVisibleId && checkedFilter[fc.id]) return false;
        return true;
      }),
    [fcDifficultyFilter, checkedFilter, forcedVisibleId],
  );

  const visibleMinigames = useMemo(
    () =>
      minigameCampaignFilter === 'All'
        ? BASE_AND_DLC_MINIGAMES
        : BASE_AND_DLC_MINIGAMES.filter((mg) => mg.campaign === minigameCampaignFilter),
    [minigameCampaignFilter],
  );

  const tabMeta: readonly {
    id: BranchTabId;
    label: string;
    badge: string;
  }[] = [
    {
      id: 'dresses',
      label: 'Ch. 9 Calculator, 9 Dresses & Ch. 14',
      badge: `${summary.dressesDone + summary.resolutionsDone}/12`,
    },
    {
      id: 'jobs',
      label: 'All 26 Base Odd Jobs',
      badge: `${summary.jobsDone}/${summary.jobsTotal}`,
    },
    {
      id: 'intermission',
      label: 'INTERmission: Flyers & Fort Condor',
      badge: `${summary.flyersDone + summary.fortCondorDone}/20`,
    },
    {
      id: 'minigames',
      label: '9 Minigames',
      badge: `${BASE_AND_DLC_MINIGAMES.length}`,
    },
  ];

  const intermissionDone = summary.flyersDone + summary.fortCondorDone;
  const intermissionTotal = summary.flyersTotal + summary.fortCondorTotal;

  return (
    <div className="space-y-5">
      {/* Header & Tactical KPI Strip */}
      <header className="mako-plate mako-hud-rule p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--accent-mako-strong)]">
              <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sector 2 · Branch Routes, Side Quests &amp; Challenges</span>
            </p>
            <h1 className="font-hud text-2xl font-bold uppercase tracking-wide text-[var(--text-primary)] sm:text-3xl">
              Branches, Bridal Dresses, Odd Jobs &amp; Minigames
            </h1>
            <p className="max-w-3xl text-sm text-[var(--text-secondary)]">
              Calculate your exact Chapter 9 Chocobo Sam vs. Madam M point score, track all 9
              Bridal Dresses, 3 Chapter 14 Resolutions, 26 Base Odd Jobs, 6 Happy Turtle Flyers,
              14 Fort Condor matches, and 9 Base &amp; INTERmission minigames.
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="mako-inset space-y-1.5 p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">Bridal Dresses</span>
              <span className="font-mono font-bold text-[var(--accent-mako-strong)]">
                {summary.dressesDone}/{summary.dressesTotal}
              </span>
            </div>
            <AtbStaggerGauge
              value={summary.dressesDone}
              max={summary.dressesTotal}
              variant="atb"
              ariaLabel="Bridal Dresses progress"
            />
          </div>

          <div className="mako-inset space-y-1.5 p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">Ch. 14 Resolutions</span>
              <span className="font-mono font-bold text-[var(--accent-cyan-strong)]">
                {summary.resolutionsDone}/{summary.resolutionsTotal}
              </span>
            </div>
            <AtbStaggerGauge
              value={summary.resolutionsDone}
              max={summary.resolutionsTotal}
              variant="cyan"
              ariaLabel="Chapter 14 Resolutions progress"
            />
          </div>

          <div className="mako-inset space-y-1.5 p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">Base Odd Jobs</span>
              <span className="font-mono font-bold text-[var(--accent-amber-strong)]">
                {summary.jobsDone}/{summary.jobsTotal}
              </span>
            </div>
            <AtbStaggerGauge
              value={summary.jobsDone}
              max={summary.jobsTotal}
              variant="stagger"
              ariaLabel="Base Odd Jobs progress"
            />
          </div>

          <div className="mako-inset space-y-1.5 p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">
                INTERmission Side Tasks
              </span>
              <span className="font-mono font-bold text-[var(--accent-violet-strong)]">
                {intermissionDone}/{intermissionTotal}
              </span>
            </div>
            <AtbStaggerGauge
              value={intermissionDone}
              max={intermissionTotal}
              variant="violet"
              ariaLabel="INTERmission Flyers and Fort Condor progress"
            />
          </div>
        </div>
      </header>

      {/* Sub-Tab Bar */}
      <div
        role="tablist"
        aria-label="Branches and Odd Jobs sections"
        onKeyDown={(e) =>
          handleTabListKeyDown(e, BRANCH_TAB_IDS, activeTab, setActiveTab, TAB_PREFIX)
        }
        className="mako-plate flex flex-wrap gap-1.5 p-2"
      >
        {tabMeta.map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`${TAB_PREFIX}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={selected ? `${TAB_PREFIX}-panel-${tab.id}` : undefined}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              className={`mako-touch inline-flex flex-1 items-center justify-center gap-2 px-3 py-2 text-xs font-bold sm:flex-none ${
                selected ? 'mako-btn-active' : 'mako-btn-ghost'
              }`}
            >
              <span>{tab.label}</span>
              <span className="mako-badge-muted rounded-[2px] px-1.5 py-0.5 font-mono text-[11px]">
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Dresses, Sam/Madam M Calculator & Ch. 14 Resolutions */}
      {activeTab === 'dresses' && (
        <div
          id={`${TAB_PREFIX}-panel-dresses`}
          role="tabpanel"
          aria-labelledby={`${TAB_PREFIX}-tab-dresses`}
          className="space-y-5"
        >
          {/* Visual Matrix */}
          <section className="mako-plate p-3.5 sm:p-4">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-2 font-hud text-base font-bold uppercase tracking-wider text-[var(--accent-mako-strong)]">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Bridal Dress, Ch. 9 Score &amp; Ch. 14 Resolution Schematic</span>
              </h2>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Scroll horizontally on narrow screens
              </span>
            </div>
            <SamMadamMDressMatrixSvg />
          </section>

          {/* Interactive Live Ch. 9 Point Calculator */}
          <section id="sam-madam-m" tabIndex={-1} className="mako-plate space-y-4 p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="inline-flex items-center gap-2 font-hud text-lg font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  <Calculator
                    className="h-5 w-5 text-[var(--accent-amber-strong)]"
                    aria-hidden="true"
                  />
                  <span>Interactive Ch. 9 Chocobo Sam vs. Madam M Point Calculator</span>
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Signed scoring: positive totals lock in Chocobo Sam (Odd Jobs #14–#15); negative
                  totals lock in Madam M (Odd Jobs #16–#17).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setDecisions(createRecipeDecisions('Chocobo Sam'))}
                  className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[var(--accent-amber-strong)]"
                >
                  <span>Guaranteed Sam Recipe</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDecisions(createRecipeDecisions('Madam M'))}
                  className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[var(--accent-violet-strong)]"
                >
                  <span>Guaranteed Madam M Recipe</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDecisions(createBaselineDecisions())}
                  className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Live Verdict Banner */}
            <div
              aria-live="polite"
              className={`p-3.5 sm:p-4 ${
                isSamRoute ? 'mako-callout-amber' : 'mako-callout-violet'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-[2px] px-2.5 py-0.5 font-mono text-sm font-bold ${
                        isSamRoute ? 'mako-badge-amber' : 'mako-badge-violet'
                      }`}
                    >
                      Score: {formatSignedDelta(calculatorTotal)}
                    </span>
                    <span className="font-hud text-lg font-bold text-[var(--text-primary)]">
                      {isSamRoute
                        ? 'Chocobo Sam Route Locked (Odd Jobs #14–#15)'
                        : 'Madam M Route Locked (Odd Jobs #16–#17)'}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-primary)]">
                    {isSamRoute
                      ? 'Exclusive Jobs: #14 The Party Never Stops & #15 A Dynamite Body · Unlocks Cloud Blue & Black Corset Dress, The Johnny Experience, and Hard Mode Manuscript The Art of Swordplay Vol. X.'
                      : 'Exclusive Jobs: #16 The Price of Thievery & #17 Shears’ Counterattack · Unlocks Cloud Lavender & Black Dress and Hard Mode Manuscripts The Art of Swordplay Vol. VIII & Vol. IX.'}
                  </p>
                </div>
                <p className="mako-inset px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-secondary)]">
                  Tie impossible: coin flip always adds +1.5 or +0.5
                </p>
              </div>
            </div>

            {/* 7 Decision Rows */}
            <div className="space-y-2.5">
              {SAM_MADAM_M_DECISIONS.map((dec) => {
                const selected = decisions[dec.id] ?? 'madam';
                const activeDelta = getDecisionDelta(dec, selected);

                const options: {
                  key: DecisionChoice;
                  label: string;
                  delta: number;
                }[] = [
                  { key: 'sam', label: dec.samOption.label, delta: dec.samOption.delta },
                  ...(dec.neutralOption
                    ? [
                        {
                          key: 'neutral' as const,
                          label: dec.neutralOption.label,
                          delta: dec.neutralOption.delta,
                        },
                      ]
                    : []),
                  { key: 'madam', label: dec.madamOption.label, delta: dec.madamOption.delta },
                ];

                return (
                  <div
                    key={dec.id}
                    id={dec.id}
                    tabIndex={-1}
                    className="mako-inset space-y-2 p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[var(--text-primary)] sm:text-sm">
                        {dec.prompt}
                      </p>
                      <span
                        className={`rounded-[2px] px-2 py-0.5 font-mono text-xs font-bold ${getDeltaBadgeClass(activeDelta)}`}
                      >
                        Current: {formatSignedDelta(activeDelta)}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {options.map((opt) => {
                        const isSelected = selected === opt.key;
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() =>
                              setDecisions((prev) => ({
                                ...prev,
                                [dec.id]: opt.key,
                              }))
                            }
                            className={`mako-touch inline-flex items-center gap-2 px-3 py-2 text-left text-xs font-semibold ${
                              isSelected ? 'mako-btn-active' : 'mako-btn-ghost'
                            }`}
                          >
                            <span>{opt.label}</span>
                            <span
                              className={`rounded-[2px] px-1.5 py-0.5 font-mono text-[11px] font-bold ${getDeltaBadgeClass(opt.delta)}`}
                            >
                              {formatSignedDelta(opt.delta)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Verified Recipes Reference */}
            <div className="grid gap-3 md:grid-cols-2">
              {SAM_MADAM_M_RECIPES.map((recipe) => {
                const isSam = recipe.route === 'Chocobo Sam';
                return (
                  <article
                    key={recipe.route}
                    className={`space-y-2 p-3.5 ${
                      isSam ? 'mako-callout-amber' : 'mako-callout-violet'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-hud text-base font-bold text-[var(--text-primary)]">
                          {recipe.route} Guaranteed Recipe
                        </h3>
                        <p className="font-mono text-xs font-bold text-[var(--text-secondary)]">
                          {recipe.totalScore}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDecisions(createRecipeDecisions(recipe.route))}
                        className="mako-btn-ghost mako-touch px-3 py-1.5 text-xs font-bold"
                      >
                        Apply Recipe
                      </button>
                    </div>
                    <ol className="list-decimal space-y-1 pl-5 text-xs text-[var(--text-primary)]">
                      {recipe.steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      Exclusive Jobs: {recipe.exclusiveJobs.join(' · ')}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">{recipe.notes}</p>
                  </article>
                );
              })}
            </div>
          </section>

          {/* 9 Bridal Dresses Checklist */}
          <section id="bridal-dresses" tabIndex={-1} className="mako-plate space-y-4 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="inline-flex items-center gap-2 font-hud text-lg font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  <Crown className="h-5 w-5 text-[var(--accent-mako-strong)]" aria-hidden="true" />
                  <span>9 Bridal Dresses Checklist (Dressed to the Nines)</span>
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Track every Tifa, Aerith, and Cloud outfit across three Chapter 9 lock-in passes.
                </p>
              </div>
              <span className="mako-badge-teal rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold">
                {summary.dressesDone} / {summary.dressesTotal} Seen in Ch. 9
              </span>
            </div>

            <div className="mako-callout-amber flex items-start gap-2.5 p-3 text-xs text-[var(--text-primary)]">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-amber-strong)]"
                aria-hidden="true"
              />
              <p className="leading-relaxed">
                <span className="font-bold">Full-Chapter-Clear Lock-In Rule:</span> You MUST finish
                all of Chapter 3 (for Tifa) and all of Chapter 8 (for Aerith) before jumping to
                Chapter 9 via Chapter Select. Quitting mid-chapter reverts your outfit state. Note
                that PS4 labels Tifa’s default blue dress <span className="font-semibold">Mature</span>{' '}
                while Intergrade labels the exact same choice{' '}
                <span className="font-semibold">Refined</span>.
              </p>
            </div>

            <div className="space-y-4">
              {DRESS_CHARACTERS.map((group) => {
                const dresses = DRESSES_BY_CHARACTER[group.character];
                const doneCount = dresses.filter((d) => isChecked(d.id)).length;
                return (
                  <div key={group.character} className="mako-inset space-y-2.5 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
                      <div>
                        <h3 className="font-hud text-base font-bold text-[var(--text-primary)]">
                          {group.character}’s Bridal Dresses{' '}
                          <span className="ml-1 font-mono text-xs font-semibold text-[var(--accent-cyan-strong)]">
                            ({group.chapterLabel})
                          </span>
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)]">{group.ruleSummary}</p>
                      </div>
                      <span className="mako-badge-teal rounded-[2px] px-2 py-0.5 font-mono text-xs font-bold">
                        {doneCount} / {dresses.length}
                      </span>
                    </div>

                    <div className="grid gap-2.5 lg:grid-cols-3">
                      {dresses.map((dress) => {
                        const checked = isChecked(dress.id);
                        return (
                          <article
                            key={dress.id}
                            id={dress.id}
                            tabIndex={-1}
                            className={`mako-plate flex items-start gap-2.5 p-3 ${
                              checked ? 'border-[var(--accent-mako)]' : ''
                            }`}
                          >
                            <MakoCheckbox
                              checked={checked}
                              onChange={() => toggleChecked(dress.id)}
                              ariaLabel={`Mark ${dress.character} dress ${dress.name} obtained`}
                            />
                            <div className="min-w-0 flex-1 space-y-1.5 text-xs">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="mako-badge-muted rounded-[2px] px-1.5 py-0.5 font-mono text-[11px] font-bold">
                                  Ch. {dress.sourceChapter}
                                </span>
                                {dress.id === 'dress-01' && (
                                  <span className="mako-badge-cyan rounded-[2px] px-1.5 py-0.5 text-[11px] font-bold">
                                    Mature / Refined (Intergrade)
                                  </span>
                                )}
                              </div>
                              <h4 className="font-hud text-sm font-bold text-[var(--text-primary)]">
                                {dress.name}
                              </h4>
                              <p className="text-[var(--text-primary)]">
                                <span className="font-semibold text-[var(--accent-mako-strong)]">
                                  Unlock:{' '}
                                </span>
                                {dress.requirement}
                              </p>
                              <p className="text-[11px] text-[var(--text-muted)]">
                                <span className="font-semibold text-[var(--text-secondary)]">
                                  Lock-In:{' '}
                                </span>
                                {dress.lockInRule}
                              </p>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3 Chapter 14 Resolutions Checklist */}
          <section className="mako-plate space-y-4 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="inline-flex items-center gap-2 font-hud text-lg font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  <Heart className="h-5 w-5 text-[var(--accent-cyan-strong)]" aria-hidden="true" />
                  <span>3 Chapter 14 Resolutions (Play Log 3/3)</span>
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Witness all three Sector 5 garden scenes via Chapter Select commits on Chapters 3,
                  8, and 10.
                </p>
              </div>
              <span className="mako-badge-cyan rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold">
                {summary.resolutionsDone} / {summary.resolutionsTotal} Witnessed
              </span>
            </div>

            <div className="mako-callout-cyan p-3 text-xs text-[var(--text-primary)]">
              <p className="leading-relaxed">
                <span className="font-bold">Verified Resolution Scoring:</span> Every completed Odd
                Job in Ch. 3 gives Tifa <span className="font-mono font-bold">+2</span> and every
                completed Odd Job in Ch. 8 gives Aerith{' '}
                <span className="font-mono font-bold">+2</span>. Waking Tifa or Aerith first in Ch.
                10 grants a <span className="font-mono font-bold">+1</span> tiebreaker. If BOTH
                Tifa and Aerith stay under <span className="font-mono font-bold">6 points</span>{' '}
                (0–2 Odd Jobs each), Barret’s Resolution automatically plays.
              </p>
            </div>

            <div className="grid gap-3 lg:grid-cols-3">
              {CH14_RESOLUTIONS.map((res) => {
                const checked = isChecked(res.id);
                return (
                  <article
                    key={res.id}
                    id={res.id}
                    tabIndex={-1}
                    className={`mako-inset flex items-start gap-2.5 p-3.5 ${
                      checked ? 'border-[var(--accent-cyan)]' : ''
                    }`}
                  >
                    <MakoCheckbox
                      checked={checked}
                      onChange={() => toggleChecked(res.id)}
                      ariaLabel={`Mark ${res.title} witnessed`}
                    />
                    <div className="min-w-0 flex-1 space-y-1.5 text-xs">
                      <span className="mako-badge-cyan rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
                        {res.character}
                      </span>
                      <h3 className="font-hud text-base font-bold text-[var(--text-primary)]">
                        {res.title}
                      </h3>
                      <p className="text-[var(--text-primary)]">
                        <span className="font-semibold text-[var(--accent-cyan-strong)]">
                          Formula:{' '}
                        </span>
                        {res.pointFormula}
                      </p>
                      <p className="text-[var(--text-secondary)]">
                        <span className="font-semibold text-[var(--text-primary)]">Recipe: </span>
                        {res.recommendedRecipe}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <ScratchpadBox
            noteKey="ch-3-8-9-route"
            label="Ch. 3 / 8 / 9 / 14 Branch & Dress Route Notes"
            placeholder="Track which Tifa/Aerith/Cloud dresses and Ch. 14 Resolutions remain, plus your current Ch. 3 & Ch. 8 job counts…"
          />
        </div>
      )}

      {/* TAB 2: All 26 Base Odd Jobs */}
      {activeTab === 'jobs' && (
        <div
          id={`${TAB_PREFIX}-panel-jobs`}
          role="tabpanel"
          aria-labelledby={`${TAB_PREFIX}-tab-jobs`}
          className="space-y-4"
        >
          <section className="mako-plate space-y-3.5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="inline-flex items-center gap-2 font-hud text-lg font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  <Briefcase
                    className="h-5 w-5 text-[var(--accent-amber-strong)]"
                    aria-hidden="true"
                  />
                  <span>All 26 Base Odd Jobs (Best in the Business)</span>
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Chapter 9 contains 5 total jobs (1 Shared + 2 Chocobo Sam + 2 Madam M; max 3 per
                  run). Both Chapter 9 routes are required for 26/26 and all Hard Mode Manuscripts.
                </p>
              </div>
              <span className="mako-badge-amber rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold">
                {summary.jobsDone} / {summary.jobsTotal} Completed
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter Odd Jobs by chapter">
              {JOB_CHAPTER_PILLS.map((pill) => {
                const active = jobChapterFilter === pill.id;
                return (
                  <button
                    key={String(pill.id)}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setJobChapterFilter(pill.id)}
                    className={`mako-touch px-3 py-1.5 text-xs font-bold ${
                      active ? 'mako-btn-active' : 'mako-btn-ghost'
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[220px] flex-1">
                <label htmlFor={jobSearchId} className="sr-only">
                  Filter Odd Jobs
                </label>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  id={jobSearchId}
                  type="search"
                  value={jobQuery}
                  onChange={(e) => setJobQuery(e.target.value)}
                  placeholder="Filter by job name, client, location, reward, or manuscript…"
                  className="mako-control w-full pl-9 pr-9 text-sm"
                />
                {jobQuery && (
                  <button
                    type="button"
                    aria-label="Clear Odd Job filter"
                    onClick={() => setJobQuery('')}
                    className="mako-touch absolute right-1 top-1/2 inline-flex -translate-y-1/2 items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <button
                type="button"
                aria-pressed={hideCompleted}
                onClick={() => {
                  setForcedVisibleId(null);
                  setHideCompleted(!hideCompleted);
                }}
                className={`mako-touch inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold ${
                  hideCompleted ? 'mako-btn-active' : 'mako-btn-ghost'
                }`}
              >
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hide Completed</span>
              </button>
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-3">
              <ScopeFilterBar
                activeScopes={activeScopes}
                onToggleScope={toggleScope}
                onResetScopes={handleResetScopes}
                compact
                caption="Narrow Odd Jobs by branch significance, exclusive Ch. 9 routes, Hard Mode Manuscripts, or Colosseum links."
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
              <span className="font-mono">
                Showing {filteredJobs.length} of {ODD_JOBS.length} Odd Jobs
              </span>
              {(jobChapterFilter !== 'all' ||
                jobQuery !== '' ||
                hideCompleted ||
                activeScopes.length < ALL_SCOPES.length) && (
                <button
                  type="button"
                  onClick={() => {
                    setJobChapterFilter('all');
                    setJobQuery('');
                    setForcedVisibleId(null);
                    setHideCompleted(false);
                    handleResetScopes();
                  }}
                  className="mako-btn-ghost mako-touch inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset Filters</span>
                </button>
              )}
            </div>
          </section>

          {filteredJobs.length === 0 ? (
            <div className="mako-plate p-6 text-center text-sm text-[var(--text-secondary)]">
              No Odd Jobs match the current filters. Reset chapter, scope, or completed filters to
              display all 26 quests.
            </div>
          ) : (
            <div className="grid gap-3 lg:grid-cols-2">
              {filteredJobs.map((job) => {
                const checked = isChecked(job.id);
                return (
                  <article
                    key={job.id}
                    id={job.id}
                    tabIndex={-1}
                    className={`mako-plate flex items-start gap-2.5 p-3.5 ${
                      checked ? 'border-[var(--accent-mako)]' : ''
                    }`}
                  >
                    <MakoCheckbox
                      checked={checked}
                      onChange={() => toggleChecked(job.id)}
                      ariaLabel={`Mark Odd Job #${job.number} ${job.name} completed`}
                    />
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-hud text-base font-bold text-[var(--text-primary)]">
                          <SpoilerText text={job.name} spoilerSafe={spoilerSafe} />
                        </h3>
                        {checked && (
                          <span className="mako-badge-teal inline-flex items-center gap-1 rounded-[2px] px-1.5 py-0.5 font-mono text-[11px] font-bold">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            <span>Done</span>
                          </span>
                        )}
                      </div>
                      <OddJobDossierBody job={job} spoilerSafe={spoilerSafe} />
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <ScratchpadBox
            noteKey="branches-notes"
            label="Branches, Odd Jobs & Minigames Notes"
          />
        </div>
      )}

      {/* TAB 3: INTERmission — 6 Happy Turtle Flyers & 14 Fort Condor Matches */}
      {activeTab === 'intermission' && (
        <div
          id={`${TAB_PREFIX}-panel-intermission`}
          role="tabpanel"
          aria-labelledby={`${TAB_PREFIX}-tab-intermission`}
          className="space-y-5"
        >
          {/* Mandatory Train Cutoff Warning */}
          <div
            id="intermission-activities"
            tabIndex={-1}
            className="mako-callout-crimson flex items-start gap-3 p-4 text-sm text-[var(--text-primary)]"
          >
            <ShieldAlert
              className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-crimson-strong)]"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="font-hud text-base font-bold uppercase tracking-wide text-[var(--accent-crimson-strong)]">
                Chapter 1 Train Point-of-No-Return Warning
              </p>
              <p className="text-xs leading-relaxed sm:text-sm">
                All <span className="font-bold">6 Happy Turtle Flyers</span> (and turning them in to
                Old Snapper for <span className="font-bold">Magnify Materia</span>) plus all{' '}
                <span className="font-bold">7 Normal Fort Condor opponents</span> (through
                Grandmaster Chadley) MUST be completed{' '}
                <span className="font-bold underline">
                  before boarding the Chapter 1 train to the Shinra Building
                </span>
                . Boarding the train locks out Sector 7 Slums until Chapter Select unlocks after
                clearing DLC Ch. 2.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-xs text-[var(--text-secondary)]">
              Flyers: {summary.flyersDone}/6 · Fort Condor: {summary.fortCondorDone}/14
            </p>
            <button
              type="button"
              aria-pressed={hideCompleted}
              onClick={() => {
                setForcedVisibleId(null);
                setHideCompleted(!hideCompleted);
              }}
              className={`mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold ${
                hideCompleted ? 'mako-btn-active' : 'mako-btn-ghost'
              }`}
            >
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hide Completed</span>
            </button>
          </div>

          {/* 6 Happy Turtle Flyers */}
          <section className="mako-plate space-y-3.5 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-hud text-lg font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  6 Happy Turtle Flyers (Turtle-tastic · Magnify Materia)
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Collect all 6 flyers around Sector 7 Slums during DLC Ch. 1 and return to Old
                  Snapper before boarding the train to earn Magnify Materia.
                </p>
              </div>
              <span className="mako-badge-violet rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold">
                {summary.flyersDone} / {summary.flyersTotal} Flyers
              </span>
            </div>

            <AtbStaggerGauge
              value={summary.flyersDone}
              max={summary.flyersTotal}
              variant="violet"
              ariaLabel="Happy Turtle Flyers progress"
            />

            {visibleFlyers.length === 0 ? (
              <p className="mako-inset p-4 text-center text-xs text-[var(--text-secondary)]">
                All 6 Happy Turtle Flyers are checked off!
              </p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {visibleFlyers.map((flyer) => {
                  const checked = isChecked(flyer.id);
                  return (
                    <article
                      key={flyer.id}
                      id={flyer.id}
                      tabIndex={-1}
                      className={`mako-inset flex items-start gap-2.5 p-3.5 ${
                        checked ? 'border-[var(--accent-mako)]' : ''
                      }`}
                    >
                      <MakoCheckbox
                        checked={checked}
                        onChange={() => toggleChecked(flyer.id)}
                        ariaLabel={`Mark Happy Turtle Flyer #${flyer.number} collected`}
                      />
                      <div className="min-w-0 flex-1 space-y-1.5 text-xs">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="mako-badge-violet rounded-[2px] px-2 py-0.5 font-mono font-bold">
                            Flyer #{String(flyer.number).padStart(2, '0')}
                          </span>
                          {flyer.number === 6 && (
                            <span className="mako-badge-amber rounded-[2px] px-2 py-0.5 font-bold">
                              Wait for Sonon · Magnify Reward
                            </span>
                          )}
                        </div>
                        <h3 className="font-hud text-sm font-bold text-[var(--text-primary)]">
                          Old Snapper Hint: “{flyer.hint}”
                        </h3>
                        <p className="text-[var(--text-primary)]">
                          <span className="font-semibold text-[var(--accent-cyan-strong)]">
                            Location:{' '}
                          </span>
                          {flyer.location}
                        </p>
                        <p className="text-[var(--text-secondary)]">
                          <span className="font-semibold text-[var(--text-primary)]">Tip: </span>
                          {flyer.tip}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* 14 Fort Condor Opponents */}
          <section className="mako-plate space-y-4 p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="inline-flex items-center gap-2 font-hud text-lg font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  <Swords
                    className="h-5 w-5 text-[var(--accent-violet-strong)]"
                    aria-hidden="true"
                  />
                  <span>14 Fort Condor Matches (7 Normal + 7 Hard)</span>
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Triangle: Vanguard (Red) &gt; Ranged (Green) &gt; Defense (Blue) &gt; Vanguard
                  (Red). Easy story difficulty is valid for Normal matches (Game, Set, Master).
                </p>
              </div>
              <span className="mako-badge-violet rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold">
                {summary.fortCondorDone} / {summary.fortCondorTotal} Cleared
              </span>
            </div>

            <div className="mako-callout-violet space-y-1 p-3 text-xs text-[var(--text-primary)]">
              <p className="font-bold text-[var(--accent-violet-strong)]">
                Hard Mode Rules &amp; Paired Manuscript Drops (14 Books Total)
              </p>
              <p className="leading-relaxed">
                Hard Fort Condor unlocks after clearing INTERmission Ch. 2. Outposts do{' '}
                <span className="font-bold">NOT</span> win on timeout — only destroying the enemy HQ
                counts, and Sudden Death caps at <span className="font-bold">1 minute</span> against
                altered 3/3 ATB boards. Every Hard victory grants a paired Manuscript drop (Yuffie’s{' '}
                <em>Secrets of the Ninja Vol. I–VII</em> + Sonon’s{' '}
                <em>Secrets of the Staff Vol. I–VII</em>; note Shinra Middle Manager drops Vol. II
                while Johnny drops Vol. III).
              </p>
            </div>

            <div className="mako-callout-teal space-y-1 p-3 text-xs text-[var(--text-primary)]">
              <p className="font-bold text-[var(--accent-mako-strong)]">
                Proven Grandmaster Rush Deck (Hard Mode HQ-Only)
              </p>
              <p className="leading-relaxed">
                Equip <span className="font-bold">Grandmaster Board</span> (or{' '}
                <span className="font-bold">Assassin Board III</span> from DLC Ch. 1 Ward 2) with{' '}
                <span className="font-bold">Grenadier Barracks</span>,{' '}
                <span className="font-bold">Shock Trooper</span>,{' '}
                <span className="font-bold">Guard Dog</span>, and cheap triangle counters. Drop{' '}
                <span className="font-bold">Grenadier Barracks</span> in one lane, send a{' '}
                <span className="font-bold">Shock Trooper</span> down the opposite side to draw the
                outpost, deploy a <span className="font-bold">Guard Dog</span> as far forward in the
                center lane as possible to charge straight into the enemy HQ, then chain Shock
                Troopers + Guard Dogs and cast <span className="font-bold">Thunder</span> directly
                onto the HQ!
              </p>
            </div>

            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter Fort Condor opponents by difficulty"
            >
              {(
                [
                  { id: 'All', label: 'All (14)' },
                  { id: 'Normal', label: 'Normal (7)' },
                  { id: 'Hard', label: 'Hard (7)' },
                ] as const
              ).map((pill) => {
                const active = fcDifficultyFilter === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFcDifficultyFilter(pill.id)}
                    className={`mako-touch px-3 py-1.5 text-xs font-bold ${
                      active ? 'mako-btn-active' : 'mako-btn-ghost'
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>

            {visibleFortCondor.length === 0 ? (
              <p className="mako-inset p-4 text-center text-xs text-[var(--text-secondary)]">
                No Fort Condor opponents match the current filters.
              </p>
            ) : (
              <div className="grid gap-3 lg:grid-cols-2">
                {visibleFortCondor.map((fc) => {
                  const checked = isChecked(fc.id);
                  const isHard = fc.difficulty === 'Hard';
                  return (
                    <article
                      key={fc.id}
                      id={fc.id}
                      tabIndex={-1}
                      className={`mako-inset flex items-start gap-2.5 p-3.5 ${
                        checked ? 'border-[var(--accent-mako)]' : ''
                      }`}
                    >
                      <MakoCheckbox
                        checked={checked}
                        onChange={() => toggleChecked(fc.id)}
                        ariaLabel={`Mark Fort Condor ${fc.name} defeated`}
                      />
                      <div className="min-w-0 flex-1 space-y-2 text-xs">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-[2px] px-2 py-0.5 font-mono font-bold ${
                              isHard ? 'mako-badge-violet' : 'mako-badge-teal'
                            }`}
                          >
                            {fc.difficulty} #{fc.order}
                          </span>
                          <span className="mako-badge-muted rounded-[2px] px-2 py-0.5 font-semibold">
                            {fc.rank}
                          </span>
                          <span className="mako-badge-cyan rounded-[2px] px-2 py-0.5 font-mono">
                            {fc.boardUsed}
                          </span>
                        </div>
                        <h3 className="font-hud text-base font-bold text-[var(--text-primary)]">
                          {fc.name}
                        </h3>
                        <p className="text-[var(--text-secondary)]">
                          <span className="font-semibold text-[var(--text-primary)]">
                            Location:{' '}
                          </span>
                          {fc.location}
                        </p>
                        {isHard ? (
                          <div className="mako-callout-amber p-2 text-[var(--text-primary)]">
                            <span className="font-bold text-[var(--accent-amber-strong)]">
                              Paired Manuscript Drop:{' '}
                            </span>
                            {fc.reward}
                          </div>
                        ) : (
                          <p className="font-semibold text-[var(--accent-mako-strong)]">
                            Reward: {fc.reward}
                          </p>
                        )}
                        <p className="leading-relaxed text-[var(--text-secondary)]">
                          <span className="font-semibold text-[var(--text-primary)]">
                            Strategy:{' '}
                          </span>
                          {fc.strategy}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <ScratchpadBox
            noteKey="branches-notes"
            label="Branches, Odd Jobs & Minigames Notes"
          />
        </div>
      )}

      {/* TAB 4: 9 Base & INTERmission Minigames */}
      {activeTab === 'minigames' && (
        <div
          id={`${TAB_PREFIX}-panel-minigames`}
          role="tabpanel"
          aria-labelledby={`${TAB_PREFIX}-tab-minigames`}
          className="space-y-4"
        >
          <section className="mako-plate flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <h2 className="inline-flex items-center gap-2 font-hud text-lg font-bold uppercase tracking-wider text-[var(--text-primary)]">
                <Gamepad2
                  className="h-5 w-5 text-[var(--accent-cyan-strong)]"
                  aria-hidden="true"
                />
                <span>9 Base &amp; Episode INTERmission Minigames</span>
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Exact score thresholds, difficulty rules, rewards, trophy targets, and execution
                tips for every minigame across Midgar.
              </p>
            </div>
            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="Filter minigames by campaign"
            >
              {(
                [
                  { id: 'All', label: 'All (9)' },
                  { id: 'Base', label: 'Base (7)' },
                  { id: 'INTERmission', label: 'INTERmission (2)' },
                ] as const
              ).map((pill) => {
                const active = minigameCampaignFilter === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMinigameCampaignFilter(pill.id)}
                    className={`mako-touch px-3 py-1.5 text-xs font-bold ${
                      active ? 'mako-btn-active' : 'mako-btn-ghost'
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>
          </section>

          <div className="grid gap-3 lg:grid-cols-2">
            {visibleMinigames.map((mg) => (
              <article
                key={mg.id}
                id={mg.id}
                tabIndex={-1}
                className="mako-plate space-y-2.5 p-4 text-xs"
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded-[2px] px-2 py-0.5 font-mono font-bold ${
                      mg.campaign === 'INTERmission' ? 'mako-badge-violet' : 'mako-badge-teal'
                    }`}
                  >
                    {mg.campaign}
                  </span>
                  <span className="mako-badge-muted rounded-[2px] px-2 py-0.5 font-semibold">
                    {mg.chapterLabel}
                  </span>
                  {mg.trophyName && (
                    <span className="mako-badge-amber inline-flex items-center gap-1 rounded-[2px] px-2 py-0.5 font-bold">
                      <Award className="h-3 w-3" aria-hidden="true" />
                      <span>{mg.trophyName}</span>
                    </span>
                  )}
                </div>

                <h3 className="font-hud text-base font-bold text-[var(--text-primary)]">
                  {mg.name}
                </h3>

                <dl className="space-y-1.5 text-[var(--text-secondary)]">
                  <div>
                    <dt className="font-semibold text-[var(--text-primary)]">
                      Rules &amp; Thresholds
                    </dt>
                    <dd className="leading-relaxed">{mg.rulesAndThresholds}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[var(--text-primary)]">Rewards</dt>
                    <dd className="font-semibold text-[var(--accent-mako-strong)]">{mg.rewards}</dd>
                  </div>
                </dl>

                <div className="mako-callout-cyan p-2.5 text-[var(--text-primary)]">
                  <span className="font-bold text-[var(--accent-cyan-strong)]">Tactical Tip: </span>
                  {mg.tip}
                </div>
              </article>
            ))}
          </div>

          <ScratchpadBox
            noteKey="branches-notes"
            label="Branches, Odd Jobs & Minigames Notes"
          />
        </div>
      )}
    </div>
  );
}
