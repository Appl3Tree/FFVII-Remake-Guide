import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ChevronDown,
  Crosshair,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import {
  ENEMY_INTEL_BESTIARY,
  ENEMY_SKILL_GUIDE,
  INTERMISSION_INTEL_TRAPS,
} from '../../data/enemyIntelBestiary';
import { getProgressSummary } from '../../data/progressIds';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { cleanSpoilerText, safeTitle } from '../../lib/spoiler';
import { foldSearch, tokenizeQuery } from '../../lib/textSearch';
import type { EnemyIntelCategory, EnemyIntelEntry } from '../../types/guide';
import { AtbStaggerGauge } from '../ui/AtbStaggerGauge';
import { AssessReticleIcon, MateriaOrbIcon } from '../ui/GameIcons';
import { MakoCheckbox } from '../ui/MakoCheckbox';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerRevealTitle, SpoilerText } from '../ui/SpoilerText';
import { scheduleAnchorFocus, type NavigationRequest } from '../ui/tabListNav';
import { EnemyIntelDossierBody } from './entryBodies';

type CampaignFilter = 'All' | 'Base' | 'INTERmission';
type CategoryFilter = 'All' | EnemyIntelCategory;

const PAGE_SIZE = 40;

const CAMPAIGN_OPTIONS: readonly CampaignFilter[] = ['All', 'Base', 'INTERmission'];

const CATEGORY_OPTIONS: readonly CategoryFilter[] = [
  'All',
  'Shinra Troops',
  'Shinra Weapons & Bio-Weapons',
  'Slum Dwellers',
  'Wild Creatures & Experiments',
  'Bosses, VR & Finale',
  'Episode INTERmission',
];

const BESTIARY_BY_ID: ReadonlyMap<string, EnemyIntelEntry> = new Map(
  ENEMY_INTEL_BESTIARY.map((entry) => [entry.id, entry]),
);

const BESTIARY_INDEX_BY_ID: ReadonlyMap<string, number> = new Map(
  ENEMY_INTEL_BESTIARY.map((entry, idx) => [entry.id, idx]),
);

function computeLimitForEnemy(enemyId: string): number {
  const idx = BESTIARY_INDEX_BY_ID.get(enemyId);
  if (idx === undefined) return PAGE_SIZE;
  return Math.max(PAGE_SIZE, Math.ceil((idx + 1) / PAGE_SIZE) * PAGE_SIZE);
}

function formatIntelCode(entry: EnemyIntelEntry): string {
  const num = String(entry.intelNumber).padStart(3, '0');
  return entry.campaign === 'INTERmission' ? `DLC #${num}` : `Base #${num}`;
}

export function EnemyIntelBestiaryView({
  pendingNav,
  onConsumeNav,
}: {
  pendingNav: NavigationRequest | null;
  onConsumeNav: () => void;
}) {
  const { state, isChecked, toggleChecked } = useGuideProgress();
  const spoilerSafe = state.preferences.spoilerSafe;
  const platform = state.preferences.platform;
  const isPs4 = platform === 'ps4';

  const [campaign, setCampaign] = useState<CampaignFilter>('All');
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [criticalStealsOnly, setCriticalStealsOnly] = useState(false);
  const [enemySkillOnly, setEnemySkillOnly] = useState(false);
  const [bossesOnly, setBossesOnly] = useState(false);
  const [hardModeOnly, setHardModeOnly] = useState(false);
  const [hideAssessed, setHideAssessed] = useState(false);
  const [query, setQuery] = useState('');
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  const localJumpCancelRef = useRef<(() => void) | null>(null);

  const cancelLocalJump = useCallback(() => {
    if (localJumpCancelRef.current) {
      localJumpCancelRef.current();
      localJumpCancelRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cancelLocalJump();
    };
  }, [cancelLocalJump]);

  const resetFilters = useCallback((limit = PAGE_SIZE) => {
    setCampaign('All');
    setCategory('All');
    setCriticalStealsOnly(false);
    setEnemySkillOnly(false);
    setBossesOnly(false);
    setHardModeOnly(false);
    setHideAssessed(false);
    setQuery('');
    setVisibleLimit(limit);
  }, []);

  const jumpToEnemy = useCallback(
    (enemyId: string) => {
      cancelLocalJump();
      resetFilters(computeLimitForEnemy(enemyId));
      localJumpCancelRef.current = scheduleAnchorFocus(enemyId, () => {
        localJumpCancelRef.current = null;
      });
    },
    [cancelLocalJump, resetFilters],
  );

  useEffect(() => {
    if (!pendingNav || pendingNav.view !== 'bestiary') return;
    if (!pendingNav.anchorId) {
      onConsumeNav();
      return;
    }
    cancelLocalJump();
    resetFilters(computeLimitForEnemy(pendingNav.anchorId));
    return scheduleAnchorFocus(pendingNav.anchorId, onConsumeNav);
  }, [pendingNav, onConsumeNav, cancelLocalJump, resetFilters]);

  const summary = useMemo(
    () => getProgressSummary(state.checked, platform),
    [state.checked, platform],
  );

  const basePercent =
    summary.baseBestiaryTotal > 0
      ? Math.round((summary.baseBestiaryDone / summary.baseBestiaryTotal) * 100)
      : 0;
  const dlcPercent =
    summary.dlcBestiaryTotal > 0
      ? Math.round((summary.dlcBestiaryDone / summary.dlcBestiaryTotal) * 100)
      : 0;

  const hasActiveFilters =
    campaign !== 'All' ||
    category !== 'All' ||
    criticalStealsOnly ||
    enemySkillOnly ||
    bossesOnly ||
    hardModeOnly ||
    hideAssessed ||
    query.trim().length > 0;

  const searchHaystacks = useMemo(() => {
    const map = new Map<string, string>();
    for (const entry of ENEMY_INTEL_BESTIARY) {
      const padded = String(entry.intelNumber).padStart(3, '0');
      map.set(
        entry.id,
        foldSearch(
          [
            safeTitle(entry.name, entry.spoilerSafeName, spoilerSafe),
            `#${padded}`,
            `#${entry.intelNumber}`,
            entry.category,
            cleanSpoilerText(entry.chapters, spoilerSafe),
            cleanSpoilerText(entry.weaknessesAndAffinities, spoilerSafe),
            cleanSpoilerText(entry.statusImmunities, spoilerSafe),
            cleanSpoilerText(entry.dropsAndSteal, spoilerSafe),
            cleanSpoilerText(entry.staggerMechanics, spoilerSafe),
            cleanSpoilerText(entry.criticalSteal ?? '', spoilerSafe),
            entry.enemySkill ?? '',
          ].join(' '),
        ),
      );
    }
    return map;
  }, [spoilerSafe]);

  const matchingEntries = useMemo(() => {
    const tokens = tokenizeQuery(query);
    return ENEMY_INTEL_BESTIARY.filter((entry) => {
      if (campaign !== 'All' && entry.campaign !== campaign) return false;
      if (category !== 'All' && entry.category !== category) return false;
      if (criticalStealsOnly && !entry.criticalSteal) return false;
      if (enemySkillOnly && !entry.enemySkill) return false;
      if (bossesOnly && !entry.isBoss) return false;
      if (hardModeOnly && !entry.hardModeOnly) return false;

      if (tokens.length > 0) {
        const searchable = searchHaystacks.get(entry.id) ?? '';
        if (!tokens.every((token) => searchable.includes(token))) return false;
      }

      return true;
    });
  }, [
    campaign,
    category,
    criticalStealsOnly,
    enemySkillOnly,
    bossesOnly,
    hardModeOnly,
    query,
    searchHaystacks,
  ]);

  const assessedFilter = hideAssessed ? state.checked : null;

  const filteredEntries = useMemo(() => {
    if (!assessedFilter) return matchingEntries;
    return matchingEntries.filter((entry) => !assessedFilter[entry.id]);
  }, [matchingEntries, assessedFilter]);

  const visibleEntries = useMemo(
    () => filteredEntries.slice(0, visibleLimit),
    [filteredEntries, visibleLimit],
  );

  const remainingCount = Math.max(0, filteredEntries.length - visibleEntries.length);

  return (
    <div className="space-y-5">
      {/* Header & Live Assess Progress */}
      <section className="mako-plate mako-hud-rule p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--accent-mako-strong)]">
              <AssessReticleIcon className="h-4 w-4" />
              <span>Sector 4 · Tactical Combat Analysis</span>
            </p>
            <h1 className="mt-1 font-hud text-2xl font-bold uppercase tracking-wide text-[var(--text-primary)] sm:text-3xl">
              Enemy Intel Bestiary (115 Base + 48 INTERmission)
            </h1>
            <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              Track every Assess entry across Midgar and Episode INTERmission with elemental
              weaknesses, status immunities, stagger triggers, Enemy Skill sources, and critical
              Steal alerts.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <span className="mako-badge-teal rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold">
              Base: {summary.baseBestiaryDone}/{summary.baseBestiaryTotal}
            </span>
            <span className="mako-badge-violet rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold">
              DLC: {summary.dlcBestiaryDone}/{summary.dlcBestiaryTotal}
            </span>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="mako-inset space-y-1.5 p-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[var(--text-primary)]">
                Base Campaign Assessed {isPs4 ? '(PS4 Play Log)' : '(Intergrade Play Log)'}
              </span>
              <span className="font-mono font-bold text-[var(--accent-mako-strong)]">
                {summary.baseBestiaryDone} / {summary.baseBestiaryTotal} ({basePercent}%)
              </span>
            </div>
            <AtbStaggerGauge
              value={summary.baseBestiaryDone}
              max={summary.baseBestiaryTotal}
              variant="atb"
              showScaleTags
              ariaLabel={`Base campaign enemies assessed: ${summary.baseBestiaryDone} of ${summary.baseBestiaryTotal}`}
            />
            {isPs4 && (
              <p className="text-[11px] text-[var(--text-muted)]">
                PS4 Original excludes #115 (Intergrade-only VR superboss).
              </p>
            )}
          </div>

          <div className="mako-inset space-y-1.5 p-3">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[var(--text-primary)]">
                Episode INTERmission Assessed
              </span>
              <span className="font-mono font-bold text-[var(--accent-violet-strong)]">
                {summary.dlcBestiaryDone} / {summary.dlcBestiaryTotal} ({dlcPercent}%)
              </span>
            </div>
            <AtbStaggerGauge
              value={summary.dlcBestiaryDone}
              max={summary.dlcBestiaryTotal}
              variant="violet"
              showScaleTags
              ariaLabel={`Episode INTERmission enemies assessed: ${summary.dlcBestiaryDone} of ${summary.dlcBestiaryTotal}`}
            />
            {isPs4 && (
              <p className="text-[11px] text-[var(--text-muted)]">
                Separate Episode INTERmission Play Log (Intergrade editions only).
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Collapsible Quick-Reference Panels */}
      <div className="grid gap-3 lg:grid-cols-2">
        {/* 4 Base Enemy Skills Tracker */}
        <details className="mako-plate group">
          <summary className="mako-touch flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-left [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-2.5">
              <MateriaOrbIcon tone="command" className="h-4 w-4 shrink-0" />
              <span className="block">
                <span className="block font-hud text-base font-bold uppercase tracking-wide text-[var(--text-primary)]">
                  4 Base Enemy Skills Tracker (Master of Mimicry)
                </span>
                <span className="block text-xs text-[var(--text-muted)]">
                  Source enemies, trigger attacks, Hard Mode gate, and learning tips
                </span>
              </span>
            </span>
            <ChevronDown
              className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>

          <div className="space-y-3 border-t border-[var(--border-subtle)] p-4">
            {ENEMY_SKILL_GUIDE.map((skill) => (
              <div key={skill.id} className="mako-inset space-y-2 p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-hud text-sm font-bold uppercase tracking-wide text-[var(--text-primary)]">
                    {skill.skillName}
                  </h3>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mako-badge-cyan rounded-[2px] px-2 py-0.5 font-mono font-bold">
                      Trigger: {skill.triggerAttack}
                    </span>
                    <span
                      className={`rounded-[2px] px-2 py-0.5 font-bold ${
                        skill.hardModeOnly ? 'mako-badge-amber' : 'mako-badge-teal'
                      }`}
                    >
                      {skill.hardModeOnly ? 'Hard Mode Only' : 'Any Difficulty'}
                    </span>
                  </div>
                </div>

                <p className="text-[var(--text-primary)]">{skill.effect}</p>
                <p className="text-[var(--text-secondary)]">
                  <span className="font-semibold text-[var(--text-primary)]">Availability: </span>
                  {skill.availability}
                </p>
                <p className="mako-callout-cyan p-2 text-[var(--text-primary)]">
                  <span className="font-bold text-[var(--accent-cyan-strong)]">Tip: </span>
                  {skill.tip}
                </p>

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="font-semibold text-[var(--text-muted)]">Sources:</span>
                  {skill.sourceIds.map((srcId, idx) => {
                    const enemy = BESTIARY_BY_ID.get(srcId);
                    const fallbackName = skill.sourceNames[idx] ?? srcId;
                    const label = enemy
                      ? safeTitle(enemy.name, enemy.spoilerSafeName, spoilerSafe)
                      : fallbackName;
                    return (
                      <button
                        key={srcId}
                        type="button"
                        onClick={() => jumpToEnemy(srcId)}
                        className="mako-btn-ghost mako-touch inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold"
                      >
                        <ArrowDownRight
                          className="h-3.5 w-3.5 text-[var(--accent-mako-strong)]"
                          aria-hidden="true"
                        />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </details>

        {/* 6 Episode INTERmission Enemy Intel Traps */}
        <details className="mako-plate group">
          <summary className="mako-touch flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-left [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-2.5">
              <ShieldAlert
                className="h-4 w-4 shrink-0 text-[var(--accent-violet-strong)]"
                aria-hidden="true"
              />
              <span className="block">
                <span className="block font-hud text-base font-bold uppercase tracking-wide text-[var(--text-primary)]">
                  6 Episode INTERmission Enemy Intel Traps
                </span>
                <span className="block text-xs text-[var(--text-muted)]">
                  Backtrack-only foes, branched Ch. 2 trials, ejection rules, and non-Intel decoys
                </span>
              </span>
            </span>
            <ChevronDown
              className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>

          <div className="space-y-3 border-t border-[var(--border-subtle)] p-4">
            {INTERMISSION_INTEL_TRAPS.map((trap) => (
              <div key={trap.id} className="mako-inset space-y-2 p-3 text-xs">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="font-hud text-sm font-bold text-[var(--text-primary)]">
                    <SpoilerText text={trap.title} spoilerSafe={spoilerSafe} />
                  </h3>
                  <span className="mako-badge-violet shrink-0 rounded-[2px] px-2 py-0.5 font-mono font-bold">
                    {trap.intelNumbers}
                  </span>
                </div>
                <p className="font-mono text-[11px] text-[var(--text-muted)]">
                  <SpoilerText text={trap.chapter} spoilerSafe={spoilerSafe} />
                </p>
                <div className="mako-callout-amber p-2 text-[var(--text-primary)]">
                  <span className="font-bold text-[var(--accent-amber-strong)]">Trap: </span>
                  <SpoilerText text={trap.warning} spoilerSafe={spoilerSafe} />
                </div>
                <p className="leading-relaxed text-[var(--text-secondary)]">
                  <span className="font-semibold text-[var(--text-primary)]">Resolution: </span>
                  <SpoilerText text={trap.resolution} spoilerSafe={spoilerSafe} />
                </p>
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="font-semibold text-[var(--text-muted)]">Locate Intel:</span>
                  {trap.relatedIds.map((relId) => {
                    const enemy = BESTIARY_BY_ID.get(relId);
                    if (!enemy) return null;
                    const label = safeTitle(enemy.name, enemy.spoilerSafeName, spoilerSafe);
                    return (
                      <button
                        key={relId}
                        type="button"
                        onClick={() => jumpToEnemy(relId)}
                        className="mako-btn-ghost mako-touch inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold"
                      >
                        <ArrowDownRight
                          className="h-3.5 w-3.5 text-[var(--accent-violet-strong)]"
                          aria-hidden="true"
                        />
                        <span>
                          #{String(enemy.intelNumber).padStart(2, '0')} {label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </details>
      </div>

      {/* Filter Controls */}
      <section aria-label="Bestiary filters" className="mako-plate space-y-3 p-4">
        <div className="grid gap-3 md:grid-cols-12">
          {/* Instant Text Search */}
          <div className="md:col-span-6">
            <label
              htmlFor="bestiary-search-input"
              className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
            >
              Instant Search
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                id="bestiary-search-input"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisibleLimit(PAGE_SIZE);
                }}
                placeholder="Search enemy, #number, chapter, weakness, drop, steal, stagger…"
                className="mako-control w-full pl-9 pr-11 text-sm"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setVisibleLimit(PAGE_SIZE);
                  }}
                  aria-label="Clear bestiary search"
                  className="mako-touch absolute right-0 top-0 inline-flex h-11 w-11 items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Campaign Pills */}
          <div className="md:col-span-3">
            <span className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Campaign
            </span>
            <div role="group" aria-label="Campaign filter" className="grid grid-cols-3 gap-1.5">
              {CAMPAIGN_OPTIONS.map((opt) => {
                const active = campaign === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setCampaign(opt);
                      if (opt === 'Base' && category === 'Episode INTERmission') {
                        setCategory('All');
                      } else if (opt === 'INTERmission' && category !== 'All') {
                        setCategory('Episode INTERmission');
                      }
                      setVisibleLimit(PAGE_SIZE);
                    }}
                    className={`mako-touch px-2 py-2 text-xs font-bold ${
                      active ? 'mako-btn-active' : 'mako-btn-ghost'
                    }`}
                  >
                    {opt === 'INTERmission' ? 'DLC' : opt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Select */}
          <div className="md:col-span-3">
            <label
              htmlFor="bestiary-category-select"
              className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
            >
              Category
            </label>
            <select
              id="bestiary-category-select"
              value={category}
              onChange={(e) => {
                const next = e.target.value as CategoryFilter;
                setCategory(next);
                if (next === 'Episode INTERmission' && campaign === 'Base') {
                  setCampaign('All');
                }
                setVisibleLimit(PAGE_SIZE);
              }}
              className="mako-control w-full px-3 text-xs font-semibold"
            >
              {CATEGORY_OPTIONS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Special Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
          <div role="group" aria-label="Special bestiary filters" className="flex flex-wrap gap-1.5">
            <button
              type="button"
              aria-pressed={criticalStealsOnly}
              onClick={() => {
                setCriticalStealsOnly((prev) => !prev);
                setVisibleLimit(PAGE_SIZE);
              }}
              className={`mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold ${
                criticalStealsOnly ? 'mako-btn-active' : 'mako-btn-ghost'
              }`}
            >
              <AlertTriangle
                className="h-3.5 w-3.5 text-[var(--accent-crimson-strong)]"
                aria-hidden="true"
              />
              <span>Critical Steals Only</span>
            </button>

            <button
              type="button"
              aria-pressed={enemySkillOnly}
              onClick={() => {
                setEnemySkillOnly((prev) => !prev);
                setVisibleLimit(PAGE_SIZE);
              }}
              className={`mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold ${
                enemySkillOnly ? 'mako-btn-active' : 'mako-btn-ghost'
              }`}
            >
              <Sparkles
                className="h-3.5 w-3.5 text-[var(--accent-cyan-strong)]"
                aria-hidden="true"
              />
              <span>Enemy Skill Sources</span>
            </button>

            <button
              type="button"
              aria-pressed={bossesOnly}
              onClick={() => {
                setBossesOnly((prev) => !prev);
                setVisibleLimit(PAGE_SIZE);
              }}
              className={`mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold ${
                bossesOnly ? 'mako-btn-active' : 'mako-btn-ghost'
              }`}
            >
              <Swords
                className="h-3.5 w-3.5 text-[var(--accent-amber-strong)]"
                aria-hidden="true"
              />
              <span>Bosses Only</span>
            </button>

            <button
              type="button"
              aria-pressed={hardModeOnly}
              onClick={() => {
                setHardModeOnly((prev) => !prev);
                setVisibleLimit(PAGE_SIZE);
              }}
              className={`mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold ${
                hardModeOnly ? 'mako-btn-active' : 'mako-btn-ghost'
              }`}
            >
              <Crosshair
                className="h-3.5 w-3.5 text-[var(--accent-amber-strong)]"
                aria-hidden="true"
              />
              <span>Hard Mode Only</span>
            </button>

            <button
              type="button"
              aria-pressed={hideAssessed}
              onClick={() => {
                setHideAssessed((prev) => !prev);
                setVisibleLimit(PAGE_SIZE);
              }}
              className={`mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold ${
                hideAssessed ? 'mako-btn-active' : 'mako-btn-ghost'
              }`}
            >
              <span>Hide Assessed</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <p role="status" className="font-mono text-xs text-[var(--text-muted)]">
              Showing {visibleEntries.length} of {filteredEntries.length}
              {filteredEntries.length !== ENEMY_INTEL_BESTIARY.length
                ? ` (${ENEMY_INTEL_BESTIARY.length} total)`
                : ''}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => resetFilters()}
                className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Enemy Intel Card Grid */}
      {filteredEntries.length === 0 ? (
        <section className="mako-plate p-8 text-center">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            No Enemy Intel entries match your current filter combination.
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Clear your search or relax one of the active toggles to browse all 163 enemies.
          </p>
          <button
            type="button"
            onClick={() => resetFilters()}
            className="mako-btn-primary mako-touch mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset All Filters</span>
          </button>
        </section>
      ) : (
        <>
          <div className="grid gap-3 md:grid-cols-2">
            {visibleEntries.map((entry) => {
              const assessed = isChecked(entry.id);
              const safeLabel = safeTitle(entry.name, entry.spoilerSafeName, spoilerSafe);
              const code = formatIntelCode(entry);

              return (
                <article
                  key={entry.id}
                  id={entry.id}
                  tabIndex={-1}
                  className={`mako-plate flex flex-col gap-3 p-3.5 transition-colors sm:p-4 ${
                    assessed ? 'border-l-[3px] border-l-[var(--accent-mako)]' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2">
                      <MakoCheckbox
                        checked={assessed}
                        onChange={() => toggleChecked(entry.id)}
                        ariaLabel={`Mark ${code} ${safeLabel} as assessed`}
                      />
                      <div className="min-w-0 pt-1.5">
                        <h3 className="font-hud text-lg font-bold leading-snug text-[var(--text-primary)]">
                          {entry.spoilerSafeName ? (
                            <SpoilerRevealTitle
                              safeText={entry.spoilerSafeName}
                              realText={entry.name}
                              itemLabel={code}
                              spoilerSafe={spoilerSafe}
                            />
                          ) : (
                            <SpoilerText text={entry.name} spoilerSafe={spoilerSafe} />
                          )}
                        </h3>
                      </div>
                    </div>

                    {assessed && (
                      <span className="mako-badge-teal mt-1.5 shrink-0 rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
                        Assessed
                      </span>
                    )}
                  </div>

                  <EnemyIntelDossierBody entry={entry} spoilerSafe={spoilerSafe} />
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
                onClick={() => setVisibleLimit(filteredEntries.length)}
                className="mako-btn-ghost mako-touch px-5 py-2.5 text-xs font-bold uppercase tracking-wider"
              >
                Show All ({filteredEntries.length} matching)
              </button>
            </div>
          )}
        </>
      )}

      {/* Bestiary Scratchpad */}
      <ScratchpadBox
        noteKey="bestiary-notes"
        label="Enemy Intel & Assess Notes"
        placeholder="Log rare Cactuar attempts, Chapter 2 INTERmission trial branches remaining, or Hard Mode VR Assess reminders…"
      />
    </div>
  );
}
