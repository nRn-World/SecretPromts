import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { getServerFirestoreToken, readPrivateApiKey } from './firestoreServer.js';

const OWNER_EMAIL = 'bynrnworld@gmail.com';
const FIREBASE_WEB_API_KEY = process.env.FIREBASE_WEB_API_KEY || 'AIzaSyDRiERJVtKRrYFKeXLVkaYtu3VBye76D1s';

const ALLOWED_ORIGINS = new Set([
  'https://nrnworld.one',
  'https://secretpromts.vercel.app',
  'https://secretpromts.web.app',
  'http://localhost:5173',
  'http://localhost:4173',
]);

export function applyCors(req: IncomingMessage, res: ServerResponse): void {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.setHeader('Cache-Control', 'no-store');
}

export function enforceHttps(req: IncomingMessage): boolean {
  if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) return true;
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string') {
    return proto.split(',')[0].trim().toLowerCase() === 'https';
  }
  return true;
}

export function extractBearerToken(req: IncomingMessage): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match ? match[1].trim() : null;
}

export function timingSafeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function generateSecretApiKey(): string {
  return `sp_live_${crypto.randomBytes(24).toString('hex')}`;
}

/**
 * Resolves the active API key from Firestore privateConfig/apiKey (if rotated via Admin Panel
 * and server credentials are configured), falling back to process.env.SECRET_PROMPTS_API_KEY.
 */
export async function verifyApiKey(provided: string | null): Promise<boolean> {
  if (!provided || provided.length < 32) return false;

  const validKeys: string[] = [];
  try {
    const serverToken = await getServerFirestoreToken();
    if (serverToken) {
      const stored = await readPrivateApiKey(serverToken);
      if (stored?.apiKey && stored.apiKey.length >= 32) {
        validKeys.push(stored.apiKey);
      }
    }
  } catch {
    // Fall back to env var without leaking details
  }

  // Only fall back to env key if no rotated key was stored in privateConfig
  if (validKeys.length === 0) {
    const envKey = process.env.SECRET_PROMPTS_API_KEY?.trim();
    if (envKey && envKey.length >= 32) {
      validKeys.push(envKey);
    }
  }

  return validKeys.some((expected) => timingSafeCompare(provided, expected));
}

/**
 * Verifies a Firebase Auth ID token belongs to the site owner (bynrnworld@gmail.com).
 */
export async function verifyOwnerFirebaseToken(idToken: string | null): Promise<boolean> {
  if (!idToken) return false;
  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_WEB_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!res.ok) return false;
    const data = (await res.json()) as { users?: Array<{ email?: string; emailVerified?: boolean }> };
    const user = data.users?.[0];
    return Boolean(user?.email && user.email.toLowerCase() === OWNER_EMAIL);
  } catch {
    return false;
  }
}

export function getClientIp(req: IncomingMessage): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress ?? 'unknown';
}
