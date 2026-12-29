import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
} from 'react';
import {
  Archive,
  Cloud,
  Eye,
  EyeOff,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { CHAPTER_META } from './data/chapterMeta';
import { getPlaystyleProgress, getProgressSummary } from './data/progressIds';
import { usePlaystyleMode } from './hooks/useCompanionMode';
import { useGuideProgress } from './hooks/useGuideProgress';
import { AtbStaggerGauge } from './components/ui/AtbStaggerGauge';
import { MeteorCrestSvg } from './components/ui/GameEmblem';
import {
  AssessReticleIcon,
  BridalRibbonIcon,
  BusterSwordIcon,
  ChadleyPrismIcon,
  LinkedMateriaOrbsIcon,
  MenuCursorIcon,
  MidgarReactorIcon,
  PlayLogTrophyIcon,
  WeaponRackIcon,
} from './components/ui/GameIcons';
import { lockBodyScroll, ModalShell } from './components/ui/ModalShell';
import { ModalErrorBoundary, ViewBoundary } from './components/ui/ViewBoundary';
import type { NavigationRequest } from './components/ui/tabListNav';
import { CommandHubView } from './components/views/CommandHubView';
import type { ActiveView, SearchResultItem } from './types/guide';

const VIEW_LOADERS = {
  walkthrough: () =>
    import('./components/views/CampaignWalkthroughView').then((m) => ({
      default: m.CampaignWalkthroughView,
    })),
  branches: () =>
    import('./components/views/BranchesAndJobsView').then((m) => ({
      default: m.BranchesAndJobsView,
    })),
  collectibles: () =>
    import('./components/views/CollectiblesAndSimView').then((m) => ({
      default: m.CollectiblesAndSimView,
    })),
  bestiary: () =>
    import('./components/views/EnemyIntelBestiaryView').then((m) => ({
      default: m.EnemyIntelBestiaryView,
    })),
  arsenal: () =>
    import('./components/views/GearMateriaShopsView').then((m) => ({
      default: m.GearMateriaShopsView,
    })),
  trophies: () =>
    import('./components/views/TrophiesView').then((m) => ({
      default: m.TrophiesView,
    })),
};

const MODAL_LOADERS = {
  search: () =>
    import('./components/ui/CommandPalette').then((m) => ({ default: m.CommandPalette })),
  auth: () =>
    import('./components/ui/AuthSyncModal').then((m) => ({ default: m.AuthSyncModal })),
  backup: () =>
    import('./components/ui/BackupModal').then((m) => ({ default: m.BackupModal })),
  conflict: () =>
    import('./components/ui/SyncConflictModal').then((m) => ({ default: m.SyncConflictModal })),
};

type OverlayKind = 'none' | 'drawer' | 'search' | 'auth' | 'backup';

const SECTOR_TABS: readonly {
  id: ActiveView;
  label: string;
  shortLabel: string;
  sectorCode: string;
  icon: ComponentType<{ className?: string }>;
}[] = [
  { id: 'hub', label: 'Command Hub', shortLabel: 'Hub', sectorCode: 'S0', icon: MidgarReactorIcon },
  {
    id: 'walkthrough',
    label: 'Campaign Walkthrough',
    shortLabel: 'Walkthrough',
    sectorCode: 'S1',
    icon: BusterSwordIcon,
  },
  {
    id: 'branches',
    label: 'Branches, Dresses & Jobs',
    shortLabel: 'Branches & Jobs',
    sectorCode: 'S2',
    icon: BridalRibbonIcon,
  },
  {
    id: 'collectibles',
    label: 'Discs, Intel, Books & Sim',
    shortLabel: 'Collectibles & Sim',
    sectorCode: 'S3',
    icon: ChadleyPrismIcon,
  },
  {
    id: 'bestiary',
    label: 'Enemy Intel Bestiary',
    shortLabel: 'Enemy Intel',
    sectorCode: 'S4',
    icon: AssessReticleIcon,
  },
  {
    id: 'arsenal',
    label: 'Gear, Materia & Shops',
    shortLabel: 'Gear & Shops',
    sectorCode: 'S5',
    icon: WeaponRackIcon,
  },
  {
    id: 'trophies',
    label: 'Trophies & Editions',
    shortLabel: 'Trophies',
    sectorCode: 'S6',
    icon: PlayLogTrophyIcon,
  },
];

const DRAWER_FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function ViewLoadingFallback({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mako-plate flex min-h-[240px] flex-col items-center justify-center gap-2 p-8 text-center"
    >
      <MeteorCrestSvg size={42} />
      <p className="font-hud text-base font-bold uppercase tracking-wider text-[var(--text-primary)]">
        Loading {label}…
      </p>
      <p className="font-mono text-xs text-[var(--text-muted)]">Accessing Shinra Sector Terminal</p>
    </div>
  );
}

function ModalLoadingFallback({
  title,
  onClose,
  closeDisabled = false,
}: {
  title: string;
  onClose: () => void;
  closeDisabled?: boolean;
}) {
  return (
    <ModalShell
      open={true}
      onClose={onClose}
      closeDisabled={closeDisabled}
      shouldRestoreFocus={() => false}
      title={title}
      maxWidthClass="max-w-md"
    >
      <p role="status" className="py-6 text-center text-sm text-[var(--text-secondary)]">
        Loading…
      </p>
    </ModalShell>
  );
}

function getSyncPillLabel(status: string, signedIn: boolean): string {
  if (!signedIn) return 'Save & Sync';
  switch (status) {
    case 'saving':
      return 'Saving…';
    case 'loading-cloud':
      return 'Checking…';
    case 'error':
      return 'Sync Paused';
    case 'conflict':
      return 'Resolve Sync';
    case 'saved':
      return 'Synced';
    default:
      return 'Save & Sync';
  }
}

export function App() {
  const {
    state,
    user,
    syncStatus,
    conflict,
    setSpoilerSafe,
    setTheme,
    setActiveChapter,
    signOut,
  } = useGuideProgress();

  const [activeView, setActiveView] = useState<ActiveView>('hub');
  const [activeOverlay, setActiveOverlay] = useState<OverlayKind>('none');
  const [pendingNav, setPendingNav] = useState<NavigationRequest | null>(null);
  const [lazyViews, setLazyViews] = useState(() => ({
    walkthrough: lazy(VIEW_LOADERS.walkthrough),
    branches: lazy(VIEW_LOADERS.branches),
    collectibles: lazy(VIEW_LOADERS.collectibles),
    bestiary: lazy(VIEW_LOADERS.bestiary),
    arsenal: lazy(VIEW_LOADERS.arsenal),
    trophies: lazy(VIEW_LOADERS.trophies),
  }));
  const [lazyModals, setLazyModals] = useState(() => ({
    search: lazy(MODAL_LOADERS.search),
    auth: lazy(MODAL_LOADERS.auth),
    backup: lazy(MODAL_LOADERS.backup),
    conflict: lazy(MODAL_LOADERS.conflict),
  }));

  const retryView = useCallback((key: keyof typeof VIEW_LOADERS) => {
    setLazyViews((prev) => {
      switch (key) {
        case 'walkthrough':
          return { ...prev, walkthrough: lazy(VIEW_LOADERS.walkthrough) };
        case 'branches':
          return { ...prev, branches: lazy(VIEW_LOADERS.branches) };
        case 'collectibles':
          return { ...prev, collectibles: lazy(VIEW_LOADERS.collectibles) };
        case 'bestiary':
          return { ...prev, bestiary: lazy(VIEW_LOADERS.bestiary) };
        case 'arsenal':
          return { ...prev, arsenal: lazy(VIEW_LOADERS.arsenal) };
        case 'trophies':
          return { ...prev, trophies: lazy(VIEW_LOADERS.trophies) };
      }
    });
  }, []);

  const retryModal = useCallback((key: keyof typeof MODAL_LOADERS) => {
    setLazyModals((prev) => {
      switch (key) {
        case 'search':
          return { ...prev, search: lazy(MODAL_LOADERS.search) };
        case 'auth':
          return { ...prev, auth: lazy(MODAL_LOADERS.auth) };
        case 'backup':
          return { ...prev, backup: lazy(MODAL_LOADERS.backup) };
        case 'conflict':
          return { ...prev, conflict: lazy(MODAL_LOADERS.conflict) };
      }
    });
  }, []);

  const navNonceRef = useRef(0);
  const mainRef = useRef<HTMLElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const drawerTriggerRef = useRef<HTMLButtonElement | null>(null);
  const overlayReturnFocusRef = useRef<HTMLElement | null>(null);
  const skipOverlayFocusRestoreRef = useRef(false);
  const activeOverlayRef = useRef<OverlayKind>('none');
  const prevEffectiveOverlayRef = useRef<OverlayKind | 'conflict'>('none');

  const { playstyle } = usePlaystyleMode();

  const summary = useMemo(
    () => getProgressSummary(state.checked, state.preferences.platform),
    [state.checked, state.preferences.platform],
  );

  const playstyleProgress = useMemo(
    () => getPlaystyleProgress(state.checked, state.preferences.platform, playstyle),
    [state.checked, state.preferences.platform, playstyle],
  );

  const effectiveOverlay: OverlayKind | 'conflict' = conflict ? 'conflict' : activeOverlay;

  useEffect(() => {
    activeOverlayRef.current = activeOverlay;
  }, [activeOverlay]);

  useEffect(() => {
    if (conflict) {
      if (
        activeOverlayRef.current === 'none' &&
        !overlayReturnFocusRef.current &&
        document.activeElement instanceof HTMLElement &&
        document.activeElement !== document.body
      ) {
        overlayReturnFocusRef.current = document.activeElement;
      }
      setActiveOverlay('none');
    }
  }, [conflict]);

  const openOverlay = useCallback((kind: Exclude<OverlayKind, 'none'>) => {
    if (
      activeOverlayRef.current === 'none' &&
      document.activeElement instanceof HTMLElement &&
      document.activeElement !== document.body
    ) {
      overlayReturnFocusRef.current = document.activeElement;
    } else if (kind === 'drawer' && !overlayReturnFocusRef.current) {
      overlayReturnFocusRef.current = drawerTriggerRef.current;
    }
    skipOverlayFocusRestoreRef.current = false;
    setActiveOverlay(kind);
  }, []);

  const closeOverlay = useCallback((options?: { skipFocusRestore?: boolean }) => {
    if (options?.skipFocusRestore) {
      skipOverlayFocusRestoreRef.current = true;
    }
    setActiveOverlay('none');
  }, []);

  useEffect(() => {
    const prev = prevEffectiveOverlayRef.current;
    prevEffectiveOverlayRef.current = effectiveOverlay;
    if (prev !== 'none' && effectiveOverlay === 'none') {
      const skip = skipOverlayFocusRestoreRef.current;
      skipOverlayFocusRestoreRef.current = false;
      const target = overlayReturnFocusRef.current;
      overlayReturnFocusRef.current = null;
      if (skip) return;

      if (
        target &&
        target.isConnected &&
        target.getClientRects().length > 0 &&
        !target.closest('[inert]')
      ) {
        target.focus();
      } else {
        const activeTabEl = document.querySelector<HTMLElement>(
          '.mako-sector-tab[aria-current="page"]',
        );
        if (activeTabEl && activeTabEl.getClientRects().length > 0) {
          activeTabEl.focus();
        } else {
          mainRef.current?.focus({ preventScroll: true });
        }
      }
    }
  }, [effectiveOverlay]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || conflict) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (activeOverlayRef.current === 'search') {
          closeOverlay();
        } else {
          openOverlay('search');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [conflict, openOverlay, closeOverlay]);

  useEffect(() => {
    if (effectiveOverlay !== 'drawer' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    if (mq.matches) {
      closeOverlay();
      return;
    }
    const handleChange = (e: MediaQueryListEvent) => {
      if (e.matches) closeOverlay();
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, [effectiveOverlay, closeOverlay]);

  useEffect(() => {
    if (effectiveOverlay !== 'drawer') return;
    const releaseLock = lockBodyScroll();
    const drawerEl = drawerRef.current;
    if (drawerEl) {
      const first = drawerEl.querySelector<HTMLElement>(DRAWER_FOCUSABLE_SELECTOR);
      if (first) first.focus();
      else drawerEl.focus();
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeOverlay();
        return;
      }
      if (e.key !== 'Tab') return;
      const el = drawerRef.current;
      if (!el) return;
      const items = Array.from(el.querySelectorAll<HTMLElement>(DRAWER_FOCUSABLE_SELECTOR)).filter(
        (node) => node.getClientRects().length > 0,
      );
      if (items.length === 0) {
        e.preventDefault();
        el.focus();
        return;
      }
      const first = items[0]!;
      const last = items[items.length - 1]!;
      const active = document.activeElement;
      if (!(active instanceof HTMLElement) || !el.contains(active)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      releaseLock();
    };
  }, [effectiveOverlay, closeOverlay]);

  const focusMainContent = useCallback(() => {
    window.requestAnimationFrame(() => {
      mainRef.current?.focus({ preventScroll: true });
    });
  }, []);

  const navigateTo = useCallback(
    (view: ActiveView, chapter?: number, anchorId?: string) => {
      if (view === 'walkthrough' && chapter !== undefined) {
        setActiveChapter(chapter);
      }

      setActiveView(view);

      if (anchorId || (view === 'walkthrough' && chapter !== undefined)) {
        navNonceRef.current += 1;
        setPendingNav({
          view,
          anchorId,
          chapter,
          nonce: navNonceRef.current,
        });
      } else {
        setPendingNav(null);
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [setActiveChapter],
  );

  const handleNavigateTarget = useCallback(
    (view: ActiveView, anchorId?: string) => {
      navigateTo(view, undefined, anchorId);
    },
    [navigateTo],
  );

  const handleSearchSelect = useCallback(
    (item: SearchResultItem) => {
      navigateTo(item.targetView, item.targetChapter, item.targetAnchorId);
    },
    [navigateTo],
  );

  const consumeNav = useCallback(() => {
    setPendingNav(null);
  }, []);

  const isDark = state.preferences.theme === 'dark';
  const spoilerSafe = state.preferences.spoilerSafe;

  const {
    walkthrough: CampaignWalkthroughView,
    branches: BranchesAndJobsView,
    collectibles: CollectiblesAndSimView,
    bestiary: EnemyIntelBestiaryView,
    arsenal: GearMateriaShopsView,
    trophies: TrophiesView,
  } = lazyViews;
  const {
    search: CommandPalette,
    auth: AuthSyncModal,
    backup: BackupModal,
    conflict: SyncConflictModal,
  } = lazyModals;

  return (
    <div className="min-h-screen text-[var(--text-primary)]">
      <a
        href="#mako-main-content"
        inert={effectiveOverlay !== 'none'}
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-[2px] focus:bg-[var(--accent-mako)] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[var(--accent-mako-ink)]"
      >
        Skip to main content
      </a>

      {/* Top Chamfered Shinra Terminal Masthead + Sector-Plate Mode Bar */}
      <header
        inert={effectiveOverlay !== 'none'}
        className="mako-masthead sticky top-0 z-40"
      >
        <div className="mx-auto flex min-h-[60px] max-w-7xl flex-wrap items-center justify-between gap-x-2 gap-y-1.5 px-3 py-1.5 sm:flex-nowrap sm:px-5">
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <a
              href="https://appl3tree.github.io/FF-Guides/"
              aria-label="Return to All Final Fantasy Guides Hub"
              className="mako-hub-backlink min-h-11 shrink-0 px-2.5 py-2 text-[11px] sm:px-3 sm:text-xs"
            >
              <span aria-hidden="true" className="text-[var(--accent-mako-strong)]">
                ←
              </span>
              <span>All Guides</span>
            </a>

            <span
              aria-hidden="true"
              className="hidden h-6 w-[2px] shrink-0 bg-[var(--border-subtle)] sm:block"
            />

            <div className="min-w-0 font-hud text-base font-bold uppercase tracking-wider text-[var(--text-primary)] sm:text-lg">
              <button
                type="button"
                onClick={() => navigateTo('hub')}
                className="mako-touch inline-flex max-w-full items-center gap-2 text-left"
              >
                <MeteorCrestSvg size={34} className="shrink-0" />
                <span className="truncate sm:hidden">FF7R</span>
                <span className="hidden truncate sm:inline xl:hidden">FFVII Remake</span>
                <span className="hidden truncate xl:inline">
                  FFVII Remake Intergrade · Mako Tactical HUD
                </span>
              </button>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <div className="mako-inset hidden items-center gap-2 px-2.5 py-1 lg:flex">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                {playstyle === '100%' ? '100%' : playstyle === 'platinum' ? 'Plat' : 'Story'}
              </span>
              <div className="w-20">
                <AtbStaggerGauge
                  value={playstyleProgress.done}
                  max={playstyleProgress.total}
                  variant="atb"
                  size="sm"
                  ariaLabel={`${playstyleProgress.shortLabel} progress: ${playstyleProgress.percent}%`}
                />
              </div>
              <span className="font-mono text-xs font-bold tabular-nums text-[var(--accent-mako-strong)]">
                {playstyleProgress.percent}%
              </span>
            </div>

            <button
              type="button"
              onClick={() => openOverlay('search')}
              aria-label="Search Shinra Mako HUD (Ctrl+K)"
              className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-bold sm:px-3"
            >
              <Search className="h-4 w-4 text-[var(--accent-mako-strong)]" aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)] xl:inline">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => openOverlay('auth')}
              aria-label={getSyncPillLabel(syncStatus, Boolean(user))}
              className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-bold sm:px-3"
            >
              <Cloud
                className={`h-4 w-4 ${
                  user ? 'text-[var(--accent-mako-strong)]' : 'text-[var(--accent-cyan-strong)]'
                }`}
                aria-hidden="true"
              />
              <span className="hidden md:inline">
                {getSyncPillLabel(syncStatus, Boolean(user))}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              aria-label={
                isDark
                  ? 'Switch to Shinra Blueprint Light theme'
                  : 'Switch to Midgar Reactor Dark theme'
              }
              title={isDark ? 'Shinra Blueprint (Light)' : 'Midgar Reactor (Dark)'}
              className="mako-btn-ghost mako-touch inline-flex h-11 w-11 items-center justify-center"
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-[var(--accent-amber-strong)]" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--accent-mako-strong)]" aria-hidden="true" />
              )}
            </button>

            <button
              ref={drawerTriggerRef}
              type="button"
              onClick={() => openOverlay('drawer')}
              aria-expanded={effectiveOverlay === 'drawer'}
              aria-controls="mako-sector-drawer"
              className="mako-btn-primary mako-touch inline-flex items-center gap-1.5 px-3 py-2 text-xs lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
              <span>Sectors</span>
            </button>
          </div>
        </div>

        {/* Desktop lg+ Sector-Plate Horizontal HUD Mode Bar */}
        <div className="mako-sector-nav-bar hidden lg:block">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 xl:px-5">
            <nav
              aria-label="Midgar Tactical HUD sections"
              className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto"
            >
              {SECTOR_TABS.map((tab) => {
                const Icon = tab.icon;
                const current = activeView === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={current ? 'page' : undefined}
                    onClick={() => navigateTo(tab.id)}
                    className="mako-sector-tab mako-touch inline-flex shrink-0 items-center gap-1 py-2 pl-5 pr-1.5 text-[10.5px] font-bold xl:gap-1.5 xl:pl-[22px] xl:pr-2 xl:text-[11.5px]"
                  >
                    <span className="mako-menu-cursor" aria-hidden="true">
                      <MenuCursorIcon className="h-3.5 w-4" />
                    </span>
                    <Icon className="h-3.5 w-3.5 shrink-0 xl:h-4 xl:w-4" />
                    <span>{tab.shortLabel}</span>
                  </button>
                );
              })}
            </nav>

            <div className="flex shrink-0 items-center gap-1.5 py-1">
              <button
                type="button"
                aria-label="Spoiler-Safe mode"
                aria-pressed={spoilerSafe}
                onClick={() => setSpoilerSafe(!spoilerSafe)}
                className={`mako-touch inline-flex items-center gap-1.5 px-2 py-1.5 text-[11px] font-bold xl:px-2.5 xl:text-xs ${
                  spoilerSafe ? 'mako-btn-active' : 'mako-btn-ghost'
                }`}
              >
                {spoilerSafe ? (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span aria-hidden="true" className="hidden xl:inline">
                  Spoiler-Safe {spoilerSafe ? 'ON' : 'OFF'}
                </span>
                <span aria-hidden="true" className="xl:hidden">
                  Spoilers {spoilerSafe ? 'Safe' : 'ON'}
                </span>
              </button>

              <button
                type="button"
                aria-label="Backup & Restore Progress"
                onClick={() => openOverlay('backup')}
                className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-2 py-1.5 text-[11px] font-bold xl:px-2.5 xl:text-xs"
              >
                <Archive className="h-3.5 w-3.5 text-[var(--accent-amber-strong)]" aria-hidden="true" />
                <span>Backup</span>
              </button>
            </div>
          </div>
        </div>

        {/* <lg Compact Tactical Utility Strip */}
        <div className="mako-sector-nav-bar lg:hidden">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-1.5 sm:px-5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Spoiler-Safe mode"
                aria-pressed={spoilerSafe}
                onClick={() => setSpoilerSafe(!spoilerSafe)}
                className={`mako-touch inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold ${
                  spoilerSafe ? 'mako-btn-active' : 'mako-btn-ghost'
                }`}
              >
                {spoilerSafe ? (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span aria-hidden="true">Spoiler-Safe {spoilerSafe ? 'ON' : 'OFF'}</span>
              </button>
              <button
                type="button"
                aria-label="Backup & Restore Progress"
                onClick={() => openOverlay('backup')}
                className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold"
              >
                <Archive className="h-3.5 w-3.5 text-[var(--accent-amber-strong)]" aria-hidden="true" />
                <span>Backup</span>
              </button>
            </div>
            <span className="font-mono text-xs font-bold text-[var(--text-secondary)]">
              {playstyleProgress.shortLabel}: {playstyleProgress.percent}% ·{' '}
              {summary.platformAchDone}/{summary.platformAchTotal}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        ref={mainRef}
        id="mako-main-content"
        tabIndex={-1}
        inert={effectiveOverlay !== 'none'}
        className="mx-auto max-w-7xl px-3 py-5 focus:outline-none sm:px-5 sm:py-6"
      >
        {activeView === 'hub' && (
          <ViewBoundary sectionName="Command Hub">
            <CommandHubView onNavigateView={navigateTo} />
          </ViewBoundary>
        )}

        {activeView === 'walkthrough' && (
          <ViewBoundary
            sectionName="Campaign Walkthrough"
            onRetry={() => retryView('walkthrough')}
          >
            <Suspense fallback={<ViewLoadingFallback label="Campaign Walkthrough" />}>
              <CampaignWalkthroughView pendingNav={pendingNav} onConsumeNav={consumeNav} />
            </Suspense>
          </ViewBoundary>
        )}

        {activeView === 'branches' && (
          <ViewBoundary
            sectionName="Branches, Dresses & Jobs"
            onRetry={() => retryView('branches')}
          >
            <Suspense fallback={<ViewLoadingFallback label="Branches & Odd Jobs" />}>
              <BranchesAndJobsView pendingNav={pendingNav} onConsumeNav={consumeNav} />
            </Suspense>
          </ViewBoundary>
        )}

        {activeView === 'collectibles' && (
          <ViewBoundary
            sectionName="Collectibles & Combat Sim"
            onRetry={() => retryView('collectibles')}
          >
            <Suspense fallback={<ViewLoadingFallback label="Collectibles & Combat Sim" />}>
              <CollectiblesAndSimView pendingNav={pendingNav} onConsumeNav={consumeNav} />
            </Suspense>
          </ViewBoundary>
        )}

        {activeView === 'bestiary' && (
          <ViewBoundary
            sectionName="Enemy Intel Bestiary"
            onRetry={() => retryView('bestiary')}
          >
            <Suspense fallback={<ViewLoadingFallback label="Enemy Intel Bestiary" />}>
              <EnemyIntelBestiaryView pendingNav={pendingNav} onConsumeNav={consumeNav} />
            </Suspense>
          </ViewBoundary>
        )}

        {activeView === 'arsenal' && (
          <ViewBoundary
            sectionName="Gear, Materia & Shops"
            onRetry={() => retryView('arsenal')}
          >
            <Suspense fallback={<ViewLoadingFallback label="Gear, Materia & Shops" />}>
              <GearMateriaShopsView
                pendingNav={pendingNav}
                onConsumeNav={consumeNav}
                onNavigateToTarget={handleNavigateTarget}
              />
            </Suspense>
          </ViewBoundary>
        )}

        {activeView === 'trophies' && (
          <ViewBoundary sectionName="Trophies & Editions" onRetry={() => retryView('trophies')}>
            <Suspense fallback={<ViewLoadingFallback label="Trophies & Editions" />}>
              <TrophiesView
                pendingNav={pendingNav}
                onConsumeNav={consumeNav}
                onNavigateView={navigateTo}
              />
            </Suspense>
          </ViewBoundary>
        )}
      </main>

      <footer
        inert={effectiveOverlay !== 'none'}
        className="mt-8 border-t-2 border-[var(--border-steel)] bg-[var(--bg-plate)] py-4 text-xs text-[var(--text-muted)]"
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row">
          <p>
            Final Fantasy VII Remake Intergrade · Shinra / Mako Tactical HUD (PS5 / PC / Xbox /
            Switch 2 / PS4)
          </p>
          <p className="inline-flex items-center gap-2 font-mono font-semibold text-[var(--text-secondary)]">
            <LinkedMateriaOrbsIcon className="h-4 w-6" />
            <span>
              {playstyleProgress.shortLabel}: {playstyleProgress.done}/{playstyleProgress.total} (
              {playstyleProgress.percent}%)
            </span>
          </p>
        </div>
      </footer>

      {/* <lg Focus-Trapped Sector Drawer */}
      {effectiveOverlay === 'drawer' && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[var(--scrim)] lg:hidden"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeOverlay();
          }}
        >
          <div
            ref={drawerRef}
            id="mako-sector-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Midgar Sector HUD Navigation"
            tabIndex={-1}
            className="mako-modal-window flex h-full w-full max-w-xs flex-col border-y-0 border-r-0"
          >
            <div className="mako-sector-nav-bar flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
              <div className="flex items-center gap-2">
                <MeteorCrestSvg size={30} />
                <span className="font-hud text-base font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Sector Terminal
                </span>
              </div>
              <button
                type="button"
                onClick={() => closeOverlay()}
                aria-label="Close sector drawer"
                className="mako-btn-ghost mako-touch inline-flex h-11 w-11 items-center justify-center"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-4">
              <nav aria-label="Primary HUD sections" className="space-y-1.5">
                {SECTOR_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const current = activeView === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-current={current ? 'page' : undefined}
                      onClick={() => {
                        closeOverlay({ skipFocusRestore: true });
                        navigateTo(tab.id);
                        focusMainContent();
                      }}
                      className={`mako-menu-row mako-touch flex w-full items-center gap-2 px-2.5 py-2.5 text-left text-xs font-bold ${
                        current ? 'mako-btn-active' : 'mako-btn-ghost'
                      }`}
                    >
                      <span className="mako-menu-cursor" aria-hidden="true">
                        <MenuCursorIcon className="h-3.5 w-4" />
                      </span>
                      <span className="font-mono text-[10px] text-[var(--text-muted)]">
                        {tab.sectorCode}
                      </span>
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="border-t border-[var(--border-subtle)] pt-4">
                <p className="mb-2 font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--accent-mako-strong)]">
                  Quick Chapter Jump
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {CHAPTER_META.map((ch) => {
                    const isCurrent =
                      activeView === 'walkthrough' && state.preferences.activeChapter === ch.chapter;
                    return (
                      <button
                        key={ch.chapter}
                        type="button"
                        aria-current={isCurrent ? 'true' : undefined}
                        onClick={() => {
                          closeOverlay({ skipFocusRestore: true });
                          navigateTo('walkthrough', ch.chapter);
                          focusMainContent();
                        }}
                        className={`mako-touch flex flex-col items-start justify-center px-2.5 py-2 text-left text-xs ${
                          isCurrent ? 'mako-btn-active' : 'mako-btn-ghost'
                        }`}
                      >
                        <span className="font-mono font-bold text-[var(--text-primary)]">
                          {ch.displayNumber}
                        </span>
                        <span className="font-mono text-[10px] text-[var(--text-muted)]">
                          {ch.campaign}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lazy Modals */}
      {effectiveOverlay === 'search' && (
        <ModalErrorBoundary
          title="Search Shinra Mako HUD"
          onClose={() => closeOverlay()}
          onRetry={() => retryModal('search')}
        >
          <Suspense
            fallback={
              <ModalLoadingFallback title="Search Shinra Mako HUD" onClose={() => closeOverlay()} />
            }
          >
            <CommandPalette open={true} onClose={closeOverlay} onSelect={handleSearchSelect} />
          </Suspense>
        </ModalErrorBoundary>
      )}

      {effectiveOverlay === 'auth' && (
        <ModalErrorBoundary
          title="Save & Cloud Sync"
          onClose={() => closeOverlay()}
          onRetry={() => retryModal('auth')}
        >
          <Suspense
            fallback={
              <ModalLoadingFallback title="Save & Cloud Sync" onClose={() => closeOverlay()} />
            }
          >
            <AuthSyncModal open={true} onClose={() => closeOverlay()} />
          </Suspense>
        </ModalErrorBoundary>
      )}

      {effectiveOverlay === 'backup' && (
        <ModalErrorBoundary
          title="Backup & Restore Progress"
          onClose={() => closeOverlay()}
          onRetry={() => retryModal('backup')}
        >
          <Suspense
            fallback={
              <ModalLoadingFallback
                title="Backup & Restore Progress"
                onClose={() => closeOverlay()}
              />
            }
          >
            <BackupModal open={true} onClose={() => closeOverlay()} />
          </Suspense>
        </ModalErrorBoundary>
      )}

      {effectiveOverlay === 'conflict' && (
        <ModalErrorBoundary
          title="Choose How to Combine Your Progress"
          onClose={() => {}}
          onRetry={() => retryModal('conflict')}
          closeDisabled={true}
          onEmergencySignOut={() => void signOut()}
        >
          <Suspense
            fallback={
              <ModalLoadingFallback
                title="Choose How to Combine Your Progress"
                onClose={() => {}}
                closeDisabled={true}
              />
            }
          >
            <SyncConflictModal />
          </Suspense>
        </ModalErrorBoundary>
      )}
    </div>
  );
}

export default App;
