import React, { useEffect } from 'react';
import { X, Shield, FileText, AlertTriangle, Mail } from 'lucide-react';
import { usePrompts } from '../context/PromptContext';
import { useLanguage } from '../context/LanguageContext';
import { OWNER_EMAIL, SITE_NAME, SITE_URL } from '../data/taxonomy';
import type { LegalPageKey } from '../utils/router';

const PAGE_META: Record<LegalPageKey, { icon: React.ComponentType<{ className?: string }>; enTitle: string; svTitle: string }> = {
  dmca: { icon: AlertTriangle, enTitle: 'Report Content & DMCA Policy', svTitle: 'Rapportera innehåll & DMCA' },
  privacy: { icon: Shield, enTitle: 'Privacy Policy', svTitle: 'Integritetspolicy' },
  terms: { icon: FileText, enTitle: 'Terms of Use', svTitle: 'Användarvillkor' },
  contact: { icon: Mail, enTitle: 'Contact SecretPrompts', svTitle: 'Kontakt' },
};

export const LegalModal: React.FC = () => {
  const { activeLegalPage, openLegalPage } = usePrompts();
  const { language } = useLanguage();

  useEffect(() => {
    if (!activeLegalPage) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') openLegalPage(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeLegalPage, openLegalPage]);

  if (!activeLegalPage) return null;

  const meta = PAGE_META[activeLegalPage];
  const Icon = meta.icon;
  const isSv = language === 'sv';

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-zinc-950/90 backdrop-blur-md flex items-start sm:items-center justify-center p-3 sm:p-6"
      onClick={() => openLegalPage(null)}
      role="dialog"
      aria-modal="true"
      aria-label={isSv ? meta.svTitle : meta.enTitle}
    >
      <div
        className="relative w-full max-w-2xl bg-zinc-900 rounded-2xl sm:rounded-3xl border border-zinc-800 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-zinc-800 bg-zinc-950/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Icon className="w-4 h-4" />
            </div>
            <h1 className="text-base sm:text-lg font-black text-white">
              {isSv ? meta.svTitle : meta.enTitle}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => openLegalPage(null)}
            aria-label={isSv ? 'Stäng' : 'Close'}
            className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4 text-xs sm:text-sm text-zinc-300 leading-relaxed max-h-[75vh] overflow-y-auto">
          {activeLegalPage === 'dmca' && (
            <>
              <p className="font-semibold text-white">
                {isSv
                  ? 'All rapportering av innehåll och upphovsrättsärenden (DMCA) hanteras direkt av webbplatsens ägare.'
                  : 'All content reports and copyright/DMCA takedown requests are handled directly by the SecretPrompts site owner — not by the hosting provider.'}
              </p>
              <p>
                {isSv
                  ? 'Om du anser att en uppladdad prompt eller referensbild på SecretPrompts bryter mot din upphovsrätt, integritet eller våra riktlinjer, kontakta oss direkt via e-post så granskar och åtgärdar vi ärendet skyndsamt (normalt inom 24–48 timmar).'
                  : 'If you believe any uploaded prompt or reference image on SecretPrompts infringes your copyright, privacy, or community standards, please contact the site owner directly. We review and act on valid requests promptly (typically within 24–48 hours).'}
              </p>
              <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  {isSv ? 'Skicka DMCA / Rapport till ägaren' : 'Direct Owner DMCA & Abuse Contact'}
                </p>
                <a
                  href={`mailto:${OWNER_EMAIL}?subject=${encodeURIComponent('[SecretPrompts DMCA / Content Report]')}`}
                  className="inline-flex items-center gap-2 text-sm font-black text-white hover:text-purple-400 underline"
                >
                  <Mail className="w-4 h-4" />
                  {OWNER_EMAIL}
                </a>
                <p className="text-xs text-zinc-400">
                  {isSv
                    ? 'Ange gärna direktlänken till prompten (t.ex. /prompt/...), en beskrivning av ärendet och hur vi kan nå dig.'
                    : 'Please include the exact prompt URL (e.g. /prompt/...), a brief description of the issue, and your contact details.'}
                </p>
              </div>
            </>
          )}

          {activeLegalPage === 'privacy' && (
            <>
              <p>
                {isSv
                  ? `${SITE_NAME} värnar om din integritet. Du kan bläddra och kopiera gratis promptar utan att skapa ett konto.`
                  : `${SITE_NAME} respects your privacy. You can browse and copy free prompts without creating an account.`}
              </p>
              <h2 className="text-sm font-bold text-white pt-1">{isSv ? 'Vilken data som lagras' : 'Data We Store'}</h2>
              <ul className="list-disc pl-5 space-y-1.5 text-zinc-400">
                <li>{isSv ? 'Inloggning sker via Firebase Authentication (e-post eller Google). Vi lagrar endast ditt namn, e-postadress och profilbild.' : 'Authentication is powered by Firebase Authentication (email or Google). We store only your display name, email, and avatar.'}</li>
                <li>{isSv ? 'Favoriter och lokala inställningar sparas i din webbläsares localStorage.' : 'Favorites and local preferences are stored in your browser localStorage.'}</li>
                <li>{isSv ? 'Uppladdade promptar och gilla-markeringar lagras i Google Cloud Firestore.' : 'Submitted prompts and likes are stored in Google Cloud Firestore.'}</li>
              </ul>
              <p className="text-zinc-400">
                {isSv ? 'För radering av konto eller dataförfrågningar, kontakta ' : 'For account deletion or data requests, email '}
                <a href={`mailto:${OWNER_EMAIL}`} className="text-purple-400 hover:underline font-semibold">{OWNER_EMAIL}</a>.
              </p>
            </>
          )}

          {activeLegalPage === 'terms' && (
            <>
              <p>
                {isSv
                  ? `Genom att använda ${SITE_NAME} (${SITE_URL}) godkänner du dessa användarvillkor.`
                  : `By using ${SITE_NAME} (${SITE_URL}), you agree to these Terms of Use.`}
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-zinc-400">
                <li>{isSv ? 'Gratis promptar får kopieras och användas fritt i dina egna AI-verktyg.' : 'Free prompts may be copied and used in your own AI image generation workflows.'}</li>
                <li>{isSv ? 'Skapare ansvarar för att uppladdade texter och bilder inte gör intrång i tredje parts rättigheter eller bryter mot lag.' : 'Contributors are responsible for ensuring uploaded prompts and images do not infringe third-party rights or violate applicable laws.'}</li>
                <li>{isSv ? 'Vi förbehåller oss rätten att ta bort innehåll som rapporteras eller bryter mot våra riktlinjer.' : 'We reserve the right to remove reported content or content that violates these terms.'}</li>
                <li>{isSv ? 'Premium-promptar och framtida medlemskap omfattas av separata villkor vid lansering.' : 'Premium prompts and future membership tiers will be governed by published membership terms upon launch.'}</li>
              </ul>
            </>
          )}

          {activeLegalPage === 'contact' && (
            <>
              <p>
                {isSv
                  ? 'Har du frågor, feedback, samarbeten eller innehållsrapporter? Kontakta webbplatsens ägare direkt:'
                  : 'Have questions, feedback, partnership inquiries, or content reports? Contact the site owner directly:'}
              </p>
              <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2">
                <a
                  href={`mailto:${OWNER_EMAIL}?subject=${encodeURIComponent('[SecretPrompts Inquiry]')}`}
                  className="inline-flex items-center gap-2 text-sm font-black text-white hover:text-purple-400 underline"
                >
                  <Mail className="w-4 h-4" />
                  {OWNER_EMAIL}
                </a>
                <p className="text-xs text-zinc-400">
                  {isSv ? 'Webbplats: ' : 'Website: '}
                  <span className="text-zinc-200">{SITE_URL}</span>
                </p>
              </div>
            </>
          )}
        </div>

        <div className="px-5 sm:px-6 py-3.5 border-t border-zinc-800 bg-zinc-950/60 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {(['dmca', 'privacy', 'terms', 'contact'] as LegalPageKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => openLegalPage(key)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                  activeLegalPage === key
                    ? 'bg-purple-600 text-white'
                    : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                }`}
              >
                {isSv ? PAGE_META[key].svTitle : PAGE_META[key].enTitle}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => openLegalPage(null)}
            className="px-4 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold transition-colors"
          >
            {isSv ? 'Stäng' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
