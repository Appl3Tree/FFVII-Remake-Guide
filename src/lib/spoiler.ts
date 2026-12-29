import type { BossLoadoutGuide } from '../types/guide';

// Final Fantasy VII Remake Intergrade spoiler redaction rules.
// Protects late-game fate entities, Chapter 17–18 boss reveals, post-credits mystery
// reveals, Top Secrets superboss names, and Episode INTERmission boss/companion outcomes
// when spoilerSafe === true, while NEVER redacting early companions, Sector names,
// Chadley, Odd Jobs, Dress/Resolution rules, Eligor Steal warnings, or Hard Mode rules.
const SPOILER_REPLACEMENTS: readonly [RegExp, string][] = [
  [/\bWhisper\s+Harbinger['’]s\b/gi, "Late-Game Fate Entity's"],
  [/\bWhisper\s+Harbinger\b/gi, 'Late-Game Fate Entity'],
  [/\bHarbinger\b/gi, 'Late-Game Fate Entity'],
  [/\bWhisper\s+(?:Bahamut|Rubrum|Viridi|Croceo)['’]s\b/gi, "Fate Sub-Entity's"],
  [/\bWhisper\s+(?:Bahamut|Rubrum|Viridi|Croceo)\b/gi, 'Fate Sub-Entity'],
  [/\b(?:Rubrum|Viridi|Croceo)\b/gi, 'Fate Sub-Entity'],
  [/\bWhispers\b/gi, 'Mysterious Entities'],
  [/\bSephiroth['’]s\b/gi, "Chapter 18 Final Boss's"],
  [/\bSephiroth\b/gi, 'Chapter 18 Final Boss'],
  [/\bZack\s+Fair['’]s\b/gi, "Post-Credits Mystery Character's"],
  [/\bZack\s+Fair\b/gi, 'Post-Credits Mystery Character'],
  [/\bZack['’]s\b/gi, "Post-Credits Mystery Character's"],
  [/\bZack\b/gi, 'Post-Credits Mystery Character'],
  [/\bJenova\s+Dreamweaver['’]s\b/gi, "Ch. 17 Experimental Entity's"],
  [/\bJenova\s+Dreamweaver\b/gi, 'Ch. 17 Experimental Entity'],
  [/\bRufus\s+Shinra['’]s\b/gi, "Ch. 17 Executive Duelist's"],
  [/\bRufus\s+Shinra\b/gi, 'Ch. 17 Executive Duelist'],
  [/\bRufus['’]s\b/gi, "Ch. 17 Executive Duelist's"],
  [/\bRufus\b/gi, 'Ch. 17 Executive Duelist'],
  [/\bDarkstar['’]s\b/gi, "Ch. 17 Executive's Guard Hound's"],
  [/\bDarkstar\b/gi, "Ch. 17 Executive's Guard Hound"],
  [/\bCorrupter\s+of\s+the\s+Immaculate\b/gi, 'Secret Intergrade VR Superboss Trophy'],
  [/\bImmaculate\s+End\b/gi, 'Superboss Ultimate Wipe'],
  [/\bWeiss\s+the\s+Immaculate['’]s\b/gi, "Post-INTERmission Simulator Superboss's"],
  [/\bWeiss\s+the\s+Immaculate\b/gi, 'Post-INTERmission Simulator Superboss'],
  [/(?:\bThe\s+)?\bImmaculate\s+One['’]s\b/gi, "Post-INTERmission Simulator Superboss's"],
  [/(?:\bThe\s+)?\bImmaculate\s+One\b/gi, 'Post-INTERmission Simulator Superboss'],
  [/\bWeiss['’]s\b/gi, "Post-INTERmission Simulator Superboss's"],
  [/\bWeiss\b/gi, 'Post-INTERmission Simulator Superboss'],
  [/(?:\bThe\s+)?\bCrimson\s+Mare['’]s\b/gi, "INTERmission Ch. 2 Mech Boss's"],
  [/(?:\bThe\s+)?\bCrimson\s+Mare\b/gi, 'INTERmission Ch. 2 Mech Boss'],
  [/\b(?:the\s+)?Mare\b/gi, 'the Mech Boss'],
  [/\bScarlet\b(?!['’]s\s+Theme)/gi, 'INTERmission Ch. 2 Antagonist'],
  [/\bAzul\s+Stance\b/gi, 'Phase 2 Gun Stance'],
  [/\bRosso\s+Stance\b/gi, 'Phase 3 Twinblade Stance'],
  [/\b(?:Azul|Rosso)\b/gi, 'Phase Stance'],
  [/\bNero['’]s\b/gi, "INTERmission Final Boss's"],
  [/\bNero\b/gi, 'INTERmission Final Boss'],
  [/\bSonon['’]s\s+(?:fate|death)\b/gi, "Companion's INTERmission Outcome"],
  [/\bEdge\s+of\s+Creation\b/gi, 'Final Story Arena'],
  [/\bSingularity\b/gi, 'Ch. 18 Finale Zone'],
  [/(?:\bChapter\s+18\s*[:—–-]\s*)?\bDestiny['’]s\s+Crossroads\b/gi, 'Chapter 18: Final Chapter'],
  [
    /(?:\bThe\s+)?\bPride\s+and\s+Joy\s+Mk\.?\s*0\.5['’]s\b/gi,
    "INTERmission Top Secrets Superboss's",
  ],
  [/(?:\bThe\s+)?\bPride\s+and\s+Joy\s+Mk\.?\s*0\.5\b/gi, 'INTERmission Top Secrets Superboss'],
  [
    /(?:\bThe\s+)?\bPride\s+and\s+Joy\s+Prototype['’]s\b/gi,
    "Top Secrets Final Superboss's",
  ],
  [/(?:\bThe\s+)?\bPride\s+and\s+Joy\s+Prototype\b/gi, 'Top Secrets Final Superboss'],
  [/(?:\bThe\s+)?\bPride\s+and\s+Joy['’]s\b/gi, "Top Secrets Final Superboss's"],
  [/(?:\bThe\s+)?\bPride\s+and\s+Joy\b/gi, 'Top Secrets Final Superboss'],
];

export function redactSpoilers(text: string, spoilerSafe: boolean): string {
  if (!spoilerSafe) return text;
  let out = text;
  for (const [pattern, replacement] of SPOILER_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

export function cleanSpoilerText(text: string, spoilerSafe: boolean): string {
  return redactSpoilers(text, spoilerSafe);
}

export function safeTitle(
  realTitle: string,
  spoilerSafeTitle: string | undefined,
  spoilerSafe: boolean,
): string {
  if (!spoilerSafe) return realTitle;
  return spoilerSafeTitle ? redactSpoilers(spoilerSafeTitle, true) : redactSpoilers(realTitle, true);
}

export function formatLoadoutSearchText(loadout: BossLoadoutGuide, spoilerSafe: boolean): string {
  const safeBossName = safeTitle(loadout.bossName, loadout.spoilerSafeBossName, spoilerSafe);
  const details = [
    loadout.contextLabel,
    ...loadout.partyEquipment.map(
      (m) => `${m.character} ${m.weapon} ${m.armor} ${m.accessory} ${m.materia}`,
    ),
    ...loadout.tacticalLoop,
    loadout.note ?? '',
  ].join(' ');
  return `${safeBossName} ${cleanSpoilerText(details, spoilerSafe)}`;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function scrollElementIntoView(el: HTMLElement | null): void {
  if (!el) return;
  el.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  });
  if (!el.hasAttribute('tabindex')) {
    el.setAttribute('tabindex', '-1');
  }
  el.focus({ preventScroll: true });
}

export function scrollAndFocusElement(id: string): void {
  if (typeof document === 'undefined' || !id) return;
  scrollElementIntoView(document.getElementById(id));
}
