import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SITE_URL = 'https://nrnworld.one/SecretPrompts';
const FIRESTORE_URL =
  'https://firestore.googleapis.com/v1/projects/secretpromts/databases/(default)/documents/prompts';

const CATEGORIES = [
  { key: 'Porträtt', slug: 'portraits', title: 'AI Portrait Prompts — Realistic & Editorial | SecretPrompts', desc: 'Original AI portrait prompts with settings, variations, and expected outputs.' },
  { key: 'Fantasy & Sci-Fi', slug: 'fantasy', title: 'AI Fantasy & Sci-Fi Prompts | SecretPrompts', desc: 'Original Fantasy & Sci-Fi AI image prompts with visual examples and settings.' },
  { key: 'Landskap & Natur', slug: 'landscapes', title: 'AI Landscape & Nature Prompts | SecretPrompts', desc: 'Original landscape and nature AI prompts with lighting and framing guidance.' },
  { key: 'Arkitektur', slug: 'architecture', title: 'AI Architecture & Interior Prompts | SecretPrompts', desc: 'Architectural visualization and interior design AI prompts with parameters.' },
  { key: 'Logotyper & Ikoner', slug: 'logos', title: 'AI Logo & Icon Design Prompts | SecretPrompts', desc: 'Vector logo and app icon AI prompts with structure and variation notes.' },
  { key: 'Webb & UI', slug: 'web-ui', title: 'AI Web Design & UI/UX Prompts | SecretPrompts', desc: 'Modern dashboard and landing page UI prompts with expected output notes.' },
  { key: '3D & Anime', slug: '3d-anime', title: 'AI Stylized 3D & Anime Prompts | SecretPrompts', desc: 'Original stylized 3D character render and anime AI prompts with settings.' },
  { key: 'Sport', slug: 'sports', title: 'AI Sports & Action Photography Prompts | SecretPrompts', desc: 'Dynamic sports and athletic photography AI prompts with framing settings.' },
  { key: 'Digital Art', slug: 'digital-art', title: 'AI Digital Art Prompts | SecretPrompts', desc: 'Original digital art, poster, and creative concept AI prompts.' },
  { key: 'Illustration', slug: 'illustration', title: 'AI Illustration Prompts | SecretPrompts', desc: 'Illustrated AI art prompts with lighting and color palette guidance.' },
  { key: 'Konceptkonst', slug: 'concept-art', title: 'AI Concept Art Prompts | SecretPrompts', desc: 'Cinematic concept art AI prompts for worlds and visual storytelling.' },
  { key: 'Mat & Dryck', slug: 'food-drink', title: 'AI Food & Drink Photography Prompts | SecretPrompts', desc: 'Studio food and beverage photography AI prompts with lighting setups.' },
  { key: 'Mode & Kläder', slug: 'fashion', title: 'AI Fashion & Editorial Styling Prompts | SecretPrompts', desc: 'Editorial fashion and apparel photography AI prompts.' },
  { key: 'Produktdesign', slug: 'product-design', title: 'AI Product Design Photography Prompts | SecretPrompts', desc: 'Industrial product design and commercial studio AI prompts.' },
  { key: 'Abstrakt', slug: 'abstract', title: 'AI Abstract Art & Wallpaper Prompts | SecretPrompts', desc: 'Abstract textures, 3D glass shapes, and wallpaper AI prompts.' },
  { key: 'Cyberpunk', slug: 'cyberpunk', title: 'AI Cyberpunk & Futuristic Neon Prompts | SecretPrompts', desc: 'Futuristic neon-lit cyberpunk cityscapes and sci-fi AI prompts.' },
  { key: 'Steampunk', slug: 'steampunk', title: 'AI Steampunk Art Prompts | SecretPrompts', desc: 'Brass, clockwork, and Victorian steampunk AI prompts.' },
];

const LEGAL_PAGES = [
  {
    slug: 'terms',
    title: 'Terms of Use | SecretPrompts – nRnWorld',
    desc: 'Terms of Use for SecretPrompts AI image prompt library operated by nRnWorld.',
    body: `<h1>Terms of Use — SecretPrompts</h1><p>SecretPrompts is an editorial AI image prompt library maintained by nRnWorld. Use all prompts lawfully and in accordance with the terms of your chosen AI image generator. Do not submit trademarked, celebrity-impersonating, or infringing content. See also the site-wide <a href="https://nrnworld.one/terms/">nRnWorld Terms of Use</a>.</p>`,
  },
  {
    slug: 'privacy',
    title: 'Privacy Policy | SecretPrompts – nRnWorld',
    desc: 'Privacy Policy for SecretPrompts including localStorage, Firebase Auth, and Google AdSense cookies.',
    body: `<h1>Privacy Policy — SecretPrompts</h1><p>SecretPrompts stores UI preferences and favorites locally in your browser. Advertising is served by Google AdSense (ca-pub-2518752253653498) with Google Consent Mode and EEA CMP controls. Read the complete <a href="https://nrnworld.one/privacy/">nRnWorld Privacy Policy</a>.</p>`,
  },
  {
    slug: 'contact',
    title: 'Contact SecretPrompts | nRnWorld',
    desc: 'Contact nRnWorld regarding SecretPrompts, broken links, or editorial inquiries.',
    body: `<h1>Contact SecretPrompts (nRnWorld)</h1><p>Email <a href="mailto:bynrnworld@gmail.com">bynrnworld@gmail.com</a> or use the <a href="https://nrnworld.one/contact/">nRnWorld Contact page</a> for questions, bug reports, or privacy requests.</p>`,
  },
  {
    slug: 'dmca',
    title: 'DMCA & Content Report Policy | SecretPrompts – nRnWorld',
    desc: 'Submit a DMCA takedown or content report to nRnWorld.',
    body: `<h1>DMCA &amp; Content Report Policy</h1><p>nRnWorld responds promptly to valid copyright or trademark notices. Email <a href="mailto:bynrnworld@gmail.com">bynrnworld@gmail.com</a> with the exact SecretPrompts URL, a description of the work, and your contact details.</p>`,
  },
];

const SPELLING_FIXES = [
  [/\bNitendo\b/gi, 'retro handheld console'],
  [/\bNintendo\b/gi, 'retro handheld console'],
  [/\bSational\b/gi, 'Sensational'],
  [/\bGreenary\b/gi, 'Greenery'],
  [/\bPixar[- ]?stil\b/gi, 'Stylized 3D Animation'],
  [/\bPixar[- ]?style\b/gi, 'Stylized 3D Animation'],
  [/\bPixar\b/gi, 'Stylized 3D'],
];

const BRAND_OR_CELEB = [
  /\b(disney|marvel|dc comics|warner bros|ghibli|dreamworks|netflix)\b/i,
  /\b(batman|superman|spider[- ]?man|iron[- ]?man|joker|darth vader|yoda|harry potter|hermione|pikachu|pokemon|mario|luigi|zelda|sonic|naruto|goku|luffy|barbie|mickey mouse|elsa|shrek|deadpool|wolverine)\b/i,
  /\b(elon musk|taylor swift|cristiano ronaldo|lionel messi|beyonce|rihanna|keanu reeves|scarlett johansson|leonardo dicaprio|brad pitt|tom cruise|angelina jolie|trump|obama|biden)\b/i,
  /\b(nike|adidas|gucci|louis vuitton|prada|chanel|rolex|ferrari|lamborghini|porsche|bugatti|tesla|apple|iphone|macbook|coca[- ]?cola|pepsi|starbucks|mcdonald'?s|lego|ikea|playstation|xbox)\b/i,
];

function fixSpelling(s) {
  let out = String(s || '');
  for (const [re, rep] of SPELLING_FIXES) out = out.replace(re, rep);
  return out;
}

function isBrandOrCeleb(p) {
  const blob = `${p.title} ${p.description} ${p.promptText || ''} ${(p.tags || []).join(' ')}`;
  return BRAND_OR_CELEB.some((re) => re.test(blob));
}

function slugify(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'prompt';
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function injectMeta(template, { title, desc, url, ogImage, ogType = 'website', robots = 'index, follow, max-image-preview:large', staticBody = '' }) {
  let out = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${escapeHtml(desc.slice(0, 160))}" />`)
    .replace(/<link\s+rel="canonical"[\s\S]*?\/>/, `<link rel="canonical" href="${escapeHtml(url)}" />`)
    .replace(/<meta\s+name="robots"[\s\S]*?\/>/, `<meta name="robots" content="${robots}" />`)
    .replace(/<meta\s+property="og:type"[\s\S]*?\/>/, `<meta property="og:type" content="${ogType}" />`)
    .replace(/<meta\s+property="og:title"[\s\S]*?\/>/, `<meta property="og:title" content="${escapeHtml(title)}" />`)
    .replace(/<meta\s+property="og:description"[\s\S]*?\/>/, `<meta property="og:description" content="${escapeHtml(desc.slice(0, 160))}" />`)
    .replace(/<meta\s+property="og:url"[\s\S]*?\/>/, `<meta property="og:url" content="${escapeHtml(url)}" />`)
    .replace(/<meta\s+property="og:image"[\s\S]*?\/>/, `<meta property="og:image" content="${escapeHtml(ogImage)}" />`);

  if (staticBody) {
    out = out.replace(
      /<div id="root">[\s\S]*?<\/div>\s*<script/,
      `<div id="root"><main style="max-width:56rem;margin:0 auto;padding:32px 20px;line-height:1.7;">${staticBody}<p style="margin-top:24px;"><a href="${SITE_URL}/" style="color:#60a5fa;">SecretPrompts Home</a> · <a href="https://nrnworld.one/" style="color:#60a5fa;">nRnWorld</a> · <a href="${SITE_URL}/terms/" style="color:#60a5fa;">Terms</a> · <a href="${SITE_URL}/privacy/" style="color:#60a5fa;">Privacy</a> · <a href="${SITE_URL}/contact/" style="color:#60a5fa;">Contact</a> · <a href="${SITE_URL}/dmca/" style="color:#60a5fa;">DMCA</a></p></main></div>\n    <script`
    );
  }
  return out;
}

function buildPromptStaticHtml(p) {
  const ar = p.aspectRatio || '4:5';
  const tags = (p.tags && p.tags.length ? p.tags : [p.category, 'Editorial']).join(', ');
  return `
    <h1>${escapeHtml(p.title)}</h1>
    <p><strong>Category:</strong> ${escapeHtml(p.category)} · <strong>Recommended Model:</strong> ${escapeHtml(p.model)} · <strong>Aspect Ratio:</strong> ${escapeHtml(ar)}</p>
    ${p.description ? `<p>${escapeHtml(p.description)}</p>` : ''}
    ${p.promptText ? `<h2>Prompt Text</h2><pre style="white-space:pre-wrap;background:#111;padding:16px;border-radius:10px;">${escapeHtml(p.promptText)}</pre>` : ''}
    <h2>Purpose &amp; Creative Intent</h2>
    <p>This ${escapeHtml(p.category.toLowerCase())} prompt ("${escapeHtml(p.title)}") is structured to provide a repeatable, brand-free creative starting point. By specifying subject posture, lighting direction, lens feel, and material texture rather than vague buzzwords, it produces cohesive results across concept boards, thumbnails, and editorial visuals.</p>
    <h2>Recommended Model &amp; Settings</h2>
    <p>Tested primarily with ${escapeHtml(p.model)} using aspect ratio ${escapeHtml(ar)} (tags: ${escapeHtml(tags)}). When adapting the prompt for Gemini, ChatGPT, or DALL-E, convert any trailing flags into plain English framing instructions. Generate three to four variations before upscaling your preferred candidate.</p>
    <h2>Practical Variations</h2>
    <ul>
      <li>Shift lighting to overcast north-facing window light for softer shadows, or golden-hour rim light for stronger depth.</li>
      <li>Limit the color palette to two primary tones plus one accent color to keep thumbnails crisp on mobile screens.</li>
      <li>Change framing from a wide environmental shot to an 85mm close-up to emphasize texture and facial or material detail.</li>
    </ul>
    <h2>Expected Result</h2>
    <p>Expect a balanced ${escapeHtml(ar)} composition centered on ${escapeHtml(p.title.toLowerCase())} with clear foreground-background separation and controlled highlights. Because AI generators are non-deterministic, adjust one clause at a time until the output matches your brief.</p>`;
}

function writePage(relDir, html) {
  const targetDir = path.join(DIST, relDir);
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
}

async function fetchAllFirestorePrompts() {
  const docs = [];
  let pageToken = '';
  for (let i = 0; i < 20; i++) {
    const qs = new URLSearchParams({ pageSize: '50' });
    if (pageToken) qs.set('pageToken', pageToken);
    const res = await fetch(`${FIRESTORE_URL}?${qs.toString()}`);
    if (!res.ok) throw new Error(`Firestore HTTP ${res.status}`);
    const data = await res.json();
    if (Array.isArray(data.documents)) docs.push(...data.documents);
    if (!data.nextPageToken) break;
    pageToken = data.nextPageToken;
  }
  return docs
    .map((d) => {
      const id = d.name.split('/').pop();
      const f = d.fields || {};
      const imgArr = (f.images?.arrayValue?.values || []).map((v) => v.stringValue).filter(Boolean);
      const tags = (f.tags?.arrayValue?.values || []).map((v) => fixSpelling(v.stringValue)).filter(Boolean);
      return {
        id,
        slug: f.slug?.stringValue || '',
        title: fixSpelling(f.title?.stringValue || id),
        description: fixSpelling(f.description?.stringValue || ''),
        promptText: fixSpelling(f.promptText?.stringValue || ''),
        model: f.model?.stringValue || 'Midjourney',
        category: f.category?.stringValue || 'Digital Art',
        aspectRatio: f.aspectRatio?.stringValue || '4:5',
        tags,
        createdAt: f.createdAt?.stringValue || new Date().toISOString().slice(0, 10),
        imageUrl: imgArr[0] || f.imageUrl?.stringValue || '',
      };
    })
    .filter((p) => !isBrandOrCeleb(p));
}

function resolveUniqueSlugs(prompts) {
  const byBase = new Map();
  for (const p of prompts) {
    const base = p.slug ? slugify(p.slug) : slugify(p.title || p.id);
    if (!byBase.has(base)) byBase.set(base, []);
    byBase.get(base).push(p);
  }
  const result = [];
  for (const [base, list] of byBase.entries()) {
    list.sort((a, b) => a.id.localeCompare(b.id));
    list.forEach((p, idx) => {
      const slug = idx === 0 ? base : `${base}-${p.id.slice(0, 6).toLowerCase().replace(/[^a-z0-9]/g, '') || idx + 1}`;
      result.push({ ...p, finalSlug: slug });
    });
  }
  return result;
}

async function main() {
  const indexHtmlPath = path.join(DIST, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) throw new Error('dist/index.html not found.');
  const template = fs.readFileSync(indexHtmlPath, 'utf8');

  const ogDir = path.join(DIST, 'og');
  fs.mkdirSync(ogDir, { recursive: true });
  const logoSrc = path.join(ROOT, 'logo', 'SP-no-bg.png');
  if (fs.existsSync(logoSrc)) fs.copyFileSync(logoSrc, path.join(ogDir, 'default.png'));

  const today = new Date().toISOString().slice(0, 10);
  const sitemapUrls = [{ loc: `${SITE_URL}/`, lastmod: today, priority: '1.0' }];

  let prompts = [];
  try {
    prompts = resolveUniqueSlugs(await fetchAllFirestorePrompts());
    console.log(`[SEO] Fetched & sanitized ${prompts.length} brand-free prompts from Firestore.`);
  } catch (err) {
    console.warn(`[SEO] Firestore fetch skipped (${err.message}); continuing with static pages.`);
  }

  // Count prompts per category — categories with < 2 prompts are noindexed and excluded from sitemap
  const categoryCounts = new Map();
  for (const p of prompts) {
    categoryCounts.set(p.category, (categoryCounts.get(p.category) || 0) + 1);
  }

  for (const cat of CATEGORIES) {
    const count = categoryCounts.get(cat.key) || 0;
    const isThin = prompts.length > 0 && count < 2;
    const url = `${SITE_URL}/${cat.slug}/`;
    const html = injectMeta(template, {
      title: cat.title,
      desc: cat.desc,
      url,
      ogImage: `${SITE_URL}/og/default.png`,
      robots: isThin ? 'noindex, follow' : 'index, follow, max-image-preview:large',
      staticBody: `<h1>${escapeHtml(cat.title)}</h1><p>${escapeHtml(cat.desc)}</p>`,
    });
    writePage(cat.slug, html);
    if (!isThin) sitemapUrls.push({ loc: url, lastmod: today, priority: '0.8' });
  }

  for (const page of LEGAL_PAGES) {
    const url = `${SITE_URL}/${page.slug}/`;
    const html = injectMeta(template, {
      title: page.title,
      desc: page.desc,
      url,
      ogImage: `${SITE_URL}/og/default.png`,
      staticBody: page.body,
    });
    writePage(page.slug, html);
    sitemapUrls.push({ loc: url, lastmod: today, priority: '0.4' });
  }

  for (const p of prompts) {
    const url = `${SITE_URL}/prompt/${p.finalSlug}/`;
    const html = injectMeta(template, {
      title: `${p.title} (${p.model} Prompt) | SecretPrompts`,
      desc: p.description || `${p.title} — ${p.category} AI image prompt with settings and variations.`,
      url,
      ogImage: `${SITE_URL}/og/default.png`,
      ogType: 'article',
      staticBody: buildPromptStaticHtml(p),
    });
    writePage(path.join('prompt', p.finalSlug), html);
    sitemapUrls.push({ loc: url, lastmod: p.createdAt.slice(0, 10) || today, priority: '0.7' });
  }

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls
    .map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`)
    .join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemapXml, 'utf8');
  console.log(`[SEO] Generated ${sitemapUrls.length} canonical URLs in SecretPrompts/dist/sitemap.xml`);
}

main().catch((err) => {
  console.error('[SEO] Failed:', err);
  process.exit(1);
});
