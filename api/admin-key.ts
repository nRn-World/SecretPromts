import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  applyCors,
  enforceHttps,
  extractBearerToken,
  generateSecretApiKey,
  verifyOwnerFirebaseToken,
} from './_lib/auth.js';
import {
  hasServerWriteCredentials,
  readPrivateApiKey,
  writePrivateApiKey,
} from './_lib/firestoreServer.js';

const API_ENDPOINT = 'https://secretpromts.vercel.app/api/prompts';

function sendJson(res: ServerResponse, status: number, body: Record<string, unknown>): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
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

  const firebaseToken = extractBearerToken(req);
  const isOwner = await verifyOwnerFirebaseToken(firebaseToken);
  if (!isOwner || !firebaseToken) {
    sendJson(res, 401, { error: 'Owner authentication required' });
    return;
  }

  try {
    if (req.method === 'GET') {
      const stored = await readPrivateApiKey(firebaseToken);
      const envKey = process.env.SECRET_PROMPTS_API_KEY?.trim() || '';
      const activeKey = stored?.apiKey || envKey;
      sendJson(res, 200, {
        apiKey: activeKey,
        updatedAt: stored?.updatedAt || null,
        source: stored?.apiKey ? 'rotated' : 'environment',
        endpoint: API_ENDPOINT,
        firestoreWriteReady: hasServerWriteCredentials(),
      });
      return;
    }

    // POST: regenerate a new 48+ char cryptographically random secret key
    const nextKey = generateSecretApiKey();
    const updatedAt = new Date().toISOString();
    await writePrivateApiKey(nextKey, updatedAt, firebaseToken);

    sendJson(res, 200, {
      apiKey: nextKey,
      updatedAt,
      source: 'rotated',
      endpoint: API_ENDPOINT,
      firestoreWriteReady: hasServerWriteCredentials(),
    });
  } catch (err) {
    console.error('[SecretPrompts:api/admin-key] Request failed:', err instanceof Error ? err.message : 'unknown');
    sendJson(res, 500, { error: 'Could not manage API key' });
  }
}
