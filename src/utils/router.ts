import { getCategoryBySlug, SITE_BASE_PATH, SITE_URL } from '../data/taxonomy';

export type LegalPageKey = 'privacy' | 'terms' | 'dmca' | 'contact';

export type AppRoute =
  | { type: 'home' }
  | { type: 'prompt'; slug: string }
  | { type: 'category'; slug: string; categoryKey: string }
  | { type: 'legal'; page: LegalPageKey };

const LEGAL_PAGES: readonly LegalPageKey[] = ['privacy', 'terms', 'dmca', 'contact'];

/** Detects whether the app is mounted under /SecretPrompts, legacy /SecretPromts, or root. */
export function getRuntimeBasePath(): string {
  if (typeof window === 'undefined') return SITE_BASE_PATH;
  const pathname = window.location.pathname;
  for (const candidate of [SITE_BASE_PATH, '/SecretPromts']) {
    if (pathname === candidate || pathname.startsWith(`${candidate}/`)) {
      return candidate;
    }
    if (pathname.toLowerCase().startsWith(`${candidate.toLowerCase()}/`) || pathname.toLowerCase() === candidate.toLowerCase()) {
      return pathname.slice(0, candidate.length);
    }
  }
  return '';
}

/** Strips the runtime base path and returns a clean relative path like "/prompt/foo" or "/portraits". */
export function getRelativePath(pathname: string = window.location.pathname): string {
  const base = getRuntimeBasePath();
  let rel = pathname;
  if (base && rel.toLowerCase().startsWith(base.toLowerCase())) {
    rel = rel.slice(base.length);
  }
  rel = rel.replace(/\/+$/, '');
  return rel.startsWith('/') ? rel : `/${rel}`;
}

export function parseRoute(pathname: string = window.location.pathname): AppRoute {
  const rel = getRelativePath(pathname);
  if (!rel || rel === '/' || rel === '/index.html') {
    return { type: 'home' };
  }

  const segments = rel.replace(/^\/+/, '').split('/').filter(Boolean);
  if (segments.length === 0) return { type: 'home' };

  if (segments[0] === 'prompt' && segments[1]) {
    return { type: 'prompt', slug: decodeURIComponent(segments[1]) };
  }

  if (segments.length === 1) {
    const first = decodeURIComponent(segments[0]).toLowerCase();
    if ((LEGAL_PAGES as readonly string[]).includes(first)) {
      return { type: 'legal', page: first as LegalPageKey };
    }
    const cat = getCategoryBySlug(first);
    if (cat) {
      return { type: 'category', slug: cat.slug, categoryKey: cat.key };
    }
  }

  return { type: 'home' };
}

export function buildAppPath(route: AppRoute): string {
  const base = getRuntimeBasePath();
  switch (route.type) {
    case 'home':
      return base ? `${base}/` : '/';
    case 'prompt':
      return `${base}/prompt/${encodeURIComponent(route.slug)}`;
    case 'category':
      return `${base}/${encodeURIComponent(route.slug)}`;
    case 'legal':
      return `${base}/${route.page}`;
  }
}

export function buildCanonicalUrl(route: AppRoute): string {
  switch (route.type) {
    case 'home':
      return `${SITE_URL}/`;
    case 'prompt':
      return `${SITE_URL}/prompt/${encodeURIComponent(route.slug)}`;
    case 'category':
      return `${SITE_URL}/${encodeURIComponent(route.slug)}`;
    case 'legal':
      return `${SITE_URL}/${route.page}`;
  }
}

export function navigateTo(route: AppRoute, options: { replace?: boolean } = {}): void {
  if (typeof window === 'undefined') return;
  const target = buildAppPath(route);
  if (window.location.pathname === target) return;
  if (options.replace) {
    window.history.replaceState({}, '', target);
  } else {
    window.history.pushState({}, '', target);
  }
  window.dispatchEvent(new PopStateEvent('popstate'));
}
