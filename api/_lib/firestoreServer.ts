import crypto from 'node:crypto';

const PROJECT_ID = 'secretpromts';
const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`;
const FIREBASE_WEB_API_KEY = process.env.FIREBASE_WEB_API_KEY || 'AIzaSyDRiERJVtKRrYFKeXLVkaYtu3VBye76D1s';

interface ServiceAccount {
  client_email: string;
  private_key: string;
}

interface FirestoreValue {
  stringValue?: string;
  integerValue?: string;
  booleanValue?: boolean;
  arrayValue?: { values?: FirestoreValue[] };
  mapValue?: { fields?: Record<string, FirestoreValue> };
}

interface FirestoreDoc {
  name: string;
  fields?: Record<string, FirestoreValue>;
}

let cachedToken: { token: string; expiresAt: number } | null = null;

function base64Url(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function parseServiceAccount(): ServiceAccount | null {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ServiceAccount>;
    if (parsed.client_email && parsed.private_key) {
      return {
        client_email: parsed.client_email,
        private_key: parsed.private_key.replace(/\\n/g, '\n'),
      };
    }
  } catch {
    // Invalid JSON — ignore and fall back cleanly
  }
  return null;
}

export function hasServerWriteCredentials(): boolean {
  return Boolean(
    parseServiceAccount() ||
    (process.env.FIREBASE_BOT_EMAIL && process.env.FIREBASE_BOT_PASSWORD)
  );
}

/**
 * Obtains a server-side Bearer token for Firestore REST API using either:
 * 1) FIREBASE_SERVICE_ACCOUNT_JSON (Google OAuth2 JWT — recommended)
 * 2) FIREBASE_BOT_EMAIL + FIREBASE_BOT_PASSWORD (Firebase Auth Author account)
 */
export async function getServerFirestoreToken(): Promise<string | null> {
  const now = Date.now();
  if (cachedToken && cachedToken.expiresAt > now + 60_000) {
    return cachedToken.token;
  }

  const sa = parseServiceAccount();
  if (sa) {
    const iat = Math.floor(now / 1000);
    const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const claim = base64Url(JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/datastore',
      aud: 'https://oauth2.googleapis.com/token',
      exp: iat + 3600,
      iat,
    }));
    const signer = crypto.createSign('RSA-SHA256');
    signer.update(`${header}.${claim}`);
    const signature = base64Url(signer.sign(sa.private_key));
    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion: `${header}.${claim}.${signature}`,
      }),
    });
    if (!res.ok) throw new Error('Service account token exchange failed');
    const data = (await res.json()) as { access_token: string; expires_in?: number };
    cachedToken = { token: data.access_token, expiresAt: now + (data.expires_in ?? 3500) * 1000 };
    return cachedToken.token;
  }

  const botEmail = process.env.FIREBASE_BOT_EMAIL;
  const botPassword = process.env.FIREBASE_BOT_PASSWORD;
  if (botEmail && botPassword) {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${FIREBASE_WEB_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: botEmail, password: botPassword, returnSecureToken: true }),
      }
    );
    if (!res.ok) throw new Error('Bot account sign-in failed');
    const data = (await res.json()) as { idToken: string; expiresIn?: string };
    cachedToken = { token: data.idToken, expiresAt: now + Number(data.expiresIn ?? 3500) * 1000 };
    return cachedToken.token;
  }

  return null;
}

export function toFirestoreValue(val: unknown): FirestoreValue {
  if (typeof val === 'string') return { stringValue: val };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') return { integerValue: String(Math.trunc(val)) };
  if (Array.isArray(val)) return { arrayValue: { values: val.map((v) => toFirestoreValue(v)) } };
  if (val && typeof val === 'object') {
    const fields: Record<string, FirestoreValue> = {};
    for (const [k, v] of Object.entries(val)) {
      if (v !== undefined) fields[k] = toFirestoreValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: '' };
}

export interface PromptSummary {
  id: string;
  title: string;
  category: string;
  createdAt: string;
}

export async function listPromptSummaries(): Promise<PromptSummary[]> {
  const results: PromptSummary[] = [];
  let pageToken = '';

  for (let page = 0; page < 20; page++) {
    const qs = new URLSearchParams({ pageSize: '100' });
    qs.append('mask.fieldPaths', 'title');
    qs.append('mask.fieldPaths', 'category');
    qs.append('mask.fieldPaths', 'createdAt');
    if (pageToken) qs.set('pageToken', pageToken);

    const res = await fetch(`${FIRESTORE_BASE}/prompts?${qs.toString()}`);
    if (!res.ok) throw new Error(`Firestore read failed (${res.status})`);
    const data = (await res.json()) as { documents?: FirestoreDoc[]; nextPageToken?: string };

    for (const doc of data.documents ?? []) {
      const id = doc.name.split('/').pop() ?? '';
      const f = doc.fields ?? {};
      results.push({
        id,
        title: f.title?.stringValue ?? '',
        category: f.category?.stringValue ?? '',
        createdAt: f.createdAt?.stringValue ?? '',
      });
    }
    if (!data.nextPageToken) break;
    pageToken = data.nextPageToken;
  }

  return results;
}

export async function createFirestorePrompt(
  fields: Record<string, unknown>,
  token: string
): Promise<string> {
  const fsFields: Record<string, FirestoreValue> = {};
  for (const [k, v] of Object.entries(fields)) {
    if (v !== undefined) fsFields[k] = toFirestoreValue(v);
  }
  const res = await fetch(`${FIRESTORE_BASE}/prompts`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ fields: fsFields }),
  });
  if (!res.ok) {
    throw new Error(`Firestore write failed (${res.status})`);
  }
  const created = (await res.json()) as FirestoreDoc;
  return created.name.split('/').pop() ?? '';
}

export async function readPrivateApiKey(token: string): Promise<{ apiKey: string; updatedAt: string } | null> {
  const res = await fetch(`${FIRESTORE_BASE}/privateConfig/apiKey`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 404) return null;
  if (!res.ok) return null;
  const doc = (await res.json()) as FirestoreDoc;
  const apiKey = doc.fields?.apiKey?.stringValue;
  if (!apiKey) return null;
  return { apiKey, updatedAt: doc.fields?.updatedAt?.stringValue ?? '' };
}

export async function writePrivateApiKey(apiKey: string, updatedAt: string, token: string): Promise<void> {
  const res = await fetch(`${FIRESTORE_BASE}/privateConfig/apiKey`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      fields: {
        apiKey: { stringValue: apiKey },
        updatedAt: { stringValue: updatedAt },
      },
    }),
  });
  if (!res.ok) {
    throw new Error(`Failed to store API key (${res.status})`);
  }
}
