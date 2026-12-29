import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Backpack,
  Gem,
  RotateCcw,
  Search,
  Shield,
  Store,
  X,
} from 'lucide-react';
import {
  BESTIARY_DROP_LOOKUP,
  ELIGOR_DROP_TARGET,
  type BestiaryDropTarget,
} from '../../data/bestiaryDropLookup';
import {
  ACCESSORIES,
  ARMOR,
  ITEMS,
  MATERIA,
  SHOPS,
  WEAPONS,
} from '../../data/gearMateriaShops';
import { getProgressSummary } from '../../data/progressIds';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { cleanSpoilerText, safeTitle } from '../../lib/spoiler';
import { foldSearch, tokenizeQuery } from '../../lib/textSearch';
import type {
  ActiveView,
  ItemEntry,
  MateriaColor,
  ShopEntry,
  WeaponEntry,
} from '../../types/guide';
import { AtbStaggerGauge } from '../ui/AtbStaggerGauge';
import {
  BusterSwordIcon,
  LinkedMateriaOrbsIcon,
  MateriaOrbIcon,
  WeaponRackIcon,
  type MateriaTone,
} from '../ui/GameIcons';
import { MakoCheckbox } from '../ui/MakoCheckbox';
import { MateriaSocketStrip, type MateriaOrbTone } from '../ui/MateriaSocketStrip';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerText } from '../ui/SpoilerText';
import {
  handleTabListKeyDown,
  scheduleAnchorFocus,
  type NavigationRequest,
} from '../ui/tabListNav';

const ARSENAL_TABS = ['weapons', 'armor', 'accessories', 'materia', 'items', 'shops'] as const;
type ArsenalTab = (typeof ARSENAL_TABS)[number];

type CharacterFilter = 'All' | WeaponEntry['character'];
type GearCampaignFilter = 'All' | 'Base' | 'INTERmission' | 'DLC Bonus';
type GearSourceFilter =
  | 'All'
  | 'Shop / Vending'
  | 'Chest / Field'
  | 'Boss / Sim / Quest'
  | 'Steal'
  | 'Initial / DLC';
type MateriaColorFilter = 'All' | MateriaColor;
type ItemCategoryFilter = 'All' | ItemEntry['category'];
type ShopCampaignFilter = 'All' | 'Base' | 'INTERmission';

const MATERIA_PAGE_SIZE = 40;

const CHARACTER_OPTIONS: readonly CharacterFilter[] = [
  'All',
  'Cloud',
  'Barret',
  'Tifa',
  'Aerith',
  'Yuffie',
  'Sonon',
];

const GEAR_CAMPAIGN_OPTIONS: readonly GearCampaignFilter[] = [
  'All',
  'Base',
  'INTERmission',
  'DLC Bonus',
];

const GEAR_SOURCE_OPTIONS: readonly GearSourceFilter[] = [
  'All',
  'Shop / Vending',
  'Chest / Field',
  'Boss / Sim / Quest',
  'Steal',
  'Initial / DLC',
];

const MATERIA_COLOR_OPTIONS: readonly MateriaColorFilter[] = [
  'All',
  'Magic (Green)',
  'Command (Yellow)',
  'Support (Blue)',
  'Complete (Purple)',
  'Summoning (Red)',
];

const ITEM_CATEGORY_OPTIONS: readonly ItemCategoryFilter[] = [
  'All',
  'Recovery & Status',
  'Offensive & Sellable',
  'Currency & Key Item',
];

const SHOP_CAMPAIGN_OPTIONS: readonly ShopCampaignFilter[] = ['All', 'Base', 'INTERmission'];

const MATERIA_FILTER_TONES: Readonly<Partial<Record<MateriaColorFilter, MateriaTone>>> = {
  'Magic (Green)': 'magic',
  'Command (Yellow)': 'command',
  'Support (Blue)': 'support',
  'Complete (Purple)': 'complete',
  'Summoning (Red)': 'summon',
};

const TAB_META: readonly {
  id: ArsenalTab;
  label: string;
  count: number;
  icon: ComponentType<{ className?: string }>;
}[] = [
  { id: 'weapons', label: 'Weapons', count: WEAPONS.length, icon: BusterSwordIcon },
  { id: 'armor', label: 'Armor', count: ARMOR.length, icon: Shield },
  { id: 'accessories', label: 'Accessories', count: ACCESSORIES.length, icon: Gem },
  { id: 'materia', label: 'Materia', count: MATERIA.length, icon: LinkedMateriaOrbsIcon },
  { id: 'items', label: 'Items', count: ITEMS.length, icon: Backpack },
  { id: 'shops', label: 'Shops', count: SHOPS.length, icon: Store },
];

// Precompute item -> bestiary drop targets once at module scope using the lightweight lookup (~2.5 KB).
const ENEMIES_BY_ITEM_ID: ReadonlyMap<string, readonly BestiaryDropTarget[]> = (() => {
  const map = new Map<string, readonly BestiaryDropTarget[]>();
  for (const item of ITEMS) {
    if (!item.bestiarySources || item.bestiarySources.length === 0) continue;
    const resolved: BestiaryDropTarget[] = [];
    for (const enemyName of item.bestiarySources) {
      const target = BESTIARY_DROP_LOOKUP[enemyName];
      if (target) resolved.push(target);
    }
    if (resolved.length > 0) {
      map.set(item.id, resolved);
    }
  }
  return map;
})();

const MATERIA_INDEX_BY_ID: ReadonlyMap<string, number> = new Map(
  MATERIA.map((mat, idx) => [mat.id, idx]),
);

function computeMateriaLimitForAnchor(anchorId: string): number {
  const idx = MATERIA_INDEX_BY_ID.get(anchorId);
  if (idx === undefined) return MATERIA_PAGE_SIZE;
  return Math.max(
    MATERIA_PAGE_SIZE,
    Math.ceil((idx + 1) / MATERIA_PAGE_SIZE) * MATERIA_PAGE_SIZE,
  );
}

interface ItemShopMatch {
  shops: readonly ShopEntry[];
  matchedOnCurrency: boolean;
}

// Derive shop cross-links from SHOPS stock without false positives (Potion != Hi-Potion, Ether != Turbo Ether).
const SHOPS_BY_ITEM_ID: ReadonlyMap<string, ItemShopMatch> = (() => {
  const map = new Map<string, ItemShopMatch>();
  for (const item of ITEMS) {
    const lower = item.name.toLowerCase();
    let matchedOnCurrency = false;
    const matched = SHOPS.filter((shop) => {
      let hit = false;
      for (const row of shop.stock) {
        const stockLower = row.item.toLowerCase();
        if (stockLower === lower || stockLower.startsWith(`${lower} (`)) {
          hit = true;
        } else if (item.category === 'Currency & Key Item') {
          if (row.price.toLowerCase().includes(lower)) {
            hit = true;
            matchedOnCurrency = true;
          } else if (item.name === 'Fort Condor Boards' && stockLower.includes('board')) {
            hit = true;
          }
        }
      }
      return hit;
    });
    if (matched.length > 0) {
      map.set(item.id, { shops: matched, matchedOnCurrency });
    }
  }
  return map;
})();

function matchesGearSource(acquisition: string, sourceFilter: GearSourceFilter): boolean {
  if (sourceFilter === 'All') return true;
  switch (sourceFilter) {
    case 'Shop / Vending':
      return /shop|vending|machines|emporium/i.test(acquisition);
    case 'Chest / Field':
      return /chest|pickup|vault|bedroom|discovery/i.test(acquisition);
    case 'Boss / Sim / Quest':
      return /reward|defeat|colosseum|simulator|whack-a-box|odd job|jules/i.test(acquisition);
    case 'Steal':
      return /\bsteal\b/i.test(acquisition);
    case 'Initial / DLC':
      return /initial|starting|dlc entitlement/i.test(acquisition);
  }
}

function getMateriaBadgeClass(color: MateriaColor): string {
  switch (color) {
    case 'Magic (Green)':
      return 'mako-badge-teal';
    case 'Command (Yellow)':
      return 'mako-badge-amber';
    case 'Support (Blue)':
      return 'mako-badge-cyan';
    case 'Complete (Purple)':
      return 'mako-badge-violet';
    case 'Summoning (Red)':
      return 'mako-badge-crimson';
  }
}

function getMateriaOrbTone(color: MateriaColor): MateriaOrbTone {
  switch (color) {
    case 'Magic (Green)':
      return 'magic';
    case 'Command (Yellow)':
      return 'command';
    case 'Support (Blue)':
      return 'support';
    case 'Complete (Purple)':
      return 'complete';
    case 'Summoning (Red)':
      return 'summon';
  }
}

function parseArmorSlots(slots: string): {
  linkedPairs: Array<readonly [MateriaOrbTone, MateriaOrbTone]>;
  singles: MateriaOrbTone[];
} {
  if (!slots || slots === '—') return { linkedPairs: [], singles: [] };
  const linkedPairs: Array<readonly [MateriaOrbTone, MateriaOrbTone]> = [];
  const singles: MateriaOrbTone[] = [];
  const pairTones: ReadonlyArray<readonly [MateriaOrbTone, MateriaOrbTone]> = [
    ['support', 'magic'],
    ['support', 'command'],
  ];
  const singleTones: ReadonlyArray<MateriaOrbTone> = ['magic', 'command', 'complete', 'support'];

  for (const token of slots.trim().split(/\s+/)) {
    if (token.includes('–') || token.includes('-')) {
      linkedPairs.push(pairTones[linkedPairs.length % pairTones.length]!);
    } else if (token.includes('○')) {
      singles.push(singleTones[singles.length % singleTones.length]!);
    }
  }
  return { linkedPairs, singles };
}

function tabForAnchor(anchorId: string): ArsenalTab | null {
  if (anchorId.startsWith('wpn-')) return 'weapons';
  if (anchorId.startsWith('arm-')) return 'armor';
  if (anchorId.startsWith('acc-')) return 'accessories';
  if (anchorId.startsWith('mat-')) return 'materia';
  if (anchorId.startsWith('item-')) return 'items';
  if (anchorId.startsWith('shop-')) return 'shops';
  return null;
}

export function GearMateriaShopsView({
  pendingNav,
  onConsumeNav,
  onNavigateToTarget,
}: {
  pendingNav: NavigationRequest | null;
  onConsumeNav: () => void;
  onNavigateToTarget: (view: ActiveView, anchorId?: string) => void;
}) {
  const { state, isChecked, toggleChecked } = useGuideProgress();
  const spoilerSafe = state.preferences.spoilerSafe;

  const [activeTab, setActiveTab] = useState<ArsenalTab>('weapons');

  // Weapons filters
  const [weaponCharacter, setWeaponCharacter] = useState<CharacterFilter>('All');
  const [hideMasteredWeapons, setHideMasteredWeapons] = useState(false);
  const [weaponQuery, setWeaponQuery] = useState('');

  // Armor filters
  const [armorCampaign, setArmorCampaign] = useState<GearCampaignFilter>('All');
  const [armorSource, setArmorSource] = useState<GearSourceFilter>('All');
  const [armorQuery, setArmorQuery] = useState('');

  // Accessories filters
  const [accCampaign, setAccCampaign] = useState<GearCampaignFilter>('All');
  const [accSource, setAccSource] = useState<GearSourceFilter>('All');
  const [accQuery, setAccQuery] = useState('');

  // Materia filters
  const [materiaColor, setMateriaColor] = useState<MateriaColorFilter>('All');
  const [limitedMateriaOnly, setLimitedMateriaOnly] = useState(false);
  const [materiaQuery, setMateriaQuery] = useState('');
  const [materiaLimit, setMateriaLimit] = useState(MATERIA_PAGE_SIZE);

  // Items filters
  const [itemCategory, setItemCategory] = useState<ItemCategoryFilter>('All');
  const [itemQuery, setItemQuery] = useState('');

  // Shops filters
  const [shopCampaign, setShopCampaign] = useState<ShopCampaignFilter>('All');
  const [shopQuery, setShopQuery] = useState('');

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

  const clearTabFilters = useCallback(
    (tab: ArsenalTab, targetMateriaLimit = MATERIA_PAGE_SIZE) => {
      switch (tab) {
        case 'weapons':
          setWeaponCharacter('All');
          setHideMasteredWeapons(false);
          setWeaponQuery('');
          break;
        case 'armor':
          setArmorCampaign('All');
          setArmorSource('All');
          setArmorQuery('');
          break;
        case 'accessories':
          setAccCampaign('All');
          setAccSource('All');
          setAccQuery('');
          break;
        case 'materia':
          setMateriaColor('All');
          setLimitedMateriaOnly(false);
          setMateriaQuery('');
          setMateriaLimit(targetMateriaLimit);
          break;
        case 'items':
          setItemCategory('All');
          setItemQuery('');
          break;
        case 'shops':
          setShopCampaign('All');
          setShopQuery('');
          break;
      }
    },
    [],
  );

  const jumpToShop = useCallback(
    (shopId: string) => {
      cancelLocalJump();
      setActiveTab('shops');
      setShopCampaign('All');
      setShopQuery('');
      localJumpCancelRef.current = scheduleAnchorFocus(shopId, () => {
        localJumpCancelRef.current = null;
      });
    },
    [cancelLocalJump],
  );

  useEffect(() => {
    if (!pendingNav || pendingNav.view !== 'arsenal') return;
    if (!pendingNav.anchorId) {
      onConsumeNav();
      return;
    }
    cancelLocalJump();
    const mapped = tabForAnchor(pendingNav.anchorId);
    if (mapped) {
      setActiveTab(mapped);
      clearTabFilters(
        mapped,
        mapped === 'materia' ? computeMateriaLimitForAnchor(pendingNav.anchorId) : MATERIA_PAGE_SIZE,
      );
    }
    return scheduleAnchorFocus(pendingNav.anchorId, onConsumeNav);
  }, [pendingNav, onConsumeNav, cancelLocalJump, clearTabFilters]);

  const summary = useMemo(
    () => getProgressSummary(state.checked, state.preferences.platform),
    [state.checked, state.preferences.platform],
  );

  const weaponsPercent =
    summary.weaponsTotal > 0 ? Math.round((summary.weaponsDone / summary.weaponsTotal) * 100) : 0;

  // Precomputed folded search haystacks cached strictly per spoilerSafe boolean
  const searchHaystacks = useMemo(() => {
    const weapons = new Map<string, string>();
    for (const wpn of WEAPONS) {
      weapons.set(
        wpn.id,
        foldSearch(
          [
            wpn.name,
            wpn.character,
            wpn.ability,
            cleanSpoilerText(wpn.acquisition, spoilerSafe),
            wpn.campaign,
            cleanSpoilerText(wpn.stealWarning ?? '', spoilerSafe),
          ].join(' '),
        ),
      );
    }

    const armor = new Map<string, string>();
    for (const arm of ARMOR) {
      armor.set(
        arm.id,
        foldSearch(
          [
            arm.name,
            arm.campaign,
            arm.slots,
            cleanSpoilerText(arm.acquisition, spoilerSafe),
            cleanSpoilerText(arm.effect ?? '', spoilerSafe),
            `def ${arm.defense}`,
            `mdef ${arm.magicDefense}`,
          ].join(' '),
        ),
      );
    }

    const accessories = new Map<string, string>();
    for (const acc of ACCESSORIES) {
      accessories.set(
        acc.id,
        foldSearch(
          [
            acc.name,
            acc.campaign,
            cleanSpoilerText(acc.effect, spoilerSafe),
            cleanSpoilerText(acc.acquisition, spoilerSafe),
          ].join(' '),
        ),
      );
    }

    const materia = new Map<string, string>();
    for (const mat of MATERIA) {
      materia.set(
        mat.id,
        foldSearch(
          [
            mat.name,
            mat.color,
            mat.campaign,
            cleanSpoilerText(mat.effect, spoilerSafe),
            cleanSpoilerText(mat.acquisition, spoilerSafe),
            cleanSpoilerText(mat.copyLimitNote ?? '', spoilerSafe),
          ].join(' '),
        ),
      );
    }

    const items = new Map<string, string>();
    for (const item of ITEMS) {
      const safeEnemies = (item.bestiarySources ?? []).map((enemyName) => {
        const target = BESTIARY_DROP_LOOKUP[enemyName];
        return target
          ? safeTitle(target.name, target.spoilerSafeName, spoilerSafe)
          : cleanSpoilerText(enemyName, spoilerSafe);
      });
      items.set(
        item.id,
        foldSearch(
          [
            item.name,
            item.category,
            item.campaign,
            cleanSpoilerText(item.effect, spoilerSafe),
            cleanSpoilerText(item.sources, spoilerSafe),
            ...safeEnemies,
          ].join(' '),
        ),
      );
    }

    const shops = new Map<string, string>();
    const shopRows = new Map<string, readonly string[]>();
    for (const shop of SHOPS) {
      const foldedRows = shop.stock.map((s) =>
        foldSearch(cleanSpoilerText(`${s.item} ${s.price} ${s.notes ?? ''}`, spoilerSafe)),
      );
      shopRows.set(shop.id, foldedRows);
      shops.set(
        shop.id,
        [
          foldSearch(
            cleanSpoilerText(
              `${shop.name} ${shop.campaign} ${shop.availability} ${shop.notes ?? ''}`,
              spoilerSafe,
            ),
          ),
          ...foldedRows,
        ].join(' '),
      );
    }

    return { weapons, armor, accessories, materia, items, shops, shopRows };
  }, [spoilerSafe]);

  // Filtered lists
  const matchingWeapons = useMemo(() => {
    const tokens = tokenizeQuery(weaponQuery);
    return WEAPONS.filter((wpn) => {
      if (weaponCharacter !== 'All' && wpn.character !== weaponCharacter) return false;
      if (tokens.length > 0) {
        const hay = searchHaystacks.weapons.get(wpn.id) ?? '';
        if (!tokens.every((token) => hay.includes(token))) return false;
      }
      return true;
    });
  }, [weaponCharacter, weaponQuery, searchHaystacks]);

  const weaponCheckedFilter = hideMasteredWeapons ? state.checked : null;

  const filteredWeapons = useMemo(() => {
    if (!weaponCheckedFilter) return matchingWeapons;
    return matchingWeapons.filter(
      (wpn) => !(wpn.trackableForWeaponsExpert && weaponCheckedFilter[wpn.id]),
    );
  }, [matchingWeapons, weaponCheckedFilter]);

  const filteredArmor = useMemo(() => {
    const tokens = tokenizeQuery(armorQuery);
    return ARMOR.filter((arm) => {
      if (armorCampaign !== 'All' && arm.campaign !== armorCampaign) return false;
      if (!matchesGearSource(arm.acquisition, armorSource)) return false;
      if (tokens.length > 0) {
        const hay = searchHaystacks.armor.get(arm.id) ?? '';
        if (!tokens.every((token) => hay.includes(token))) return false;
      }
      return true;
    });
  }, [armorCampaign, armorSource, armorQuery, searchHaystacks]);

  const filteredAccessories = useMemo(() => {
    const tokens = tokenizeQuery(accQuery);
    return ACCESSORIES.filter((acc) => {
      if (accCampaign !== 'All' && acc.campaign !== accCampaign) return false;
      if (!matchesGearSource(acc.acquisition, accSource)) return false;
      if (tokens.length > 0) {
        const hay = searchHaystacks.accessories.get(acc.id) ?? '';
        if (!tokens.every((token) => hay.includes(token))) return false;
      }
      return true;
    });
  }, [accCampaign, accSource, accQuery, searchHaystacks]);

  const filteredMateria = useMemo(() => {
    const tokens = tokenizeQuery(materiaQuery);
    return MATERIA.filter((mat) => {
      if (materiaColor !== 'All' && mat.color !== materiaColor) return false;
      if (limitedMateriaOnly && !mat.copyLimitNote) return false;
      if (tokens.length > 0) {
        const hay = searchHaystacks.materia.get(mat.id) ?? '';
        if (!tokens.every((token) => hay.includes(token))) return false;
      }
      return true;
    });
  }, [materiaColor, limitedMateriaOnly, materiaQuery, searchHaystacks]);

  const visibleMateria = useMemo(
    () => filteredMateria.slice(0, materiaLimit),
    [filteredMateria, materiaLimit],
  );
  const remainingMateria = Math.max(0, filteredMateria.length - visibleMateria.length);

  const filteredItems = useMemo(() => {
    const tokens = tokenizeQuery(itemQuery);
    return ITEMS.filter((item) => {
      if (itemCategory !== 'All' && item.category !== itemCategory) return false;
      if (tokens.length > 0) {
        const hay = searchHaystacks.items.get(item.id) ?? '';
        if (!tokens.every((token) => hay.includes(token))) return false;
      }
      return true;
    });
  }, [itemCategory, itemQuery, searchHaystacks]);

  const shopTokens = useMemo(() => tokenizeQuery(shopQuery), [shopQuery]);

  const filteredShops = useMemo(() => {
    return SHOPS.filter((shop) => {
      if (shopCampaign !== 'All' && shop.campaign !== shopCampaign) return false;
      if (shopTokens.length > 0) {
        const hay = searchHaystacks.shops.get(shop.id) ?? '';
        if (!shopTokens.every((token) => hay.includes(token))) return false;
      }
      return true;
    });
  }, [shopCampaign, shopTokens, searchHaystacks]);

  return (
    <div className="space-y-5">
      {/* Header & Weapons Expert Progress */}
      <section className="mako-plate mako-hud-rule p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--accent-mako-strong)]">
              <WeaponRackIcon className="h-4 w-4" />
              <span>Sector 5 · Shinra Quartermaster &amp; Materia Armory</span>
            </p>
            <h1 className="mt-1 font-hud text-2xl font-bold uppercase tracking-wide text-[var(--text-primary)] sm:text-3xl">
              Weapons, Armor, Accessories, Materia, Items &amp; Shops
            </h1>
            <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              Complete Base and Episode INTERmission equipment database — including Eligor’s
              missable Bladed Staff steal, strictly limited Support Materia copies, cross-linked
              enemy item drops, and concrete shop stock tables.
            </p>
          </div>
          <span className="mako-badge-teal shrink-0 self-start rounded-[2px] px-2.5 py-1 font-mono text-xs font-bold">
            Weapons Expert: {summary.weaponsDone}/{summary.weaponsTotal}
          </span>
        </div>

        <div className="mako-inset mt-4 space-y-1.5 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[var(--text-primary)]">
              Base Weapon Abilities Mastered (24 Trackable for Weapons Expert + 7 INTERmission)
            </span>
            <span className="font-mono font-bold text-[var(--accent-mako-strong)]">
              {summary.weaponsDone} / {summary.weaponsTotal} ({weaponsPercent}%)
            </span>
          </div>
          <AtbStaggerGauge
            value={summary.weaponsDone}
            max={summary.weaponsTotal}
            variant="atb"
            showScaleTags
            ariaLabel={`Base weapon abilities mastered: ${summary.weaponsDone} of ${summary.weaponsTotal}`}
          />
        </div>
      </section>

      {/* Sub-Tab Bar */}
      <div
        role="tablist"
        aria-label="Arsenal & shop sections"
        className="mako-plate flex flex-wrap gap-1.5 p-2"
      >
        {TAB_META.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`arsenal-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={active ? `arsenal-panel-${tab.id}` : undefined}
              tabIndex={active ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(e) =>
                handleTabListKeyDown(e, ARSENAL_TABS, activeTab, setActiveTab, 'arsenal')
              }
              className={`mako-touch inline-flex items-center gap-2 px-3 py-2 text-xs font-bold ${
                active ? 'mako-btn-active' : 'mako-btn-ghost'
              }`}
            >
              <Icon
                className={tab.id === 'materia' ? 'h-4 w-6 shrink-0' : 'h-4 w-4 shrink-0'}
              />
              <span>{tab.label}</span>
              <span className="mako-badge-muted rounded-[2px] px-1.5 py-0.5 font-mono text-[10px] font-bold">
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ================================================================ */}
      {/* TAB 1: WEAPONS (31)                                              */}
      {/* ================================================================ */}
      {activeTab === 'weapons' && (
        <section
          id="arsenal-panel-weapons"
          role="tabpanel"
          aria-labelledby="arsenal-tab-weapons"
          className="space-y-4"
        >
          <div className="mako-plate space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-hud text-lg font-bold uppercase tracking-wide text-[var(--text-primary)]">
                Weapons ({WEAPONS.length} Total — 24 Base Trackable + 7 INTERmission)
              </h2>
              <span role="status" className="font-mono text-xs text-[var(--text-muted)]">
                Showing {filteredWeapons.length} of {WEAPONS.length}
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-12">
              <div className="md:col-span-6">
                <label
                  htmlFor="weapons-search-input"
                  className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Search Weapons
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="weapons-search-input"
                    type="search"
                    value={weaponQuery}
                    onChange={(e) => setWeaponQuery(e.target.value)}
                    placeholder="Search weapon name, ability, character, chapter, or shop…"
                    className="mako-control w-full pl-9 pr-11 text-sm"
                  />
                  {weaponQuery.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setWeaponQuery('')}
                      aria-label="Clear weapon search"
                      className="mako-touch absolute right-0 top-0 inline-flex h-11 w-11 items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <div className="md:col-span-6">
                <span className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Character
                </span>
                <div role="group" aria-label="Filter weapons by character" className="flex flex-wrap gap-1.5">
                  {CHARACTER_OPTIONS.map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      aria-pressed={weaponCharacter === ch}
                      onClick={() => setWeaponCharacter(ch)}
                      className={`mako-touch px-2.5 py-1.5 text-xs font-bold ${
                        weaponCharacter === ch ? 'mako-btn-active' : 'mako-btn-ghost'
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
              <button
                type="button"
                aria-pressed={hideMasteredWeapons}
                onClick={() => setHideMasteredWeapons((prev) => !prev)}
                className={`mako-touch px-3 py-1.5 text-xs font-bold ${
                  hideMasteredWeapons ? 'mako-btn-active' : 'mako-btn-ghost'
                }`}
              >
                Hide Mastered Base Weapons
              </button>
              {(weaponCharacter !== 'All' || hideMasteredWeapons || weaponQuery.length > 0) && (
                <button
                  type="button"
                  onClick={() => clearTabFilters('weapons')}
                  className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {filteredWeapons.length === 0 ? (
            <div className="mako-plate p-8 text-center">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                No weapons match your current filters.
              </p>
              <button
                type="button"
                onClick={() => clearTabFilters('weapons')}
                className="mako-btn-primary mako-touch mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {filteredWeapons.map((wpn) => {
                const mastered = wpn.trackableForWeaponsExpert && isChecked(wpn.id);
                return (
                  <article
                    key={wpn.id}
                    id={wpn.id}
                    tabIndex={-1}
                    className={`mako-plate flex flex-col gap-2.5 p-4 ${
                      mastered ? 'border-l-[3px] border-l-[var(--accent-mako)]' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 flex-1 items-start gap-2">
                        {wpn.trackableForWeaponsExpert && (
                          <MakoCheckbox
                            checked={mastered}
                            onChange={() => toggleChecked(wpn.id)}
                            ariaLabel={`Mark ${wpn.character}'s ${wpn.name} (${wpn.ability}) as mastered`}
                          />
                        )}
                        <div className="min-w-0 flex-1 pt-0.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-hud text-lg font-bold text-[var(--text-primary)]">
                              {wpn.name}
                            </h3>
                            <MateriaSocketStrip
                              linkedPairs={[
                                [
                                  mastered ? 'support' : 'empty',
                                  mastered ? 'magic' : 'empty',
                                ],
                              ]}
                              singles={[
                                wpn.campaign === 'INTERmission'
                                  ? 'complete'
                                  : mastered
                                    ? 'command'
                                    : 'empty',
                              ]}
                            />
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                            <span className="mako-badge-teal rounded-[2px] px-2 py-0.5 font-bold">
                              {wpn.character}
                            </span>
                            <span className="mako-badge-cyan rounded-[2px] px-2 py-0.5 font-semibold">
                              Ability: {wpn.ability}
                            </span>
                            <span
                              className={`rounded-[2px] px-2 py-0.5 font-bold ${
                                wpn.campaign === 'INTERmission'
                                  ? 'mako-badge-violet'
                                  : 'mako-badge-muted'
                              }`}
                            >
                              {wpn.campaign === 'INTERmission'
                                ? 'INTERmission (Non-Trophy)'
                                : 'Base · Weapons Expert'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      <span className="font-semibold text-[var(--text-primary)]">Acquisition: </span>
                      <SpoilerText text={wpn.acquisition} spoilerSafe={spoilerSafe} />
                    </p>

                    {wpn.stealWarning && (
                      <div className="mako-callout-crimson space-y-2 p-3 text-xs text-[var(--text-primary)]">
                        <div className="flex items-start gap-2">
                          <AlertTriangle
                            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-crimson-strong)]"
                            aria-hidden="true"
                          />
                          <p className="font-semibold leading-relaxed">{wpn.stealWarning}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigateToTarget('bestiary', ELIGOR_DROP_TARGET.id)}
                          className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
                        >
                          <ArrowUpRight
                            className="h-3.5 w-3.5 text-[var(--accent-crimson-strong)]"
                            aria-hidden="true"
                          />
                          <span>Open Eligor Bestiary Dossier</span>
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ================================================================ */}
      {/* TAB 2: ARMOR (28)                                                */}
      {/* ================================================================ */}
      {activeTab === 'armor' && (
        <section
          id="arsenal-panel-armor"
          role="tabpanel"
          aria-labelledby="arsenal-tab-armor"
          className="space-y-4"
        >
          <div className="mako-plate space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-hud text-lg font-bold uppercase tracking-wide text-[var(--text-primary)]">
                Armor ({ARMOR.length} Bangles, Bracelets, Bracers &amp; Armlets)
              </h2>
              <span role="status" className="font-mono text-xs text-[var(--text-muted)]">
                Showing {filteredArmor.length} of {ARMOR.length}
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-12">
              <div className="md:col-span-5">
                <label
                  htmlFor="armor-search-input"
                  className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Search Armor
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="armor-search-input"
                    type="search"
                    value={armorQuery}
                    onChange={(e) => setArmorQuery(e.target.value)}
                    placeholder="Search armor name, slots, chapter, or effect…"
                    className="mako-control w-full pl-9 pr-11 text-sm"
                  />
                  {armorQuery.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setArmorQuery('')}
                      aria-label="Clear armor search"
                      className="mako-touch absolute right-0 top-0 inline-flex h-11 w-11 items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <div className="md:col-span-4">
                <label
                  htmlFor="armor-campaign-select"
                  className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Campaign
                </label>
                <select
                  id="armor-campaign-select"
                  value={armorCampaign}
                  onChange={(e) => setArmorCampaign(e.target.value as GearCampaignFilter)}
                  className="mako-control w-full px-3 text-xs font-semibold"
                >
                  {GEAR_CAMPAIGN_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt === 'All' ? 'All Campaigns' : opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="armor-source-select"
                  className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Source
                </label>
                <select
                  id="armor-source-select"
                  value={armorSource}
                  onChange={(e) => setArmorSource(e.target.value as GearSourceFilter)}
                  className="mako-control w-full px-3 text-xs font-semibold"
                >
                  {GEAR_SOURCE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt === 'All' ? 'All Sources' : opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {(armorCampaign !== 'All' || armorSource !== 'All' || armorQuery.length > 0) && (
              <div className="flex justify-end border-t border-[var(--border-subtle)] pt-2">
                <button
                  type="button"
                  onClick={() => clearTabFilters('armor')}
                  className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            )}
          </div>

          {filteredArmor.length === 0 ? (
            <div className="mako-plate p-8 text-center">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                No armor pieces match your current filters.
              </p>
              <button
                type="button"
                onClick={() => clearTabFilters('armor')}
                className="mako-btn-primary mako-touch mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {filteredArmor.map((arm) => (
                <article
                  key={arm.id}
                  id={arm.id}
                  tabIndex={-1}
                  className="mako-plate flex flex-col gap-2.5 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="font-hud text-lg font-bold text-[var(--text-primary)]">
                      {arm.name}
                    </h3>
                    <span
                      className={`rounded-[2px] px-2 py-0.5 text-xs font-bold ${
                        arm.campaign === 'INTERmission'
                          ? 'mako-badge-violet'
                          : arm.campaign === 'DLC Bonus'
                            ? 'mako-badge-amber'
                            : 'mako-badge-teal'
                      }`}
                    >
                      {arm.campaign}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                    <span className="mako-badge-cyan rounded-[2px] px-2 py-0.5 font-bold">
                      DEF {arm.defense}
                    </span>
                    <span className="mako-badge-violet rounded-[2px] px-2 py-0.5 font-bold">
                      MDEF {arm.magicDefense}
                    </span>
                    <span className="mako-badge-muted rounded-[2px] px-2 py-0.5 font-bold">
                      <span>Slots: {arm.slots}</span>
                      {arm.slots !== '—' && (
                        <MateriaSocketStrip {...parseArmorSlots(arm.slots)} />
                      )}
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    <span className="font-semibold text-[var(--text-primary)]">Acquisition: </span>
                    <SpoilerText text={arm.acquisition} spoilerSafe={spoilerSafe} />
                  </p>

                  {arm.effect && (
                    <p className="mako-callout-teal p-2.5 text-xs text-[var(--text-primary)]">
                      <span className="font-bold text-[var(--accent-mako-strong)]">Effect: </span>
                      <SpoilerText text={arm.effect} spoilerSafe={spoilerSafe} />
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ================================================================ */}
      {/* TAB 3: ACCESSORIES (37)                                          */}
      {/* ================================================================ */}
      {activeTab === 'accessories' && (
        <section
          id="arsenal-panel-accessories"
          role="tabpanel"
          aria-labelledby="arsenal-tab-accessories"
          className="space-y-4"
        >
          <div className="mako-plate space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-hud text-lg font-bold uppercase tracking-wide text-[var(--text-primary)]">
                Accessories ({ACCESSORIES.length} Base, INTERmission &amp; Bonus)
              </h2>
              <span role="status" className="font-mono text-xs text-[var(--text-muted)]">
                Showing {filteredAccessories.length} of {ACCESSORIES.length}
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-12">
              <div className="md:col-span-5">
                <label
                  htmlFor="acc-search-input"
                  className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Search Accessories
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="acc-search-input"
                    type="search"
                    value={accQuery}
                    onChange={(e) => setAccQuery(e.target.value)}
                    placeholder="Search accessory, stat bonus, immunity, or source…"
                    className="mako-control w-full pl-9 pr-11 text-sm"
                  />
                  {accQuery.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setAccQuery('')}
                      aria-label="Clear accessory search"
                      className="mako-touch absolute right-0 top-0 inline-flex h-11 w-11 items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <div className="md:col-span-4">
                <label
                  htmlFor="acc-campaign-select"
                  className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Campaign
                </label>
                <select
                  id="acc-campaign-select"
                  value={accCampaign}
                  onChange={(e) => setAccCampaign(e.target.value as GearCampaignFilter)}
                  className="mako-control w-full px-3 text-xs font-semibold"
                >
                  {GEAR_CAMPAIGN_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt === 'All' ? 'All Campaigns' : opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="acc-source-select"
                  className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Source
                </label>
                <select
                  id="acc-source-select"
                  value={accSource}
                  onChange={(e) => setAccSource(e.target.value as GearSourceFilter)}
                  className="mako-control w-full px-3 text-xs font-semibold"
                >
                  {GEAR_SOURCE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt === 'All' ? 'All Sources' : opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {(accCampaign !== 'All' || accSource !== 'All' || accQuery.length > 0) && (
              <div className="flex justify-end border-t border-[var(--border-subtle)] pt-2">
                <button
                  type="button"
                  onClick={() => clearTabFilters('accessories')}
                  className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            )}
          </div>

          {filteredAccessories.length === 0 ? (
            <div className="mako-plate p-8 text-center">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                No accessories match your current filters.
              </p>
              <button
                type="button"
                onClick={() => clearTabFilters('accessories')}
                className="mako-btn-primary mako-touch mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {filteredAccessories.map((acc) => (
                <article
                  key={acc.id}
                  id={acc.id}
                  tabIndex={-1}
                  className="mako-plate flex flex-col gap-2 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="font-hud text-lg font-bold text-[var(--text-primary)]">
                      {acc.name}
                    </h3>
                    <span
                      className={`rounded-[2px] px-2 py-0.5 text-xs font-bold ${
                        acc.campaign === 'INTERmission'
                          ? 'mako-badge-violet'
                          : acc.campaign === 'DLC Bonus'
                            ? 'mako-badge-amber'
                            : 'mako-badge-teal'
                      }`}
                    >
                      {acc.campaign}
                    </span>
                  </div>

                  <p className="text-xs font-medium text-[var(--text-primary)]">
                    <SpoilerText text={acc.effect} spoilerSafe={spoilerSafe} />
                  </p>

                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    <span className="font-semibold text-[var(--text-primary)]">Acquisition: </span>
                    <SpoilerText text={acc.acquisition} spoilerSafe={spoilerSafe} allowReveal />
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ================================================================ */}
      {/* TAB 4: MATERIA (54)                                              */}
      {/* ================================================================ */}
      {activeTab === 'materia' && (
        <section
          id="arsenal-panel-materia"
          role="tabpanel"
          aria-labelledby="arsenal-tab-materia"
          className="space-y-4"
        >
          <div className="mako-plate space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-2 font-hud text-lg font-bold uppercase tracking-wide text-[var(--text-primary)]">
                <LinkedMateriaOrbsIcon className="h-4 w-6" />
                <span>Materia ({MATERIA.length} Orbs Across All 5 Colors)</span>
              </h2>
              <span role="status" className="font-mono text-xs text-[var(--text-muted)]">
                Showing {visibleMateria.length} of {filteredMateria.length}
                {filteredMateria.length !== MATERIA.length ? ` (${MATERIA.length} total)` : ''}
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-12">
              <div className="md:col-span-5">
                <label
                  htmlFor="materia-search-input"
                  className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Search Materia
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="materia-search-input"
                    type="search"
                    value={materiaQuery}
                    onChange={(e) => {
                      setMateriaQuery(e.target.value);
                      setMateriaLimit(MATERIA_PAGE_SIZE);
                    }}
                    placeholder="Search orb name, spell, copy limit, or Chadley report…"
                    className="mako-control w-full pl-9 pr-11 text-sm"
                  />
                  {materiaQuery.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setMateriaQuery('');
                        setMateriaLimit(MATERIA_PAGE_SIZE);
                      }}
                      aria-label="Clear materia search"
                      className="mako-touch absolute right-0 top-0 inline-flex h-11 w-11 items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <div className="md:col-span-7">
                <span className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Materia Color
                </span>
                <div role="group" aria-label="Filter materia by color" className="flex flex-wrap gap-1.5">
                  {MATERIA_COLOR_OPTIONS.map((color) => {
                    const orbTone = MATERIA_FILTER_TONES[color];
                    return (
                      <button
                        key={color}
                        type="button"
                        aria-pressed={materiaColor === color}
                        onClick={() => {
                          setMateriaColor(color);
                          setMateriaLimit(MATERIA_PAGE_SIZE);
                        }}
                        className={`mako-touch inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold ${
                          materiaColor === color ? 'mako-btn-active' : 'mako-btn-ghost'
                        }`}
                      >
                        {orbTone && <MateriaOrbIcon tone={orbTone} className="h-3.5 w-3.5" />}
                        <span>{color}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
              <button
                type="button"
                aria-pressed={limitedMateriaOnly}
                onClick={() => {
                  setLimitedMateriaOnly((prev) => !prev);
                  setMateriaLimit(MATERIA_PAGE_SIZE);
                }}
                className={`mako-touch px-3 py-1.5 text-xs font-bold ${
                  limitedMateriaOnly ? 'mako-btn-active' : 'mako-btn-ghost'
                }`}
              >
                Strictly Limited Copies Only
              </button>
              {(materiaColor !== 'All' || limitedMateriaOnly || materiaQuery.length > 0) && (
                <button
                  type="button"
                  onClick={() => clearTabFilters('materia')}
                  className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {filteredMateria.length === 0 ? (
            <div className="mako-plate p-8 text-center">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                No Materia orbs match your current filters.
              </p>
              <button
                type="button"
                onClick={() => clearTabFilters('materia')}
                className="mako-btn-primary mako-touch mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-3 md:grid-cols-2">
                {visibleMateria.map((mat) => (
                  <article
                    key={mat.id}
                    id={mat.id}
                    tabIndex={-1}
                    className="mako-plate flex flex-col gap-2.5 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="inline-flex items-center gap-2">
                        {mat.color === 'Support (Blue)' ? (
                          <MateriaSocketStrip linkedPairs={[['support', 'empty']]} />
                        ) : (
                          <MateriaSocketStrip singles={[getMateriaOrbTone(mat.color)]} />
                        )}
                        <h3 className="font-hud text-lg font-bold text-[var(--text-primary)]">
                          {mat.name}
                        </h3>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span
                          className={`${getMateriaBadgeClass(mat.color)} rounded-[2px] px-2 py-0.5 font-bold`}
                        >
                          {mat.color}
                        </span>
                        <span className="mako-badge-muted rounded-[2px] px-2 py-0.5 font-semibold">
                          {mat.campaign}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs font-medium text-[var(--text-primary)]">
                      <SpoilerText text={mat.effect} spoilerSafe={spoilerSafe} />
                    </p>

                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      <span className="font-semibold text-[var(--text-primary)]">Acquisition: </span>
                      <SpoilerText text={mat.acquisition} spoilerSafe={spoilerSafe} />
                    </p>

                    {mat.copyLimitNote && (
                      <p className="mako-callout-amber p-2.5 text-xs font-semibold text-[var(--text-primary)]">
                        <span className="text-[var(--accent-amber-strong)]">Copy Limit: </span>
                        {mat.copyLimitNote}
                      </p>
                    )}
                  </article>
                ))}
              </div>

              {remainingMateria > 0 && (
                <div className="mako-plate flex flex-wrap items-center justify-center gap-3 p-4">
                  <button
                    type="button"
                    onClick={() => setMateriaLimit((prev) => prev + MATERIA_PAGE_SIZE)}
                    className="mako-btn-primary mako-touch px-5 py-2.5 text-xs uppercase tracking-wider"
                  >
                    Show More (+{Math.min(MATERIA_PAGE_SIZE, remainingMateria)})
                  </button>
                  <button
                    type="button"
                    onClick={() => setMateriaLimit(filteredMateria.length)}
                    className="mako-btn-ghost mako-touch px-5 py-2.5 text-xs font-bold uppercase tracking-wider"
                  >
                    Show All ({filteredMateria.length} orbs)
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* ================================================================ */}
      {/* TAB 5: ITEMS & KEY CURRENCIES (33)                               */}
      {/* ================================================================ */}
      {activeTab === 'items' && (
        <section
          id="arsenal-panel-items"
          role="tabpanel"
          aria-labelledby="arsenal-tab-items"
          className="space-y-4"
        >
          <div className="mako-plate space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-hud text-lg font-bold uppercase tracking-wide text-[var(--text-primary)]">
                Items, Currencies &amp; Key Items ({ITEMS.length})
              </h2>
              <span role="status" className="font-mono text-xs text-[var(--text-muted)]">
                Showing {filteredItems.length} of {ITEMS.length}
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-12">
              <div className="md:col-span-6">
                <label
                  htmlFor="items-search-input"
                  className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Search Items
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="items-search-input"
                    type="search"
                    value={itemQuery}
                    onChange={(e) => setItemQuery(e.target.value)}
                    placeholder="Search item, effect, enemy source, or currency…"
                    className="mako-control w-full pl-9 pr-11 text-sm"
                  />
                  {itemQuery.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setItemQuery('')}
                      aria-label="Clear item search"
                      className="mako-touch absolute right-0 top-0 inline-flex h-11 w-11 items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <div className="md:col-span-6">
                <span className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Category
                </span>
                <div role="group" aria-label="Filter items by category" className="flex flex-wrap gap-1.5">
                  {ITEM_CATEGORY_OPTIONS.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={itemCategory === cat}
                      onClick={() => setItemCategory(cat)}
                      className={`mako-touch px-2.5 py-1.5 text-xs font-bold ${
                        itemCategory === cat ? 'mako-btn-active' : 'mako-btn-ghost'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {(itemCategory !== 'All' || itemQuery.length > 0) && (
              <div className="flex justify-end border-t border-[var(--border-subtle)] pt-2">
                <button
                  type="button"
                  onClick={() => clearTabFilters('items')}
                  className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            )}
          </div>

          {filteredItems.length === 0 ? (
            <div className="mako-plate p-8 text-center">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                No items or key currencies match your current filters.
              </p>
              <button
                type="button"
                onClick={() => clearTabFilters('items')}
                className="mako-btn-primary mako-touch mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {filteredItems.map((item) => {
                const shopMatch = SHOPS_BY_ITEM_ID.get(item.id);
                const linkedShops = shopMatch?.shops ?? [];
                const shopHeading =
                  item.category === 'Currency & Key Item' && shopMatch?.matchedOnCurrency
                    ? 'Spent / Used at Shops'
                    : 'Available at Shops';
                const linkedEnemies = ENEMIES_BY_ITEM_ID.get(item.id) ?? [];

                return (
                  <article
                    key={item.id}
                    id={item.id}
                    tabIndex={-1}
                    className="mako-plate flex flex-col gap-2.5 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="font-hud text-lg font-bold text-[var(--text-primary)]">
                        {item.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="mako-badge-cyan rounded-[2px] px-2 py-0.5 font-semibold">
                          {item.category}
                        </span>
                        <span
                          className={`rounded-[2px] px-2 py-0.5 font-bold ${
                            item.campaign === 'INTERmission'
                              ? 'mako-badge-violet'
                              : 'mako-badge-teal'
                          }`}
                        >
                          {item.campaign}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs font-medium text-[var(--text-primary)]">{item.effect}</p>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      <span className="font-semibold text-[var(--text-primary)]">Sources: </span>
                      {item.sources}
                    </p>

                    {linkedEnemies.length > 0 && (
                      <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-2">
                        <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          Bestiary Drop / Steal Sources
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {linkedEnemies.map((enemy) => {
                            const safeName = safeTitle(
                              enemy.name,
                              enemy.spoilerSafeName,
                              spoilerSafe,
                            );
                            return (
                              <button
                                key={`${item.id}-${enemy.id}`}
                                type="button"
                                aria-label={`Open Bestiary entry for ${safeName}`}
                                onClick={() => onNavigateToTarget('bestiary', enemy.id)}
                                className="mako-btn-ghost mako-touch inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold"
                              >
                                <ArrowUpRight
                                  className="h-3.5 w-3.5 text-[var(--accent-mako-strong)]"
                                  aria-hidden="true"
                                />
                                <SpoilerText
                                  safeText={enemy.spoilerSafeName ?? enemy.name}
                                  realText={enemy.name}
                                  spoilerSafe={spoilerSafe}
                                />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {linkedShops.length > 0 && (
                      <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-2">
                        <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          {shopHeading}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {linkedShops.map((shop) => (
                            <button
                              key={`${item.id}-${shop.id}`}
                              type="button"
                              onClick={() => jumpToShop(shop.id)}
                              className="mako-btn-ghost mako-touch inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold"
                            >
                              <Store
                                className="h-3.5 w-3.5 text-[var(--accent-amber-strong)]"
                                aria-hidden="true"
                              />
                              <span>{shop.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ================================================================ */}
      {/* TAB 6: SHOPS (17)                                                */}
      {/* ================================================================ */}
      {activeTab === 'shops' && (
        <section
          id="arsenal-panel-shops"
          role="tabpanel"
          aria-labelledby="arsenal-tab-shops"
          className="space-y-4"
        >
          <div className="mako-plate space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-hud text-lg font-bold uppercase tracking-wide text-[var(--text-primary)]">
                Midgar &amp; INTERmission Shops ({SHOPS.length} Concrete Stock Tables)
              </h2>
              <span role="status" className="font-mono text-xs text-[var(--text-muted)]">
                Showing {filteredShops.length} of {SHOPS.length}
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-12">
              <div className="md:col-span-7">
                <label
                  htmlFor="shops-search-input"
                  className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                >
                  Search Shops &amp; Stock
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    id="shops-search-input"
                    type="search"
                    value={shopQuery}
                    onChange={(e) => setShopQuery(e.target.value)}
                    placeholder="Search shop name, chapter, weapon, materia, disc, or price…"
                    className="mako-control w-full pl-9 pr-11 text-sm"
                  />
                  {shopQuery.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShopQuery('')}
                      aria-label="Clear shop search"
                      className="mako-touch absolute right-0 top-0 inline-flex h-11 w-11 items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <div className="md:col-span-5">
                <span className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Campaign
                </span>
                <div role="group" aria-label="Filter shops by campaign" className="grid grid-cols-3 gap-1.5">
                  {SHOP_CAMPAIGN_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      aria-pressed={shopCampaign === opt}
                      onClick={() => setShopCampaign(opt)}
                      className={`mako-touch px-2 py-2 text-xs font-bold ${
                        shopCampaign === opt ? 'mako-btn-active' : 'mako-btn-ghost'
                      }`}
                    >
                      {opt === 'INTERmission' ? 'DLC' : opt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {(shopCampaign !== 'All' || shopQuery.length > 0) && (
              <div className="flex justify-end border-t border-[var(--border-subtle)] pt-2">
                <button
                  type="button"
                  onClick={() => clearTabFilters('shops')}
                  className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            )}
          </div>

          {filteredShops.length === 0 ? (
            <div className="mako-plate p-8 text-center">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                No shops or stock entries match your current filters.
              </p>
              <button
                type="button"
                onClick={() => clearTabFilters('shops')}
                className="mako-btn-primary mako-touch mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredShops.map((shop) => {
                const foldedRows = searchHaystacks.shopRows.get(shop.id);
                return (
                  <article
                    key={shop.id}
                    id={shop.id}
                    tabIndex={-1}
                    className="mako-plate space-y-3 p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-hud text-lg font-bold text-[var(--text-primary)]">
                          {shop.name}
                        </h3>
                        <p className="mt-0.5 font-mono text-xs text-[var(--text-muted)]">
                          {shop.availability}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span
                          className={`rounded-[2px] px-2 py-0.5 font-bold ${
                            shop.campaign === 'INTERmission' ? 'mako-badge-violet' : 'mako-badge-teal'
                          }`}
                        >
                          {shop.campaign}
                        </span>
                        <span className="mako-badge-muted rounded-[2px] px-2 py-0.5 font-mono font-bold">
                          {shop.stock.length} items
                        </span>
                      </div>
                    </div>

                    {shop.notes && (
                      <p className="mako-callout-cyan p-2.5 text-xs leading-relaxed text-[var(--text-primary)]">
                        {shop.notes}
                      </p>
                    )}

                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-inset)] font-mono uppercase tracking-wider text-[var(--text-muted)]">
                            <th scope="col" className="px-3 py-2 font-bold">
                              Item
                            </th>
                            <th scope="col" className="px-3 py-2 font-bold">
                              Price
                            </th>
                            <th scope="col" className="px-3 py-2 font-bold">
                              Condition / Notes
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-subtle)]">
                          {shop.stock.map((row, idx) => {
                            const rowHay = foldedRows?.[idx] ?? '';
                            const rowMatches =
                              shopTokens.length > 0 &&
                              shopTokens.every((token) => rowHay.includes(token));
                            return (
                              <tr
                                key={`${shop.id}-row-${idx}`}
                                className={rowMatches ? 'bg-[var(--accent-mako-soft)]' : ''}
                              >
                                <td className="px-3 py-2 font-semibold text-[var(--text-primary)]">
                                  {row.item}
                                </td>
                                <td className="whitespace-nowrap px-3 py-2 font-mono font-bold text-[var(--accent-amber-strong)]">
                                  {row.price}
                                </td>
                                <td className="px-3 py-2 text-[var(--text-secondary)]">
                                  {row.notes ?? '—'}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Arsenal Scratchpad */}
      <ScratchpadBox
        noteKey="arsenal-notes"
        label="Gear, Materia Loadouts & Shopping Notes"
        placeholder="Plan Elemental / Magnify / Synergy links, Junk Shop rotation sets left to buy, or Hard Mode boss builds…"
      />
    </div>
  );
}
