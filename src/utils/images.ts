import type { PromptItem } from '../data/initialPrompts';

/**
 * Safely returns a deduplicated, non-empty list of image URLs for a prompt.
 * Fixes the bug where `prompt.images` is an empty array `[]` and `prompt.images ?? [prompt.imageUrl]`
 * returned `[]` instead of falling back to `prompt.imageUrl`.
 */
export function getPromptImages(prompt: Pick<PromptItem, 'images' | 'imageUrl'>): string[] {
  const fromArray = Array.isArray(prompt.images)
    ? prompt.images.filter((url): url is string => typeof url === 'string' && url.trim().length > 0)
    : [];

  if (fromArray.length > 0) {
    return Array.from(new Set(fromArray));
  }

  if (typeof prompt.imageUrl === 'string' && prompt.imageUrl.trim().length > 0) {
    return [prompt.imageUrl.trim()];
  }

  return [];
}
