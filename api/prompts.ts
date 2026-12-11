import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  applyCors,
  enforceHttps,
  extractBearerToken,
  getClientIp,
  verifyApiKey,
} from './_lib/auth.js';
import { checkRateLimit } from './_lib/rateLimit.js';
import {
  createFirestorePrompt,
  getServerFirestoreToken,
  listPromptSummaries,
} from './_lib/firestoreServer.js';

const GALLERY_BASE_URL = 'https://nrnworld.one/SecretPromts';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface CreatePromptPayload {
  title?: unknown;
  category?: unknown;
  shortDescription?: unknown;
  aiModel?: unknown;
  aspectRatio?: unknown;
  promptText?: unknown;
  negativePrompt?: unknown;
  tags?: unknown;
  image?: unknown;
}

function sendJson(res: ServerResponse, status: number, body: Record<string, unknown>): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'prompt';
}

function getStockholmDateString(): string {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Stockholm',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function extractVariables(text: string): Array<{ name: string; defaultValue: string; description: string }> {
  const regex = /\[([^\]]+)\]/g;
  const seen = new Set<string>();
  const vars: Array<{ name: string; defaultValue: string; description: string }> = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    const name = match[1].trim();
    if (name && !seen.has(name)) {
      seen.add(name);
      vars.push({ name, defaultValue: '', description: `Värde för ${name}` });
    }
  }
  return vars;
}

function isValidImage(val: string): boolean {
  return /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(val)
    || /^https:\/\/.+/.test(val);
}

async function parseJsonBody(req: VercelRequest): Promise<CreatePromptPayload | null> {
  if (req.body && typeof req.body === 'object') {
    return req.body as CreatePromptPayload;
  }
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body) as CreatePromptPayload; } catch { return null; }
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  if (chunks.length === 0) return null;
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as CreatePromptPayload;
  } catch {
    return null;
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

  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST, OPTIONS');
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const rate = checkRateLimit(getClientIp(req));
  res.setHeader('X-RateLimit-Remaining', String(rate.remaining));
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSeconds));
    sendJson(res, 429, { error: 'Rate limit exceeded. Max 60 requests per hour.' });
    return;
  }

  const token = extractBearerToken(req);
  const authorized = await verifyApiKey(token);
  if (!authorized) {
    sendJson(res, 401, { error: 'Unauthorized' });
    return;
  }

  try {
    if (req.method === 'GET') {
      const prompts = await listPromptSummaries();
      sendJson(res, 200, { prompts });
      return;
    }

    const body = await parseJsonBody(req);
    if (!body) {
      sendJson(res, 400, { error: 'Invalid JSON request body' });
      return;
    }

    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const promptText = typeof body.promptText === 'string' ? body.promptText.trim() : '';
    const image = typeof body.image === 'string' ? body.image.trim() : '';

    if (!title || !promptText) {
      sendJson(res, 400, { error: 'Fields "title" and "promptText" are required' });
      return;
    }
    if (!image || !isValidImage(image)) {
      sendJson(res, 400, { error: 'Field "image" is required (base64 data:image/... URL or https:// URL)' });
      return;
    }
    if (image.length > 950_000) {
      sendJson(res, 413, { error: 'Image payload too large for Firestore document (max ~900KB base64)' });
      return;
    }

    const existing = await listPromptSummaries();
    const isDuplicate = existing.some((p) => p.title.trim().toLowerCase() === title.toLowerCase());
    if (isDuplicate) {
      sendJson(res, 409, { error: 'A prompt with this exact title already exists' });
      return;
    }

    const firestoreToken = await getServerFirestoreToken();
    if (!firestoreToken) {
      sendJson(res, 503, { error: 'Server Firestore write credentials are not configured yet' });
      return;
    }

    const category = typeof body.category === 'string' && body.category.trim() ? body.category.trim() : 'Porträtt';
    const description = typeof body.shortDescription === 'string' ? body.shortDescription.trim() : '';
    const model = typeof body.aiModel === 'string' && body.aiModel.trim() ? body.aiModel.trim() : 'Midjourney';
    const aspectRatio = typeof body.aspectRatio === 'string' && body.aspectRatio.trim() ? body.aspectRatio.trim() : '4:5';
    const negativePrompt = typeof body.negativePrompt === 'string' && body.negativePrompt.trim()
      ? body.negativePrompt.trim()
      : undefined;
    const tags = Array.isArray(body.tags)
      ? body.tags.filter((t): t is string => typeof t === 'string' && t.trim().length > 0).map((t) => t.trim())
      : [];

    const slug = slugify(title);
    const createdAt = getStockholmDateString();

    const docFields: Record<string, unknown> = {
      title,
      slug,
      description,
      promptText,
      model,
      category,
      aspectRatio,
      imageUrl: image,
      images: [image],
      tags: tags.length > 0 ? tags : ['Photorealistic'],
      tier: 'free',
      createdAt,
      isCustom: true,
      likesCount: 0,
      likedBy: [],
      variables: extractVariables(promptText),
      authorId: 'muse-api',
      authorName: 'Muse',
    };
    if (negativePrompt) docFields.negativePrompt = negativePrompt;

    const id = await createFirestorePrompt(docFields, firestoreToken);
    const url = `${GALLERY_BASE_URL}/prompt/${encodeURIComponent(slug)}`;

    sendJson(res, 201, { id, title, url });
  } catch (err) {
    console.error('[SecretPrompts:api/prompts] Request failed:', err instanceof Error ? err.message : 'unknown');
    sendJson(res, 500, { error: 'Internal server error' });
  }
}
