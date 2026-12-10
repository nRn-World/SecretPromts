import { SITE_NAME, SITE_URL } from '../data/taxonomy';

export interface SeoPayload {
  title: string;
  description: string;
  canonicalUrl: string;
  ogImage?: string;
  ogType?: 'website' | 'article';
}

const DEFAULT_OG_IMAGE = `${SITE_URL}/og/default.png`;

function setMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function updateSeoMetadata(payload: SeoPayload): void {
  if (typeof document === 'undefined') return;

  const title = payload.title.includes(SITE_NAME) ? payload.title : `${payload.title} | ${SITE_NAME}`;
  const description = payload.description.trim().slice(0, 160);
  const image = payload.ogImage && !payload.ogImage.startsWith('data:') ? payload.ogImage : DEFAULT_OG_IMAGE;

  document.title = title;
  setMeta('name', 'description', description);
  setCanonical(payload.canonicalUrl);

  setMeta('property', 'og:site_name', SITE_NAME);
  setMeta('property', 'og:type', payload.ogType ?? 'website');
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:url', payload.canonicalUrl);
  setMeta('property', 'og:image', image);

  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', description);
  setMeta('name', 'twitter:image', image);
}
