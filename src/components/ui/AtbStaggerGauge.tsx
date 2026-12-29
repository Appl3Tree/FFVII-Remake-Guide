import { memo, useId } from 'react';

export type GaugeVariant = 'atb' | 'stagger' | 'cyan' | 'violet';

interface AtbStaggerGaugeProps {
  value: number;
  max: number;
  variant?: GaugeVariant;
  ariaLabel: string;
  size?: 'sm' | 'md' | 'lg';
  showScaleTags?: boolean;
}

const SVG_HEIGHT_CLASS: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-2.5',
  md: 'h-3',
  lg: 'h-4',
};

/**
 * Zero-inline-style SVG FFVII Remake 2-segment ATB (cyan-teal / cyan / violet)
 * and Stagger (amber-gold) progress gauge. Strictly CSP-safe under style-src 'self'.
 */
export const AtbStaggerGauge = memo(function AtbStaggerGauge({
  value,
  max,
  variant = 'atb',
  ariaLabel,
  size = 'md',
  showScaleTags = false,
}: AtbStaggerGaugeProps) {
  const uid = useId();
  const safeMax = max > 0 ? max : 1;
  const clamped = Math.max(0, Math.min(value, safeMax));
  const pct = (clamped / safeMax) * 100;

  // 2-Segment ATB geometry inside viewBox 0 0 240 14
  const seg1MaxW = 113;
  const seg2MaxW = 113;
  const seg1W = Math.max(0, Math.min(1, pct / 50)) * seg1MaxW;
  const seg2W = Math.max(0, Math.min(1, (pct - 50) / 50)) * seg2MaxW;
  const seg1Full = pct >= 50;
  const seg2Full = pct >= 99.95;

  // Stagger single-rail dual-zone geometry inside viewBox 0 0 240 14
  const staggerMaxW = 232;
  const staggerW = (pct / 100) * staggerMaxW;

  const gradId = `${uid}-grad`;
  const stripeId = `${uid}-stripe`;
  const trackClipId = `${uid}-clip`;

  const stopStart =
    variant === 'stagger'
      ? 'var(--gauge-stagger-start)'
      : variant === 'violet'
        ? 'var(--gauge-violet-start)'
        : variant === 'cyan'
          ? 'var(--gauge-cyan-start)'
          : 'var(--gauge-atb-start)';

  const stopEnd =
    variant === 'stagger'
      ? 'var(--gauge-stagger-end)'
      : variant === 'violet'
        ? 'var(--gauge-violet-end)'
        : variant === 'cyan'
          ? 'var(--gauge-cyan-end)'
          : 'var(--gauge-atb-end)';

  const pipColor =
    variant === 'stagger'
      ? 'var(--accent-amber)'
      : variant === 'violet'
        ? 'var(--accent-violet)'
        : variant === 'cyan'
          ? 'var(--accent-cyan)'
          : 'var(--accent-mako)';

  const labelToneClass =
    variant === 'stagger'
      ? 'text-[var(--accent-amber-strong)]'
      : variant === 'violet'
        ? 'text-[var(--accent-violet-strong)]'
        : variant === 'cyan'
          ? 'text-[var(--accent-cyan-strong)]'
          : 'text-[var(--accent-mako-strong)]';

  return (
    <div className="w-full space-y-1">
      {showScaleTags && (
        <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-widest">
          {variant === 'stagger' ? (
            <>
              <span className={`inline-flex items-center gap-1.5 font-bold ${labelToneClass}`}>
                <span
                  aria-hidden="true"
                  className={`mako-gauge-pip ${pct > 0 ? 'mako-gauge-pip-amber' : ''}`}
                />
                <span>Stagger Gauge</span>
              </span>
              <span className="tabular-nums text-[var(--text-muted)]">
                {pct >= 100 ? 'STAGGERED' : pct >= 50 ? 'PRESSURED' : 'CHARGING'}
              </span>
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 font-bold ${
                    seg1Full ? labelToneClass : 'text-[var(--text-muted)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`mako-gauge-pip ${
                      seg1Full
                        ? variant === 'violet'
                          ? 'mako-gauge-pip-violet'
                          : variant === 'cyan'
                            ? 'mako-gauge-pip-cyan'
                            : 'mako-gauge-pip-mako'
                        : ''
                    }`}
                  />
                  <span>ATB I</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-bold ${
                    seg2Full ? labelToneClass : 'text-[var(--text-muted)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`mako-gauge-pip ${
                      seg2Full
                        ? variant === 'violet'
                          ? 'mako-gauge-pip-violet'
                          : variant === 'cyan'
                            ? 'mako-gauge-pip-cyan'
                            : 'mako-gauge-pip-mako'
                        : ''
                    }`}
                  />
                  <span>ATB II</span>
                </span>
              </span>
              <span className="tabular-nums text-[var(--text-muted)]">
                {seg2Full ? 'MAX CHARGE' : seg1Full ? '1 BAR READY' : 'BUILDING'}
              </span>
            </>
          )}
        </div>
      )}

      <div
        role="progressbar"
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        className="w-full"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 240 14"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
          className={`block w-full ${SVG_HEIGHT_CLASS[size]}`}
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={stopStart} />
              <stop offset="100%" stopColor={stopEnd} />
            </linearGradient>

            {variant === 'stagger' && (
              <pattern
                id={stripeId}
                width="10"
                height="10"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(28)"
              >
                <rect width="5" height="10" fill="rgba(255, 255, 255, 0.18)" />
              </pattern>
            )}

            <clipPath id={trackClipId}>
              <polygon points="0,0 235,0 240,5 240,14 5,14 0,9" />
            </clipPath>
          </defs>

          {/* Outer chamfered Shinra steel housing */}
          <polygon
            points="0,0 235,0 240,5 240,14 5,14 0,9"
            fill="var(--bg-inset)"
            stroke="var(--border-control)"
            strokeWidth="1.2"
          />

          <g clipPath={`url(#${trackClipId})`}>
            {variant === 'stagger' ? (
              <>
                {/* Recessed stagger track */}
                <rect x="4" y="3" width={staggerMaxW} height="8" fill="var(--gauge-track)" />

                {/* Subtle 50% Pressure threshold divider */}
                <line
                  x1="120"
                  y1="2"
                  x2="120"
                  y2="12"
                  stroke="var(--border-subtle)"
                  strokeWidth="1"
                />

                {/* Filled Stagger Bar */}
                {staggerW > 0 && (
                  <>
                    <rect x="4" y="3" width={staggerW} height="8" fill={`url(#${gradId})`} />
                    <rect x="4" y="3" width={staggerW} height="8" fill={`url(#${stripeId})`} />
                    <rect
                      x="4"
                      y="3"
                      width={staggerW}
                      height="2.5"
                      fill="rgba(255, 255, 255, 0.28)"
                    />
                    {pct < 100 && staggerW > 2 && (
                      <rect
                        x={4 + staggerW - 2}
                        y="2.5"
                        width="2"
                        height="9"
                        fill="var(--gauge-tip)"
                      />
                    )}
                  </>
                )}

                {/* Calibration ticks at 25%, 50%, 75% */}
                <line
                  x1="62"
                  y1="9"
                  x2="62"
                  y2="12"
                  stroke="var(--border-silver)"
                  strokeOpacity="0.45"
                  strokeWidth="0.9"
                />
                <line
                  x1="120"
                  y1="2"
                  x2="120"
                  y2="12"
                  stroke="var(--border-silver)"
                  strokeOpacity="0.65"
                  strokeWidth="1.1"
                />
                <line
                  x1="178"
                  y1="9"
                  x2="178"
                  y2="12"
                  stroke="var(--border-silver)"
                  strokeOpacity="0.45"
                  strokeWidth="0.9"
                />
              </>
            ) : (
              <>
                {/* ATB Segment 1 Track */}
                <rect x="4" y="3" width={seg1MaxW} height="8" fill="var(--gauge-track)" />
                {/* ATB Segment 2 Track */}
                <rect x="123" y="3" width={seg2MaxW} height="8" fill="var(--gauge-track)" />

                {/* ATB Segment 1 Fill (0% -> 50%) */}
                {seg1W > 0 && (
                  <>
                    <rect x="4" y="3" width={seg1W} height="8" fill={`url(#${gradId})`} />
                    <rect
                      x="4"
                      y="3"
                      width={seg1W}
                      height="2.5"
                      fill="rgba(255, 255, 255, 0.28)"
                    />
                    {!seg1Full && seg1W > 2 && (
                      <rect
                        x={4 + seg1W - 2}
                        y="2.5"
                        width="2"
                        height="9"
                        fill="var(--gauge-tip)"
                      />
                    )}
                  </>
                )}

                {/* ATB Segment 2 Fill (50% -> 100%) */}
                {seg2W > 0 && (
                  <>
                    <rect x="123" y="3" width={seg2W} height="8" fill={`url(#${gradId})`} />
                    <rect
                      x="123"
                      y="3"
                      width={seg2W}
                      height="2.5"
                      fill="rgba(255, 255, 255, 0.28)"
                    />
                    {!seg2Full && seg2W > 2 && (
                      <rect
                        x={123 + seg2W - 2}
                        y="2.5"
                        width="2"
                        height="9"
                        fill="var(--gauge-tip)"
                      />
                    )}
                  </>
                )}

                {/* Mid-bar ATB 1 / ATB 2 Steel Divider Notch */}
                <rect x="117.5" y="1" width="5" height="12" fill="var(--bg-ground)" />
                <line
                  x1="120"
                  y1="1.5"
                  x2="120"
                  y2="12.5"
                  stroke={seg1Full ? pipColor : 'var(--border-steel)'}
                  strokeWidth="1.4"
                />

                {/* Sub-segment 25% & 75% tactical ticks */}
                <line
                  x1="60.5"
                  y1="9"
                  x2="60.5"
                  y2="12"
                  stroke="var(--border-silver)"
                  strokeOpacity="0.45"
                  strokeWidth="0.9"
                />
                <line
                  x1="179.5"
                  y1="9"
                  x2="179.5"
                  y2="12"
                  stroke="var(--border-silver)"
                  strokeOpacity="0.45"
                  strokeWidth="0.9"
                />
              </>
            )}
          </g>

          {/* Crisp inner top silver sheen rail */}
          <line
            x1="2"
            y1="1"
            x2="234"
            y2="1"
            stroke="var(--border-silver)"
            strokeOpacity="0.4"
            strokeWidth="0.7"
          />
        </svg>
      </div>
    </div>
  );
});
