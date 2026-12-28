// Zero-import text folding & tokenization shared by search.ts and lazy encyclopedia views.
export function foldSearch(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[æǽ]/gi, 'ae')
    .replace(/œ/gi, 'oe')
    .replace(/[‘’]/g, "'")
    .replace(/[‐‑–—]/g, '-')
    .replace(/×/g, 'x')
    .toLowerCase();
}

export function tokenizeQuery(raw: string): string[] {
  const folded = foldSearch(raw.trim().slice(0, 120));
  return folded ? folded.split(/\s+/) : [];
}
