import type { IncomingMessage, ServerResponse } from 'node:http';
import { applyCors, enforceHttps, getClientIp } from './_lib/auth.js';
import { checkRateLimit } from './_lib/rateLimit.js';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

function sendJson(res: ServerResponse, status: number, body: Record<string, unknown>): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function isBlockedHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (h === 'localhost' || h === '127.0.0.1' || h === '::1' || h.endsWith('.local') || h.endsWith('.internal')) {
    return true;
  }
  if (/^(10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(h)) {
    return true;
  }
  return false;
}

async function readUrlFromBody(req: VercelRequest): Promise<string> {
  if (req.body && typeof req.body === 'object' && 'url' in req.body) {
    const u = (req.body as { url?: unknown }).url;
    return typeof u === 'string' ? u.trim() : '';
  }
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body) as { url?: unknown };
      return typeof parsed.url === 'string' ? parsed.url.trim() : '';
    } catch {
      return '';
    }
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  if (!chunks.length) return '';
  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8')) as { url?: unknown };
    return typeof parsed.url === 'string' ? parsed.url.trim() : '';
  } catch {
    return '';
  }
}

export default async function handler(req: VercelRequest, res: ServerResponse): Promise<void> {
  applyCors(req, res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (!enforceHttps(req)) {
    sendJson(res, 403, { error: 'HTTPS is required' });
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const rate = checkRateLimit(`img:${getClientIp(req)}`);
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSeconds));
    sendJson(res, 429, { error: 'Too many image imports. Please try again later.' });
    return;
  }

  const rawUrl = await readUrlFromBody(req);
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    sendJson(res, 400, { error: 'Invalid URL' });
    return;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    sendJson(res, 400, { error: 'Only http(s) image URLs are supported' });
    return;
  }
  if (isBlockedHost(parsed.hostname)) {
    sendJson(res, 400, { error: 'URL host is not allowed' });
    return;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    const upstream = await fetch(parsed.toString(), {
      redirect: 'follow',
      signal: controller.signal,
      headers: { Accept: 'image/*,*/*;q=0.8' },
    });
    clearTimeout(timer);

    if (!upstream.ok) {
      sendJson(res, 422, { error: `Remote server returned HTTP ${upstream.status}` });
      return;
    }

    const contentType = (upstream.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (!contentType.startsWith('image/')) {
      sendJson(res, 422, { error: 'URL does not point to an image file' });
      return;
    }

    const arrayBuf = await upstream.arrayBuffer();
    if (arrayBuf.byteLength === 0 || arrayBuf.byteLength > MAX_BYTES) {
      sendJson(res, 413, { error: 'Image is empty or exceeds 5MB limit' });
      return;
    }

    const base64 = Buffer.from(arrayBuf).toString('base64');
    sendJson(res, 200, {
      dataUrl: `data:${contentType};base64,${base64}`,
      contentType,
      bytes: arrayBuf.byteLength,
    });
  } catch (err) {
    console.error('[SecretPrompts:api/import-image] Failed:', err instanceof Error ? err.message : 'unknown');
    sendJson(res, 502, { error: 'Could not fetch remote image' });
  }
}
