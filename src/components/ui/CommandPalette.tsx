import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { getSearchIndex, runSearchWithTotal } from '../../lib/search';
import type { SearchResultItem } from '../../types/guide';
import { ModalShell } from './ModalShell';

interface CommandPaletteProps {
  open: boolean;
  onClose: (options?: { skipFocusRestore?: boolean }) => void;
  onSelect: (item: SearchResultItem) => void;
}

export function CommandPalette({ open, onClose, onSelect }: CommandPaletteProps) {
  const { state } = useGuideProgress();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const skipReturnFocusRef = useRef(false);
  const listboxId = useId();

  const spoilerSafe = state.preferences.spoilerSafe;

  const searchIndex = useMemo(() => getSearchIndex(spoilerSafe), [spoilerSafe]);
  const { items: results, total: totalMatches } = useMemo(
    () => runSearchWithTotal(searchIndex, query, 40),
    [searchIndex, query],
  );
  const activeItem = results[activeIndex];

  useEffect(() => {
    if (open) {
      skipReturnFocusRef.current = false;
    }
    setQuery('');
    setActiveIndex(0);
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const current = results[activeIndex];
    if (!current) return;
    const el = document.getElementById(`cmd-opt-${current.id}`);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'nearest' });
    }
  }, [open, activeIndex, results]);

  const handleChoose = (item: SearchResultItem) => {
    skipReturnFocusRef.current = true;
    onSelect(item);
    onClose({ skipFocusRestore: true });
  };

  return (
    <ModalShell
      open={open}
      onClose={() => onClose()}
      shouldRestoreFocus={() => !skipReturnFocusRef.current}
      initialFocusRef={inputRef}
      title="Search Shinra Mako HUD"
      subtitle="Jump directly to any Base or INTERmission Chapter, Odd Job, Bridal Dress, Music Disc, Battle Intel, Manuscript, Combat Sim Bout, Enemy Intel, Weapon, Armor, Accessory, Materia, Shop, or Trophy."
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-3">
        <div className="relative flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              role="combobox"
              aria-expanded={results.length > 0}
              aria-autocomplete="list"
              aria-controls={results.length > 0 ? listboxId : undefined}
              aria-activedescendant={activeItem ? `cmd-opt-${activeItem.id}` : undefined}
              value={query}
              maxLength={120}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing || results.length === 0) return;
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setActiveIndex((prev) => (prev + 1) % results.length);
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
                } else if (e.key === 'Home') {
                  e.preventDefault();
                  setActiveIndex(0);
                } else if (e.key === 'End') {
                  e.preventDefault();
                  setActiveIndex(results.length - 1);
                } else if (e.key === 'Enter') {
                  const chosen = results[activeIndex];
                  if (chosen) {
                    e.preventDefault();
                    handleChoose(chosen);
                  }
                }
              }}
              placeholder="Search Eligor, Bladed Staff, Magnify, Fort Condor, Gotterdammerung, Hell House…"
              aria-label="Search the Final Fantasy VII Remake Intergrade guide"
              className="mako-control w-full py-2.5 pl-9 pr-3 text-sm"
            />
          </div>
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="mako-btn-ghost mako-touch inline-flex items-center gap-1 px-3 py-2 text-xs font-medium"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>
            {query.trim().length === 0
              ? `Quick Chapter jump — type to search all ${searchIndex.length.toLocaleString()} records`
              : totalMatches > results.length
                ? `Showing top ${results.length} of ${totalMatches.toLocaleString()} matching records`
                : `${totalMatches} matching ${totalMatches === 1 ? 'record' : 'records'}`}
          </span>
          <span className="hidden font-mono text-[11px] uppercase tracking-wider sm:inline">
            ↑↓ Move · Enter Jump · Esc Close
          </span>
        </div>

        {results.length === 0 ? (
          <div className="mako-inset p-6 text-center text-sm text-[var(--text-secondary)]">
            No HUD records matched &ldquo;{query.trim()}&rdquo;.
          </div>
        ) : (
          <ul
            id={listboxId}
            role="listbox"
            aria-label="Shinra Mako HUD search results"
            className="max-h-[52vh] space-y-1.5 overflow-y-auto pr-1"
          >
            {results.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <li
                  key={item.id}
                  id={`cmd-opt-${item.id}`}
                  role="option"
                  aria-selected={active}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleChoose(item)}
                  className={`mako-touch flex w-full cursor-pointer items-center justify-between gap-3 rounded-[2px] border px-3 py-2.5 text-left transition-colors ${
                    active
                      ? 'border-[var(--accent-mako)] bg-[var(--accent-mako-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] hover:border-[var(--accent-cyan)]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="mako-badge-cyan rounded-[2px] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide">
                        {item.kind}
                      </span>
                      <span className="truncate text-sm font-bold text-[var(--text-primary)]">
                        {item.title}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                      {item.subtitle}
                    </p>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[var(--accent-mako-strong)]"
                    aria-hidden="true"
                  />
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </ModalShell>
  );
}
