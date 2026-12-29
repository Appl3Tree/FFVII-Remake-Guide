import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Layers,
  Monitor,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { getProgressSummary } from '../../data/progressIds';
import {
  FF7R_ACHIEVEMENTS,
  INTERGRADE_VS_PS4_DIFFS,
  MASTER_OF_FATE_VS_PLAY_LOG,
  PLATFORM_EDITION_MATRIX,
} from '../../data/trophiesAndEditions';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { cleanSpoilerText, safeTitle } from '../../lib/spoiler';
import { foldSearch, tokenizeQuery } from '../../lib/textSearch';
import type { AchievementEntry, ActiveView, GuidePlatform } from '../../types/guide';
import { AtbStaggerGauge } from '../ui/AtbStaggerGauge';
import { PlayLogTrophyIcon } from '../ui/GameIcons';
import { MakoCheckbox } from '../ui/MakoCheckbox';
import { SpoilerRevealTitle, SpoilerText } from '../ui/SpoilerText';
import { scheduleAnchorFocus, type NavigationRequest } from '../ui/tabListNav';
import { AchievementDossierBody } from './entryBodies';

type CampaignFilter = 'All' | 'Base' | 'INTERmission';
type GradeFilter = 'All' | AchievementEntry['psGrade'];
type TagFilter = 'All' | AchievementEntry['tag'];

const PAGE_SIZE = 40;

const PLATFORM_OPTIONS: readonly { id: GuidePlatform; label: string }[] = [
  { id: 'ps5', label: 'PS5 Intergrade' },
  { id: 'pc', label: 'Steam / Epic PC' },
  { id: 'xbox', label: 'Xbox Series X|S' },
  { id: 'switch2', label: 'Switch 2' },
  { id: 'ps4', label: 'PS4 Original' },
];

const CAMPAIGN_OPTIONS: readonly CampaignFilter[] = ['All', 'Base', 'INTERmission'];
const GRADE_OPTIONS: readonly GradeFilter[] = ['All', 'Platinum', 'Gold', 'Silver', 'Bronze'];
const TAG_OPTIONS: readonly TagFilter[] = [
  'All',
  'Story',
  'Natural',
  'Chapter Select',
  'Hard',
  'Collectible',
  'Multi-run',
  'DLC',
];

const ACHIEVEMENT_INDEX_BY_ID: ReadonlyMap<string, number> = new Map(
  FF7R_ACHIEVEMENTS.map((ach, idx) => [ach.id, idx]),
);

function computeLimitForAchievement(achId: string): number {
  const idx = ACHIEVEMENT_INDEX_BY_ID.get(achId);
  if (idx === undefined) return PAGE_SIZE;
  return Math.max(PAGE_SIZE, Math.ceil((idx + 1) / PAGE_SIZE) * PAGE_SIZE);
}

function formatGuideTarget(ach: AchievementEntry): string {
  if (ach.targetView === 'walkthrough' && ach.targetChapter !== undefined) {
    if (ach.targetChapter === 19) return 'Go to Guide Step · DLC Ch. 1';
    if (ach.targetChapter === 20) return 'Go to Guide Step · DLC Ch. 2';
    return `Go to Guide Step · Ch. ${ach.targetChapter}`;
  }
  switch (ach.targetView) {
    case 'walkthrough':
      return 'Go to Walkthrough';
    case 'branches':
      return 'Go to Branches & Jobs';
    case 'collectibles':
      return 'Go to Collectibles & Sim';
    case 'bestiary':
      return 'Go to Enemy Intel';
    case 'arsenal':
      return 'Go to Gear & Shops';
    case 'hub':
      return 'Go to Command Hub';
    case 'trophies':
      return 'Go to Trophies';
  }
}

export function TrophiesView({
  pendingNav,
  onConsumeNav,
  onNavigateView,
}: {
  pendingNav: NavigationRequest | null;
  onConsumeNav: () => void;
  onNavigateView: (view: ActiveView, chapter?: number, anchorId?: string) => void;
}) {
  const { state, isChecked, toggleChecked, setPlatform } = useGuideProgress();
  const spoilerSafe = state.preferences.spoilerSafe;
  const platform = state.preferences.platform;
  const isPs4 = platform === 'ps4';

  const [campaign, setCampaign] = useState<CampaignFilter>('All');
  const [grade, setGrade] = useState<GradeFilter>('All');
  const [tag, setTag] = useState<TagFilter>('All');
  const [hideEarned, setHideEarned] = useState(false);
  const [query, setQuery] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  const resetFilters = useCallback((limit = PAGE_SIZE) => {
    setCampaign('All');
    setGrade('All');
    setTag('All');
    setHideEarned(false);
    setQuery('');
    setVisibleLimit(limit);
  }, []);

  useEffect(() => {
    if (!pendingNav || pendingNav.view !== 'trophies') return;
    if (!pendingNav.anchorId) {
      onConsumeNav();
      return;
    }
    resetFilters(computeLimitForAchievement(pendingNav.anchorId));
    return scheduleAnchorFocus(pendingNav.anchorId, onConsumeNav);
  }, [pendingNav, onConsumeNav, resetFilters]);

  const summary = useMemo(
    () => getProgressSummary(state.checked, platform),
    [state.checked, platform],
  );

  const activeEdition = useMemo(
    () =>
      PLATFORM_EDITION_MATRIX.find((row) => row.platform === platform) ??
      PLATFORM_EDITION_MATRIX[0],
    [platform],
  );

  const saveTransferRows = useMemo(
    () => PLATFORM_EDITION_MATRIX.filter((row) => row.saveTransferSteps && row.saveTransferSteps.length > 0),
    [],
  );

  const hasActiveFilters =
    campaign !== 'All' ||
    grade !== 'All' ||
    tag !== 'All' ||
    hideEarned ||
    query.trim().length > 0;

  const searchHaystacks = useMemo(() => {
    const map = new Map<string, string>();
    for (const ach of FF7R_ACHIEVEMENTS) {
      const padded = String(ach.number).padStart(2, '0');
      map.set(
        ach.id,
        foldSearch(
          [
            safeTitle(ach.name, ach.spoilerSafeName, spoilerSafe),
            `#${padded}`,
            `#${ach.number}`,
            ach.campaign,
            ach.psGrade,
            ach.tag,
            cleanSpoilerText(ach.description, spoilerSafe),
            cleanSpoilerText(ach.guideTip, spoilerSafe),
          ].join(' '),
        ),
      );
    }
    return map;
  }, [spoilerSafe]);

  const matchingAchievements = useMemo(() => {
    const tokens = tokenizeQuery(query);
    return FF7R_ACHIEVEMENTS.filter((ach) => {
      if (campaign !== 'All' && ach.campaign !== campaign) return false;
      if (grade !== 'All' && ach.psGrade !== grade) return false;
      if (tag !== 'All' && ach.tag !== tag) return false;

      if (tokens.length > 0) {
        const hay = searchHaystacks.get(ach.id) ?? '';
        if (!tokens.every((token) => hay.includes(token))) return false;
      }

      return true;
    });
  }, [campaign, grade, tag, query, searchHaystacks]);

  const earnedFilter = hideEarned ? state.checked : null;

  const filteredAchievements = useMemo(() => {
    if (!earnedFilter) return matchingAchievements;
    return matchingAchievements.filter((ach) => !earnedFilter[ach.id]);
  }, [matchingAchievements, earnedFilter]);

  const visibleAchievements = useMemo(
    () => filteredAchievements.slice(0, visibleLimit),
    [filteredAchievements, visibleLimit],
  );
  const remainingCount = Math.max(0, filteredAchievements.length - visibleAchievements.length);

  return (
    <div className="space-y-6">
      {/* Header, Platform Switcher & Progress Bar */}
      <section className="mako-plate mako-hud-rule space-y-4 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--accent-amber-strong)]">
              <PlayLogTrophyIcon className="h-4 w-4" />
              <span>Sector 6 · Completion Metrics &amp; Edition Intel</span>
            </p>
            <h1 className="mt-1 font-hud text-2xl font-bold uppercase tracking-wide text-[var(--text-primary)] sm:text-3xl">
              Trophies, Achievements &amp; Edition Differences
            </h1>
            <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              Track all 63 trophies and achievements (54 Base + 9 Episode INTERmission), compare
              Master of Fate against the True 100% Play Log, and review PS5, PC, Xbox Series X|S,
              Switch 2, and PS4 differences.
            </p>
          </div>

          <span className="mako-badge-amber shrink-0 self-start rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold">
            Core: {summary.platformAchDone}/{summary.platformAchTotal} ({summary.platformPercent}%)
          </span>
        </div>

        {/* Platform Switcher */}
        <div className="space-y-1.5">
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            <Monitor className="h-3.5 w-3.5 text-[var(--accent-cyan-strong)]" aria-hidden="true" />
            <span>Active Platform &amp; Edition</span>
          </p>
          <div
            role="group"
            aria-label="Select target platform and edition"
            className="flex flex-wrap gap-1.5"
          >
            {PLATFORM_OPTIONS.map((opt) => {
              const active = platform === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPlatform(opt.id)}
                  className={`mako-touch px-3 py-2 text-xs font-bold ${
                    active ? 'mako-btn-active' : 'mako-btn-ghost'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Progress Bar & Active Platform Summary */}
        <div className="grid gap-3 lg:grid-cols-12">
          <div className="mako-inset space-y-2 p-3.5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[var(--text-primary)]">
                Platform Core Trophy / Achievement Progress
              </span>
              <span className="font-mono font-bold text-[var(--accent-amber-strong)]">
                {summary.platformAchDone} / {summary.platformAchTotal} ({summary.platformPercent}%)
              </span>
            </div>
            <AtbStaggerGauge
              value={summary.platformAchDone}
              max={summary.platformAchTotal}
              variant="stagger"
              size="lg"
              showScaleTags
              ariaLabel={`Platform achievements earned: ${summary.platformAchDone} of ${summary.platformAchTotal}`}
            />
            <div className="flex flex-wrap gap-2 pt-1 font-mono text-[11px] text-[var(--text-secondary)]">
              <span className="mako-badge-teal rounded-[2px] px-2 py-0.5 font-bold">
                Base Core: {summary.baseAchDone}/{summary.baseAchTotal}
              </span>
              <span className="mako-badge-violet rounded-[2px] px-2 py-0.5 font-bold">
                INTERmission: {isPs4 ? 'N/A on PS4' : `${summary.dlcAchDone}/${summary.dlcAchTotal}`}
              </span>
              <span className="mako-badge-cyan rounded-[2px] px-2 py-0.5 font-bold">
                Full Play Log: {summary.overallDone}/{summary.overallTotal} ({summary.overallPercent}%)
              </span>
            </div>
          </div>

          {activeEdition && (
            <div className="mako-callout-teal flex flex-col justify-center space-y-1 p-3.5 text-xs lg:col-span-5">
              <p className="font-hud text-sm font-bold uppercase tracking-wide text-[var(--text-primary)]">
                {activeEdition.editionTitle}
              </p>
              <p className="font-semibold text-[var(--accent-mako-strong)]">
                {activeEdition.achievementSummary}
              </p>
              <p className="leading-relaxed text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--text-primary)]">Master of Fate: </span>
                <SpoilerText text={activeEdition.masterOfFateScope} spoilerSafe={spoilerSafe} />
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Master of Fate vs. 100% Play Log Comparison Panel */}
      <section className="mako-plate space-y-4 p-4 sm:p-5">
        <div className="flex items-start gap-2.5">
          <Layers
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-cyan-strong)]"
            aria-hidden="true"
          />
          <div>
            <h2 className="font-hud text-xl font-bold uppercase tracking-wide text-[var(--text-primary)]">
              {MASTER_OF_FATE_VS_PLAY_LOG.headline}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              {MASTER_OF_FATE_VS_PLAY_LOG.summary}
            </p>
          </div>
        </div>

        <div className="grid gap-3 lg:grid-cols-3">
          {MASTER_OF_FATE_VS_PLAY_LOG.tiers.map((tier, idx) => (
            <article key={tier.id} className="mako-inset flex flex-col gap-2.5 p-3.5 text-xs">
              <div>
                <span
                  className={`inline-block rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                    idx === 0
                      ? 'mako-badge-teal'
                      : idx === 1
                        ? 'mako-badge-amber'
                        : 'mako-badge-violet'
                  }`}
                >
                  Tier {idx + 1}
                </span>
                <h3 className="mt-1.5 font-hud text-base font-bold text-[var(--text-primary)]">
                  {tier.tierName}
                </h3>
                <p className="font-mono text-[11px] text-[var(--text-muted)]">{tier.platforms}</p>
              </div>

              <p className="leading-relaxed text-[var(--text-primary)]">
                <span className="font-bold text-[var(--accent-mako-strong)]">Required: </span>
                <SpoilerText text={tier.requiredScope} spoilerSafe={spoilerSafe} />
              </p>

              <p className="leading-relaxed text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--text-primary)]">Not Required / Note: </span>
                <SpoilerText text={tier.excludedOrExtra} spoilerSafe={spoilerSafe} />
              </p>

              <ul className="mt-auto space-y-1 border-t border-[var(--border-subtle)] pt-2 text-[var(--text-secondary)]">
                {tier.exactNumbers.map((line) => (
                  <li key={line} className="flex items-start gap-1.5">
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-mako-strong)]"
                      aria-hidden="true"
                    />
                    <span>
                      <SpoilerText text={line} spoilerSafe={spoilerSafe} />
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="mako-callout-cyan space-y-1.5 p-3.5 text-xs">
          <p className="font-hud text-sm font-bold uppercase tracking-wide text-[var(--accent-cyan-strong)]">
            Play Log–Only Completion Items (Not Required for Master of Fate)
          </p>
          <ul className="list-disc space-y-1 pl-5 text-[var(--text-primary)]">
            {MASTER_OF_FATE_VS_PLAY_LOG.playLogOnlyItems.map((item) => (
              <li key={item}>
                <SpoilerText text={item} spoilerSafe={spoilerSafe} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* All 63 Trophies / Achievements Checklist */}
      <section className="space-y-4">
        <div className="mako-plate space-y-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-2 font-hud text-xl font-bold uppercase tracking-wide text-[var(--text-primary)]">
              <PlayLogTrophyIcon className="h-5 w-5 text-[var(--accent-amber-strong)]" />
              <span>All 63 Trophies &amp; Achievements Checklist</span>
            </h2>
            <p role="status" className="font-mono text-xs text-[var(--text-muted)]">
              Showing {visibleAchievements.length} of {filteredAchievements.length}
              {filteredAchievements.length !== FF7R_ACHIEVEMENTS.length
                ? ` (${FF7R_ACHIEVEMENTS.length} total)`
                : ''}
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-12">
            {/* Search */}
            <div className="md:col-span-5">
              <label
                htmlFor="trophies-search-input"
                className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
              >
                Search Trophies
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  id="trophies-search-input"
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setVisibleLimit(PAGE_SIZE);
                  }}
                  placeholder="Search trophy title, requirement, tip, or #number…"
                  className="mako-control w-full pl-9 pr-11 text-sm"
                />
                {query.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setVisibleLimit(PAGE_SIZE);
                    }}
                    aria-label="Clear trophy search"
                    className="mako-touch absolute right-0 top-0 inline-flex h-11 w-11 items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {/* Campaign */}
            <div className="md:col-span-3">
              <span className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Campaign
              </span>
              <div role="group" aria-label="Filter trophies by campaign" className="grid grid-cols-3 gap-1.5">
                {CAMPAIGN_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={campaign === opt}
                    onClick={() => {
                      setCampaign(opt);
                      setVisibleLimit(PAGE_SIZE);
                    }}
                    className={`mako-touch px-2 py-2 text-xs font-bold ${
                      campaign === opt ? 'mako-btn-active' : 'mako-btn-ghost'
                    }`}
                  >
                    {opt === 'INTERmission' ? 'DLC' : opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Grade */}
            <div className="md:col-span-2">
              <label
                htmlFor="trophies-grade-select"
                className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
              >
                Grade
              </label>
              <select
                id="trophies-grade-select"
                value={grade}
                onChange={(e) => {
                  setGrade(e.target.value as GradeFilter);
                  setVisibleLimit(PAGE_SIZE);
                }}
                className="mako-control w-full px-3 text-xs font-semibold"
              >
                {GRADE_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g === 'All' ? 'All Grades' : g}
                  </option>
                ))}
              </select>
            </div>

            {/* Tag */}
            <div className="md:col-span-2">
              <label
                htmlFor="trophies-tag-select"
                className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
              >
                Tag
              </label>
              <select
                id="trophies-tag-select"
                value={tag}
                onChange={(e) => {
                  setTag(e.target.value as TagFilter);
                  setVisibleLimit(PAGE_SIZE);
                }}
                className="mako-control w-full px-3 text-xs font-semibold"
              >
                {TAG_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t === 'All' ? 'All Tags' : t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
            <button
              type="button"
              aria-pressed={hideEarned}
              onClick={() => {
                setHideEarned((prev) => !prev);
                setVisibleLimit(PAGE_SIZE);
              }}
              className={`mako-touch px-3 py-1.5 text-xs font-bold ${
                hideEarned ? 'mako-btn-active' : 'mako-btn-ghost'
              }`}
            >
              Hide Earned
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => resetFilters()}
                className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        </div>

        {filteredAchievements.length === 0 ? (
          <div className="mako-plate p-8 text-center">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              No trophies or achievements match your current filters.
            </p>
            <button
              type="button"
              onClick={() => resetFilters()}
              className="mako-btn-primary mako-touch mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          </div>
        ) : (
          <>
            <div className="grid gap-3 md:grid-cols-2">
              {visibleAchievements.map((ach) => {
                const earned = isChecked(ach.id);
                const safeLabel = safeTitle(ach.name, ach.spoilerSafeName, spoilerSafe);
                const isMasterOfFate = ach.id === 'ach-01';
                const isUnifiedPlatform =
                  platform === 'pc' || platform === 'xbox' || platform === 'switch2';

                return (
                  <article
                    key={ach.id}
                    id={ach.id}
                    tabIndex={-1}
                    className={`mako-plate flex flex-col gap-3 p-4 ${
                      earned ? 'border-l-[3px] border-l-[var(--accent-mako)]' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-start gap-2">
                        <MakoCheckbox
                          checked={earned}
                          onChange={() => toggleChecked(ach.id)}
                          ariaLabel={`Mark trophy #${String(ach.number).padStart(2, '0')} ${safeLabel} as earned`}
                        />
                        <div className="min-w-0 pt-1.5">
                          <h3 className="font-hud text-lg font-bold leading-snug text-[var(--text-primary)]">
                            {ach.spoilerSafeName ? (
                              <SpoilerRevealTitle
                                safeText={ach.spoilerSafeName}
                                realText={ach.name}
                                itemLabel={`Trophy #${String(ach.number).padStart(2, '0')}`}
                                spoilerSafe={spoilerSafe}
                              />
                            ) : (
                              <SpoilerText text={ach.name} spoilerSafe={spoilerSafe} />
                            )}
                          </h3>
                        </div>
                      </div>

                      <div className="mt-1.5 flex shrink-0 flex-wrap justify-end gap-1">
                        {isMasterOfFate && (
                          <span className="mako-badge-cyan rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
                            {isUnifiedPlatform
                              ? `${summary.platformAchDone}/62 Core`
                              : `${summary.baseAchDone}/53 Base`}
                          </span>
                        )}
                        {isPs4 && ach.campaign === 'INTERmission' && (
                          <span className="mako-badge-muted rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
                            Not on PS4
                          </span>
                        )}
                      </div>
                    </div>

                    <AchievementDossierBody ach={ach} spoilerSafe={spoilerSafe} />

                    <div className="mt-auto flex justify-end border-t border-[var(--border-subtle)] pt-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          onNavigateView(ach.targetView, ach.targetChapter, ach.targetAnchorId)
                        }
                        className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
                      >
                        <ArrowUpRight
                          className="h-3.5 w-3.5 text-[var(--accent-mako-strong)]"
                          aria-hidden="true"
                        />
                        <span>{formatGuideTarget(ach)}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {remainingCount > 0 && (
              <div className="mako-plate flex flex-wrap items-center justify-center gap-3 p-4">
                <button
                  type="button"
                  onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
                  className="mako-btn-primary mako-touch px-5 py-2.5 text-xs uppercase tracking-wider"
                >
                  Show More (+{Math.min(PAGE_SIZE, remainingCount)})
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleLimit(filteredAchievements.length)}
                  className="mako-btn-ghost mako-touch px-5 py-2.5 text-xs font-bold uppercase tracking-wider"
                >
                  Show All ({filteredAchievements.length} trophies)
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Platform & Edition Matrix Table */}
      <section className="mako-plate space-y-4 p-4 sm:p-5">
        <div>
          <h2 className="inline-flex items-center gap-2 font-hud text-xl font-bold uppercase tracking-wide text-[var(--text-primary)]">
            <PlayLogTrophyIcon className="h-5 w-5 text-[var(--accent-mako-strong)]" />
            <span>Platform &amp; Edition Matrix</span>
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Compare trophy counts, Master of Fate unlock scope, and Intergrade feature parity across
            all five releases.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-inset)] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                <th scope="col" className="px-3 py-2.5 font-bold">
                  Edition &amp; Release
                </th>
                <th scope="col" className="px-3 py-2.5 font-bold">
                  Trophies / Achievements
                </th>
                <th scope="col" className="px-3 py-2.5 font-bold">
                  Master of Fate Scope
                </th>
                <th scope="col" className="px-3 py-2.5 font-bold">
                  Key Distinctions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {PLATFORM_EDITION_MATRIX.map((row) => {
                const isSelected = row.platform === platform;
                return (
                  <tr
                    key={row.platform}
                    className={isSelected ? 'bg-[var(--accent-mako-soft)]' : ''}
                  >
                    <th scope="row" className="px-3 py-3 align-top font-semibold text-[var(--text-primary)]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span>{row.editionTitle}</span>
                        {isSelected && (
                          <span className="mako-badge-teal rounded-[2px] px-1.5 py-0.5 font-mono text-[10px] font-bold">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 font-mono text-[11px] font-normal text-[var(--text-muted)]">
                        {row.releaseDate}
                      </p>
                    </th>
                    <td className="px-3 py-3 align-top font-medium text-[var(--text-primary)]">
                      <p>{row.achievementSummary}</p>
                      <div className="mt-1 flex flex-wrap gap-1 font-mono text-[10px]">
                        <span
                          className={`rounded-[2px] px-1.5 py-0.5 font-bold ${
                            row.hasIntermission ? 'mako-badge-violet' : 'mako-badge-muted'
                          }`}
                        >
                          {row.hasIntermission ? 'Includes INTERmission' : 'Base Only'}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3 align-top leading-relaxed text-[var(--text-secondary)]">
                      <SpoilerText text={row.masterOfFateScope} spoilerSafe={spoilerSafe} />
                    </td>
                    <td className="px-3 py-3 align-top leading-relaxed text-[var(--text-secondary)]">
                      <SpoilerText text={row.keyDistinction} spoilerSafe={spoilerSafe} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Expandable PS4 -> PS5 Save Transfer Steps */}
        {saveTransferRows.length > 0 && (
          <details className="mako-inset group">
            <summary className="mako-touch flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-left [&::-webkit-details-marker]:hidden">
              <span className="block">
                <span className="block font-hud text-base font-bold uppercase tracking-wide text-[var(--text-primary)]">
                  PS4 → PS5 Intergrade Save Transfer &amp; Trophy Auto-Pop Steps
                </span>
                <span className="block text-xs text-[var(--text-muted)]">
                  Requires the in-game Square Enix upload/download menu (standard PS cloud saves do
                  not cross-load directly)
                </span>
              </span>
              <ChevronDown
                className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <div className="grid gap-3 border-t border-[var(--border-subtle)] p-4 md:grid-cols-2">
              {saveTransferRows.map((row) => (
                <div key={`transfer-${row.platform}`} className="mako-plate space-y-2 p-3 text-xs">
                  <p className="font-hud text-sm font-bold uppercase text-[var(--accent-mako-strong)]">
                    {row.editionTitle}
                  </p>
                  <ol className="list-decimal space-y-1.5 pl-5 leading-relaxed text-[var(--text-secondary)]">
                    {(row.saveTransferSteps ?? []).map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </details>
        )}
      </section>

      {/* Intergrade vs. PS4 Differences & 2026 Streamlined Progression Warnings */}
      <section className="mako-plate space-y-4 p-4 sm:p-5">
        <div>
          <h2 className="font-hud text-xl font-bold uppercase tracking-wide text-[var(--text-primary)]">
            Intergrade vs. PS4 Differences &amp; 2026 Streamlined Progression Warnings
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Key combat balance changes, content additions, and trophy safety warnings for the 2024
            Head Start and January 2026 Streamlined Progression updates.
          </p>
        </div>

        <div className="space-y-3">
          {INTERGRADE_VS_PS4_DIFFS.map((diff) => {
            const isWarning = diff.severity === 'warning';
            return (
              <article
                key={diff.id}
                className={`mako-inset space-y-2.5 p-3.5 text-xs ${
                  isWarning ? 'border-l-[3px] border-l-[var(--accent-crimson)]' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-hud text-base font-bold text-[var(--text-primary)]">
                    <SpoilerText text={diff.feature} spoilerSafe={spoilerSafe} />
                  </h3>
                  {isWarning && (
                    <span className="mako-badge-crimson rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
                      Trophy Watchpoint
                    </span>
                  )}
                </div>

                <dl className="grid gap-2.5 sm:grid-cols-2">
                  <div className="mako-plate p-2.5">
                    <dt className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      PS4 Original Base
                    </dt>
                    <dd className="mt-1 leading-relaxed text-[var(--text-secondary)]">
                      <SpoilerText text={diff.ps4Base} spoilerSafe={spoilerSafe} />
                    </dd>
                  </div>
                  <div className="mako-plate p-2.5">
                    <dt className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--accent-mako-strong)]">
                      Intergrade (PS5 / PC / Xbox / Switch 2)
                    </dt>
                    <dd className="mt-1 leading-relaxed text-[var(--text-primary)]">
                      <SpoilerText text={diff.intergrade} spoilerSafe={spoilerSafe} />
                    </dd>
                  </div>
                </dl>

                {diff.warningNote && (
                  <div className="mako-callout-crimson flex items-start gap-2 p-3 text-xs text-[var(--text-primary)]">
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-crimson-strong)]"
                      aria-hidden="true"
                    />
                    <p className="font-semibold leading-relaxed">{diff.warningNote}</p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
