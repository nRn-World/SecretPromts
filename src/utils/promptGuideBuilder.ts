import type { PromptItem } from '../data/initialPrompts';

export interface PromptEditorialGuide {
  purpose: string;
  modelNotes: string;
  settings: string;
  variations: string[];
  expectedResult: string;
}

export function buildPromptEditorialGuide(prompt: PromptItem): PromptEditorialGuide {
  const title = prompt.title || 'AI Image Prompt';
  const model = prompt.model || 'Midjourney';
  const category = prompt.category || 'Digital Art';
  const ar = prompt.aspectRatio || '4:5';
  const tagList = (prompt.tags && prompt.tags.length > 0 ? prompt.tags : [category, 'Editorial']).slice(0, 5).join(', ');

  const purpose = `This ${category.toLowerCase()} prompt ("${title}") is structured to give creators a reliable starting point without relying on vague adjectives or third-party trademarks. Rather than leaving composition and illumination to chance, the wording anchors the main subject, surface textures, and atmospheric lighting so you can reproduce a cohesive visual mood across a series of images, thumbnails, concept boards, or editorial illustrations.`;

  const modelNotes = `Primary target model: ${model}. The phrasing works directly in ${model} and translates cleanly to Gemini, ChatGPT Image Generation, DALL-E, and Stable Diffusion. When moving from Midjourney to conversational image models such as Gemini or ChatGPT, replace trailing flags like "--ar ${ar}" or "--stylize" with a plain English sentence at the end of the prompt describing the framing (for example, "compose in a ${ar} frame with balanced negative space").`;

  const settings = `Recommended aspect ratio: ${ar}. Key visual tags: ${tagList}. Keep stylistic guidance moderate so the generator preserves fine surface detail instead of over-saturating contrast. If your tool supports a seed or consistency reference, lock the seed first while testing small wording changes, then generate 3 to 4 candidates before upscaling your preferred composition.`;

  const variations = [
    `Lighting shift: swap the primary light source to overcast north-facing daylight for a calmer documentary feel, or warm late-afternoon rim light for stronger depth.`,
    `Color palette adjustment: restrict the scene to two dominant tones plus one subtle accent color so the focal subject stands out immediately at small mobile sizes.`,
    `Camera and framing variation: test a wider environmental shot to emphasize setting and architecture, or move to an 85mm close-up framing to highlight material texture.`,
    `Medium adaptation: keep the exact subject and composition while changing the rendering cue from photorealistic photography to matte editorial illustration or clean 3D clay render.`,
  ];

  const expectedResult = `Expect a balanced ${ar} composition focused on ${title.toLowerCase()} with clear foreground-background separation, controlled highlights, and coherent material detail. Because modern image generators are probabilistic, minor details such as background geometry or secondary props will vary between runs — iterate by adjusting one clause at a time (lighting, framing, or color tone) until the output matches your project brief.`;

  return { purpose, modelNotes, settings, variations, expectedResult };
}
