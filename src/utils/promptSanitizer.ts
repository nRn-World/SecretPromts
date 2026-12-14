import type { PromptItem } from '../data/initialPrompts';

const SPELLING_FIXES: ReadonlyArray<[RegExp, string]> = [
  [/\bNitendo\b/gi, 'retro handheld console'],
  [/\bNintendo\b/gi, 'retro handheld console'],
  [/\bSational\b/gi, 'Sensational'],
  [/\bGreenary\b/gi, 'Greenery'],
  [/\bPhotorealitic\b/gi, 'Photorealistic'],
  [/\bCinemtic\b/gi, 'Cinematic'],
  [/\bPixar[- ]?stil\b/gi, 'Stylized 3D Animation'],
  [/\bPixar[- ]?style\b/gi, 'Stylized 3D Animation'],
  [/\bPixar animation studio style\b/gi, 'stylized feature-film 3D character animation look'],
  [/\bPixar\b/gi, 'Stylized 3D'],
];

const BRAND_OR_CELEB_PATTERNS: readonly RegExp[] = [
  /\b(disney|marvel|dc comics|warner bros|ghibli|dreamworks|netflix)\b/i,
  /\b(batman|superman|spider[- ]?man|iron[- ]?man|joker|darth vader|yoda|harry potter|hermione|pikachu|pokemon|mario|luigi|zelda|sonic|naruto|goku|luffy|barbie|mickey mouse|elsa|shrek|deadpool|wolverine)\b/i,
  /\b(elon musk|taylor swift|cristiano ronaldo|lionel messi|beyonce|rihanna|keanu reeves|scarlett johansson|leonardo dicaprio|brad pitt|tom cruise|angelina jolie|trump|obama|biden)\b/i,
  /\b(nike|adidas|gucci|louis vuitton|prada|chanel|rolex|ferrari|lamborghini|porsche|bugatti|tesla|apple|iphone|macbook|coca[- ]?cola|pepsi|starbucks|mcdonald'?s|lego|ikea|playstation|xbox)\b/i,
];

export function fixPromptSpelling(text: string): string {
  let out = text || '';
  for (const [pattern, replacement] of SPELLING_FIXES) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

export function containsBrandOrCelebrity(prompt: Pick<PromptItem, 'title' | 'description' | 'promptText' | 'tags'>): boolean {
  const combined = [
    prompt.title,
    prompt.description,
    prompt.promptText,
    ...(prompt.tags || []),
  ].join(' ');
  return BRAND_OR_CELEB_PATTERNS.some((re) => re.test(combined));
}

export function sanitizePromptItem(prompt: PromptItem): PromptItem {
  return {
    ...prompt,
    title: fixPromptSpelling(prompt.title),
    description: fixPromptSpelling(prompt.description),
    promptText: fixPromptSpelling(prompt.promptText),
    tags: (prompt.tags || [])
      .map((tag) => fixPromptSpelling(tag))
      .filter((tag) => !BRAND_OR_CELEB_PATTERNS.some((re) => re.test(tag))),
  };
}

export function filterAndSanitizePrompts(prompts: PromptItem[]): PromptItem[] {
  const seenIds = new Set<string>();
  const cleaned: PromptItem[] = [];
  for (const raw of prompts) {
    if (!raw || !raw.id || seenIds.has(raw.id)) continue;
    const item = sanitizePromptItem(raw);
    if (containsBrandOrCelebrity(item)) continue;
    seenIds.add(item.id);
    cleaned.push(item);
  }
  return cleaned;
}
