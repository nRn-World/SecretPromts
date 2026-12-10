import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SITE_URL = 'https://nrnworld.one/SecretPromts';
const FIRESTORE_URL =
  'https://firestore.googleapis.com/v1/projects/secretpromts/databases/(default)/documents/prompts';

const CATEGORIES = [
  { key: 'Porträtt', slug: 'portraits', title: 'AI Portrait Prompts — Realistic, Editorial & Cinematic | SecretPrompts', desc: 'Browse tested AI portrait prompts with reference images for Midjourney, ChatGPT, Gemini & DALL-E. Copy any prompt with one click.' },
  { key: 'Fantasy & Sci-Fi', slug: 'fantasy', title: 'AI Fantasy & Sci-Fi Prompts | SecretPrompts', desc: 'Explore curated Fantasy & Sci-Fi AI image prompts with visual examples. Copy tested prompts in one click.' },
  { key: 'Landskap & Natur', slug: 'landscapes', title: 'AI Landscape & Nature Prompts | SecretPrompts', desc: 'Discover breathtaking landscape and nature AI prompts with reference results.' },
  { key: 'Arkitektur', slug: 'architecture', title: 'AI Architecture & Interior Design Prompts | SecretPrompts', desc: 'Copy realistic architectural visualization and luxury interior AI prompts with reference images.' },
  { key: 'Logotyper & Ikoner', slug: 'logos', title: 'AI Logo & Icon Design Prompts | SecretPrompts', desc: 'Clean vector logo, branding and app icon AI prompts with visual previews.' },
  { key: 'Webb & UI', slug: 'web-ui', title: 'AI Web Design & UI/UX Prompts | SecretPrompts', desc: 'Modern SaaS dashboards, landing pages and UI design AI prompts with reference images.' },
  { key: '3D & Anime', slug: '3d-anime', title: 'AI 3D Render & Anime Prompts | SecretPrompts', desc: 'Curated 3D character render and anime AI prompts with reference images.' },
  { key: 'Sport', slug: 'sports', title: 'AI Sports & Action Photography Prompts | SecretPrompts', desc: 'Dynamic sports, motorsport and athletic photography AI prompts with visual examples.' },
  { key: 'Digital Art', slug: 'digital-art', title: 'AI Digital Art Prompts | SecretPrompts', desc: 'Eye-catching digital art, poster and creative concept AI prompts with reference results.' },
  { key: 'Illustration', slug: 'illustration', title: 'AI Illustration Prompts | SecretPrompts', desc: 'Browse illustrated AI art prompts with reference images and copy with one click.' },
  { key: 'Konceptkonst', slug: 'concept-art', title: 'AI Concept Art Prompts | SecretPrompts', desc: 'Cinematic concept art AI prompts for games, film scenes and creative direction.' },
  { key: 'Mat & Dryck', slug: 'food-drink', title: 'AI Food & Drink Photography Prompts | SecretPrompts', desc: 'Studio-quality food photography and commercial beverage AI prompts.' },
  { key: 'Mode & Kläder', slug: 'fashion', title: 'AI Fashion & Editorial Styling Prompts | SecretPrompts', desc: 'High-fashion editorial, streetwear and apparel photography AI prompts.' },
  { key: 'Produktdesign', slug: 'product-design', title: 'AI Product Design Photography Prompts | SecretPrompts', desc: 'Sleek industrial product design, packaging and studio AI prompts.' },
  { key: 'Abstrakt', slug: 'abstract', title: 'AI Abstract Art & Wallpaper Prompts | SecretPrompts', desc: 'Modern abstract textures, 3D glass shapes and luxury wallpaper AI prompts.' },
  { key: 'Cyberpunk', slug: 'cyberpunk', title: 'AI Cyberpunk & Futuristic Neon Prompts | SecretPrompts', desc: 'Futuristic neon-lit cyberpunk cityscapes, characters and sci-fi AI prompts.' },
  { key: 'Steampunk', slug: 'steampunk', title: 'AI Steampunk Art Prompts | SecretPrompts', desc: 'Intricate brass, clockwork and Victorian steampunk AI prompts.' },
];

const LEGAL_PAGES = [
  { slug: 'privacy', title: 'Privacy Policy | SecretPrompts', desc: 'Privacy Policy for SecretPrompts AI prompt gallery.' },
  { slug: 'terms', title: 'Terms of Use | SecretPrompts', desc: 'Terms of Use for SecretPrompts AI prompt gallery.' },
  { slug: 'dmca', title: 'Report Content & DMCA Policy | SecretPrompts', desc: 'Report content or submit a DMCA notice directly to the SecretPrompts site owner.' },
  { slug: 'contact', title: 'Contact SecretPrompts | SecretPrompts', desc: 'Contact the SecretPrompts site owner directly.' },
];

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

function injectMeta(template, { title, desc, url, ogImage, ogType = 'website' }) {
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(desc.slice(0, 160));
  const safeUrl = escapeHtml(url);
  const safeImg = escapeHtml(ogImage);
  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${safeDesc}" />`)
    .replace(/<link\s+rel="canonical"[\s\S]*?\/>/, `<link rel="canonical" href="${safeUrl}" />`)
    .replace(/<meta\s+property="og:type"[\s\S]*?\/>/, `<meta property="og:type" content="${ogType}" />`)
    .replace(/<meta\s+property="og:title"[\s\S]*?\/>/, `<meta property="og:title" content="${safeTitle}" />`)
    .replace(/<meta\s+property="og:description"[\s\S]*?\/>/, `<meta property="og:description" content="${safeDesc}" />`)
    .replace(/<meta\s+property="og:url"[\s\S]*?\/>/, `<meta property="og:url" content="${safeUrl}" />`)
    .replace(/<meta\s+property="og:image"[\s\S]*?\/>/, `<meta property="og:image" content="${safeImg}" />`)
    .replace(/<meta\s+name="twitter:title"[\s\S]*?\/>/, `<meta name="twitter:title" content="${safeTitle}" />`)
    .replace(/<meta\s+name="twitter:description"[\s\S]*?\/>/, `<meta name="twitter:description" content="${safeDesc}" />`)
    .replace(/<meta\s+name="twitter:image"[\s\S]*?\/>/, `<meta name="twitter:image" content="${safeImg}" />`);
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
  return docs.map((d) => {
    const id = d.name.split('/').pop();
    const f = d.fields || {};
    const imgArr = (f.images?.arrayValue?.values || []).map((v) => v.stringValue).filter(Boolean);
    return {
      id,
      slug: f.slug?.stringValue || '',
      title: f.title?.stringValue || id,
      description: f.description?.stringValue || '',
      model: f.model?.stringValue || 'AI',
      category: f.category?.stringValue || 'AI Art',
      createdAt: f.createdAt?.stringValue || new Date().toISOString().slice(0, 10),
      imageUrl: imgArr[0] || f.imageUrl?.stringValue || '',
    };
  });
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

function saveOgImage(slug, imageUrl) {
  const defaultOg = `${SITE_URL}/og/default.png`;
  if (!imageUrl) return defaultOg;
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) return imageUrl;
  const match = /^data:image\/(jpeg|jpg|png|webp);base64,(.+)$/i.exec(imageUrl);
  if (!match) return defaultOg;
  const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
  const ogDir = path.join(DIST, 'og');
  fs.mkdirSync(ogDir, { recursive: true });
  fs.writeFileSync(path.join(ogDir, `${slug}.${ext}`), Buffer.from(match[2], 'base64'));
  return `${SITE_URL}/og/${slug}.${ext}`;
}

async function main() {
  const indexHtmlPath = path.join(DIST, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }
  const template = fs.readFileSync(indexHtmlPath, 'utf8');

  // Copy default OG image
  const ogDir = path.join(DIST, 'og');
  fs.mkdirSync(ogDir, { recursive: true });
  const logoSrc = path.join(ROOT, 'logo', 'SP-no-bg.png');
  if (fs.existsSync(logoSrc)) fs.copyFileSync(logoSrc, path.join(ogDir, 'default.png'));

  // SPA fallback for GitHub Pages (handles newly added prompts dynamically)
  fs.copyFileSync(indexHtmlPath, path.join(DIST, '404.html'));

  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const sitemapUrls = [{ loc: `${SITE_URL}/`, lastmod: today, priority: '1.0' }];

  // Category landing pages
  for (const cat of CATEGORIES) {
    const url = `${SITE_URL}/${cat.slug}`;
    const html = injectMeta(template, {
      title: cat.title,
      desc: cat.desc,
      url,
      ogImage: `${SITE_URL}/og/default.png`,
    });
    writePage(cat.slug, html);
    sitemapUrls.push({ loc: url, lastmod: today, priority: '0.8' });
  }

  // Legal pages
  for (const page of LEGAL_PAGES) {
    const url = `${SITE_URL}/${page.slug}`;
    const html = injectMeta(template, {
      title: page.title,
      desc: page.desc,
      url,
      ogImage: `${SITE_URL}/og/default.png`,
    });
    writePage(page.slug, html);
    sitemapUrls.push({ loc: url, lastmod: today, priority: '0.4' });
  }

  // Prompt pages from live Firestore
  let prompts = [];
  try {
    prompts = await fetchAllFirestorePrompts();
  } catch (err) {
    console.warn('[SEO build] Could not fetch Firestore prompts:', err.message);
  }

  const withSlugs = resolveUniqueSlugs(prompts);
  for (const p of withSlugs) {
    const url = `${SITE_URL}/prompt/${p.finalSlug}`;
    const ogImage = saveOgImage(p.finalSlug, p.imageUrl);
    const desc =
      p.description ||
      `Copy this tested ${p.model} prompt in ${p.category} with reference image on SecretPrompts.`;
    const html = injectMeta(template, {
      title: `${p.title} — ${p.model} AI Prompt | SecretPrompts`,
      desc,
      url,
      ogImage,
      ogType: 'article',
    });
    writePage(path.join('prompt', p.finalSlug), html);
    sitemapUrls.push({
      loc: url,
      lastmod: /^\d{4}-\d{2}-\d{2}$/.test(p.createdAt) ? p.createdAt : today,
      priority: '0.9',
    });
  }

  // Write sitemap.xml
  const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapUrls.map(
      (u) =>
        `  <url><loc>${escapeHtml(u.loc)}</loc><lastmod>${u.lastmod}</lastmod><priority>${u.priority}</priority></url>`
    ),
    '</urlset>',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemapXml, 'utf8');

  // Write robots.txt
  const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
  fs.writeFileSync(path.join(DIST, 'robots.txt'), robotsTxt, 'utf8');

  console.log(
    `[SEO build] Generated ${withSlugs.length} prompt pages, ${CATEGORIES.length} category pages, ${LEGAL_PAGES.length} legal pages, sitemap.xml (${sitemapUrls.length} URLs), robots.txt & 404.html.`
  );
}

main().catch((err) => {
  console.error('[SEO build] Failed:', err);
  process.exit(1);
});
