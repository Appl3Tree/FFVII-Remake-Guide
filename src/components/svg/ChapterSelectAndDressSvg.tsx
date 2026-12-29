import { memo, useId } from 'react';

const IMMEDIATE_ITEMS: ReadonlyArray<{ label: string; col: 0 | 1; row: number }> = [
  { label: 'Weapons & Gear', col: 0, row: 0 },
  { label: 'Materia, EXP & AP', col: 1, row: 0 },
  { label: '31 Music Discs', col: 0, row: 1 },
  { label: 'Chests & Pickups', col: 1, row: 1 },
  { label: '20 Battle Intel', col: 0, row: 2 },
  { label: '4 Enemy Skills', col: 1, row: 2 },
  { label: '56+28 Manuscripts', col: 0, row: 3 },
  { label: 'Sim & Arena Clears', col: 1, row: 3 },
];

export const ChapterSelectAndDressSvg = memo(function ChapterSelectAndDressSvg() {
  const uid = useId();
  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;
  const arrowAmberId = `${uid}-arrow-amber`;
  const arrowMakoId = `${uid}-arrow-mako`;

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Chapter Select persistence and dress lock-in schematic"
      className="overflow-x-auto pb-1"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1160 310"
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
        className="h-auto w-full min-w-[760px]"
      >
        <title id={titleId}>Chapter Select Persistence and Dress Lock-In Schematic</title>
        <desc id={descId}>
          Compares items that save immediately across Chapter Select (weapons, materia, music discs,
          chests, Battle Intel, Enemy Skills, Manuscripts) against narrative choices that require
          completing the full chapter to lock in (Chapter 3 Tifa dress, Chapter 8 Aerith dress,
          Chapter 10 tiebreak, Chapter 9 Cloud dress, and Chapter 14 Resolution), plus the 2x EXP
          and 3x AP postgame multiplier.
        </desc>

        <defs>
          <marker
            id={arrowAmberId}
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--accent-amber)" />
          </marker>
          <marker
            id={arrowMakoId}
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--accent-mako)" />
          </marker>
        </defs>

        {/* Outer chamfered Shinra HUD plate */}
        <polygon
          points="6,6 1136,6 1154,24 1154,304 24,304 6,286"
          fill="var(--bg-plate)"
          stroke="var(--border-silver)"
          strokeWidth="2"
        />
        <rect x="6" y="6" width="4" height="280" fill="var(--accent-mako)" />

        {/* Header bar */}
        <text
          x="24"
          y="34"
          fill="var(--text-primary)"
          fontSize="13"
          fontWeight="700"
          letterSpacing="0.06em"
        >
          CHAPTER SELECT PERSISTENCE &amp; LOCK-IN SCHEMATIC
        </text>

        <rect
          x="728"
          y="16"
          width="412"
          height="26"
          rx="4"
          fill="var(--accent-cyan-soft)"
          stroke="var(--accent-cyan)"
          strokeWidth="1.25"
        />
        <text
          x="934"
          y="33"
          textAnchor="middle"
          fill="var(--accent-cyan-strong)"
          fontSize="11"
          fontWeight="700"
          letterSpacing="0.04em"
        >
          POSTGAME MULTIPLIER: 2× EXP · 3× AP (ALL DIFFICULTIES)
        </text>

        <line
          x1="20"
          y1="52"
          x2="1140"
          y2="52"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />

        {/* LEFT PANEL: SAVES IMMEDIATELY */}
        <rect
          x="20"
          y="64"
          width="360"
          height="194"
          rx="6"
          fill="var(--bg-elevated)"
          stroke="var(--accent-mako)"
          strokeWidth="1.5"
        />
        <rect
          x="32"
          y="75"
          width="148"
          height="22"
          rx="4"
          fill="var(--accent-mako-soft)"
          stroke="var(--accent-mako)"
          strokeWidth="1"
        />
        <text
          x="106"
          y="90"
          textAnchor="middle"
          fill="var(--accent-mako-strong)"
          fontSize="10.5"
          fontWeight="700"
          letterSpacing="0.04em"
        >
          SAVES IMMEDIATELY
        </text>
        <text x="190" y="90" fill="var(--text-muted)" fontSize="11">
          Safe to jump out anytime
        </text>

        {IMMEDIATE_ITEMS.map((item) => {
          const x = item.col === 0 ? 32 : 204;
          const y = 110 + item.row * 34;
          return (
            <g key={item.label}>
              <rect
                x={x}
                y={y}
                width="164"
                height="26"
                rx="4"
                fill="var(--bg-inset)"
                stroke="var(--border-subtle)"
                strokeWidth="1"
              />
              <text
                x={x + 82}
                y={y + 17}
                textAnchor="middle"
                fill="var(--text-primary)"
                fontSize="11.5"
                fontWeight="600"
              >
                {item.label}
              </text>
            </g>
          );
        })}

        {/* RIGHT PANEL: REQUIRES FULL CHAPTER COMPLETION */}
        <rect
          x="396"
          y="64"
          width="744"
          height="194"
          rx="6"
          fill="var(--bg-elevated)"
          stroke="var(--accent-amber)"
          strokeWidth="1.5"
        />
        <rect
          x="408"
          y="75"
          width="284"
          height="22"
          rx="4"
          fill="var(--accent-amber-soft)"
          stroke="var(--accent-amber)"
          strokeWidth="1"
        />
        <text
          x="550"
          y="90"
          textAnchor="middle"
          fill="var(--accent-amber-strong)"
          fontSize="10.5"
          fontWeight="700"
          letterSpacing="0.04em"
        >
          REQUIRES FULL CHAPTER CLEAR TO LOCK IN
        </text>
        <text x="704" y="90" fill="var(--text-muted)" fontSize="11">
          Latest completed run sets downstream state
        </text>

        {/* Upstream Chapter Nodes */}
        <rect
          x="410"
          y="110"
          width="210"
          height="40"
          rx="5"
          fill="var(--bg-inset)"
          stroke="var(--accent-amber)"
          strokeWidth="1.25"
        />
        <text x="422" y="126" fill="var(--accent-amber-strong)" fontSize="11.5" fontWeight="700">
          Finish Ch. 3
        </text>
        <text x="422" y="142" fill="var(--text-secondary)" fontSize="10.5">
          Alone at Last → Tifa Dress &amp; Jobs
        </text>

        <rect
          x="410"
          y="158"
          width="210"
          height="40"
          rx="5"
          fill="var(--bg-inset)"
          stroke="var(--accent-amber)"
          strokeWidth="1.25"
        />
        <text x="422" y="174" fill="var(--accent-amber-strong)" fontSize="11.5" fontWeight="700">
          Finish Ch. 8
        </text>
        <text x="422" y="190" fill="var(--text-secondary)" fontSize="10.5">
          0–2 / 3–5 / 6 Jobs → Aerith Dress
        </text>

        <rect
          x="410"
          y="206"
          width="210"
          height="40"
          rx="5"
          fill="var(--bg-inset)"
          stroke="var(--accent-cyan)"
          strokeWidth="1.25"
        />
        <text x="422" y="222" fill="var(--accent-cyan-strong)" fontSize="11.5" fontWeight="700">
          Finish Ch. 10
        </text>
        <text x="422" y="238" fill="var(--text-secondary)" fontSize="10.5">
          Wake First → +1 Tiebreak Point
        </text>

        {/* Connector Bus: Upstream -> Ch. 9 & Ch. 14 */}
        <path
          d="M 620 130 L 652 130 L 652 212 L 680 212"
          fill="none"
          stroke="var(--accent-amber)"
          strokeWidth="1.5"
          markerEnd={`url(#${arrowAmberId})`}
        />
        <path
          d="M 620 178 L 652 178"
          fill="none"
          stroke="var(--accent-amber)"
          strokeWidth="1.5"
        />
        <path
          d="M 652 142 L 680 142"
          fill="none"
          stroke="var(--accent-amber)"
          strokeWidth="1.5"
          markerEnd={`url(#${arrowAmberId})`}
        />
        <path
          d="M 620 226 L 680 226"
          fill="none"
          stroke="var(--accent-amber)"
          strokeWidth="1.5"
          markerEnd={`url(#${arrowAmberId})`}
        />

        {/* Downstream Payoff Chapters */}
        <rect
          x="686"
          y="112"
          width="216"
          height="60"
          rx="5"
          fill="var(--bg-inset)"
          stroke="var(--accent-crimson)"
          strokeWidth="1.25"
        />
        <text x="698" y="130" fill="var(--accent-crimson-strong)" fontSize="11.5" fontWeight="700">
          Play / Finish Ch. 9
        </text>
        <text x="698" y="147" fill="var(--text-primary)" fontSize="10.5">
          Cloud Dress (0 / Sam / Madam M)
        </text>
        <text x="698" y="163" fill="var(--text-muted)" fontSize="10">
          Displays Tifa, Aerith &amp; Cloud outfits
        </text>

        <rect
          x="686"
          y="184"
          width="216"
          height="62"
          rx="5"
          fill="var(--bg-inset)"
          stroke="var(--accent-violet)"
          strokeWidth="1.25"
        />
        <text x="698" y="202" fill="var(--accent-violet-strong)" fontSize="11.5" fontWeight="700">
          Ch. 14 → Resolution
        </text>
        <text x="698" y="219" fill="var(--text-primary)" fontSize="10.5">
          Tifa / Aerith / Barret Opening Scene
        </text>
        <text x="698" y="235" fill="var(--text-muted)" fontSize="10">
          Reads locked Ch. 3, Ch. 8 &amp; Ch. 10 state
        </text>

        {/* Connectors: Payoff -> Play Log */}
        <line
          x1="902"
          y1="142"
          x2="930"
          y2="142"
          stroke="var(--accent-mako)"
          strokeWidth="1.5"
          markerEnd={`url(#${arrowMakoId})`}
        />
        <line
          x1="902"
          y1="215"
          x2="930"
          y2="215"
          stroke="var(--accent-mako)"
          strokeWidth="1.5"
          markerEnd={`url(#${arrowMakoId})`}
        />

        {/* Permanent Play Log Box */}
        <rect
          x="936"
          y="112"
          width="192"
          height="134"
          rx="6"
          fill="var(--bg-inset)"
          stroke="var(--accent-mako)"
          strokeWidth="1.5"
        />
        <text
          x="1032"
          y="133"
          textAnchor="middle"
          fill="var(--accent-mako-strong)"
          fontSize="11"
          fontWeight="700"
          letterSpacing="0.04em"
        >
          PLAY LOG CREDIT
        </text>
        <line
          x1="950"
          y1="142"
          x2="1114"
          y2="142"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />
        <text x="950" y="162" fill="var(--text-primary)" fontSize="11">
          • 9 / 9 Bridal Dresses
        </text>
        <text x="950" y="182" fill="var(--text-primary)" fontSize="11">
          • 3 / 3 Ch. 14 Resolutions
        </text>
        <text x="950" y="202" fill="var(--text-primary)" fontSize="11">
          • 26 / 26 Unique Odd Jobs
        </text>
        <text x="950" y="222" fill="var(--text-primary)" fontSize="11">
          • 18 / 18 Hard Clears
        </text>
        <text x="1032" y="239" textAnchor="middle" fill="var(--text-muted)" fontSize="9.5">
          Retained once witnessed / cleared
        </text>

        {/* Footer trap note */}
        <rect
          x="20"
          y="268"
          width="1120"
          height="26"
          rx="4"
          fill="var(--bg-inset)"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />
        <text x="32" y="285" fill="var(--text-secondary)" fontSize="11">
          KEY RULE: Quitting Ch. 3, 8, or 10 early keeps loot &amp; Manuscripts, but discards
          dress/resolution flags. Hard Mode chapter credit also requires a full clear.
        </text>
      </svg>
    </div>
  );
});
