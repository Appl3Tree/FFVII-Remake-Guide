export function normalizeAuthDomain(raw: string): string {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return '';
  if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(trimmed)) {
    return '';
  }
  return trimmed;
}

export function firebaseAuthOrigin(raw: string): string {
  const domain = normalizeAuthDomain(raw);
  return domain ? `https://${domain}` : '';
}
