import { memo, useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { cleanSpoilerText } from '../../lib/spoiler';

interface SpoilerTextProps {
  text?: string;
  safeText?: string;
  realText?: string;
  revealed?: boolean;
  spoilerSafe?: boolean;
  allowReveal?: boolean;
  className?: string;
}

const SpoilerTextInner = memo(function SpoilerTextInner({
  text,
  safeText,
  realText,
  revealed = false,
  spoilerSafe,
  allowReveal = false,
  className,
}: Omit<SpoilerTextProps, 'spoilerSafe'> & { spoilerSafe: boolean }) {
  const [localRevealed, setLocalRevealed] = useState(false);

  useEffect(() => {
    setLocalRevealed(false);
  }, [spoilerSafe, text, safeText, realText]);

  const { safeResolved, realResolved } = useMemo(() => {
    if (safeText !== undefined && realText !== undefined) {
      return {
        safeResolved: cleanSpoilerText(safeText, true),
        realResolved: cleanSpoilerText(realText, false),
      };
    }
    const base = text ?? safeText ?? realText ?? '';
    return {
      safeResolved: cleanSpoilerText(base, true),
      realResolved: cleanSpoilerText(base, false),
    };
  }, [text, safeText, realText]);

  const effectiveSafe = spoilerSafe && !revealed && !localRevealed;
  const differs = safeResolved !== realResolved;
  const showToggle = allowReveal && spoilerSafe && !revealed && differs;

  if (!showToggle) {
    return <span className={className}>{effectiveSafe ? safeResolved : realResolved}</span>;
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <span className={className}>{effectiveSafe ? safeResolved : realResolved}</span>
      <button
        type="button"
        aria-pressed={localRevealed}
        aria-label="Reveal spoiler"
        onClick={(e) => {
          e.stopPropagation();
          setLocalRevealed((prev) => !prev);
        }}
        className="mako-btn-ghost mako-touch inline-flex items-center gap-1 px-2 py-1 font-sans text-[11px] font-semibold text-[var(--accent-crimson-strong)]"
      >
        {localRevealed ? (
          <>
            <EyeOff className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span aria-hidden="true">Hide spoiler</span>
          </>
        ) : (
          <>
            <Eye className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span aria-hidden="true">Reveal spoiler</span>
          </>
        )}
      </button>
    </span>
  );
});

const ContextSpoilerText = memo(function ContextSpoilerText(
  props: Omit<SpoilerTextProps, 'spoilerSafe'>,
) {
  const { state } = useGuideProgress();
  return <SpoilerTextInner {...props} spoilerSafe={state.preferences.spoilerSafe} />;
});

export const SpoilerText = memo(function SpoilerText({
  spoilerSafe,
  ...rest
}: SpoilerTextProps) {
  if (spoilerSafe !== undefined) {
    return <SpoilerTextInner {...rest} spoilerSafe={spoilerSafe} />;
  }
  return <ContextSpoilerText {...rest} />;
});

interface SpoilerRevealTitleProps {
  safeText?: string;
  realText: string;
  itemLabel?: string;
  spoilerSafe?: boolean;
  className?: string;
}

const SpoilerRevealTitleInner = memo(function SpoilerRevealTitleInner({
  safeText,
  realText,
  itemLabel,
  spoilerSafe,
  className = '',
}: Omit<SpoilerRevealTitleProps, 'spoilerSafe'> & { spoilerSafe: boolean }) {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    setRevealed(false);
  }, [spoilerSafe, safeText, realText]);

  const safeClean = useMemo(
    () => cleanSpoilerText(safeText ?? realText, true),
    [safeText, realText],
  );
  const realClean = useMemo(() => cleanSpoilerText(realText, false), [realText]);

  const differs = safeClean.trim().toLowerCase() !== realClean.trim().toLowerCase();
  const canToggle = spoilerSafe && differs;
  const showingReal = !spoilerSafe || revealed;

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span className={className}>{showingReal ? realClean : safeClean}</span>
      {canToggle && (
        <button
          type="button"
          aria-pressed={revealed}
          aria-label={`Reveal plot spoiler for ${itemLabel ? cleanSpoilerText(itemLabel, true) : safeClean}`}
          onClick={(e) => {
            e.stopPropagation();
            setRevealed((prev) => !prev);
          }}
          className="mako-btn-ghost mako-touch inline-flex items-center gap-1.5 px-2.5 py-1.5 font-sans text-xs font-semibold text-[var(--accent-crimson-strong)]"
        >
          {revealed ? (
            <>
              <EyeOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span aria-hidden="true">Hide plot</span>
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span aria-hidden="true">Reveal plot</span>
            </>
          )}
        </button>
      )}
    </span>
  );
});

const ContextSpoilerRevealTitle = memo(function ContextSpoilerRevealTitle(
  props: Omit<SpoilerRevealTitleProps, 'spoilerSafe'>,
) {
  const { state } = useGuideProgress();
  return <SpoilerRevealTitleInner {...props} spoilerSafe={state.preferences.spoilerSafe} />;
});

/**
 * Renders spoiler-safe text while global Spoiler-Safe is ON, paired with a 44px-tall
 * per-item reveal toggle whenever the unredacted story name differs from the safe label.
 */
export const SpoilerRevealTitle = memo(function SpoilerRevealTitle({
  spoilerSafe,
  ...rest
}: SpoilerRevealTitleProps) {
  if (spoilerSafe !== undefined) {
    return <SpoilerRevealTitleInner {...rest} spoilerSafe={spoilerSafe} />;
  }
  return <ContextSpoilerRevealTitle {...rest} />;
});
