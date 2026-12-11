import React, { useEffect, useState, useCallback } from 'react';
import { Key, Eye, EyeOff, Copy, Check, RefreshCw, ShieldCheck, AlertTriangle } from 'lucide-react';
import { auth } from '../firebase/auth';
import { copyToClipboard } from '../utils/clipboard';
import { showToast } from './Toast';

const ADMIN_KEY_ENDPOINT = 'https://secretpromts.vercel.app/api/admin-key';

interface ApiKeyState {
  apiKey: string;
  updatedAt: string | null;
  source: 'environment' | 'rotated';
  endpoint: string;
  firestoreWriteReady: boolean;
}

export const AdminApiKeyTab: React.FC = () => {
  const [state, setState] = useState<ApiKeyState | null>(null);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const fetchKey = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        setError('Logga in som ägare (Firebase Auth) för att hantera API-nyckeln.');
        setLoading(false);
        return;
      }
      const idToken = await currentUser.getIdToken();
      const res = await fetch(ADMIN_KEY_ENDPOINT, {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (!res.ok) {
        setError(`Kunde inte hämta API-nyckeln (HTTP ${res.status}).`);
        setLoading(false);
        return;
      }
      const data = (await res.json()) as ApiKeyState;
      setState(data);
    } catch (err) {
      console.error('[SecretPrompts:AdminApiKeyTab] Load failed:', err);
      setError('Nätverksfel vid hämtning av API-nyckel.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchKey();
  }, [fetchKey]);

  const handleRegenerate = async () => {
    if (!window.confirm('Generera en ny hemlig API-nyckel? Den gamla nyckeln slutar fungera direkt.')) {
      return;
    }
    setRegenerating(true);
    setError('');
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) return;
      const idToken = await currentUser.getIdToken(true);
      const res = await fetch(ADMIN_KEY_ENDPOINT, {
        method: 'POST',
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (!res.ok) {
        setError(`Kunde inte regenerera nyckeln (HTTP ${res.status}).`);
        return;
      }
      const data = (await res.json()) as ApiKeyState;
      setState(data);
      setRevealed(true);
      showToast('Ny API-nyckel skapad och sparad säkert!', 'success');
    } catch (err) {
      console.error('[SecretPrompts:AdminApiKeyTab] Regenerate failed:', err);
      setError('Kunde inte regenerera API-nyckeln.');
    } finally {
      setRegenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!state?.apiKey) return;
    const ok = await copyToClipboard(state.apiKey);
    if (ok) {
      setCopied(true);
      showToast('API-nyckel kopierad!', 'success');
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const maskedKey = state?.apiKey
    ? `${state.apiKey.slice(0, 10)}${'•'.repeat(Math.max(16, state.apiKey.length - 14))}${state.apiKey.slice(-4)}`
    : '';

  if (loading) {
    return <p className="text-center text-zinc-400 py-8 text-sm">Laddar API-nyckel från servern...</p>;
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-purple-500/30 bg-purple-500/5 p-5 space-y-3">
        <div className="flex items-center gap-2.5">
          <Key className="w-5 h-5 text-amber-400" />
          <h3 className="text-base font-black text-white">Muse Upload API (Server-Side Key)</h3>
        </div>
        <p className="text-xs text-zinc-400 leading-relaxed">
          Nyckeln lagras enbart server-side (Vercel env + krypterad/admin-skyddad Firestore-konfig) och exponeras aldrig i frontend-koden. Endast du som ägare kan visa eller byta nyckel.
        </p>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            {error}
          </div>
        )}

        {state && (
          <>
            {!state.firestoreWriteReady && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Lägg till miljövariabeln <code className="font-mono text-amber-100">FIREBASE_SERVICE_ACCOUNT_JSON</code> i Vercel för att aktivera automatisk skrivning vid <code className="font-mono">POST /api/prompts</code>.
                </span>
              </div>
            )}

            <div className="space-y-2 pt-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                Endpoint (HTTPS)
              </label>
              <code className="block w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-emerald-300 font-mono break-all">
                {state.endpoint}
              </code>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                Bearer API Key
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <code className="flex-1 min-w-[200px] px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-white font-mono break-all">
                  {state.apiKey ? (revealed ? state.apiKey : maskedKey) : 'Ingen nyckel konfigurerad'}
                </code>
                <button
                  type="button"
                  onClick={() => setRevealed((r) => !r)}
                  className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition"
                  title={revealed ? 'Dölj nyckel' : 'Visa nyckel'}
                >
                  {revealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!state.apiKey}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold transition disabled:opacity-40"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Kopierad!' : 'Kopiera'}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-800/80">
              <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>
                  Max 60 anrop/timme • {state.updatedAt ? `Uppdaterad ${state.updatedAt.slice(0, 10)}` : 'Miljövariabel aktiv'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleRegenerate}
                disabled={regenerating}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold transition disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${regenerating ? 'animate-spin' : ''}`} />
                <span>{regenerating ? 'Genererar...' : 'Regenerera nyckel'}</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
