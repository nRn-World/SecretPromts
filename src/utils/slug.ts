import type { PromptItem } from '../data/initialPrompts';

/**
 * Converts any title into a clean, URL-safe, SEO-friendly slug.
 * Example: "Retrato editorial masculino premium" -> "retrato-editorial-masculino-premium"
 */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'prompt';
}

/**
 * Returns a deterministic, unique slug for a prompt.
 * Prefers prompt.slug if stored; otherwise generates from prompt.title.
 * If another prompt shares the exact same base slug, appends a short ID suffix.
 */
export function getPromptSlug(prompt: PromptItem, allPrompts?: PromptItem[]): string {
  const base = prompt.slug ? slugify(prompt.slug) : slugify(prompt.title || prompt.id);
  if (!allPrompts || allPrompts.length === 0) return base;

  const sameBase = allPrompts.filter((p) => {
    const pBase = p.slug ? slugify(p.slug) : slugify(p.title || p.id);
    return pBase === base;
  });

  if (sameBase.length <= 1) return base;

  // Keep the earliest/first prompt clean; suffix subsequent duplicates with short id
  const sorted = [...sameBase].sort((a, b) => a.id.localeCompare(b.id));
  if (sorted[0]?.id === prompt.id) return base;
  const suffix = prompt.id.slice(0, 6).toLowerCase().replace(/[^a-z0-9]/g, '');
  return `${base}-${suffix || '2'}`;
}

/**
 * Finds a prompt matching a URL slug (supports exact slug match, base slug match, or direct ID fallback).
 */
export function findPromptBySlug(slug: string, prompts: PromptItem[]): PromptItem | undefined {
  const target = slugify(decodeURIComponent(slug));
  if (!target) return undefined;

  // 1. Exact unique slug match
  const exact = prompts.find((p) => getPromptSlug(p, prompts) === target);
  if (exact) return exact;

  // 2. Fallback: direct id match
  const byId = prompts.find((p) => p.id.toLowerCase() === slug.toLowerCase());
  if (byId) return byId;

  // 3. Fallback: base title slug match
  return prompts.find((p) => slugify(p.title) === target);
}
