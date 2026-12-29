import { memo, useId } from 'react';

export const HardModeAndSimProgressionSvg = memo(function HardModeAndSimProgressionSvg() {
  const uid = useId();
  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;
  const arrowMakoId = `${uid}-arrow-mako`;
  const arrowVioletId = `${uid}-arrow-violet`;

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Hard Mode rules, Manuscript SP economy, and Combat Simulator progression schematic"
      className="overflow-x-auto pb-1"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1160 310"
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
        className="h-auto w-full min-w-[760px]"
      >
        <title id={titleId}>
          Hard Mode Rules, Weapon Manuscript Economy, and Combat Simulator Progression
        </title>
        <desc id={descId}>
          Endgame flow from Normal Clear into Hard Mode rules (no items, benches restore HP only,
          MP recovery via Shinra boxes, Prayer, Chakra, and MP Drain), through 11 Colosseum, 7
          Normal Sim, and 7 Hard Sim bouts plus 56 Base Manuscripts (Weapon Level 6 and 356 SP), to
          Chapter 17 Hard Top Secrets (Gotterdammerung), alongside Episode INTERmission (28 paired
          Manuscripts and Top Secrets Mk 0.5) unlocking the Base Chapter 17 Post-INTERmission
          Superboss.
        </desc>

        <defs>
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
          <marker
            id={arrowVioletId}
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="var(--accent-violet)" />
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

        {/* Header */}
        <text
          x="24"
          y="34"
          fill="var(--text-primary)"
          fontSize="13"
          fontWeight="700"
          letterSpacing="0.05em"
        >
          HARD MODE · MANUSCRIPT SP · COMBAT SIMULATOR PROGRESSION
        </text>
        <rect
          x="846"
          y="16"
          width="294"
          height="26"
          rx="4"
          fill="var(--accent-mako-soft)"
          stroke="var(--accent-mako)"
          strokeWidth="1.25"
        />
        <text
          x="993"
          y="33"
          textAnchor="middle"
          fill="var(--accent-mako-strong)"
          fontSize="10.5"
          fontWeight="700"
          letterSpacing="0.04em"
        >
          MAX WEAPON LV. 6 = 356 SP PER HERO
        </text>

        <line
          x1="20"
          y1="52"
          x2="1140"
          y2="52"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />

        {/* TOP TRACK — STAGE 1: NORMAL CLEAR & HARD RULES */}
        <rect
          x="20"
          y="62"
          width="244"
          height="112"
          rx="6"
          fill="var(--bg-elevated)"
          stroke="var(--accent-amber)"
          strokeWidth="1.5"
        />
        <rect
          x="32"
          y="72"
          width="192"
          height="22"
          rx="4"
          fill="var(--accent-amber-soft)"
          stroke="var(--accent-amber)"
          strokeWidth="1"
        />
        <text
          x="128"
          y="87"
          textAnchor="middle"
          fill="var(--accent-amber-strong)"
          fontSize="10.5"
          fontWeight="700"
        >
          1. NORMAL CLEAR → HARD
        </text>
        <text x="32" y="112" fill="var(--text-primary)" fontSize="10.5">
          • No Items (in or out of battle)
        </text>
        <text x="32" y="130" fill="var(--text-primary)" fontSize="10.5">
          • Benches restore HP only
        </text>
        <text x="32" y="148" fill="var(--text-primary)" fontSize="10.5">
          • MP: Boxes · Prayer · Chakra
        </text>
        <text x="42" y="164" fill="var(--text-muted)" fontSize="10">
          Soul Drain · MP Absorption
        </text>

        {/* Arrow 1 -> 2 */}
        <line
          x1="264"
          y1="118"
          x2="286"
          y2="118"
          stroke="var(--accent-mako)"
          strokeWidth="1.75"
          markerEnd={`url(#${arrowMakoId})`}
        />

        {/* TOP TRACK — STAGE 2: BASE ARENA, SIM & MANUSCRIPTS */}
        <rect
          x="292"
          y="62"
          width="294"
          height="112"
          rx="6"
          fill="var(--bg-elevated)"
          stroke="var(--accent-cyan)"
          strokeWidth="1.5"
        />
        <rect
          x="304"
          y="72"
          width="224"
          height="22"
          rx="4"
          fill="var(--accent-cyan-soft)"
          stroke="var(--accent-cyan)"
          strokeWidth="1"
        />
        <text
          x="416"
          y="87"
          textAnchor="middle"
          fill="var(--accent-cyan-strong)"
          fontSize="10.5"
          fontWeight="700"
        >
          2. BASE BOUTS &amp; MANUSCRIPTS
        </text>

        <rect
          x="304"
          y="102"
          width="86"
          height="28"
          rx="4"
          fill="var(--bg-inset)"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />
        <text
          x="347"
          y="120"
          textAnchor="middle"
          fill="var(--text-primary)"
          fontSize="10.5"
          fontWeight="700"
        >
          11 Colosseum
        </text>

        <rect
          x="396"
          y="102"
          width="88"
          height="28"
          rx="4"
          fill="var(--bg-inset)"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />
        <text
          x="440"
          y="120"
          textAnchor="middle"
          fill="var(--text-primary)"
          fontSize="10.5"
          fontWeight="700"
        >
          7 Normal Sim
        </text>

        <rect
          x="490"
          y="102"
          width="84"
          height="28"
          rx="4"
          fill="var(--bg-inset)"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />
        <text
          x="532"
          y="120"
          textAnchor="middle"
          fill="var(--text-primary)"
          fontSize="10.5"
          fontWeight="700"
        >
          7 Hard Sim
        </text>

        <text x="304" y="148" fill="var(--accent-mako-strong)" fontSize="11" fontWeight="700">
          56 Base Manuscripts → Lv. 6 / 356 SP
        </text>
        <text x="304" y="164" fill="var(--text-muted)" fontSize="10">
          20 Battle Intel + 24 prior bouts unlock Top Secrets
        </text>

        {/* Arrow 2 -> 3 */}
        <line
          x1="586"
          y1="118"
          x2="608"
          y2="118"
          stroke="var(--accent-mako)"
          strokeWidth="1.75"
          markerEnd={`url(#${arrowMakoId})`}
        />

        {/* TOP TRACK — STAGE 3: CH. 17 HARD TOP SECRETS */}
        <rect
          x="614"
          y="62"
          width="246"
          height="112"
          rx="6"
          fill="var(--bg-elevated)"
          stroke="var(--accent-crimson)"
          strokeWidth="1.5"
        />
        <rect
          x="626"
          y="72"
          width="202"
          height="22"
          rx="4"
          fill="var(--accent-crimson-soft)"
          stroke="var(--accent-crimson)"
          strokeWidth="1"
        />
        <text
          x="727"
          y="87"
          textAnchor="middle"
          fill="var(--accent-crimson-strong)"
          fontSize="10.5"
          fontWeight="700"
        >
          3. CH. 17 HARD TOP SECRETS
        </text>
        <text x="626" y="112" fill="var(--text-primary)" fontSize="10.5" fontWeight="600">
          5-Round ★7 VR Gauntlet (Lv. 50)
        </text>
        <text x="626" y="129" fill="var(--text-secondary)" fontSize="10">
          Base Ch. 17 Shinra Combat Simulator
        </text>
        <rect
          x="626"
          y="139"
          width="222"
          height="24"
          rx="4"
          fill="var(--accent-amber-soft)"
          stroke="var(--accent-amber)"
          strokeWidth="1"
        />
        <text
          x="737"
          y="155"
          textAnchor="middle"
          fill="var(--accent-amber-strong)"
          fontSize="10.5"
          fontWeight="700"
        >
          Reward: Götterdämmerung ×1
        </text>

        {/* Arrow 3 -> Pinnacle */}
        <line
          x1="860"
          y1="118"
          x2="882"
          y2="118"
          stroke="var(--accent-mako)"
          strokeWidth="1.75"
          markerEnd={`url(#${arrowMakoId})`}
        />

        {/* BOTTOM TRACK — EPISODE INTERMISSION */}
        <rect
          x="20"
          y="184"
          width="410"
          height="74"
          rx="6"
          fill="var(--bg-elevated)"
          stroke="var(--accent-violet)"
          strokeWidth="1.5"
        />
        <rect
          x="32"
          y="193"
          width="230"
          height="21"
          rx="4"
          fill="var(--accent-violet-soft)"
          stroke="var(--accent-violet)"
          strokeWidth="1"
        />
        <text
          x="147"
          y="207"
          textAnchor="middle"
          fill="var(--accent-violet-strong)"
          fontSize="10.5"
          fontWeight="700"
        >
          EPISODE INTERMISSION (CH. 1–2)
        </text>
        <text x="32" y="231" fill="var(--text-primary)" fontSize="10.5">
          • 28 Paired Manuscripts (14 Yuffie + 14 Sonon → 356 SP)
        </text>
        <text x="32" y="248" fill="var(--text-secondary)" fontSize="10">
          • 7 Fort Condor Hard + 7 Hard Bosses · Ch. 2 Sim (3 Bouts)
        </text>

        {/* Arrow DLC A -> DLC B */}
        <line
          x1="430"
          y1="221"
          x2="452"
          y2="221"
          stroke="var(--accent-violet)"
          strokeWidth="1.75"
          markerEnd={`url(#${arrowVioletId})`}
        />

        {/* BOTTOM TRACK — TOP SECRETS MK 0.5 */}
        <rect
          x="458"
          y="184"
          width="402"
          height="74"
          rx="6"
          fill="var(--bg-elevated)"
          stroke="var(--accent-violet)"
          strokeWidth="1.5"
        />
        <rect
          x="470"
          y="193"
          width="276"
          height="21"
          rx="4"
          fill="var(--accent-violet-soft)"
          stroke="var(--accent-violet)"
          strokeWidth="1"
        />
        <text
          x="608"
          y="207"
          textAnchor="middle"
          fill="var(--accent-violet-strong)"
          fontSize="10.5"
          fontWeight="700"
        >
          INTERMISSION CH. 2 · TOP SECRETS MK 0.5
        </text>
        <text x="470" y="231" fill="var(--text-primary)" fontSize="10.5" fontWeight="600">
          • ★7 Hard VR (Yuffie &amp; Sonon) → Götterdämmerung ×2
        </text>
        <text x="470" y="248" fill="var(--text-secondary)" fontSize="10">
          • Clearing INTERmission Ch. 2 unlocks Base Ch. 17 Superboss
        </text>

        {/* Arrow DLC B -> Pinnacle */}
        <line
          x1="860"
          y1="221"
          x2="882"
          y2="221"
          stroke="var(--accent-violet)"
          strokeWidth="1.75"
          markerEnd={`url(#${arrowVioletId})`}
        />

        {/* RIGHT PINNACLE CARD */}
        <rect
          x="888"
          y="62"
          width="252"
          height="196"
          rx="6"
          fill="var(--bg-elevated)"
          stroke="var(--accent-mako)"
          strokeWidth="1.75"
        />
        <rect
          x="900"
          y="72"
          width="148"
          height="22"
          rx="4"
          fill="var(--accent-mako-soft)"
          stroke="var(--accent-mako)"
          strokeWidth="1"
        />
        <text
          x="974"
          y="87"
          textAnchor="middle"
          fill="var(--accent-mako-strong)"
          fontSize="10.5"
          fontWeight="700"
        >
          ENDGAME PINNACLE
        </text>

        {/* Pinnacle Box 1: Post-INTERmission Superboss */}
        <rect
          x="900"
          y="102"
          width="228"
          height="68"
          rx="5"
          fill="var(--bg-inset)"
          stroke="var(--accent-crimson)"
          strokeWidth="1.25"
        />
        <text x="912" y="120" fill="var(--accent-crimson-strong)" fontSize="10.5" fontWeight="700">
          POST-INTERMISSION SUPERBOSS
        </text>
        <text x="912" y="138" fill="var(--text-primary)" fontSize="10.5">
          Base Ch. 17 Sim · 3-Hero Party
        </text>
        <text x="912" y="156" fill="var(--accent-amber-strong)" fontSize="10" fontWeight="600">
          Reward: Götterdämmerung ×2
        </text>

        {/* Pinnacle Box 2: 100% Hard Completion */}
        <rect
          x="900"
          y="178"
          width="228"
          height="68"
          rx="5"
          fill="var(--bg-inset)"
          stroke="var(--accent-mako)"
          strokeWidth="1.25"
        />
        <text x="912" y="196" fill="var(--accent-mako-strong)" fontSize="10.5" fontWeight="700">
          100% HARD COMPLETION
        </text>
        <text x="912" y="214" fill="var(--text-primary)" fontSize="10">
          • Base 18/18 Hard (Ch. 18 Final Boss)
        </text>
        <text x="912" y="232" fill="var(--text-secondary)" fontSize="10">
          • INTERmission 2/2 Hard · 15/15 Sim
        </text>

        {/* Footer note */}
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
          NOTE: Traditional Hard Mode rules apply with optional Streamlined Progression assists off.
          Ch. 17 Hard Sim bouts stay Hard-locked via Chapter Select.
        </text>
      </svg>
    </div>
  );
});
