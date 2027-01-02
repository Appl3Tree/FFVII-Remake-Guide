import { useEffect, useId, useMemo, useState, type ComponentType } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ClipboardList,
  Disc3,
  EyeOff,
  Info,
  RotateCcw,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  BATTLE_INTEL_REPORTS,
  COMBAT_BOUTS,
  INTERMISSION_CHADLEY_NOTE,
  LEGACY_LIMIT_MANUALS,
  MUSIC_DISCS,
  PLAY_LOG_CHECKLIST,
  SP_ECONOMY_NOTE,
  WEAPON_MANUSCRIPTS,
} from '../../data/collectiblesAndSim';
import { getProgressSummary } from '../../data/progressIds';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { cleanSpoilerText, formatLoadoutSearchText, safeTitle } from '../../lib/spoiler';
import { foldSearch, tokenizeQuery } from '../../lib/textSearch';
import type { CombatBoutEntry, ManuscriptEntry, MusicDiscEntry } from '../../types/guide';
import { HardModeAndSimProgressionSvg } from '../svg/HardModeAndSimProgressionSvg';
import { AtbStaggerGauge } from '../ui/AtbStaggerGauge';
import { ChadleyPrismIcon, MateriaOrbIcon } from '../ui/GameIcons';
import { MakoCheckbox } from '../ui/MakoCheckbox';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerRevealTitle, SpoilerText } from '../ui/SpoilerText';
import {
  handleTabListKeyDown,
  scheduleAnchorFocus,
  type NavigationRequest,
} from '../ui/tabListNav';
import {
  BattleIntelDossierBody,
  CombatBoutDossierBody,
  ManuscriptDossierBody,
  MusicDiscDossierBody,
} from './entryBodies';

type CollectibleTabId = 'discs' | 'intel' | 'manuscripts' | 'sim' | 'hard-planner' | 'playlog';
type HardPlannerComp = ComponentType<{
  spoilerSafe: boolean;
  focusRequest?: { anchorId: string; nonce: number } | null;
}>;
let cachedHardPlanner: HardPlannerComp | null = null;
type DiscSourceFilter = 'All' | MusicDiscEntry['sourceType'];
type ManuscriptCharFilter = 'All' | ManuscriptEntry['character'];
type ManuscriptDiffFilter = 'All' | ManuscriptEntry['difficulty'];
type SimVenueFilter = 'All' | CombatBoutEntry['venue'];

const TAB_PREFIX = 'collectibles';
const COLLECTIBLE_TAB_IDS: readonly CollectibleTabId[] = [
  'discs',
  'intel',
  'manuscripts',
  'sim',
  'hard-planner',
  'playlog',
];

const MANUSCRIPT_PAGE_SIZE = 40;

const DISC_SOURCE_FILTERS: readonly DiscSourceFilter[] = [
  'All',
  'Vending Machine',
  'NPC',
  'Item Shop',
  'Jukebox',
  'Materia Shop',
  'Moogle Emporium',
  'Souvenir Shop',
  'Minigame',
];

const MANUSCRIPT_CHAR_FILTERS: readonly ManuscriptCharFilter[] = [
  'All',
  'Cloud',
  'Barret',
  'Tifa',
  'Aerith',
  'Yuffie & Sonon',
];

const MANUSCRIPT_DIFF_FILTERS: readonly ManuscriptDiffFilter[] = ['All', 'Any', 'Hard Only'];

const SIM_VENUE_FILTERS: readonly { id: SimVenueFilter; label: string }[] = [
  { id: 'All', label: 'All Venues' },
  { id: 'Corneo Colosseum', label: 'Corneo Colosseum' },
  { id: 'Shinra Combat Sim (Base Normal)', label: 'Base Normal Sim' },
  { id: 'Shinra Combat Sim (Base Hard)', label: 'Base Hard Sim' },
  { id: 'Shinra Combat Sim (INTERmission)', label: 'INTERmission Sim' },
];

const MANUSCRIPT_INDEX_BY_ID: ReadonlyMap<string, number> = new Map(
  WEAPON_MANUSCRIPTS.map((ms, idx) => [ms.id, idx]),
);

function computeManuscriptLimitForAnchor(anchorId: string): number {
  const idx = MANUSCRIPT_INDEX_BY_ID.get(anchorId);
  if (idx === undefined) return MANUSCRIPT_PAGE_SIZE;
  return Math.max(
    MANUSCRIPT_PAGE_SIZE,
    Math.ceil((idx + 1) / MANUSCRIPT_PAGE_SIZE) * MANUSCRIPT_PAGE_SIZE,
  );
}

function resolveCollectibleTabForAnchor(anchorId: string): CollectibleTabId {
  if (anchorId.startsWith('disc-')) return 'discs';
  if (anchorId.startsWith('intel-')) return 'intel';
  if (anchorId.startsWith('ms-') || anchorId.startsWith('legacy-')) return 'manuscripts';
  if (anchorId.startsWith('sim-')) return 'sim';
  if (anchorId.startsWith('hm-')) return 'hard-planner';
  return 'playlog';
}

export function CollectiblesAndSimView({
  pendingNav,
  onConsumeNav,
}: {
  pendingNav: NavigationRequest | null;
  onConsumeNav: () => void;
}) {
  const { state, isChecked, toggleChecked, setHideCompleted } = useGuideProgress();
  const { spoilerSafe, hideCompleted, platform } = state.preferences;

  const [activeTab, setActiveTab] = useState<CollectibleTabId>('discs');
  const [discSourceFilter, setDiscSourceFilter] = useState<DiscSourceFilter>('All');
  const [discQuery, setDiscQuery] = useState('');
  const [intelQuery, setIntelQuery] = useState('');
  const [msCharFilter, setMsCharFilter] = useState<ManuscriptCharFilter>('All');
  const [msDiffFilter, setMsDiffFilter] = useState<ManuscriptDiffFilter>('All');
  const [msQuery, setMsQuery] = useState('');
  const [visibleMsCount, setVisibleMsCount] = useState(MANUSCRIPT_PAGE_SIZE);
  const [simVenueFilter, setSimVenueFilter] = useState<SimVenueFilter>('All');
  const [simQuery, setSimQuery] = useState('');
  const [forcedVisibleId, setForcedVisibleId] = useState<string | null>(null);
  const [HardPlanner, setHardPlanner] = useState<HardPlannerComp | null>(() => cachedHardPlanner);
  const [plannerLoadErr, setPlannerLoadErr] = useState(false);
  const [plannerAttempt, setPlannerAttempt] = useState(0);

  const discSearchId = useId();
  const intelSearchId = useId();
  const msSearchId = useId();
  const simSearchId = useId();

  const summary = useMemo(
    () => getProgressSummary(state.checked, platform),
    [state.checked, platform],
  );

  const totalManuscriptBooksDone = summary.baseManuscriptsDone + summary.dlcManuscriptBooksDone;
  const totalManuscriptBooksMax = summary.baseManuscriptsTotal + summary.dlcManuscriptBooksTotal;

  useEffect(() => {
    if (activeTab !== 'hard-planner') return;
    if (cachedHardPlanner) {
      setHardPlanner(() => cachedHardPlanner);
      return;
    }
    let alive = true;
    setPlannerLoadErr(false);
    void import('./HardModeSimPlannerPanel')
      .then((mod) => {
        cachedHardPlanner = mod.HardModeSimPlannerPanel;
        if (!alive) return;
        setHardPlanner(() => mod.HardModeSimPlannerPanel);
      })
      .catch(() => {
        if (!alive) return;
        setPlannerLoadErr(true);
      });
    return () => {
      alive = false;
    };
  }, [activeTab, plannerAttempt]);

  useEffect(() => {
    if (!pendingNav || pendingNav.view !== 'collectibles') return;
    if (!pendingNav.anchorId) {
      onConsumeNav();
      return;
    }

    const anchorId = pendingNav.anchorId;
    const targetTab = resolveCollectibleTabForAnchor(anchorId);
    setActiveTab(targetTab);
    setDiscSourceFilter('All');
    setDiscQuery('');
    setIntelQuery('');
    setMsCharFilter('All');
    setMsDiffFilter('All');
    setMsQuery('');
    if (targetTab === 'manuscripts') {
      setVisibleMsCount(computeManuscriptLimitForAnchor(anchorId));
    }
    setSimVenueFilter('All');
    setSimQuery('');
    setForcedVisibleId(anchorId);

    if (targetTab === 'hard-planner' && !HardPlanner) {
      // Wait for lazy HardModeSimPlannerPanel to mount before running anchor scroll
      return;
    }

    return scheduleAnchorFocus(anchorId, onConsumeNav);
  }, [pendingNav, onConsumeNav, HardPlanner]);

  const discSourceCounts = useMemo(() => {
    const counts: Record<string, number> = { All: MUSIC_DISCS.length };
    for (const disc of MUSIC_DISCS) {
      counts[disc.sourceType] = (counts[disc.sourceType] ?? 0) + 1;
    }
    return counts;
  }, []);

  const searchHaystacks = useMemo(() => {
    const discs = new Map<string, string>();
    for (const disc of MUSIC_DISCS) {
      discs.set(
        disc.id,
        foldSearch(
          [
            `#${disc.number}`,
            String(disc.number).padStart(2, '0'),
            disc.title,
            disc.chapter,
            disc.sourceType,
            disc.location,
            disc.cost,
            disc.notes ?? '',
          ].join(' '),
        ),
      );
    }

    const intel = new Map<string, string>();
    for (const report of BATTLE_INTEL_REPORTS) {
      intel.set(
        report.id,
        foldSearch(
          [
            `#${report.number}`,
            String(report.number).padStart(2, '0'),
            report.title,
            report.condition,
            report.reward,
            report.tip ?? '',
          ].join(' '),
        ),
      );
    }

    const manuscripts = new Map<string, string>();
    for (const ms of WEAPON_MANUSCRIPTS) {
      manuscripts.set(
        ms.id,
        foldSearch(
          [
            ms.volumeLabel,
            ms.character,
            ms.chapter,
            ms.difficulty,
            ms.campaign,
            cleanSpoilerText(ms.source, spoilerSafe),
            ms.notes ? cleanSpoilerText(ms.notes, spoilerSafe) : '',
          ].join(' '),
        ),
      );
    }

    const sims = new Map<string, string>();
    for (const bout of COMBAT_BOUTS) {
      sims.set(
        bout.id,
        foldSearch(
          [
            safeTitle(bout.name, bout.spoilerSafeName, spoilerSafe),
            bout.venue,
            bout.rank,
            bout.enemyLevel,
            bout.availability,
            cleanSpoilerText(bout.rounds, spoilerSafe),
            cleanSpoilerText(bout.reward, spoilerSafe),
            bout.trophyNote ? cleanSpoilerText(bout.trophyNote, spoilerSafe) : '',
            bout.loadoutGuide ? formatLoadoutSearchText(bout.loadoutGuide, spoilerSafe) : '',
          ].join(' '),
        ),
      );
    }

    return { discs, intel, manuscripts, sims };
  }, [spoilerSafe]);

  const checkedFilter = hideCompleted ? state.checked : null;

  const matchingDiscs = useMemo(() => {
    const tokens = tokenizeQuery(discQuery);
    return MUSIC_DISCS.filter((disc) => {
      if (discSourceFilter !== 'All' && disc.sourceType !== discSourceFilter) return false;
      if (tokens.length === 0) return true;
      const hay = searchHaystacks.discs.get(disc.id) ?? '';
      return tokens.every((token) => hay.includes(token));
    });
  }, [discSourceFilter, discQuery, searchHaystacks]);

  const filteredDiscs = useMemo(
    () =>
      checkedFilter
        ? matchingDiscs.filter((disc) => disc.id === forcedVisibleId || !checkedFilter[disc.id])
        : matchingDiscs,
    [matchingDiscs, checkedFilter, forcedVisibleId],
  );

  const matchingIntel = useMemo(() => {
    const tokens = tokenizeQuery(intelQuery);
    if (tokens.length === 0) return BATTLE_INTEL_REPORTS;
    return BATTLE_INTEL_REPORTS.filter((intel) => {
      const hay = searchHaystacks.intel.get(intel.id) ?? '';
      return tokens.every((token) => hay.includes(token));
    });
  }, [intelQuery, searchHaystacks]);

  const filteredIntel = useMemo(
    () =>
      checkedFilter
        ? matchingIntel.filter((intel) => intel.id === forcedVisibleId || !checkedFilter[intel.id])
        : matchingIntel,
    [matchingIntel, checkedFilter, forcedVisibleId],
  );

  const matchingManuscripts = useMemo(() => {
    const tokens = tokenizeQuery(msQuery);
    return WEAPON_MANUSCRIPTS.filter((ms) => {
      if (msCharFilter !== 'All' && ms.character !== msCharFilter) return false;
      if (msDiffFilter !== 'All' && ms.difficulty !== msDiffFilter) return false;
      if (tokens.length === 0) return true;
      const hay = searchHaystacks.manuscripts.get(ms.id) ?? '';
      return tokens.every((token) => hay.includes(token));
    });
  }, [msCharFilter, msDiffFilter, msQuery, searchHaystacks]);

  const filteredManuscripts = useMemo(
    () =>
      checkedFilter
        ? matchingManuscripts.filter((ms) => ms.id === forcedVisibleId || !checkedFilter[ms.id])
        : matchingManuscripts,
    [matchingManuscripts, checkedFilter, forcedVisibleId],
  );

  const visibleManuscripts = useMemo(
    () => filteredManuscripts.slice(0, visibleMsCount),
    [filteredManuscripts, visibleMsCount],
  );

  const simVenueCounts = useMemo(() => {
    const counts: Record<string, number> = { All: COMBAT_BOUTS.length };
    for (const bout of COMBAT_BOUTS) {
      counts[bout.venue] = (counts[bout.venue] ?? 0) + 1;
    }
    return counts;
  }, []);

  const matchingSimBouts = useMemo(() => {
    const tokens = tokenizeQuery(simQuery);
    return COMBAT_BOUTS.filter((bout) => {
      if (simVenueFilter !== 'All' && bout.venue !== simVenueFilter) return false;
      if (tokens.length === 0) return true;
      const hay = searchHaystacks.sims.get(bout.id) ?? '';
      return tokens.every((token) => hay.includes(token));
    });
  }, [simVenueFilter, simQuery, searchHaystacks]);

  const filteredSimBouts = useMemo(
    () =>
      checkedFilter
        ? matchingSimBouts.filter(
            (bout) => bout.id === forcedVisibleId || !checkedFilter[bout.id],
          )
        : matchingSimBouts,
    [matchingSimBouts, checkedFilter, forcedVisibleId],
  );

  const tabMeta: readonly {
    id: CollectibleTabId;
    label: string;
    badge: string;
  }[] = [
    {
      id: 'discs',
      label: '31 Music Discs',
      badge: `${summary.discsDone}/${summary.discsTotal}`,
    },
    {
      id: 'intel',
      label: '20 Battle Intel',
      badge: `${summary.intelDone}/${summary.intelTotal}`,
    },
    {
      id: 'manuscripts',
      label: '84 Manuscript Books',
      badge: `${totalManuscriptBooksDone}/${totalManuscriptBooksMax}`,
    },
    {
      id: 'sim',
      label: '29 Combat Bouts',
      badge: `${summary.simsDone}/${summary.simsTotal}`,
    },
    {
      id: 'hard-planner',
      label: 'Hard Mode & Sim Planner',
      badge: '20 Ch · 3 Sims',
    },
    {
      id: 'playlog',
      label: '100% Play Log',
      badge: `${PLAY_LOG_CHECKLIST.baseCategories.length}+${PLAY_LOG_CHECKLIST.intermissionCategories.length}`,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header & KPI Strip */}
      <header className="mako-plate mako-hud-rule p-4 sm:p-5">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--accent-mako-strong)]">
            <ChadleyPrismIcon className="h-4 w-4" />
            <span>Sector 3 · Collectibles, SP Economy &amp; Shinra Combat Simulator</span>
          </p>
          <h1 className="font-hud text-2xl font-bold uppercase tracking-wide text-[var(--text-primary)] sm:text-3xl">
            Music Discs, Battle Intel, Weapon Manuscripts &amp; Combat Simulator
          </h1>
          <p className="max-w-3xl text-sm text-[var(--text-secondary)]">
            Track every jukebox disc, Chadley Battle Intel report, Base &amp; INTERmission Weapon
            Manuscript book, Colosseum and VR Combat Simulator challenge, and the full PS4 vs.
            Intergrade 100% Play Log reference.
          </p>
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="mako-inset space-y-1.5 p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">Music Discs</span>
              <span className="font-mono font-bold text-[var(--accent-cyan-strong)]">
                {summary.discsDone}/{summary.discsTotal}
              </span>
            </div>
            <AtbStaggerGauge
              value={summary.discsDone}
              max={summary.discsTotal}
              variant="cyan"
              ariaLabel="Music Discs progress"
            />
          </div>

          <div className="mako-inset space-y-1.5 p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">Battle Intel</span>
              <span className="font-mono font-bold text-[var(--accent-mako-strong)]">
                {summary.intelDone}/{summary.intelTotal}
              </span>
            </div>
            <AtbStaggerGauge
              value={summary.intelDone}
              max={summary.intelTotal}
              variant="atb"
              ariaLabel="Battle Intel progress"
            />
          </div>

          <div className="mako-inset space-y-1.5 p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">Manuscript Books</span>
              <span className="font-mono font-bold text-[var(--accent-amber-strong)]">
                {totalManuscriptBooksDone}/{totalManuscriptBooksMax}
              </span>
            </div>
            <AtbStaggerGauge
              value={totalManuscriptBooksDone}
              max={totalManuscriptBooksMax}
              variant="stagger"
              ariaLabel="Weapon Manuscript books progress"
            />
            <p className="font-mono text-[10px] text-[var(--text-muted)]">
              {summary.baseManuscriptsDone}/56 Base · {summary.dlcManuscriptBooksDone}/28 DLC
            </p>
          </div>

          <div className="mako-inset space-y-1.5 p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--text-secondary)]">Combat Bouts</span>
              <span className="font-mono font-bold text-[var(--accent-violet-strong)]">
                {summary.simsDone}/{summary.simsTotal}
              </span>
            </div>
            <AtbStaggerGauge
              value={summary.simsDone}
              max={summary.simsTotal}
              variant="violet"
              ariaLabel="Combat Bouts progress"
            />
          </div>
        </div>
      </header>

      {/* Framed Hard Mode & Combat Sim Progression SVG */}
      <section className="mako-plate p-3.5 sm:p-4">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-2 font-hud text-base font-bold uppercase tracking-wider text-[var(--accent-mako-strong)]">
            <ChadleyPrismIcon className="h-4 w-4" />
            <span>Hard Mode Rules, SP Economy &amp; Combat Simulator Flow</span>
          </h2>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            Scroll horizontally on narrow screens
          </span>
        </div>
        <HardModeAndSimProgressionSvg />
      </section>

      {/* Sub-Tab Bar */}
      <div
        role="tablist"
        aria-label="Collectibles and Combat Simulator sections"
        onKeyDown={(e) =>
          handleTabListKeyDown(e, COLLECTIBLE_TAB_IDS, activeTab, setActiveTab, TAB_PREFIX)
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

      {/* TAB 1: 31 Music Discs */}
      {activeTab === 'discs' && (
        <div
          id={`${TAB_PREFIX}-panel-discs`}
          role="tabpanel"
          aria-labelledby={`${TAB_PREFIX}-tab-discs`}
          className="space-y-4"
        >
          <section className="mako-plate space-y-3.5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="inline-flex items-center gap-2 font-hud text-lg font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  <Disc3 className="h-5 w-5 text-[var(--accent-cyan-strong)]" aria-hidden="true" />
                  <span>All 31 Base Music Discs (Disc Jockey)</span>
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Music Discs save immediately on pickup. Chapter 14’s Odd Job “The Power of Music”
                  uses #12 Fight On!, #16 Good Night, Until Tomorrow, and #30 Stand Up.
                </p>
              </div>
              <span className="mako-badge-cyan rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold">
                {summary.discsDone} / {summary.discsTotal} Collected
              </span>
            </div>

            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="Filter Music Discs by source type"
            >
              {DISC_SOURCE_FILTERS.map((source) => {
                const active = discSourceFilter === source;
                return (
                  <button
                    key={source}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDiscSourceFilter(source)}
                    className={`mako-touch px-3 py-1.5 text-xs font-bold ${
                      active ? 'mako-btn-active' : 'mako-btn-ghost'
                    }`}
                  >
                    {source} ({discSourceCounts[source] ?? 0})
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[220px] flex-1">
                <label htmlFor={discSearchId} className="sr-only">
                  Filter Music Discs
                </label>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  id={discSearchId}
                  type="search"
                  value={discQuery}
                  onChange={(e) => setDiscQuery(e.target.value)}
                  placeholder="Filter by disc number, title, chapter, or location…"
                  className="mako-control w-full pl-9 pr-9 text-sm"
                />
                {discQuery && (
                  <button
                    type="button"
                    aria-label="Clear Music Disc filter"
                    onClick={() => setDiscQuery('')}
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

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
              <span className="font-mono">
                Showing {filteredDiscs.length} of {MUSIC_DISCS.length} Music Discs
              </span>
              {(discSourceFilter !== 'All' || discQuery !== '' || hideCompleted) && (
                <button
                  type="button"
                  onClick={() => {
                    setDiscSourceFilter('All');
                    setDiscQuery('');
                    setForcedVisibleId(null);
                    setHideCompleted(false);
                  }}
                  className="mako-btn-ghost mako-touch inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset Filters</span>
                </button>
              )}
            </div>
          </section>

          {filteredDiscs.length === 0 ? (
            <div className="mako-plate p-6 text-center text-sm text-[var(--text-secondary)]">
              No Music Discs match the current filters.
            </div>
          ) : (
            <div className="grid gap-3 lg:grid-cols-2">
              {filteredDiscs.map((disc) => {
                const checked = isChecked(disc.id);
                return (
                  <article
                    key={disc.id}
                    id={disc.id}
                    tabIndex={-1}
                    className={`mako-plate flex items-start gap-2.5 p-3.5 ${
                      checked ? 'border-[var(--accent-mako)]' : ''
                    }`}
                  >
                    <MakoCheckbox
                      checked={checked}
                      onChange={() => toggleChecked(disc.id)}
                      ariaLabel={`Mark Music Disc #${disc.number} ${disc.title} collected`}
                    />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-hud text-base font-bold text-[var(--text-primary)]">
                          {disc.title}
                        </h3>
                        {checked && (
                          <span className="mako-badge-teal inline-flex items-center gap-1 rounded-[2px] px-1.5 py-0.5 font-mono text-[11px] font-bold">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            <span>Owned</span>
                          </span>
                        )}
                      </div>
                      <MusicDiscDossierBody disc={disc} />
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: 20 Battle Intel Reports + INTERmission Chadley Note */}
      {activeTab === 'intel' && (
        <div
          id={`${TAB_PREFIX}-panel-intel`}
          role="tabpanel"
          aria-labelledby={`${TAB_PREFIX}-tab-intel`}
          className="space-y-4"
        >
          <section className="mako-plate space-y-3.5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="inline-flex items-center gap-2 font-hud text-lg font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  <ChadleyPrismIcon className="h-5 w-5 text-[var(--accent-mako-strong)]" />
                  <span>20 Chadley Battle Intel Reports (Intelligence Agent)</span>
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  All 20 reports are required for Intelligence Agent and to unlock Top Secrets in
                  Chapter 17. Portable Chadley VR duels scale with story difficulty.
                </p>
              </div>
              <span className="mako-badge-teal rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold">
                {summary.intelDone} / {summary.intelTotal} Complete
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[220px] flex-1">
                <label htmlFor={intelSearchId} className="sr-only">
                  Filter Battle Intel Reports
                </label>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  id={intelSearchId}
                  type="search"
                  value={intelQuery}
                  onChange={(e) => setIntelQuery(e.target.value)}
                  placeholder="Filter by report number, condition, or Materia reward…"
                  className="mako-control w-full pl-9 pr-9 text-sm"
                />
                {intelQuery && (
                  <button
                    type="button"
                    aria-label="Clear Battle Intel filter"
                    onClick={() => setIntelQuery('')}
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
          </section>

          {filteredIntel.length === 0 ? (
            <div className="mako-plate p-6 text-center text-sm text-[var(--text-secondary)]">
              No Battle Intel reports match the current filters.
            </div>
          ) : (
            <div className="grid gap-3 lg:grid-cols-2">
              {filteredIntel.map((intel) => {
                const checked = isChecked(intel.id);
                return (
                  <article
                    key={intel.id}
                    id={intel.id}
                    tabIndex={-1}
                    className={`mako-plate flex items-start gap-2.5 p-3.5 ${
                      checked ? 'border-[var(--accent-mako)]' : ''
                    }`}
                  >
                    <MakoCheckbox
                      checked={checked}
                      onChange={() => toggleChecked(intel.id)}
                      ariaLabel={`Mark Battle Intel Report #${intel.number} ${intel.title} completed`}
                    />
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-hud text-base font-bold text-[var(--text-primary)]">
                          {intel.title}
                        </h3>
                        {checked && (
                          <span className="mako-badge-teal inline-flex items-center gap-1 rounded-[2px] px-1.5 py-0.5 font-mono text-[11px] font-bold">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            <span>Done</span>
                          </span>
                        )}
                      </div>
                      <BattleIntelDossierBody intel={intel} />
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* INTERmission Chadley Callout Card */}
          <section className="mako-callout-violet space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-2 font-hud text-base font-bold uppercase tracking-wider text-[var(--accent-violet-strong)]">
                <Info className="h-4 w-4" aria-hidden="true" />
                <span>
                  Episode INTERmission: {INTERMISSION_CHADLEY_NOTE.questName} (
                  {INTERMISSION_CHADLEY_NOTE.vrBoss} VR)
                </span>
              </h3>
              <span className="mako-badge-violet rounded-[2px] px-2 py-0.5 font-mono text-xs font-bold">
                Reward: {INTERMISSION_CHADLEY_NOTE.reward}
              </span>
            </div>

            <p className="text-xs leading-relaxed text-[var(--text-primary)]">
              {INTERMISSION_CHADLEY_NOTE.summary}
            </p>

            <dl className="grid gap-2 text-xs sm:grid-cols-3">
              <div className="mako-inset p-2.5">
                <dt className="font-semibold text-[var(--text-primary)]">Chapter &amp; Location</dt>
                <dd className="text-[var(--text-secondary)]">
                  {INTERMISSION_CHADLEY_NOTE.chapter} · {INTERMISSION_CHADLEY_NOTE.location}
                </dd>
              </div>
              <div className="mako-inset p-2.5">
                <dt className="font-semibold text-[var(--text-primary)]">VR Boss &amp; Weakness</dt>
                <dd className="text-[var(--text-secondary)]">
                  {INTERMISSION_CHADLEY_NOTE.vrBoss} — {INTERMISSION_CHADLEY_NOTE.weakness}
                </dd>
              </div>
              <div className="mako-inset p-2.5">
                <dt className="font-semibold text-[var(--accent-amber-strong)]">Cutoff Warning</dt>
                <dd className="text-[var(--text-primary)]">
                  {INTERMISSION_CHADLEY_NOTE.cutoffWarning}
                </dd>
              </div>
            </dl>

            <div className="mako-inset p-3 text-xs">
              <p className="mb-1.5 font-bold text-[var(--text-primary)]">
                Base Game Chadley Locations (Ch. 3–17):
              </p>
              <ul className="grid gap-1 text-[var(--text-secondary)] sm:grid-cols-2">
                {INTERMISSION_CHADLEY_NOTE.baseGameLocations.map((loc) => (
                  <li key={loc}>• {loc}</li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: 84 Weapon Manuscript Books */}
      {activeTab === 'manuscripts' && (
        <div
          id={`${TAB_PREFIX}-panel-manuscripts`}
          role="tabpanel"
          aria-labelledby={`${TAB_PREFIX}-tab-manuscripts`}
          className="space-y-4"
        >
          {/* SP Economy Callout */}
          <section className="mako-callout-teal space-y-2.5 p-4 text-xs">
            <h2 className="inline-flex items-center gap-2 font-hud text-base font-bold uppercase tracking-wider text-[var(--accent-mako-strong)]">
              <MateriaOrbIcon tone="command" className="h-4 w-4" />
              <span>Weapon SP Economy &amp; Hard Mode Manuscript Rules</span>
            </h2>
            <div className="grid gap-2 md:grid-cols-3">
              <div className="mako-inset p-2.5">
                <p className="font-bold text-[var(--text-primary)]">Base Game SP Cap</p>
                <p className="mt-0.5 text-[var(--text-secondary)]">{SP_ECONOMY_NOTE.baseFormula}</p>
              </div>
              <div className="mako-inset p-2.5">
                <p className="font-bold text-[var(--text-primary)]">INTERmission SP Cap</p>
                <p className="mt-0.5 text-[var(--text-secondary)]">
                  {SP_ECONOMY_NOTE.intermissionFormula}
                </p>
              </div>
              <div className="mako-inset p-2.5">
                <p className="font-bold text-[var(--accent-amber-strong)]">
                  Weapon Level 6 Breakpoint
                </p>
                <p className="mt-0.5 text-[var(--text-primary)]">
                  {SP_ECONOMY_NOTE.weaponLevelSixBreakpoint}
                </p>
              </div>
            </div>
            <ul className="space-y-1 pl-4 text-[var(--text-primary)]">
              {SP_ECONOMY_NOTE.hardModeRules.map((rule) => (
                <li key={rule} className="list-disc leading-relaxed">
                  {rule}
                </li>
              ))}
            </ul>
          </section>

          {/* Legacy Limit Break Manuals (Outside 56/56 Counter) */}
          <section className="mako-callout-amber space-y-3 p-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-2 font-hud text-base font-bold uppercase tracking-wider text-[var(--accent-amber-strong)]">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                <span>4 Colosseum Lv. 2 Limit Manuals (Excluded from 56/56 Play Log)</span>
              </h3>
              <span className="mako-badge-amber rounded-[2px] px-2 py-0.5 font-mono font-bold">
                Not Weapon Manuscripts
              </span>
            </div>
            <p className="text-[var(--text-primary)]">
              These four Corneo Colosseum books unlock each character’s Level 2 Limit Break. They do{' '}
              <span className="font-bold">not</span> grant SP and are intentionally excluded from
              the Base Play Log <span className="font-mono font-bold">56/56</span> Weapon Manuscript
              counter.
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {LEGACY_LIMIT_MANUALS.map((manual) => (
                <article
                  key={manual.id}
                  id={manual.id}
                  tabIndex={-1}
                  className="mako-inset space-y-1 p-2.5"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mako-badge-teal rounded-[2px] px-1.5 py-0.5 font-bold">
                      {manual.character}
                    </span>
                    <span className="mako-badge-muted rounded-[2px] px-1.5 py-0.5 font-mono">
                      {manual.chapter}
                    </span>
                  </div>
                  <p className="font-hud text-sm font-bold text-[var(--text-primary)]">
                    {manual.name}
                  </p>
                  <p className="text-[var(--text-primary)]">{manual.teaches}</p>
                  <p className="text-[var(--text-secondary)]">Source: {manual.source}</p>
                </article>
              ))}
            </div>
          </section>

          {/* Manuscript Filters */}
          <section className="mako-plate space-y-3.5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-hud text-lg font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  84 Weapon Manuscript Books (56 Base + 14 Paired INTERmission Drops)
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Each Base entry awards 1 book (56 total); each INTERmission Hard drop awards 2
                  paired books simultaneously for Yuffie &amp; Sonon (14 entries = 28 books).
                </p>
              </div>
              <span className="mako-badge-amber rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold">
                {totalManuscriptBooksDone} / {totalManuscriptBooksMax} Books
              </span>
            </div>

            <div className="space-y-2">
              <div
                className="flex flex-wrap gap-1.5"
                role="group"
                aria-label="Filter Manuscripts by character"
              >
                {MANUSCRIPT_CHAR_FILTERS.map((char) => {
                  const active = msCharFilter === char;
                  return (
                    <button
                      key={char}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setMsCharFilter(char);
                        setVisibleMsCount(MANUSCRIPT_PAGE_SIZE);
                      }}
                      className={`mako-touch px-3 py-1.5 text-xs font-bold ${
                        active ? 'mako-btn-active' : 'mako-btn-ghost'
                      }`}
                    >
                      {char === 'Yuffie & Sonon' ? 'Yuffie & Sonon (28 Books)' : char}
                    </button>
                  );
                })}
              </div>

              <div
                className="flex flex-wrap gap-1.5"
                role="group"
                aria-label="Filter Manuscripts by difficulty"
              >
                {MANUSCRIPT_DIFF_FILTERS.map((diff) => {
                  const active = msDiffFilter === diff;
                  return (
                    <button
                      key={diff}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setMsDiffFilter(diff);
                        setVisibleMsCount(MANUSCRIPT_PAGE_SIZE);
                      }}
                      className={`mako-touch px-3 py-1.5 text-xs font-bold ${
                        active ? 'mako-btn-active' : 'mako-btn-ghost'
                      }`}
                    >
                      Difficulty: {diff}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[220px] flex-1">
                <label htmlFor={msSearchId} className="sr-only">
                  Filter Weapon Manuscripts
                </label>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  id={msSearchId}
                  type="search"
                  value={msQuery}
                  onChange={(e) => {
                    setMsQuery(e.target.value);
                    setVisibleMsCount(MANUSCRIPT_PAGE_SIZE);
                  }}
                  placeholder="Filter by volume, character, chapter, boss, or Odd Job…"
                  className="mako-control w-full pl-9 pr-9 text-sm"
                />
                {msQuery && (
                  <button
                    type="button"
                    aria-label="Clear Weapon Manuscript filter"
                    onClick={() => setMsQuery('')}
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

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
              <span className="font-mono">
                Showing {visibleManuscripts.length} of {filteredManuscripts.length} matching entries
                ({WEAPON_MANUSCRIPTS.length} total / 84 books)
              </span>
              {(msCharFilter !== 'All' ||
                msDiffFilter !== 'All' ||
                msQuery !== '' ||
                hideCompleted) && (
                <button
                  type="button"
                  onClick={() => {
                    setMsCharFilter('All');
                    setMsDiffFilter('All');
                    setMsQuery('');
                    setForcedVisibleId(null);
                    setHideCompleted(false);
                    setVisibleMsCount(MANUSCRIPT_PAGE_SIZE);
                  }}
                  className="mako-btn-ghost mako-touch inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset Filters</span>
                </button>
              )}
            </div>
          </section>

          {visibleManuscripts.length === 0 ? (
            <div className="mako-plate p-6 text-center text-sm text-[var(--text-secondary)]">
              No Weapon Manuscripts match the current filters.
            </div>
          ) : (
            <>
              <div className="grid gap-3 lg:grid-cols-2">
                {visibleManuscripts.map((ms) => {
                  const checked = isChecked(ms.id);
                  return (
                    <article
                      key={ms.id}
                      id={ms.id}
                      tabIndex={-1}
                      className={`mako-plate flex items-start gap-2.5 p-3.5 ${
                        checked ? 'border-[var(--accent-mako)]' : ''
                      }`}
                    >
                      <MakoCheckbox
                        checked={checked}
                        onChange={() => toggleChecked(ms.id)}
                        ariaLabel={`Mark ${ms.volumeLabel} obtained`}
                      />
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-hud text-base font-bold text-[var(--text-primary)]">
                            {ms.volumeLabel}
                          </h3>
                          {checked && (
                            <span className="mako-badge-teal inline-flex items-center gap-1 rounded-[2px] px-1.5 py-0.5 font-mono text-[11px] font-bold">
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              <span>{ms.bookCount === 2 ? '2 Books' : 'Owned'}</span>
                            </span>
                          )}
                        </div>
                        <ManuscriptDossierBody ms={ms} spoilerSafe={spoilerSafe} />
                      </div>
                    </article>
                  );
                })}
              </div>

              {visibleManuscripts.length < filteredManuscripts.length && (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleMsCount((prev) =>
                        Math.min(prev + MANUSCRIPT_PAGE_SIZE, filteredManuscripts.length),
                      )
                    }
                    className="mako-btn-primary mako-touch px-4 py-2 text-xs"
                  >
                    Show More (+
                    {Math.min(
                      MANUSCRIPT_PAGE_SIZE,
                      filteredManuscripts.length - visibleManuscripts.length,
                    )}
                    )
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleMsCount(filteredManuscripts.length)}
                    className="mako-btn-ghost mako-touch px-4 py-2 text-xs font-bold"
                  >
                    Show All ({filteredManuscripts.length})
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 4: 29 Combat Bouts */}
      {activeTab === 'sim' && (
        <div
          id={`${TAB_PREFIX}-panel-sim`}
          role="tabpanel"
          aria-labelledby={`${TAB_PREFIX}-tab-sim`}
          className="space-y-4"
        >
          <section className="mako-plate space-y-3.5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="inline-flex items-center gap-2 font-hud text-lg font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  <ChadleyPrismIcon className="h-5 w-5 text-[var(--accent-violet-strong)]" />
                  <span>29 Combat Bouts (11 Colosseum + 15 Base Sim + 3 INTERmission Sim)</span>
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Clear all 11 Corneo Colosseum bouts, 20 Battle Intel reports, and 13 prior Base
                  Sim bouts to unlock Top Secrets and earn Götterdämmerung before Hard Mode.
                </p>
              </div>
              <span className="mako-badge-violet rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold">
                {summary.simsDone} / {summary.simsTotal} Cleared
              </span>
            </div>

            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="Filter Combat Bouts by venue"
            >
              {SIM_VENUE_FILTERS.map((venue) => {
                const active = simVenueFilter === venue.id;
                return (
                  <button
                    key={venue.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSimVenueFilter(venue.id)}
                    className={`mako-touch px-3 py-1.5 text-xs font-bold ${
                      active ? 'mako-btn-active' : 'mako-btn-ghost'
                    }`}
                  >
                    {venue.label} ({simVenueCounts[venue.id] ?? 0})
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[220px] flex-1">
                <label htmlFor={simSearchId} className="sr-only">
                  Filter Combat Bouts
                </label>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  id={simSearchId}
                  type="search"
                  value={simQuery}
                  onChange={(e) => setSimQuery(e.target.value)}
                  placeholder="Filter by bout name, venue, enemies, chapter, reward, or loadout…"
                  className="mako-control w-full pl-9 pr-9 text-sm"
                />
                {simQuery && (
                  <button
                    type="button"
                    aria-label="Clear Combat Bout filter"
                    onClick={() => setSimQuery('')}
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

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
              <span className="font-mono">
                Showing {filteredSimBouts.length} of {COMBAT_BOUTS.length} Combat Bouts
              </span>
              {(simVenueFilter !== 'All' || simQuery !== '' || hideCompleted) && (
                <button
                  type="button"
                  onClick={() => {
                    setSimVenueFilter('All');
                    setSimQuery('');
                    setForcedVisibleId(null);
                    setHideCompleted(false);
                  }}
                  className="mako-btn-ghost mako-touch inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset Filters</span>
                </button>
              )}
            </div>
          </section>

          {filteredSimBouts.length === 0 ? (
            <div className="mako-plate p-6 text-center text-sm text-[var(--text-secondary)]">
              No Combat Bouts match the current filters.
            </div>
          ) : (
            <div className="grid gap-3 lg:grid-cols-2">
              {filteredSimBouts.map((bout) => {
                const checked = isChecked(bout.id);
                const accessibleName = safeTitle(bout.name, bout.spoilerSafeName, spoilerSafe);
                return (
                  <article
                    key={bout.id}
                    id={bout.id}
                    tabIndex={-1}
                    className={`mako-plate flex items-start gap-2.5 p-3.5 ${
                      checked ? 'border-[var(--accent-mako)]' : ''
                    }`}
                  >
                    <MakoCheckbox
                      checked={checked}
                      onChange={() => toggleChecked(bout.id)}
                      ariaLabel={`Mark combat bout ${accessibleName} cleared`}
                    />
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h3 className="font-hud text-base font-bold text-[var(--text-primary)]">
                          {bout.spoilerSafeName ? (
                            <SpoilerRevealTitle
                              safeText={bout.spoilerSafeName}
                              realText={bout.name}
                              itemLabel={bout.spoilerSafeName}
                              spoilerSafe={spoilerSafe}
                            />
                          ) : (
                            bout.name
                          )}
                        </h3>
                        {checked && (
                          <span className="mako-badge-teal inline-flex items-center gap-1 rounded-[2px] px-1.5 py-0.5 font-mono text-[11px] font-bold">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            <span>Cleared</span>
                          </span>
                        )}
                      </div>
                      <CombatBoutDossierBody bout={bout} spoilerSafe={spoilerSafe} />
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: 100% Play Log Master Reference */}
      {activeTab === 'playlog' && (
        <div
          id={`${TAB_PREFIX}-panel-playlog`}
          role="tabpanel"
          aria-labelledby={`${TAB_PREFIX}-tab-playlog`}
          tabIndex={0}
          className="space-y-5"
        >
          {/* Unlock & Save-Lock Rules */}
          <section className="mako-plate space-y-3.5 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-2 font-hud text-lg font-bold uppercase tracking-wider text-[var(--text-primary)]">
                <ClipboardList
                  className="h-5 w-5 text-[var(--accent-mako-strong)]"
                  aria-hidden="true"
                />
                <span>100% Play Log Master Reference &amp; Chapter Select Save-Lock Rules</span>
              </h2>
              <span className="mako-badge-teal rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold">
                PS4 &amp; Intergrade
              </span>
            </div>

            <div className="mako-callout-cyan space-y-1 p-3 text-xs text-[var(--text-primary)]">
              <p className="font-semibold">{PLAY_LOG_CHECKLIST.unlockRule}</p>
              <p className="text-[var(--text-secondary)]">{PLAY_LOG_CHECKLIST.rewardNote}</p>
            </div>

            <div className="mako-callout-amber space-y-1.5 p-3.5 text-xs">
              <p className="inline-flex items-center gap-1.5 font-hud text-sm font-bold uppercase tracking-wide text-[var(--accent-amber-strong)]">
                <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                <span>Chapter Select &amp; Hard Mode Rules</span>
              </p>
              <ul className="space-y-1 pl-4 text-[var(--text-primary)]">
                {PLAY_LOG_CHECKLIST.chapterSelectRules.map((rule) => (
                  <li key={rule} className="list-disc leading-relaxed">
                    {rule}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Base Game 15-Row Play Log Table */}
          <section className="mako-plate space-y-3 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-hud text-base font-bold uppercase tracking-wider text-[var(--accent-mako-strong)]">
                Base Game Play Log (15 Categories)
              </h3>
              <span className="font-mono text-xs text-[var(--text-muted)]">
                Violet cells mark Intergrade additions
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                <caption className="sr-only">
                  Base Game 15-row Play Log targets comparing PS4 and Intergrade editions
                </caption>
                <thead>
                  <tr className="border-b border-[var(--border-control)] bg-[var(--bg-inset)] font-hud text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                    <th scope="col" className="px-3 py-2.5">
                      #
                    </th>
                    <th scope="col" className="px-3 py-2.5">
                      Play Log Category
                    </th>
                    <th scope="col" className="px-3 py-2.5">
                      PS4 Target
                    </th>
                    <th scope="col" className="px-3 py-2.5">
                      Intergrade Target
                    </th>
                    <th scope="col" className="px-3 py-2.5">
                      Platinum
                    </th>
                    <th scope="col" className="px-3 py-2.5">
                      Notes
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {PLAY_LOG_CHECKLIST.baseCategories.map((cat, idx) => {
                    const differsOnIntergrade = cat.ps4Target !== cat.intergradeTarget;
                    return (
                      <tr
                        key={cat.id}
                        id={cat.id}
                        tabIndex={-1}
                        className="hover:bg-[var(--bg-elevated)]"
                      >
                        <td className="px-3 py-2.5 font-mono font-bold text-[var(--text-muted)]">
                          {String(idx + 1).padStart(2, '0')}
                        </td>
                        <td className="px-3 py-2.5 font-semibold text-[var(--text-primary)]">
                          {cat.label}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-[var(--text-secondary)]">
                          {cat.ps4Target ?? '—'}
                        </td>
                        <td className="px-3 py-2.5 font-mono font-bold">
                          <span
                            className={
                              differsOnIntergrade
                                ? 'mako-badge-violet inline-block rounded-[2px] px-2 py-0.5'
                                : 'text-[var(--accent-mako-strong)]'
                            }
                          >
                            {cat.intergradeTarget}
                          </span>
                        </td>
                        <td className="px-3 py-2.5">
                          {cat.requiredForPlatinum ? (
                            <span className="mako-badge-amber inline-flex items-center gap-1 rounded-[2px] px-2 py-0.5 font-bold">
                              <Award className="h-3 w-3" aria-hidden="true" />
                              <span>Required</span>
                            </span>
                          ) : (
                            <span className="mako-badge-muted inline-block rounded-[2px] px-2 py-0.5">
                              Play Log Only
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 leading-relaxed text-[var(--text-secondary)]">
                          <SpoilerText text={cat.notes} spoilerSafe={spoilerSafe} allowReveal />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Episode INTERmission Play Log & 100% Checklist */}
          <section className="mako-plate space-y-3 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-hud text-base font-bold uppercase tracking-wider text-[var(--accent-violet-strong)]">
                Episode INTERmission Play Log &amp; Checklist
              </h3>
              <span className="mako-badge-violet rounded-[2px] px-2 py-0.5 font-mono text-xs font-bold">
                Separate From the Base Game
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                <caption className="sr-only">
                  Episode INTERmission Play Log categories and 100 percent completion targets
                </caption>
                <thead>
                  <tr className="border-b border-[var(--border-control)] bg-[var(--bg-inset)] font-hud text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                    <th scope="col" className="px-3 py-2.5">
                      Category
                    </th>
                    <th scope="col" className="px-3 py-2.5">
                      Intergrade Target
                    </th>
                    <th scope="col" className="px-3 py-2.5">
                      Where It’s Counted
                    </th>
                    <th scope="col" className="px-3 py-2.5">
                      Notes
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {PLAY_LOG_CHECKLIST.intermissionCategories.map((cat) => (
                    <tr
                      key={cat.id}
                      id={cat.id}
                      tabIndex={-1}
                      className="hover:bg-[var(--bg-elevated)]"
                    >
                      <td className="px-3 py-2.5 font-semibold text-[var(--text-primary)]">
                        {cat.label}
                      </td>
                      <td className="px-3 py-2.5 font-mono font-bold text-[var(--accent-violet-strong)]">
                        {cat.intergradeTarget}
                      </td>
                      <td className="px-3 py-2.5">
                        {cat.verifiedInPlayLog ? (
                          <span className="mako-badge-violet inline-block rounded-[2px] px-2 py-0.5 font-bold">
                            In-Game Play Log
                          </span>
                        ) : (
                          <span className="mako-badge-muted inline-block rounded-[2px] px-2 py-0.5">
                            100% Tracker Goal
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 leading-relaxed text-[var(--text-secondary)]">
                        <SpoilerText text={cat.notes} spoilerSafe={spoilerSafe} allowReveal />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 6: Lazy Hard Mode MP Conservation, 20-Chapter & Combat Simulator Planner */}
      {activeTab === 'hard-planner' && (
        <div
          id={`${TAB_PREFIX}-panel-hard-planner`}
          role="tabpanel"
          aria-labelledby={`${TAB_PREFIX}-tab-hard-planner`}
          tabIndex={!HardPlanner && !plannerLoadErr ? 0 : undefined}
          className="space-y-4"
        >
          {plannerLoadErr ? (
            <div role="alert" className="mako-plate space-y-3 p-6 text-center text-sm">
              <p className="font-semibold text-[var(--accent-crimson-strong)]">
                Could not load the Hard Mode and Combat Simulator planner.
              </p>
              <button
                type="button"
                onClick={() => setPlannerAttempt((n) => n + 1)}
                className="mako-touch mako-btn-primary px-4 py-2 text-xs font-bold"
              >
                Retry Load
              </button>
            </div>
          ) : !HardPlanner ? (
            <div role="status" className="mako-plate p-6 text-center text-sm text-[var(--text-secondary)]">
              Loading Hard Mode MP Conservation, 20-Chapter Planner &amp; Combat Simulator Loadouts…
            </div>
          ) : (
            <HardPlanner
              spoilerSafe={spoilerSafe}
              focusRequest={
                pendingNav?.view === 'collectibles' && pendingNav.anchorId?.startsWith('hm-')
                  ? { anchorId: pendingNav.anchorId, nonce: pendingNav.nonce }
                  : null
              }
            />
          )}
        </div>
      )}

      {/* Bottom Scratchpad */}
      <ScratchpadBox
        noteKey="sim-loadouts"
        label="Hard Mode & Combat Simulator Loadout Notes"
        placeholder="Write down the gear and Materia you want to bring to a battle…"
      />
    </div>
  );
}
