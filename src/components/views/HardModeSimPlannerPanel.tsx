import { useEffect, useId, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Compass,
  RotateCcw,
  Search,
  Shield,
  Sparkles,
  Swords,
  X,
  Zap,
} from 'lucide-react';
import {
  COMBAT_SIM_MASTER_LOADOUTS,
  HARD_MODE_CHAPTER_PLANS,
  HARD_MODE_CORE_RULES,
  SP_MANUSCRIPT_BUDGET,
  type CombatSimMasterLoadout,
  type HardModeCampaign,
} from '../../data/hardModePlanner';
import { cleanSpoilerText, safeTitle, scrollAndFocusElement } from '../../lib/spoiler';
import { foldSearch, tokenizeQuery } from '../../lib/textSearch';
import { SpoilerRevealTitle, SpoilerText } from '../ui/SpoilerText';

type CampaignFilter = 'All' | HardModeCampaign;

const CAMPAIGN_FILTERS: readonly { id: CampaignFilter; label: string }[] = [
  { id: 'All', label: 'All 20' },
  { id: 'Base Game', label: 'Base Ch. 1–18' },
  { id: 'INTERmission', label: 'INTERmission Ch. 1–2' },
];

const QUICK_JUMP_TARGETS = [
  { id: 'hm-rules', label: 'MP & Hard Rules' },
  { id: 'hm-sp-budget', label: 'SP & Ch. 9 Split' },
  { id: 'hm-chapters', label: '20-Chapter Planner' },
  { id: 'hm-simulators', label: 'Combat Sim Loadouts' },
] as const;

function isSimAnchorId(id: string): id is CombatSimMasterLoadout['id'] {
  return (
    id === 'hm-sim-top-secrets' ||
    id === 'hm-sim-secret-vr' ||
    id === 'hm-sim-dlc-top-secrets'
  );
}

export function HardModeSimPlannerPanel({
  spoilerSafe,
  focusRequest = null,
}: {
  spoilerSafe: boolean;
  focusRequest?: { anchorId: string; nonce: number } | null;
}) {
  const chapterSearchId = useId();
  const [campaignFilter, setCampaignFilter] = useState<CampaignFilter>('All');
  const [chapterQuery, setChapterQuery] = useState('');
  const [selectedGauntletId, setSelectedGauntletId] = useState<CombatSimMasterLoadout['id']>(() =>
    focusRequest && isSimAnchorId(focusRequest.anchorId)
      ? focusRequest.anchorId
      : 'hm-sim-top-secrets',
  );
  const [selectedBuildIndex, setSelectedBuildIndex] = useState(0);

  const reqAnchor = focusRequest?.anchorId ?? null;
  const reqNonce = focusRequest?.nonce ?? null;

  useEffect(() => {
    if (!reqAnchor) return;

    if (reqAnchor.startsWith('hm-ch-')) {
      setCampaignFilter('All');
      setChapterQuery('');
    } else if (isSimAnchorId(reqAnchor)) {
      setSelectedGauntletId(reqAnchor);
      setSelectedBuildIndex(0);
    }
  }, [reqAnchor, reqNonce]);

  const filteredChapters = useMemo(() => {
    const tokens = tokenizeQuery(chapterQuery);
    return HARD_MODE_CHAPTER_PLANS.filter((plan) => {
      if (campaignFilter !== 'All' && plan.campaign !== campaignFilter) {
        return false;
      }
      if (tokens.length === 0) return true;

      const resolvedTitle = safeTitle(
        plan.chapterTitle,
        plan.spoilerSafeChapterTitle,
        spoilerSafe,
      );
      const resolvedBosses = safeTitle(
        plan.keyBosses,
        plan.spoilerSafeKeyBosses,
        spoilerSafe,
      );
      const searchable = foldSearch(
        cleanSpoilerText(
          [
            plan.displayNumber,
            plan.campaign,
            resolvedTitle,
            resolvedBosses,
            plan.makoShardBudget,
            plan.exitRule,
            ...plan.manuscriptDrops,
            ...plan.bossTactics,
            ...plan.recommendedMateria,
          ].join(' '),
          spoilerSafe,
        ),
      );
      return tokens.every((token) => searchable.includes(token));
    });
  }, [campaignFilter, chapterQuery, spoilerSafe]);

  const activeGauntlet = useMemo(() => {
    return (
      COMBAT_SIM_MASTER_LOADOUTS.find((sim) => sim.id === selectedGauntletId) ??
      COMBAT_SIM_MASTER_LOADOUTS[0]!
    );
  }, [selectedGauntletId]);

  const safeBuildIndex =
    selectedBuildIndex >= 0 && selectedBuildIndex < activeGauntlet.partyBuilds.length
      ? selectedBuildIndex
      : 0;
  const activeBuild = activeGauntlet.partyBuilds[safeBuildIndex] ?? activeGauntlet.partyBuilds[0]!;

  return (
    <div className="space-y-6">
      {/* Header & Quick-Jump Bar */}
      <section className="mako-hud-rule space-y-3.5 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="space-y-1">
            <h2 className="inline-flex items-center gap-2 font-hud text-lg font-bold uppercase tracking-wider text-[var(--text-primary)] sm:text-xl">
              <Zap className="h-5 w-5 text-[var(--accent-mako-strong)]" aria-hidden="true" />
              <span>
                <SpoilerText
                  text="Hard Mode MP Conservation, 20-Chapter Manuscript Planner & Combat Simulator Loadouts"
                  spoilerSafe={spoilerSafe}
                  allowReveal
                />
              </span>
            </h2>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              <SpoilerText
                text="Plan your Mako Shard refills, track all 44 Base Hard manuscripts and 14 INTERmission paired drops (28 books), and equip battle-tested party setups for all three endgame simulator gauntlets."
                spoilerSafe={spoilerSafe}
                allowReveal
              />
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="mako-badge-teal rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold">
              <SpoilerText text="356 SP Cap" spoilerSafe={spoilerSafe} allowReveal />
            </span>
            <span className="mako-badge-amber rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold">
              <SpoilerText text="20 Chapters" spoilerSafe={spoilerSafe} allowReveal />
            </span>
            <span className="mako-badge-violet rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold">
              <SpoilerText text="3 Endgame Sims" spoilerSafe={spoilerSafe} allowReveal />
            </span>
          </div>
        </div>

        <nav
          aria-label="Hard Mode planner quick jump"
          className="flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] pt-3"
        >
          {QUICK_JUMP_TARGETS.map((target) => (
            <button
              key={target.id}
              type="button"
              onClick={() => scrollAndFocusElement(target.id)}
              className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
            >
              <Compass className="h-3.5 w-3.5 text-[var(--accent-mako-strong)]" aria-hidden="true" />
              <span>{target.label}</span>
            </button>
          ))}
        </nav>
      </section>

      {/* Section 1: 6 Core Hard Mode MP & Conservation Rules */}
      <section
        id="hm-rules"
        tabIndex={-1}
        className="mako-plate scroll-mt-36 space-y-4 p-4 outline-none sm:scroll-mt-28 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="inline-flex items-center gap-2 font-hud text-base font-bold uppercase tracking-wider text-[var(--text-primary)] sm:text-lg">
            <Shield className="h-5 w-5 text-[var(--accent-mako-strong)]" aria-hidden="true" />
            <span>
              <SpoilerText
                text="Hard Mode MP Conservation & Core Survival Rules"
                spoilerSafe={spoilerSafe}
                allowReveal
              />
            </span>
          </h3>
          <span className="mako-badge-teal rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold">
            <SpoilerText text="6 Core Rules" spoilerSafe={spoilerSafe} allowReveal />
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {HARD_MODE_CORE_RULES.map((rule) => (
            <article key={rule.id} className="mako-inset flex flex-col gap-2 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-hud text-sm font-bold uppercase tracking-wide text-[var(--text-primary)]">
                  <SpoilerText text={rule.title} spoilerSafe={spoilerSafe} allowReveal />
                </h4>
                <span className="mako-badge-amber rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
                  <SpoilerText text={rule.badge} spoilerSafe={spoilerSafe} allowReveal />
                </span>
              </div>
              <p className="text-xs font-semibold leading-snug text-[var(--accent-mako-strong)]">
                <SpoilerText text={rule.headline} spoilerSafe={spoilerSafe} allowReveal />
              </p>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                <SpoilerText text={rule.detail} spoilerSafe={spoilerSafe} allowReveal />
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Section 2: Weapon SP Cap & Chapter 9 Split */}
      <section
        id="hm-sp-budget"
        tabIndex={-1}
        className="mako-plate scroll-mt-36 space-y-4 p-4 outline-none sm:scroll-mt-28 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="inline-flex items-center gap-2 font-hud text-base font-bold uppercase tracking-wider text-[var(--text-primary)] sm:text-lg">
            <BookOpen className="h-5 w-5 text-[var(--accent-amber-strong)]" aria-hidden="true" />
            <span>
              <SpoilerText
                text="Weapon SP Budget & Chapter 9 Sam vs. Madam M Manuscript Split"
                spoilerSafe={spoilerSafe}
                allowReveal
              />
            </span>
          </h3>
          <span className="mako-badge-amber rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold">
            <SpoilerText
              text="56 Base + 28 INTERmission"
              spoilerSafe={spoilerSafe}
              allowReveal
            />
          </span>
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          <div className="mako-inset space-y-2.5 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-hud text-sm font-bold uppercase tracking-wide text-[var(--accent-mako-strong)]">
                <SpoilerText text="Base Game SP & Manuscript Economy" spoilerSafe={spoilerSafe} allowReveal />
              </h4>
              <span className="mako-badge-teal rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
                <SpoilerText
                  text={`${SP_MANUSCRIPT_BUDGET.base.spCapPerCharacter} SP Cap`}
                  spoilerSafe={spoilerSafe}
                  allowReveal
                />
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-primary)]">
              <SpoilerText
                text={SP_MANUSCRIPT_BUDGET.base.summary}
                spoilerSafe={spoilerSafe}
                allowReveal
              />
            </p>
            <div className="mako-callout-amber p-2.5 text-xs leading-relaxed text-[var(--text-primary)]">
              <SpoilerText
                text={SP_MANUSCRIPT_BUDGET.base.levelSixBreakpointNote}
                spoilerSafe={spoilerSafe}
                allowReveal
              />
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              <SpoilerText
                text={SP_MANUSCRIPT_BUDGET.base.legacyExclusionNote}
                spoilerSafe={spoilerSafe}
                allowReveal
              />
            </p>
          </div>

          <div className="mako-inset space-y-2.5 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-hud text-sm font-bold uppercase tracking-wide text-[var(--accent-violet-strong)]">
                <SpoilerText
                  text="Episode INTERmission SP & Paired Books"
                  spoilerSafe={spoilerSafe}
                  allowReveal
                />
              </h4>
              <span className="mako-badge-violet rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
                <SpoilerText
                  text={`${SP_MANUSCRIPT_BUDGET.intermission.pairedDrops} Pairs (${SP_MANUSCRIPT_BUDGET.intermission.totalBooks} Books)`}
                  spoilerSafe={spoilerSafe}
                  allowReveal
                />
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-primary)]">
              <SpoilerText
                text={SP_MANUSCRIPT_BUDGET.intermission.summary}
                spoilerSafe={spoilerSafe}
                allowReveal
              />
            </p>
            <div className="mako-callout-violet space-y-1 p-2.5 text-xs leading-relaxed text-[var(--text-primary)]">
              <p className="font-semibold">
                <SpoilerText
                  text="Chapter 1 yields 10 paired drops (20 books: 7 Fort Condor Hard opponents + 3 bosses), and Chapter 2 yields 4 paired drops (8 books: 4 story bosses)."
                  spoilerSafe={spoilerSafe}
                  allowReveal
                />
              </p>
            </div>
          </div>
        </div>

        {/* Chapter 9 Sam vs Madam M Split */}
        <div className="mako-callout-amber space-y-3 p-4">
          <div className="space-y-1">
            <h4 className="font-hud text-sm font-bold uppercase tracking-wide text-[var(--accent-amber-strong)]">
              <SpoilerText
                text={SP_MANUSCRIPT_BUDGET.chapter9Split.headline}
                spoilerSafe={spoilerSafe}
                allowReveal
              />
            </h4>
            <p className="text-xs leading-relaxed text-[var(--text-primary)]">
              <SpoilerText
                text={SP_MANUSCRIPT_BUDGET.chapter9Split.twoRunRule}
                spoilerSafe={spoilerSafe}
                allowReveal
              />
            </p>
            <p className="text-xs font-semibold leading-relaxed text-[var(--text-secondary)]">
              <SpoilerText
                text={SP_MANUSCRIPT_BUDGET.chapter9Split.secondRunExitRule}
                spoilerSafe={spoilerSafe}
                allowReveal
              />
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {SP_MANUSCRIPT_BUDGET.chapter9Split.routes.map((route) => (
              <div key={route.id} className="mako-plate space-y-2 p-3">
                <p className="font-hud text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  <SpoilerText text={route.patron} spoilerSafe={spoilerSafe} allowReveal />
                </p>
                {route.questWithoutDrop && (
                  <p className="mako-badge-crimson rounded-[2px] px-2 py-0.5 text-xs font-semibold">
                    <SpoilerText
                      text={route.questWithoutDrop}
                      spoilerSafe={spoilerSafe}
                      allowReveal
                    />
                  </p>
                )}
                <ul className="space-y-1.5 text-xs text-[var(--text-primary)]">
                  {route.questsWithDrops.map((quest) => (
                    <li key={quest.questName} className="mako-inset space-y-0.5 p-2">
                      <p className="font-semibold text-[var(--text-primary)]">
                        <SpoilerText text={quest.questName} spoilerSafe={spoilerSafe} allowReveal />
                      </p>
                      <p className="text-[var(--text-secondary)]">
                        <SpoilerText text={quest.enemies} spoilerSafe={spoilerSafe} allowReveal />
                      </p>
                      <p className="font-mono text-[11px] font-bold text-[var(--accent-mako-strong)]">
                        <SpoilerText
                          text={quest.manuscript}
                          spoilerSafe={spoilerSafe}
                          allowReveal
                        />
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: 20-Chapter Hard Mode Planner */}
      <section
        id="hm-chapters"
        tabIndex={-1}
        className="mako-plate scroll-mt-36 space-y-4 p-4 outline-none sm:scroll-mt-28 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="inline-flex items-center gap-2 font-hud text-base font-bold uppercase tracking-wider text-[var(--text-primary)] sm:text-lg">
              <Swords className="h-5 w-5 text-[var(--accent-mako-strong)]" aria-hidden="true" />
              <span>
                <SpoilerText
                  text="20-Chapter Hard Mode Manuscript, Mako Shard & Boss Tactics Planner"
                  spoilerSafe={spoilerSafe}
                  allowReveal
                />
              </span>
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              <SpoilerText
                text="Filter by campaign or search any chapter, boss, Mako Shard count, manuscript, or Materia link."
                spoilerSafe={spoilerSafe}
                allowReveal
              />
            </p>
          </div>
          <span className="mako-badge-muted rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold">
            <SpoilerText
              text={`Showing ${filteredChapters.length} of ${HARD_MODE_CHAPTER_PLANS.length} Chapters`}
              spoilerSafe={spoilerSafe}
              allowReveal
            />
          </span>
        </div>

        {/* Campaign Filter + Live Search Controls */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          <div
            role="group"
            aria-label="Filter Hard Mode chapters by campaign"
            className="flex flex-wrap gap-1.5"
          >
            {CAMPAIGN_FILTERS.map((option) => {
              const active = campaignFilter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCampaignFilter(option.id)}
                  className={`mako-touch px-3 py-1.5 text-xs font-bold ${
                    active ? 'mako-btn-active' : 'mako-btn-ghost'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <div className="relative min-w-[220px] flex-1">
            <label htmlFor={chapterSearchId} className="sr-only">
              Filter 20-chapter Hard Mode planner
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              id={chapterSearchId}
              type="search"
              value={chapterQuery}
              onChange={(e) => setChapterQuery(e.target.value)}
              placeholder="Filter by chapter, boss, manuscript, Mako Shards, or Materia…"
              className="mako-control w-full pl-9 pr-9 text-sm"
            />
            {chapterQuery && (
              <button
                type="button"
                aria-label="Clear chapter planner search"
                onClick={() => setChapterQuery('')}
                className="mako-touch absolute right-1 top-1/2 inline-flex -translate-y-1/2 items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {(campaignFilter !== 'All' || chapterQuery !== '') && (
            <button
              type="button"
              onClick={() => {
                setCampaignFilter('All');
                setChapterQuery('');
              }}
              className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {/* Empty State or 20 Chapter Cards */}
        {filteredChapters.length === 0 ? (
          <div
            role="status"
            className="mako-inset space-y-2.5 p-6 text-center text-sm text-[var(--text-secondary)]"
          >
            <p>
              <SpoilerText
                text="No Hard Mode chapter plans match your current campaign filter and search query."
                spoilerSafe={spoilerSafe}
                allowReveal
              />
            </p>
            <button
              type="button"
              onClick={() => {
                setCampaignFilter('All');
                setChapterQuery('');
              }}
              className="mako-btn-active mako-touch inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Show All 20 Chapters</span>
            </button>
          </div>
        ) : (
          <div className="grid gap-3.5 lg:grid-cols-2">
            {filteredChapters.map((plan) => {
              const displayTitle = safeTitle(
                plan.chapterTitle,
                plan.spoilerSafeChapterTitle,
                spoilerSafe,
              );
              const manuscriptBadge =
                plan.campaign === 'INTERmission'
                  ? `${plan.hardManuscriptCount} Pairs (${plan.hardManuscriptBookCount} Books)`
                  : `${plan.hardManuscriptCount} Hard ${
                      plan.hardManuscriptCount === 1 ? 'Manuscript' : 'Manuscripts'
                    }`;

              return (
                <article
                  key={plan.id}
                  id={plan.id}
                  tabIndex={-1}
                  className="mako-plate scroll-mt-36 space-y-3 p-4 outline-none sm:scroll-mt-28"
                >
                  <header className="space-y-2 border-b border-[var(--border-subtle)] pb-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`${
                          plan.campaign === 'INTERmission'
                            ? 'mako-badge-violet'
                            : 'mako-badge-teal'
                        } rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold`}
                      >
                        <SpoilerText
                          text={plan.displayNumber}
                          spoilerSafe={spoilerSafe}
                          allowReveal
                        />
                      </span>
                      <span className="mako-badge-amber rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
                        <SpoilerText
                          text={manuscriptBadge}
                          spoilerSafe={spoilerSafe}
                          allowReveal
                        />
                      </span>
                      {plan.isCriticalMpGauntlet && (
                        <span className="mako-badge-crimson rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
                          <SpoilerText
                            text="Critical MP Gauntlet"
                            spoilerSafe={spoilerSafe}
                            allowReveal
                          />
                        </span>
                      )}
                    </div>

                    <h4 className="font-hud text-base font-bold text-[var(--text-primary)]">
                      <SpoilerRevealTitle
                        safeText={plan.spoilerSafeChapterTitle}
                        realText={plan.chapterTitle}
                        itemLabel={displayTitle}
                        spoilerSafe={spoilerSafe}
                      />
                    </h4>

                    <p className="text-xs text-[var(--text-secondary)]">
                      <span className="font-semibold text-[var(--text-primary)]">
                        <SpoilerText text="Key Bosses: " spoilerSafe={spoilerSafe} allowReveal />
                      </span>
                      <SpoilerText
                        safeText={plan.spoilerSafeKeyBosses}
                        realText={plan.keyBosses}
                        spoilerSafe={spoilerSafe}
                        allowReveal
                      />
                    </p>
                  </header>

                  {/* Mako Shard Budget */}
                  <div
                    className={`${
                      plan.isCriticalMpGauntlet ? 'mako-callout-crimson' : 'mako-callout-teal'
                    } space-y-1 p-2.5 text-xs leading-relaxed text-[var(--text-primary)]`}
                  >
                    <p
                      className={`inline-flex items-center gap-1.5 font-hud text-[11px] font-bold uppercase tracking-wider ${
                        plan.isCriticalMpGauntlet
                          ? 'text-[var(--accent-crimson-strong)]'
                          : 'text-[var(--accent-mako-strong)]'
                      }`}
                    >
                      {plan.isCriticalMpGauntlet && (
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>
                        <SpoilerText
                          text="Mako Shard & MP Budget"
                          spoilerSafe={spoilerSafe}
                          allowReveal
                        />
                      </span>
                    </p>
                    <p>
                      <SpoilerText
                        text={plan.makoShardBudget}
                        spoilerSafe={spoilerSafe}
                        allowReveal
                      />
                    </p>
                  </div>

                  {/* Manuscript Drops + Exit Rule */}
                  <div className="mako-inset space-y-1.5 p-2.5 text-xs">
                    <p className="font-hud text-[11px] font-bold uppercase tracking-wider text-[var(--accent-amber-strong)]">
                      <SpoilerText
                        text="Hard Mode Manuscript Drops"
                        spoilerSafe={spoilerSafe}
                        allowReveal
                      />
                    </p>
                    <ul className="space-y-1 pl-4 text-[var(--text-primary)]">
                      {plan.manuscriptDrops.map((drop) => (
                        <li key={drop} className="list-disc leading-relaxed">
                          <SpoilerText text={drop} spoilerSafe={spoilerSafe} allowReveal />
                        </li>
                      ))}
                    </ul>
                    <p className="border-t border-[var(--border-subtle)] pt-1.5 text-[var(--text-secondary)]">
                      <span className="font-semibold text-[var(--text-primary)]">
                        <SpoilerText text="Save & Exit Rule: " spoilerSafe={spoilerSafe} allowReveal />
                      </span>
                      <SpoilerText text={plan.exitRule} spoilerSafe={spoilerSafe} allowReveal />
                    </p>
                  </div>

                  {/* Boss Counter Tactics */}
                  <div className="space-y-1.5 text-xs">
                    <p className="font-hud text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      <SpoilerText
                        text="Hard Mode Counter Tactics"
                        spoilerSafe={spoilerSafe}
                        allowReveal
                      />
                    </p>
                    <ul className="space-y-1 pl-4 text-[var(--text-primary)]">
                      {plan.bossTactics.map((tactic) => (
                        <li key={tactic} className="list-disc leading-relaxed">
                          <SpoilerText text={tactic} spoilerSafe={spoilerSafe} allowReveal />
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Recommended Materia */}
                  <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border-subtle)] pt-2.5">
                    <span className="font-hud text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      <SpoilerText text="Materia:" spoilerSafe={spoilerSafe} allowReveal />
                    </span>
                    {plan.recommendedMateria.map((orb) => (
                      <span
                        key={orb}
                        className="mako-badge-cyan rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-semibold"
                      >
                        <SpoilerText text={orb} spoilerSafe={spoilerSafe} allowReveal />
                      </span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 4: Endgame Combat Simulator Master Loadouts */}
      <section
        id="hm-simulators"
        tabIndex={-1}
        className="mako-plate scroll-mt-36 space-y-4 p-4 outline-none sm:scroll-mt-28 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="inline-flex items-center gap-2 font-hud text-base font-bold uppercase tracking-wider text-[var(--text-primary)] sm:text-lg">
              <Sparkles className="h-5 w-5 text-[var(--accent-violet-strong)]" aria-hidden="true" />
              <span>
                <SpoilerText
                  text="Endgame Combat Simulator Master Loadouts"
                  spoilerSafe={spoilerSafe}
                  allowReveal
                />
              </span>
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              <SpoilerText
                text="Select a Hard Mode VR gauntlet and toggle between battle-tested party setups and round-by-round counters."
                spoilerSafe={spoilerSafe}
                allowReveal
              />
            </p>
          </div>
          <span className="mako-badge-violet rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold">
            <SpoilerText text="3 Endgame Gauntlets" spoilerSafe={spoilerSafe} allowReveal />
          </span>
        </div>

        {/* Gauntlet Selector */}
        <div
          role="group"
          aria-label="Select endgame Combat Simulator gauntlet"
          className="flex flex-wrap gap-1.5"
        >
          {COMBAT_SIM_MASTER_LOADOUTS.map((sim) => {
            const active = sim.id === activeGauntlet.id;
            const selectorLabel = safeTitle(
              sim.shortTabLabel,
              sim.spoilerSafeShortTabLabel,
              spoilerSafe,
            );

            return (
              <button
                key={sim.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSelectedGauntletId(sim.id);
                  setSelectedBuildIndex(0);
                }}
                className={`mako-touch px-3 py-2 text-xs font-bold ${
                  active ? 'mako-btn-active' : 'mako-btn-ghost'
                }`}
              >
                {selectorLabel}
              </button>
            );
          })}
        </div>

        {/* Active Gauntlet Wrapper */}
        <article
          id={activeGauntlet.id}
          tabIndex={-1}
          className="mako-plate scroll-mt-36 space-y-4 p-4 outline-none sm:scroll-mt-28 sm:p-5"
        >
          <header className="space-y-2 border-b border-[var(--border-subtle)] pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-hud text-base font-bold uppercase tracking-wide text-[var(--text-primary)] sm:text-lg">
                <SpoilerRevealTitle
                  safeText={activeGauntlet.spoilerSafeName}
                  realText={activeGauntlet.name}
                  itemLabel={safeTitle(
                    activeGauntlet.name,
                    activeGauntlet.spoilerSafeName,
                    spoilerSafe,
                  )}
                  spoilerSafe={spoilerSafe}
                />
              </h4>
              <span
                className={`${
                  activeGauntlet.campaign === 'Base Game'
                    ? 'mako-badge-teal'
                    : 'mako-badge-violet'
                } rounded-[2px] px-2.5 py-0.5 font-mono text-xs font-bold`}
              >
                <SpoilerText
                  text={activeGauntlet.campaign}
                  spoilerSafe={spoilerSafe}
                  allowReveal
                />
              </span>
            </div>

            <div className="grid gap-2.5 lg:grid-cols-3">
              <div className="mako-inset space-y-1 p-3 text-xs">
                <p className="font-hud text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  <SpoilerText text="Unlock Requirement" spoilerSafe={spoilerSafe} allowReveal />
                </p>
                <p className="leading-relaxed text-[var(--text-primary)]">
                  <SpoilerText
                    text={activeGauntlet.unlockRequirements}
                    spoilerSafe={spoilerSafe}
                    allowReveal
                  />
                </p>
              </div>

              <div className="mako-callout-amber space-y-1 p-3 text-xs">
                <p className="font-hud text-[11px] font-bold uppercase tracking-wider text-[var(--accent-amber-strong)]">
                  <SpoilerText
                    text="Between-Round Recovery"
                    spoilerSafe={spoilerSafe}
                    allowReveal
                  />
                </p>
                <p className="leading-relaxed text-[var(--text-primary)]">
                  <SpoilerText
                    text={activeGauntlet.betweenRoundRecovery}
                    spoilerSafe={spoilerSafe}
                    allowReveal
                  />
                </p>
              </div>

              <div className="mako-callout-teal space-y-1 p-3 text-xs">
                <p className="font-hud text-[11px] font-bold uppercase tracking-wider text-[var(--accent-mako-strong)]">
                  <SpoilerText text="Clear Reward" spoilerSafe={spoilerSafe} allowReveal />
                </p>
                <p className="leading-relaxed text-[var(--text-primary)]">
                  <SpoilerText
                    text={activeGauntlet.reward}
                    spoilerSafe={spoilerSafe}
                    allowReveal
                  />
                </p>
              </div>
            </div>
          </header>

          {/* Key Gauntlet Mechanics */}
          <div className="mako-inset space-y-1.5 p-3.5 text-xs">
            <p className="font-hud text-[11px] font-bold uppercase tracking-wider text-[var(--accent-crimson-strong)]">
              <SpoilerText text="Key Gauntlet Mechanics" spoilerSafe={spoilerSafe} allowReveal />
            </p>
            <ul className="space-y-1 pl-4 text-[var(--text-primary)]">
              {activeGauntlet.keyMechanics.map((mechanic) => (
                <li key={mechanic} className="list-disc leading-relaxed">
                  <SpoilerText text={mechanic} spoilerSafe={spoilerSafe} allowReveal />
                </li>
              ))}
            </ul>
          </div>

          {/* Party Build Switcher */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h5 className="font-hud text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
                <SpoilerText
                  text="Recommended Party Loadouts"
                  spoilerSafe={spoilerSafe}
                  allowReveal
                />
              </h5>
              <div
                role="group"
                aria-label="Select party build"
                className="flex flex-wrap gap-1.5"
              >
                {activeGauntlet.partyBuilds.map((build, idx) => {
                  const selected = idx === safeBuildIndex;
                  return (
                    <button
                      key={build.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSelectedBuildIndex(idx)}
                      className={`mako-touch px-3 py-1.5 text-xs font-bold ${
                        selected ? 'mako-btn-active' : 'mako-btn-ghost'
                      }`}
                    >
                      {cleanSpoilerText(build.label, spoilerSafe)}
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              <SpoilerText text={activeBuild.summary} spoilerSafe={spoilerSafe} allowReveal />
            </p>

            {/* Equipment & Materia Cards */}
            <div
              className={`grid gap-3 ${
                activeBuild.members.length === 2
                  ? 'md:grid-cols-2'
                  : 'md:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {activeBuild.members.map((member) => (
                <div key={member.character} className="mako-inset space-y-2 p-3.5 text-xs">
                  <p className="border-b border-[var(--border-subtle)] pb-1.5 font-hud text-sm font-bold uppercase tracking-wide text-[var(--accent-mako-strong)]">
                    <SpoilerText text={member.character} spoilerSafe={spoilerSafe} allowReveal />
                  </p>
                  <dl className="space-y-1.5">
                    <div>
                      <dt className="font-semibold text-[var(--text-muted)]">
                        <SpoilerText text="Weapon" spoilerSafe={spoilerSafe} allowReveal />
                      </dt>
                      <dd className="text-[var(--text-primary)]">
                        <SpoilerText text={member.weapon} spoilerSafe={spoilerSafe} allowReveal />
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[var(--text-muted)]">
                        <SpoilerText text="Armor" spoilerSafe={spoilerSafe} allowReveal />
                      </dt>
                      <dd className="text-[var(--text-primary)]">
                        <SpoilerText text={member.armor} spoilerSafe={spoilerSafe} allowReveal />
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[var(--text-muted)]">
                        <SpoilerText text="Accessory" spoilerSafe={spoilerSafe} allowReveal />
                      </dt>
                      <dd className="text-[var(--text-primary)]">
                        <SpoilerText
                          text={member.accessory}
                          spoilerSafe={spoilerSafe}
                          allowReveal
                        />
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[var(--text-muted)]">
                        <SpoilerText text="Materia Links" spoilerSafe={spoilerSafe} allowReveal />
                      </dt>
                      <dd className="leading-relaxed text-[var(--text-primary)]">
                        <SpoilerText text={member.materia} spoilerSafe={spoilerSafe} allowReveal />
                      </dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>
          </div>

          {/* Round / Stance Cards */}
          <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-3">
            <h5 className="font-hud text-sm font-bold uppercase tracking-wider text-[var(--text-primary)]">
              <SpoilerText
                text="Round-by-Round & Stance Counter Tactics"
                spoilerSafe={spoilerSafe}
                allowReveal
              />
            </h5>
            <div className="grid gap-3 md:grid-cols-2">
              {activeGauntlet.roundsOrPhases.map((phase) => (
                <div key={phase.id} className="mako-inset space-y-2 p-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h6 className="font-hud text-sm font-bold text-[var(--text-primary)]">
                      <SpoilerRevealTitle
                        safeText={phase.spoilerSafeTitle}
                        realText={phase.title}
                        itemLabel={safeTitle(phase.title, phase.spoilerSafeTitle, spoilerSafe)}
                        spoilerSafe={spoilerSafe}
                      />
                    </h6>
                    <span className="mako-badge-violet rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
                      <SpoilerText text={phase.badge} spoilerSafe={spoilerSafe} allowReveal />
                    </span>
                  </div>
                  <p className="font-semibold text-[var(--accent-amber-strong)]">
                    <SpoilerText
                      text={phase.weaknessOrRule}
                      spoilerSafe={spoilerSafe}
                      allowReveal
                    />
                  </p>
                  <ul className="space-y-1 pl-4 text-[var(--text-primary)]">
                    {phase.tactics.map((line) => (
                      <li key={line} className="list-disc leading-relaxed">
                        <SpoilerText text={line} spoilerSafe={spoilerSafe} allowReveal />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}
