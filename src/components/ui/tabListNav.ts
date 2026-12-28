import type { KeyboardEvent } from 'react';
import { scrollAndFocusElement } from '../../lib/spoiler';
import type { ActiveView } from '../../types/guide';

export interface NavigationRequest {
  view: ActiveView;
  anchorId?: string;
  chapter?: number;
  nonce: number;
}

const MAX_ANCHOR_RAF_PASSES = 8;

/**
 * Waits for React commit + paint before scrolling & focusing a search target anchor,
 * retrying up to 8 animation frames when local filters/tabs or large paginated directories expand.
 */
export function scheduleAnchorFocus(
  anchorId: string,
  onComplete: () => void,
  options?: { fallbackId?: string; onFallback?: () => void },
): () => void {
  let cancelled = false;
  let currentFrame = 0;

  const attempt = (pass: number) => {
    if (cancelled) return;
    if (document.getElementById(anchorId)) {
      scrollAndFocusElement(anchorId);
      onComplete();
      return;
    }
    if (pass < MAX_ANCHOR_RAF_PASSES) {
      currentFrame = window.requestAnimationFrame(() => attempt(pass + 1));
      return;
    }
    if (options?.fallbackId && document.getElementById(options.fallbackId)) {
      options.onFallback?.();
      scrollAndFocusElement(options.fallbackId);
    }
    onComplete();
  };

  currentFrame = window.requestAnimationFrame(() => attempt(1));
  return () => {
    cancelled = true;
    window.cancelAnimationFrame(currentFrame);
  };
}

export function handleTabListKeyDown<T extends string>(
  e: KeyboardEvent<HTMLElement>,
  tabs: readonly T[],
  activeTab: T,
  onSelect: (tab: T) => void,
  idPrefix: string,
): void {
  if (e.nativeEvent.isComposing || tabs.length === 0) return;

  const currentIdx = tabs.indexOf(activeTab);
  if (currentIdx === -1) return;

  let nextIdx: number | null = null;
  if (e.key === 'ArrowRight') {
    nextIdx = (currentIdx + 1) % tabs.length;
  } else if (e.key === 'ArrowLeft') {
    nextIdx = (currentIdx - 1 + tabs.length) % tabs.length;
  } else if (e.key === 'Home') {
    nextIdx = 0;
  } else if (e.key === 'End') {
    nextIdx = tabs.length - 1;
  }

  if (nextIdx === null) return;
  const nextTab = tabs[nextIdx];
  if (nextTab === undefined) return;

  e.preventDefault();
  onSelect(nextTab);
  const nextEl = document.getElementById(`${idPrefix}-tab-${nextTab}`);
  if (nextEl instanceof HTMLElement) {
    nextEl.focus();
  }
}
