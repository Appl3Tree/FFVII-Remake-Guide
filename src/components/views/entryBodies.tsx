// Strictly ZERO runtime catalog imports — reusable memoized dossier bodies shared by Walkthrough & Directory views.
import { memo } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  ChevronDown,
  Compass,
  Disc3,
  Flame,
  Shield,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Swords,
  Target,
} from 'lucide-react';
import type {
  AchievementEntry,
  BattleIntelEntry,
  BossLoadoutGuide,
  CombatBoutEntry,
  EnemyIntelEntry,
  InlineShopHighlight,
  ManuscriptEntry,
  MusicDiscEntry,
  OddJobEntry,
  ShopEntry,
  WalkthroughRouteGuide,
} from '../../types/guide';
import { SpoilerRevealTitle, SpoilerText } from '../ui/SpoilerText';

export const RouteGuideBody = memo(function RouteGuideBody({
  guide,
  spoilerSafe,
}: {
  guide: WalkthroughRouteGuide;
  spoilerSafe?: boolean;
}) {
  return (
    <div className="mako-plate space-y-2.5 p-3.5 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="inline-flex items-center gap-1.5 font-hud text-sm font-bold text-[var(--text-primary)] sm:text-base">
          <Compass
            className="h-4 w-4 shrink-0 text-[var(--accent-cyan-strong)]"
            aria-hidden="true"
          />
          <span>
            <SpoilerText text={guide.title} spoilerSafe={spoilerSafe} allowReveal />
          </span>
        </h4>
        <span className="mako-badge-cyan rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
          {guide.badge}
        </span>
      </div>
      {guide.summary && (
        <p className="leading-relaxed text-[var(--text-secondary)]">
          <SpoilerText text={guide.summary} spoilerSafe={spoilerSafe} allowReveal />
        </p>
      )}
      <ol className="list-decimal space-y-1.5 pl-5 leading-relaxed text-[var(--text-primary)]">
        {guide.steps.map((stepText, idx) => (
          <li key={`${guide.id}-step-${idx}`}>
            <SpoilerText text={stepText} spoilerSafe={spoilerSafe} allowReveal />
          </li>
        ))}
      </ol>
      {guide.note && (
        <div className="mako-callout-amber p-2.5 text-xs leading-relaxed text-[var(--text-primary)]">
          <span className="font-bold text-[var(--accent-amber-strong)]">Recovery / Note: </span>
          <SpoilerText text={guide.note} spoilerSafe={spoilerSafe} allowReveal />
        </div>
      )}
    </div>
  );
});

export const BossLoadoutBody = memo(function BossLoadoutBody({
  loadout,
  spoilerSafe,
}: {
  loadout: BossLoadoutGuide;
  spoilerSafe?: boolean;
}) {
  return (
    <div className="mako-plate space-y-3 p-3.5 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-hud text-sm font-bold text-[var(--text-primary)] sm:text-base">
          <SpoilerRevealTitle
            safeText={loadout.spoilerSafeBossName ?? loadout.bossName}
            realText={loadout.bossName}
            itemLabel={loadout.spoilerSafeBossName ?? loadout.bossName}
            spoilerSafe={spoilerSafe}
          />
        </h4>
        <span className="mako-badge-crimson rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-bold">
          {loadout.contextLabel}
        </span>
      </div>

      <div className="grid gap-2.5 md:grid-cols-2 lg:grid-cols-3">
        {loadout.partyEquipment.map((member) => (
          <div key={`${loadout.id}-${member.character}`} className="mako-inset space-y-1.5 p-2.5">
            <div className="flex items-center justify-between gap-1.5 border-b border-[var(--border-subtle)] pb-1">
              <span className="font-hud text-xs font-bold uppercase tracking-wider text-[var(--accent-mako-strong)]">
                {member.character}
              </span>
            </div>
            <dl className="space-y-1 text-[11px] leading-relaxed">
              <div>
                <dt className="inline font-semibold text-[var(--text-primary)]">Weapon: </dt>
                <dd className="inline text-[var(--text-secondary)]">{member.weapon}</dd>
              </div>
              <div>
                <dt className="inline font-semibold text-[var(--text-primary)]">Armor: </dt>
                <dd className="inline text-[var(--text-secondary)]">{member.armor}</dd>
              </div>
              <div>
                <dt className="inline font-semibold text-[var(--text-primary)]">Accessory: </dt>
                <dd className="inline text-[var(--text-secondary)]">{member.accessory}</dd>
              </div>
              <div className="border-t border-[var(--border-subtle)] pt-1">
                <dt className="font-semibold text-[var(--accent-cyan-strong)]">
                  Materia to Equip:
                </dt>
                <dd className="text-[var(--text-primary)]">
                  <SpoilerText text={member.materia} spoilerSafe={spoilerSafe} allowReveal />
                </dd>
              </div>
            </dl>
          </div>
        ))}
      </div>

      <div className="mako-callout-cyan space-y-1.5 p-3 text-[var(--text-primary)]">
        <p className="inline-flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-wider text-[var(--accent-cyan-strong)]">
          <Target className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>How to Fight</span>
        </p>
        <ol className="list-decimal space-y-1.5 pl-5 leading-relaxed">
          {loadout.tacticalLoop.map((phaseText, idx) => (
            <li key={`${loadout.id}-loop-${idx}`}>
              <SpoilerText text={phaseText} spoilerSafe={spoilerSafe} allowReveal />
            </li>
          ))}
        </ol>
      </div>

      {loadout.note && (
        <div className="mako-callout-amber p-2.5 leading-relaxed text-[var(--text-primary)]">
          <span className="font-bold text-[var(--accent-amber-strong)]">Tip: </span>
          <SpoilerText text={loadout.note} spoilerSafe={spoilerSafe} allowReveal />
        </div>
      )}
    </div>
  );
});

export const EnemyIntelDossierBody = memo(function EnemyIntelDossierBody({
  entry,
  spoilerSafe,
  showAllEncounters = true,
}: {
  entry: EnemyIntelEntry;
  spoilerSafe?: boolean;
  showAllEncounters?: boolean;
}) {
  return (
    <div className="space-y-2 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          className={`rounded-[2px] px-2 py-0.5 font-mono font-bold ${
            entry.campaign === 'INTERmission' ? 'mako-badge-violet' : 'mako-badge-teal'
          }`}
        >
          {entry.campaign === 'INTERmission' ? 'DLC' : 'Base'} #
          {String(entry.intelNumber).padStart(3, '0')}
        </span>
        <span className="mako-badge-muted rounded-[2px] px-2 py-0.5 font-medium">
          {entry.category}
        </span>
        {entry.isBoss && (
          <span className="mako-badge-crimson rounded-[2px] px-2 py-0.5 font-bold">Boss</span>
        )}
        {entry.intergradeOnly && (
          <span className="mako-badge-violet rounded-[2px] px-2 py-0.5 font-bold">
            Intergrade Only
          </span>
        )}
        {showAllEncounters && entry.hardModeOnly && (
          <span className="mako-badge-amber rounded-[2px] px-2 py-0.5 font-bold">Hard Mode</span>
        )}
        {showAllEncounters && entry.enemySkill && (
          <span className="mako-badge-cyan rounded-[2px] px-2 py-0.5 font-bold">
            Enemy Skill: {entry.enemySkill}
          </span>
        )}
      </div>

      <dl className="grid gap-1.5 sm:grid-cols-2">
        {showAllEncounters && (
          <div>
            <dt className="font-semibold text-[var(--text-primary)]">Where to Find It</dt>
            <dd><SpoilerText text={entry.chapters} spoilerSafe={spoilerSafe} allowReveal /></dd>
          </div>
        )}
        <div>
          <dt className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]">
            <Flame className="h-3.5 w-3.5 text-[var(--accent-amber-strong)]" aria-hidden="true" />
            <span>Weaknesses &amp; Resistances</span>
          </dt>
          <dd>
            <SpoilerText text={entry.weaknessesAndAffinities} spoilerSafe={spoilerSafe} />
          </dd>
        </div>
        <div>
          <dt className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)]">
            <Shield className="h-3.5 w-3.5 text-[var(--accent-cyan-strong)]" aria-hidden="true" />
            <span>Status Immunities</span>
          </dt>
          <dd>{entry.statusImmunities}</dd>
        </div>
        {showAllEncounters && (
          <div>
            <dt className="font-semibold text-[var(--text-primary)]">Drops &amp; Steal</dt>
            <dd><SpoilerText text={entry.dropsAndSteal} spoilerSafe={spoilerSafe} /></dd>
          </div>
        )}
      </dl>

      {showAllEncounters && entry.criticalSteal && (
        <div className="mako-callout-crimson flex items-start gap-2 p-2.5 text-[var(--text-primary)]">
          <AlertTriangle
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-crimson-strong)]"
            aria-hidden="true"
          />
          <p className="font-semibold">
            Critical Steal: <SpoilerText text={entry.criticalSteal} spoilerSafe={spoilerSafe} />
          </p>
        </div>
      )}

      {showAllEncounters ? (
        <div className="mako-callout-cyan p-2.5 text-[var(--text-primary)]">
          <p className="leading-relaxed">
            <Target className="mr-1 inline h-3.5 w-3.5 text-[var(--accent-cyan-strong)]" aria-hidden="true" />
            <span className="font-bold text-[var(--accent-cyan-strong)]">How to Fight It: </span>
            <SpoilerText text={entry.staggerMechanics} spoilerSafe={spoilerSafe} allowReveal />
          </p>
        </div>
      ) : (
        <p>See the Enemy Intel tab for the full enemy record.</p>
      )}
    </div>
  );
});

export const OddJobDossierBody = memo(function OddJobDossierBody({
  job,
  spoilerSafe,
  showReplays = true,
}: {
  job: OddJobEntry;
  spoilerSafe?: boolean;
  showReplays?: boolean;
}) {
  return (
    <div className="space-y-2 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mako-badge-teal rounded-[2px] px-2 py-0.5 font-mono font-bold">
          Job #{String(job.number).padStart(2, '0')} · Ch. {job.chapter}
        </span>
        {job.branch && (
          <span
            className={`rounded-[2px] px-2 py-0.5 font-bold ${
              job.branch === 'Chocobo Sam'
                ? 'mako-badge-amber'
                : job.branch === 'Madam M'
                  ? 'mako-badge-violet'
                  : 'mako-badge-cyan'
            }`}
          >
            {job.branch} Route
          </span>
        )}
        <span className="mako-badge-muted rounded-[2px] px-2 py-0.5">{job.location}</span>
      </div>
      <dl className="grid gap-1.5 sm:grid-cols-2">
        <div>
          <dt className="font-semibold text-[var(--text-primary)]">Client</dt>
          <dd>{job.client}</dd>
        </div>
        <div>
          <dt className="font-semibold text-[var(--text-primary)]">Reward</dt>
          <dd className="font-semibold text-[var(--accent-mako-strong)]">
            <SpoilerText text={job.reward} spoilerSafe={spoilerSafe} />
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="font-semibold text-[var(--text-primary)]">Objective</dt>
          <dd className="text-[var(--text-primary)]">
            <SpoilerText text={job.objective} spoilerSafe={spoilerSafe} />
          </dd>
        </div>
      </dl>
      {showReplays && job.hardModeManuscript && (
        <p className="font-semibold text-[var(--accent-amber-strong)]">
          Hard Mode Manuscript: <SpoilerText text={job.hardModeManuscript} spoilerSafe={spoilerSafe} />
        </p>
      )}
      {job.notes && (
        <p className="border-t border-[var(--border-subtle)] pt-1.5 leading-relaxed">
          <SpoilerText text={job.notes} spoilerSafe={spoilerSafe} />
        </p>
      )}
      {job.routeSteps && job.routeSteps.length > 0 && (
        <details className="group mako-inset overflow-hidden">
          <summary className="mako-touch flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] [&::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-1.5 font-hud uppercase tracking-wider text-[var(--accent-cyan-strong)]">
              <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>How to Find All Three Vaults</span>
            </span>
            <ChevronDown
              className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <ol className="list-decimal space-y-1.5 border-t border-[var(--border-subtle)] bg-[var(--bg-ground)] py-2.5 pl-8 pr-3 leading-relaxed text-[var(--text-primary)]">
            {job.routeSteps.map((stepText, idx) => (
              <li key={`${job.id}-route-${idx}`}>
                <SpoilerText text={stepText} spoilerSafe={spoilerSafe} allowReveal />
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
});

export const MusicDiscDossierBody = memo(function MusicDiscDossierBody({
  disc,
}: {
  disc: MusicDiscEntry;
}) {
  return (
    <div className="space-y-1.5 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mako-badge-cyan rounded-[2px] px-2 py-0.5 font-mono font-bold">
          Disc #{String(disc.number).padStart(2, '0')}
        </span>
        <span className="mako-badge-teal rounded-[2px] px-2 py-0.5 font-semibold">
          {disc.chapter}
        </span>
        <span className="mako-badge-muted rounded-[2px] px-2 py-0.5">{disc.sourceType}</span>
        <span className="mako-badge-amber rounded-[2px] px-2 py-0.5 font-mono font-bold">
          {disc.cost}
        </span>
      </div>
      <p className="text-[var(--text-primary)]">
        <Disc3 className="mr-1 inline h-3.5 w-3.5 text-[var(--accent-cyan-strong)]" aria-hidden="true" />
        {disc.location}
      </p>
      {disc.notes && <p className="text-[11px] text-[var(--text-muted)]">{disc.notes}</p>}
    </div>
  );
});

export const BattleIntelDossierBody = memo(function BattleIntelDossierBody({
  intel,
}: {
  intel: BattleIntelEntry;
}) {
  return (
    <div className="space-y-1.5 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mako-badge-teal rounded-[2px] px-2 py-0.5 font-mono font-bold">
          Report #{String(intel.number).padStart(2, '0')}
        </span>
        <span className="mako-badge-cyan rounded-[2px] px-2 py-0.5 font-semibold">
          Reward: {intel.reward}
        </span>
      </div>
      <p className="font-medium text-[var(--text-primary)]">
        <Sparkles className="mr-1 inline h-3.5 w-3.5 text-[var(--accent-mako-strong)]" aria-hidden="true" />
        {intel.condition}
      </p>
      {intel.tip && <p className="text-[11px] text-[var(--text-muted)]">{intel.tip}</p>}
    </div>
  );
});

export const ManuscriptDossierBody = memo(function ManuscriptDossierBody({
  ms,
  spoilerSafe,
  showReplays = true,
}: {
  ms: ManuscriptEntry;
  spoilerSafe?: boolean;
  showReplays?: boolean;
}) {
  return (
    <div className="space-y-1.5 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          className={`rounded-[2px] px-2 py-0.5 font-bold ${
            ms.campaign === 'INTERmission' ? 'mako-badge-violet' : 'mako-badge-teal'
          }`}
        >
          {ms.character}
        </span>
        {showReplays && (
          <span className="mako-badge-muted rounded-[2px] px-2 py-0.5 font-mono">{ms.chapter}</span>
        )}
        <span
          className={`rounded-[2px] px-2 py-0.5 font-bold ${
            ms.difficulty === 'Hard Only' ? 'mako-badge-amber' : 'mako-badge-cyan'
          }`}
        >
          {ms.difficulty}
        </span>
        {ms.bookCount === 2 && (
          <span className="mako-badge-violet rounded-[2px] px-2 py-0.5 font-mono font-bold">
            Paired Drop (2 Books)
          </span>
        )}
      </div>
      <p className="text-[var(--text-primary)]">
        <BookOpen className="mr-1 inline h-3.5 w-3.5 text-[var(--accent-mako-strong)]" aria-hidden="true" />
        <SpoilerText text={ms.source} spoilerSafe={spoilerSafe} allowReveal />
      </p>
      {ms.notes && (
        <p className="text-[11px] text-[var(--text-muted)]">
          <SpoilerText text={ms.notes} spoilerSafe={spoilerSafe} />
        </p>
      )}
    </div>
  );
});

export const CombatBoutDossierBody = memo(function CombatBoutDossierBody({
  bout,
  spoilerSafe,
  showReplays = true,
}: {
  bout: CombatBoutEntry;
  spoilerSafe?: boolean;
  showReplays?: boolean;
}) {
  return (
    <div className="space-y-2 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mako-badge-cyan rounded-[2px] px-2 py-0.5 font-semibold">{bout.venue}</span>
        <span className="mako-badge-amber rounded-[2px] px-2 py-0.5 font-mono font-bold">
          {bout.rank} · {bout.enemyLevel} · {bout.gilCost}
        </span>
        {bout.intergradeOnly && (
          <span className="mako-badge-violet rounded-[2px] px-2 py-0.5 font-bold">
            Intergrade Only
          </span>
        )}
      </div>
      <dl className="grid gap-1.5 sm:grid-cols-2">
        {showReplays && (
          <div>
            <dt className="font-semibold text-[var(--text-primary)]">Availability</dt>
            <dd>{bout.availability}</dd>
          </div>
        )}
        <div>
          <dt className="font-semibold text-[var(--text-primary)]">First-Clear Reward</dt>
          <dd className="font-semibold text-[var(--accent-mako-strong)]">
            <SpoilerText text={bout.reward} spoilerSafe={spoilerSafe} />
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="font-semibold text-[var(--text-primary)]">Round Lineup</dt>
          <dd className="text-[var(--text-primary)]">
            <Swords className="mr-1 inline h-3.5 w-3.5 text-[var(--accent-cyan-strong)]" aria-hidden="true" />
            <SpoilerText text={bout.rounds} spoilerSafe={spoilerSafe} allowReveal />
          </dd>
        </div>
      </dl>
      {bout.trophyNote && (
        <p className="font-semibold text-[var(--accent-amber-strong)]">
          <SpoilerText text={bout.trophyNote} spoilerSafe={spoilerSafe} />
        </p>
      )}
      {bout.loadoutGuide && (
        <details className="group mako-inset overflow-hidden">
          <summary className="mako-touch flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] [&::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-1.5 font-hud uppercase tracking-wider text-[var(--accent-crimson-strong)]">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Recommended Hard Mode Loadout &amp; Phase Loop</span>
            </span>
            <ChevronDown
              className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-ground)] p-2.5">
            <BossLoadoutBody loadout={bout.loadoutGuide} spoilerSafe={spoilerSafe} />
          </div>
        </details>
      )}
    </div>
  );
});

export const AchievementDossierBody = memo(function AchievementDossierBody({
  ach,
  spoilerSafe,
  showReplays = true,
}: {
  ach: AchievementEntry;
  spoilerSafe?: boolean;
  showReplays?: boolean;
}) {
  return (
    <div className="space-y-2 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mako-badge-amber rounded-[2px] px-2 py-0.5 font-mono font-bold">
          #{String(ach.number).padStart(2, '0')} · {ach.psGrade}
        </span>
        <span
          className={`rounded-[2px] px-2 py-0.5 font-bold ${
            ach.campaign === 'INTERmission' ? 'mako-badge-violet' : 'mako-badge-teal'
          }`}
        >
          {ach.campaign}
        </span>
        <span className="mako-badge-muted rounded-[2px] px-2 py-0.5 font-semibold">
          {!showReplays && ach.tag === 'Chapter Select' ? 'Optional' : ach.tag}
        </span>
      </div>
      <p className="font-medium text-[var(--text-primary)]">
        <Award className="mr-1 inline h-3.5 w-3.5 text-[var(--accent-amber-strong)]" aria-hidden="true" />
        <SpoilerText text={ach.description} spoilerSafe={spoilerSafe} />
      </p>
      {(showReplays || (ach.id !== 'ach-19' && ach.id !== 'ach-56')) && (
        <p className="leading-relaxed">
          <ShieldAlert
            className="mr-1 inline h-3.5 w-3.5 text-[var(--accent-cyan-strong)]"
            aria-hidden="true"
          />
          <SpoilerText text={ach.guideTip} spoilerSafe={spoilerSafe} allowReveal />
        </p>
      )}
    </div>
  );
});

export const InlineShopHighlightBody = memo(function InlineShopHighlightBody({
  highlight,
  linkedShop,
  spoilerSafe,
}: {
  highlight: InlineShopHighlight;
  linkedShop?: ShopEntry;
  spoilerSafe?: boolean;
}) {
  return (
    <div className="mako-plate space-y-2.5 p-3.5 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="inline-flex items-center gap-1.5 font-hud text-sm font-bold text-[var(--text-primary)] sm:text-base">
          <ShoppingBag
            className="h-4 w-4 shrink-0 text-[var(--accent-mako-strong)]"
            aria-hidden="true"
          />
          <span>
            <SpoilerText text={highlight.vendorLabel} spoilerSafe={spoilerSafe} />
          </span>
        </h4>
        <span className="mako-badge-teal rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold">
          {highlight.recommendedBuys.length} Recommended Buy
          {highlight.recommendedBuys.length === 1 ? '' : 's'}
        </span>
      </div>

      <p className="leading-relaxed text-[var(--text-secondary)]">
        <SpoilerText text={highlight.unlockContext} spoilerSafe={spoilerSafe} />
      </p>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              <th className="py-1.5 pr-3">Recommended Item</th>
              <th className="py-1.5 pr-3">Price</th>
              <th className="py-1.5">Why Buy Here</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {highlight.recommendedBuys.map((buy, idx) => (
              <tr key={`${highlight.shopId}-buy-${idx}`}>
                <td className="py-1.5 pr-3 font-semibold text-[var(--text-primary)]">
                  <SpoilerText text={buy.item} spoilerSafe={spoilerSafe} />
                </td>
                <td className="whitespace-nowrap py-1.5 pr-3 font-mono font-bold text-[var(--accent-amber-strong)]">
                  {buy.price}
                </td>
                <td className="py-1.5 text-[var(--text-secondary)]">
                  {buy.note ? (
                    <SpoilerText text={buy.note} spoilerSafe={spoilerSafe} />
                  ) : (
                    '—'
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {linkedShop && linkedShop.stock.length > 0 && (
        <details className="group mako-inset overflow-hidden">
          <summary className="mako-touch flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 text-[11px] font-bold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] [&::-webkit-details-marker]:hidden">
            <span className="font-mono uppercase tracking-wider text-[var(--accent-cyan-strong)]">
              Full Vendor Stock ({linkedShop.name} · {linkedShop.stock.length} items)
            </span>
            <ChevronDown
              className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <div className="space-y-1.5 border-t border-[var(--border-subtle)] bg-[var(--bg-ground)] p-2.5">
            {linkedShop.notes && (
              <p className="text-[11px] text-[var(--text-muted)]">
                <SpoilerText text={linkedShop.notes} spoilerSafe={spoilerSafe} />
              </p>
            )}
            <div className="grid gap-1 sm:grid-cols-2">
              {linkedShop.stock.map((row, idx) => (
                <div
                  key={`${linkedShop.id}-full-${idx}`}
                  className="flex items-baseline justify-between gap-2 rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-plate)] px-2 py-1 text-[11px]"
                >
                  <span className="min-w-0 font-medium text-[var(--text-primary)]">
                    {row.item}
                    {row.notes ? (
                      <span className="ml-1 text-[10px] text-[var(--text-muted)]">
                        ({row.notes})
                      </span>
                    ) : null}
                  </span>
                  <span className="shrink-0 font-mono font-bold text-[var(--accent-amber-strong)]">
                    {row.price}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </details>
      )}
    </div>
  );
});
