export interface CategoryMeta {
  /** Internal key stored in Firestore (preserved for backwards compatibility) */
  key: string;
  /** Clean English URL slug, e.g. 'portraits' -> /portraits */
  slug: string;
  /** English display name */
  enName: string;
  /** Swedish display name */
  svName: string;
  /** SEO title for category landing page */
  seoTitle: string;
  /** SEO description for category landing page */
  seoDescription: string;
}

export const SITE_ORIGIN = 'https://nrnworld.one';
export const SITE_BASE_PATH = '/SecretPromts';
export const SITE_URL = `${SITE_ORIGIN}${SITE_BASE_PATH}`;
export const OWNER_EMAIL = 'bynrnworld@gmail.com';
export const SITE_NAME = 'SecretPrompts';

export const CANONICAL_CATEGORIES: readonly CategoryMeta[] = [
  {
    key: 'Porträtt',
    slug: 'portraits',
    enName: 'Portraits',
    svName: 'Porträtt',
    seoTitle: 'AI Portrait Prompts — Realistic, Editorial & Cinematic | SecretPrompts',
    seoDescription: 'Browse tested AI portrait prompts with reference images for Midjourney, ChatGPT, Gemini & DALL-E. Copy any portrait prompt with one click.',
  },
  {
    key: 'Fantasy & Sci-Fi',
    slug: 'fantasy',
    enName: 'Fantasy & Sci-Fi',
    svName: 'Fantasy & Sci-Fi',
    seoTitle: 'AI Fantasy & Sci-Fi Prompts — Worlds, Magic & Cyberpunk | SecretPrompts',
    seoDescription: 'Explore curated Fantasy & Sci-Fi AI image prompts with visual examples. Copy tested Midjourney, DALL-E & Gemini prompts in one click.',
  },
  {
    key: 'Landskap & Natur',
    slug: 'landscapes',
    enName: 'Landscapes & Nature',
    svName: 'Landskap & Natur',
    seoTitle: 'AI Landscape & Nature Prompts — Epic Scenery & Photography | SecretPrompts',
    seoDescription: 'Discover breathtaking landscape and nature AI prompts with reference results. Ready to copy for Midjourney, Stable Diffusion & Gemini.',
  },
  {
    key: 'Arkitektur',
    slug: 'architecture',
    enName: 'Architecture',
    svName: 'Arkitektur',
    seoTitle: 'AI Architecture & Interior Design Prompts | SecretPrompts',
    seoDescription: 'Copy realistic architectural visualization and luxury interior AI prompts with reference images for Midjourney and DALL-E.',
  },
  {
    key: 'Logotyper & Ikoner',
    slug: 'logos',
    enName: 'Logos & Icons',
    svName: 'Logotyper & Ikoner',
    seoTitle: 'AI Logo & Icon Design Prompts — Vector & Branding | SecretPrompts',
    seoDescription: 'Clean vector logo, branding and app icon AI prompts with visual previews. Copy tested prompts for Ideogram, Midjourney & ChatGPT.',
  },
  {
    key: 'Webb & UI',
    slug: 'web-ui',
    enName: 'Web & UI',
    svName: 'Webb & UI',
    seoTitle: 'AI Web Design & UI/UX Dashboard Prompts | SecretPrompts',
    seoDescription: 'Modern SaaS dashboards, landing pages and UI design AI prompts with reference images. One-click copy for designers and developers.',
  },
  {
    key: '3D & Anime',
    slug: '3d-anime',
    enName: '3D & Anime',
    svName: '3D & Anime',
    seoTitle: 'AI 3D Render & Anime Prompts — Pixar, Octane & Stylized | SecretPrompts',
    seoDescription: 'Curated 3D character render and anime AI prompts with reference images. Copy ready-to-use prompts for Midjourney, Gemini & Nano Banana.',
  },
  {
    key: 'Sport',
    slug: 'sports',
    enName: 'Sports',
    svName: 'Sport',
    seoTitle: 'AI Sports & Action Photography Prompts | SecretPrompts',
    seoDescription: 'Dynamic sports, motorsport and athletic photography AI prompts with visual examples. One-click copy for ChatGPT, Midjourney & Gemini.',
  },
  {
    key: 'Digital Art',
    slug: 'digital-art',
    enName: 'Digital Art',
    svName: 'Digital Art',
    seoTitle: 'AI Digital Art Prompts — Neon, Posters & Creative Visuals | SecretPrompts',
    seoDescription: 'Eye-catching digital art, social media poster and creative concept AI prompts with reference results.',
  },
  {
    key: 'Illustration',
    slug: 'illustration',
    enName: 'Illustration',
    svName: 'Illustration',
    seoTitle: 'AI Illustration Prompts — Editorial, Storybook & Vector | SecretPrompts',
    seoDescription: 'Browse illustrated AI art prompts with reference images. Copy tested prompts for editorial art, posters and books.',
  },
  {
    key: 'Konceptkonst',
    slug: 'concept-art',
    enName: 'Concept Art',
    svName: 'Konceptkonst',
    seoTitle: 'AI Concept Art Prompts — Games, Film & Visual Storytelling | SecretPrompts',
    seoDescription: 'Cinematic concept art AI prompts for games, film scenes and creative direction. Copy with one click.',
  },
  {
    key: 'Mat & Dryck',
    slug: 'food-drink',
    enName: 'Food & Drink',
    svName: 'Mat & Dryck',
    seoTitle: 'AI Food & Drink Photography Prompts | SecretPrompts',
    seoDescription: 'Studio-quality food photography and commercial beverage AI prompts with reference images.',
  },
  {
    key: 'Mode & Kläder',
    slug: 'fashion',
    enName: 'Fashion & Apparel',
    svName: 'Mode & Kläder',
    seoTitle: 'AI Fashion & Editorial Styling Prompts | SecretPrompts',
    seoDescription: 'High-fashion editorial, streetwear and apparel photography AI prompts ready to copy with one click.',
  },
  {
    key: 'Produktdesign',
    slug: 'product-design',
    enName: 'Product Design',
    svName: 'Produktdesign',
    seoTitle: 'AI Product Design & Commercial Photography Prompts | SecretPrompts',
    seoDescription: 'Sleek industrial product design, packaging and commercial studio AI prompts with visual examples.',
  },
  {
    key: 'Abstrakt',
    slug: 'abstract',
    enName: 'Abstract',
    svName: 'Abstrakt',
    seoTitle: 'AI Abstract Art & Wallpaper Prompts | SecretPrompts',
    seoDescription: 'Modern abstract textures, 3D glass shapes and luxury wallpaper AI prompts with reference previews.',
  },
  {
    key: 'Cyberpunk',
    slug: 'cyberpunk',
    enName: 'Cyberpunk',
    svName: 'Cyberpunk',
    seoTitle: 'AI Cyberpunk & Futuristic Neon Prompts | SecretPrompts',
    seoDescription: 'Futuristic neon-lit cyberpunk cityscapes, characters and sci-fi AI prompts ready to copy.',
  },
  {
    key: 'Steampunk',
    slug: 'steampunk',
    enName: 'Steampunk',
    svName: 'Steampunk',
    seoTitle: 'AI Steampunk Art & Victorian Sci-Fi Prompts | SecretPrompts',
    seoDescription: 'Intricate brass, clockwork and Victorian steampunk AI prompts with reference images.',
  },
] as const;

export const CANONICAL_CATEGORY_KEYS: readonly string[] = [
  'Alla',
  ...CANONICAL_CATEGORIES.map((c) => c.key),
];

export const CANONICAL_TAGS: readonly string[] = [
  'Cinematic',
  'Photorealistic',
  'Editorial',
  'Studio Lighting',
  'Portrait',
  'Fashion',
  'Cyberpunk',
  'Neon',
  'Fantasy',
  'Sci-Fi',
  'Minimalism',
  'Luxury',
  '3D Render',
  'Anime',
  'Vector',
  'Logo',
  'Branding',
  'UI/UX',
  'Architecture',
  'Interior',
  'Nature',
  'Street',
  'Retro',
  'Sports',
  'Food',
  'Product',
  'Abstract',
  'Concept Art',
  'Poster',
  'Social Media',
] as const;

export const CANONICAL_MODELS: readonly string[] = [
  'Midjourney',
  'DALL-E',
  'Stable Diffusion',
  'Leonardo AI',
  'Ideogram',
  'Kling AI',
  'Gemini',
  'ChatGPT',
  'Qwen',
  'Nano Banana',
] as const;

export function getCategoryByKey(key: string): CategoryMeta | undefined {
  return CANONICAL_CATEGORIES.find((c) => c.key.toLowerCase() === key.toLowerCase());
}

export function getCategoryBySlug(slug: string): CategoryMeta | undefined {
  const clean = slug.replace(/^\/+|\/+$/g, '').toLowerCase();
  return CANONICAL_CATEGORIES.find((c) => c.slug === clean);
}

export function getCategorySlug(key: string): string | undefined {
  return getCategoryByKey(key)?.slug;
}
