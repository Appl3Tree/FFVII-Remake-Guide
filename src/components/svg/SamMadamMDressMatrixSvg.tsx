import { memo, useId } from 'react';

export const SamMadamMDressMatrixSvg = memo(function SamMadamMDressMatrixSvg() {
  const uid = useId();
  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Nine bridal dresses, Chapter 9 Sam versus Madam M route matrix, and Chapter 14 resolutions"
      className="overflow-x-auto pb-1"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1160 320"
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
        className="h-auto w-full min-w-[760px]"
      >
        <title id={titleId}>
          Nine Bridal Dresses, Chapter 9 Sam vs. Madam M Score Matrix, and Chapter 14 Resolutions
        </title>
        <desc id={descId}>
          Breakdown of all nine bridal outfits for Tifa (Mature/Refined, Sporty, Exotic via Chapter
          3 Alone at Last), Aerith (0 to 2, 3 to 5, or 6 Chapter 8 Odd Jobs), and Cloud (0 Odd Jobs,
          Chocobo Sam positive score route, or Madam M negative score route with coin flip +1.5 or
          +0.5 and Luxury massage -2), plus Chapter 14 Resolution scoring (+2 per Odd Job, Barret if
          both Tifa and Aerith stay under 6 points).
        </desc>

        {/* Outer chamfered Shinra HUD plate */}
        <polygon
          points="6,6 1136,6 1154,24 1154,314 24,314 6,296"
          fill="var(--bg-plate)"
          stroke="var(--border-silver)"
          strokeWidth="2"
        />
        <rect x="6" y="6" width="4" height="290" fill="var(--accent-mako)" />

        {/* Header */}
        <text
          x="24"
          y="34"
          fill="var(--text-primary)"
          fontSize="13"
          fontWeight="700"
          letterSpacing="0.05em"
        >
          9 BRIDAL DRESSES · CH. 9 SAM VS. MADAM M MATRIX · CH. 14 RESOLUTIONS
        </text>
        <rect
          x="896"
          y="16"
          width="244"
          height="26"
          rx="4"
          fill="var(--accent-crimson-soft)"
          stroke="var(--accent-crimson)"
          strokeWidth="1.25"
        />
        <text
          x="1018"
          y="33"
          textAnchor="middle"
          fill="var(--accent-crimson-strong)"
          fontSize="10.5"
          fontWeight="700"
          letterSpacing="0.04em"
        >
          3 FULL RUNS MIN FOR ALL 9 DRESSES
        </text>

        <line
          x1="20"
          y1="52"
          x2="1140"
          y2="52"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />

        {/* CARD 1: TIFA (CH. 3) */}
        <rect
          x="20"
          y="64"
          width="222"
          height="204"
          rx="6"
          fill="var(--bg-elevated)"
          stroke="var(--accent-mako)"
          strokeWidth="1.5"
        />
        <rect
          x="32"
          y="75"
          width="110"
          height="22"
          rx="4"
          fill="var(--accent-mako-soft)"
          stroke="var(--accent-mako)"
          strokeWidth="1"
        />
        <text
          x="87"
          y="90"
          textAnchor="middle"
          fill="var(--accent-mako-strong)"
          fontSize="10.5"
          fontWeight="700"
        >
          TIFA · CH. 3
        </text>
        <text x="32" y="111" fill="var(--text-muted)" fontSize="10.5">
          All 6 Jobs → Alone at Last
        </text>

        <rect
          x="32"
          y="120"
          width="198"
          height="40"
          rx="4"
          fill="var(--bg-inset)"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />
        <text x="42" y="137" fill="var(--text-primary)" fontSize="11.5" fontWeight="700">
          Mature / Refined
        </text>
        <text x="42" y="152" fill="var(--text-secondary)" fontSize="10">
          Default if &lt; 6 jobs or skipped
        </text>

        <rect
          x="32"
          y="168"
          width="198"
          height="40"
          rx="4"
          fill="var(--bg-inset)"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />
        <text x="42" y="185" fill="var(--text-primary)" fontSize="11.5" fontWeight="700">
          Sporty
        </text>
        <text x="42" y="200" fill="var(--text-secondary)" fontSize="10">
          Leopard-print cheongsam
        </text>

        <rect
          x="32"
          y="216"
          width="198"
          height="40"
          rx="4"
          fill="var(--bg-inset)"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />
        <text x="42" y="233" fill="var(--text-primary)" fontSize="11.5" fontWeight="700">
          Exotic
        </text>
        <text x="42" y="248" fill="var(--text-secondary)" fontSize="10">
          Black kimono-style dress
        </text>

        {/* CARD 2: AERITH (CH. 8) */}
        <rect
          x="256"
          y="64"
          width="216"
          height="204"
          rx="6"
          fill="var(--bg-elevated)"
          stroke="var(--accent-crimson)"
          strokeWidth="1.5"
        />
        <rect
          x="268"
          y="75"
          width="120"
          height="22"
          rx="4"
          fill="var(--accent-crimson-soft)"
          stroke="var(--accent-crimson)"
          strokeWidth="1"
        />
        <text
          x="328"
          y="90"
          textAnchor="middle"
          fill="var(--accent-crimson-strong)"
          fontSize="10.5"
          fontWeight="700"
        >
          AERITH · CH. 8
        </text>
        <text x="268" y="111" fill="var(--text-muted)" fontSize="10.5">
          Completed Ch. 8 Odd Jobs
        </text>

        <rect
          x="268"
          y="120"
          width="192"
          height="40"
          rx="4"
          fill="var(--bg-inset)"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />
        <text x="278" y="137" fill="var(--text-primary)" fontSize="11.5" fontWeight="700">
          0–2 Odd Jobs
        </text>
        <text x="278" y="152" fill="var(--text-secondary)" fontSize="10">
          Basic pink dress
        </text>

        <rect
          x="268"
          y="168"
          width="192"
          height="40"
          rx="4"
          fill="var(--bg-inset)"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />
        <text x="278" y="185" fill="var(--text-primary)" fontSize="11.5" fontWeight="700">
          3–5 Odd Jobs
        </text>
        <text x="278" y="200" fill="var(--text-secondary)" fontSize="10">
          Longer pink dress
        </text>

        <rect
          x="268"
          y="216"
          width="192"
          height="40"
          rx="4"
          fill="var(--bg-inset)"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />
        <text x="278" y="233" fill="var(--text-primary)" fontSize="11.5" fontWeight="700">
          6 Odd Jobs (All)
        </text>
        <text x="278" y="248" fill="var(--text-secondary)" fontSize="10">
          Red bridal dress
        </text>

        {/* CARD 3: CLOUD (CH. 9) & SAM VS MADAM M */}
        <rect
          x="486"
          y="64"
          width="392"
          height="204"
          rx="6"
          fill="var(--bg-elevated)"
          stroke="var(--accent-amber)"
          strokeWidth="1.5"
        />
        <rect
          x="498"
          y="75"
          width="184"
          height="22"
          rx="4"
          fill="var(--accent-amber-soft)"
          stroke="var(--accent-amber)"
          strokeWidth="1"
        />
        <text
          x="590"
          y="90"
          textAnchor="middle"
          fill="var(--accent-amber-strong)"
          fontSize="10.5"
          fontWeight="700"
        >
          CLOUD · CH. 9 ROUTE SCORE
        </text>
        <text x="694" y="90" fill="var(--text-secondary)" fontSize="10.5" fontWeight="600">
          + = Sam · − = Madam M
        </text>

        {/* 3 Cloud Outfit Branches */}
        <rect
          x="498"
          y="105"
          width="112"
          height="42"
          rx="4"
          fill="var(--bg-inset)"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />
        <text
          x="554"
          y="122"
          textAnchor="middle"
          fill="var(--text-primary)"
          fontSize="11"
          fontWeight="700"
        >
          0 Jobs
        </text>
        <text x="554" y="138" textAnchor="middle" fill="var(--text-secondary)" fontSize="10">
          Simple Black
        </text>

        <rect
          x="618"
          y="105"
          width="120"
          height="42"
          rx="4"
          fill="var(--bg-inset)"
          stroke="var(--accent-cyan)"
          strokeWidth="1.25"
        />
        <text
          x="678"
          y="122"
          textAnchor="middle"
          fill="var(--accent-cyan-strong)"
          fontSize="11"
          fontWeight="700"
        >
          Sam (+score)
        </text>
        <text x="678" y="138" textAnchor="middle" fill="var(--text-secondary)" fontSize="10">
          3 Jobs · Sam Dress
        </text>

        <rect
          x="746"
          y="105"
          width="120"
          height="42"
          rx="4"
          fill="var(--bg-inset)"
          stroke="var(--accent-violet)"
          strokeWidth="1.25"
        />
        <text
          x="806"
          y="122"
          textAnchor="middle"
          fill="var(--accent-violet-strong)"
          fontSize="11"
          fontWeight="700"
        >
          Madam M (−score)
        </text>
        <text x="806" y="138" textAnchor="middle" fill="var(--text-secondary)" fontSize="10">
          3 Jobs · M Dress
        </text>

        {/* Signed Score Table */}
        <rect
          x="498"
          y="156"
          width="368"
          height="100"
          rx="5"
          fill="var(--bg-inset)"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />
        <text x="510" y="174" fill="var(--accent-cyan-strong)" fontSize="10.5" fontWeight="700">
          SAM (+ POINTS)
        </text>
        <text x="510" y="192" fill="var(--text-primary)" fontSize="10.5">
          • Coin: Heads / Tails +1.5
        </text>
        <text x="510" y="209" fill="var(--text-primary)" fontSize="10.5">
          • Coin: No deal +0.5
        </text>
        <text x="510" y="226" fill="var(--text-secondary)" fontSize="10">
          • Great shape / Inn No +1 each
        </text>
        <text x="510" y="243" fill="var(--text-secondary)" fontSize="10">
          • Johnny / Alright / Drink +1
        </text>

        <line
          x1="682"
          y1="164"
          x2="682"
          y2="248"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />

        <text x="694" y="174" fill="var(--accent-violet-strong)" fontSize="10.5" fontWeight="700">
          MADAM M (− POINTS)
        </text>
        <text x="694" y="192" fill="var(--text-primary)" fontSize="10.5">
          • Luxury Massage −2
        </text>
        <text x="694" y="209" fill="var(--text-primary)" fontSize="10.5">
          • Standard Massage −1
        </text>
        <text x="694" y="226" fill="var(--text-secondary)" fontSize="10">
          • Handling books −1
        </text>
        <text x="694" y="243" fill="var(--text-secondary)" fontSize="10">
          • Inn How much / Matter −1
        </text>

        {/* CARD 4: CH. 14 RESOLUTIONS */}
        <rect
          x="892"
          y="64"
          width="248"
          height="204"
          rx="6"
          fill="var(--bg-elevated)"
          stroke="var(--accent-violet)"
          strokeWidth="1.5"
        />
        <rect
          x="904"
          y="75"
          width="156"
          height="22"
          rx="4"
          fill="var(--accent-violet-soft)"
          stroke="var(--accent-violet)"
          strokeWidth="1"
        />
        <text
          x="982"
          y="90"
          textAnchor="middle"
          fill="var(--accent-violet-strong)"
          fontSize="10.5"
          fontWeight="700"
        >
          CH. 14 RESOLUTIONS
        </text>

        <rect
          x="904"
          y="105"
          width="224"
          height="28"
          rx="4"
          fill="var(--bg-inset)"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />
        <text
          x="1016"
          y="123"
          textAnchor="middle"
          fill="var(--text-primary)"
          fontSize="10.5"
          fontWeight="700"
        >
          +2 / Odd Job · Ch. 10 Wake +1
        </text>

        <rect
          x="904"
          y="141"
          width="224"
          height="34"
          rx="4"
          fill="var(--bg-inset)"
          stroke="var(--accent-mako)"
          strokeWidth="1.25"
        />
        <text x="914" y="156" fill="var(--accent-mako-strong)" fontSize="10.5" fontWeight="700">
          Tifa
        </text>
        <text x="946" y="156" fill="var(--text-primary)" fontSize="10">
          ≥ 6 pts (3–6 Ch. 3 jobs) &amp; highest
        </text>
        <text x="914" y="169" fill="var(--text-muted)" fontSize="9.5">
          Ch. 10 wake Tifa breaks a tie
        </text>

        <rect
          x="904"
          y="181"
          width="224"
          height="34"
          rx="4"
          fill="var(--bg-inset)"
          stroke="var(--accent-crimson)"
          strokeWidth="1.25"
        />
        <text x="914" y="196" fill="var(--accent-crimson-strong)" fontSize="10.5" fontWeight="700">
          Aerith
        </text>
        <text x="954" y="196" fill="var(--text-primary)" fontSize="10">
          ≥ 6 pts (3–6 Ch. 8 jobs) &amp; highest
        </text>
        <text x="914" y="209" fill="var(--text-muted)" fontSize="9.5">
          Ch. 10 wake Aerith breaks a tie
        </text>

        <rect
          x="904"
          y="221"
          width="224"
          height="35"
          rx="4"
          fill="var(--bg-inset)"
          stroke="var(--accent-amber)"
          strokeWidth="1.25"
        />
        <text x="914" y="236" fill="var(--accent-amber-strong)" fontSize="10.5" fontWeight="700">
          Barret
        </text>
        <text x="954" y="236" fill="var(--text-primary)" fontSize="10">
          Both Tifa &amp; Aerith &lt; 6 pts
        </text>
        <text x="914" y="249" fill="var(--text-muted)" fontSize="9.5">
          0–2 jobs each (tiebreak still &lt; 6)
        </text>

        {/* Footer note */}
        <rect
          x="20"
          y="278"
          width="1120"
          height="26"
          rx="4"
          fill="var(--bg-inset)"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />
        <text x="32" y="295" fill="var(--text-secondary)" fontSize="11">
          NOTE: Sam&apos;s coin flip adds +1.5 or +0.5 so the Ch. 9 route score never ties. Finish
          Ch. 3, Ch. 8, Ch. 9, and Ch. 10 completely to lock each branch.
        </text>
      </svg>
    </div>
  );
});
