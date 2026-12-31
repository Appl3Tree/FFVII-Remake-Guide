import { ALL_SCOPES } from '../../lib/storage';
import type { GuideScopeTag } from '../../types/guide';

export interface ScopeOption {
  id: GuideScopeTag;
  label: string;
  shortLabel: string;
}

export const SCOPE_OPTIONS: readonly ScopeOption[] = [
  { id: 'base-story', label: 'Base Story (Ch. 1–18)', shortLabel: 'Base Story' },
  { id: 'intermission', label: 'Episode INTERmission', shortLabel: 'INTERmission' },
  { id: 'chapter-missable', label: 'Chapter Missables', shortLabel: 'Missables' },
  { id: 'hard-mode', label: 'Hard Mode & Manuscripts', shortLabel: 'Hard Mode' },
  { id: 'branch-choice', label: 'Story Choices', shortLabel: 'Choices' },
  { id: 'sim-superboss', label: 'Battle Challenges', shortLabel: 'Challenges' },
];

export function matchesScope(
  tags: readonly GuideScopeTag[],
  activeScopes: readonly GuideScopeTag[],
): boolean {
  if (activeScopes.length >= ALL_SCOPES.length) return true;
  if (tags.length === 0) return true;
  return tags.some((tag) => activeScopes.includes(tag));
}
