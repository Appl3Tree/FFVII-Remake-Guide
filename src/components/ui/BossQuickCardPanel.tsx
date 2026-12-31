import { memo } from 'react';
import { AlertTriangle, Flame, Hand, Shield, Skull, Target } from 'lucide-react';
import type { BossQuickCard } from '../../types/guide';
import { SpoilerRevealTitle, SpoilerText } from './SpoilerText';

export const BossQuickCardPanel = memo(function BossQuickCardPanel({
  cards,
  spoilerSafe,
}: {
  cards: readonly BossQuickCard[];
  spoilerSafe: boolean;
}) {
  if (cards.length === 0) return null;

  return (
    <section
      aria-label="Boss tips"
      className="space-y-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-widest text-[var(--accent-crimson-strong)]">
          <Target className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Boss Tips</span>
        </p>
      </div>

      <div className={cards.length > 1 ? 'grid gap-3 xl:grid-cols-2' : 'space-y-3'}>
        {cards.map((card) => (
          <div
            key={card.id}
            className={`mako-chamfer space-y-2.5 p-3.5 text-xs ${
              card.highlightSteal
                ? 'border-l-[var(--accent-crimson)]'
                : 'border-l-[var(--accent-amber)]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
              <h3 className="font-hud text-sm font-bold uppercase tracking-wider text-[var(--text-primary)] sm:text-base">
                <SpoilerRevealTitle
                  safeText={card.spoilerSafeBossName ?? card.bossName}
                  realText={card.bossName}
                  itemLabel={card.spoilerSafeBossName ?? card.bossName}
                  spoilerSafe={spoilerSafe}
                />
              </h3>
              <div className="flex flex-wrap items-center gap-1.5">
                {card.highlightSteal && (
                  <span className="mako-badge-crimson rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-bold uppercase">
                    Don’t Miss
                  </span>
                )}
              </div>
            </div>

            <dl className="grid gap-2 sm:grid-cols-2">
              <div className="mako-inset space-y-0.5 p-2">
                <dt className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--accent-amber-strong)]">
                  <Flame className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Weakness</span>
                </dt>
                <dd className="font-semibold leading-snug text-[var(--text-primary)]">
                  <SpoilerText text={card.weakness} spoilerSafe={spoilerSafe} allowReveal />
                </dd>
              </div>

              <div className="mako-inset space-y-0.5 p-2">
                <dt className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--accent-cyan-strong)]">
                  <Shield className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Immune / Resist</span>
                </dt>
                <dd className="leading-snug text-[var(--text-secondary)]">
                  <SpoilerText text={card.immuneOrResist} spoilerSafe={spoilerSafe} allowReveal />
                </dd>
              </div>

              {card.mustStealOrAssess && (
                <div className={`space-y-0.5 p-2 ${card.highlightSteal ? 'mako-callout-crimson' : 'mako-inset'}`}>
                  <dt className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--accent-crimson-strong)]">
                    <Hand className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>Things to Check</span>
                  </dt>
                  <dd className="font-semibold leading-snug text-[var(--text-primary)]">
                    <SpoilerText text={card.mustStealOrAssess} spoilerSafe={spoilerSafe} allowReveal />
                  </dd>
                </div>
              )}

              <div className="mako-inset space-y-0.5 p-2">
                <dt className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--accent-mako-strong)]">
                  <Target className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>How to Stagger</span>
                </dt>
                <dd className="leading-snug text-[var(--text-primary)]">
                  <SpoilerText text={card.staggerTrigger} spoilerSafe={spoilerSafe} allowReveal />
                </dd>
              </div>
            </dl>

            <div className="mako-callout-crimson flex items-start gap-2 p-2.5 text-[var(--text-primary)]">
              {card.highlightSteal ? (
                <AlertTriangle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-crimson-strong)]"
                  aria-hidden="true"
                />
              ) : (
                <Skull
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-crimson-strong)]"
                  aria-hidden="true"
                />
              )}
              <p className="leading-snug">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--accent-crimson-strong)]">
                  Watch Out:{' '}
                </span>
                <span className="font-semibold">
                  <SpoilerText text={card.killMoveWarning} spoilerSafe={spoilerSafe} allowReveal />
                </span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
});
