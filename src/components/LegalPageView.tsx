import React from 'react';
import { ArrowLeft, Mail, ShieldAlert } from 'lucide-react';
import { usePrompts } from '../context/PromptContext';
import { OWNER_EMAIL } from '../data/taxonomy';

export const LegalPageView: React.FC = () => {
  const { activeLegalPage, goHome } = usePrompts();
  if (!activeLegalPage) return null;

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 text-zinc-200 leading-relaxed space-y-6">
      <button
        type="button"
        onClick={goHome}
        className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-sm font-semibold text-blue-300 border border-white/10 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to SecretPrompts</span>
      </button>

      {activeLegalPage === 'terms' && (
        <>
          <h1 className="text-3xl font-extrabold text-white">Terms of Use — SecretPrompts</h1>
          <p className="text-sm text-zinc-400">Published by nRnWorld · Updated December 14, 2026</p>
          <p>
            SecretPrompts is an editorial AI image prompt library operated by nRnWorld. By browsing, copying, or
            submitting prompts on SecretPrompts, you agree to use the content lawfully and in compliance with the
            acceptable-use policies of your chosen AI image generator.
          </p>
          <h2 className="text-xl font-bold text-white pt-2">Acceptable Use &amp; Originality</h2>
          <p>
            SecretPrompts focuses on original, brand-free, and celebrity-free prompt formulations. Do not submit
            prompts designed to infringe trademarks, impersonate real individuals without consent, or generate
            unlawful content. See also the site-wide{' '}
            <a href="https://nrnworld.one/terms/" className="text-blue-400 underline">nRnWorld Terms of Use</a>.
          </p>
        </>
      )}

      {activeLegalPage === 'privacy' && (
        <>
          <h1 className="text-3xl font-extrabold text-white">Privacy Policy — SecretPrompts</h1>
          <p className="text-sm text-zinc-400">Published by nRnWorld · Updated December 14, 2026</p>
          <p>
            SecretPrompts stores local UI preferences (such as language selection and favorites) in your browser&apos;s
            localStorage. If you choose to sign in via Firebase Authentication to submit or manage prompts, only your
            account identifier and display name are stored for that feature.
          </p>
          <h2 className="text-xl font-bold text-white pt-2">Advertising Cookies &amp; EEA Consent</h2>
          <p>
            SecretPrompts is part of nrnworld.one and displays advertisements served by Google AdSense
            (<code>ca-pub-2518752253653498</code>). For complete details on AdSense cookies, Google Consent Mode,
            EEA/UK CMP controls, and GDPR rights, read the full{' '}
            <a href="https://nrnworld.one/privacy/" className="text-blue-400 underline">nRnWorld Privacy Policy</a>.
          </p>
        </>
      )}

      {activeLegalPage === 'contact' && (
        <>
          <h1 className="text-3xl font-extrabold text-white">Contact SecretPrompts (nRnWorld)</h1>
          <p className="text-sm text-zinc-400">Direct email: {OWNER_EMAIL}</p>
          <p>
            Questions about a prompt, broken links, privacy requests, or editorial suggestions? Contact nRnWorld
            directly by email or through our main contact page.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={`mailto:${OWNER_EMAIL}?subject=${encodeURIComponent('[SecretPrompts Inquiry]')}`}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold"
            >
              <Mail className="w-4 h-4" />
              <span>Email {OWNER_EMAIL}</span>
            </a>
            <a
              href="https://nrnworld.one/contact/"
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-semibold"
            >
              <span>Open nRnWorld Contact Form</span>
            </a>
          </div>
        </>
      )}

      {activeLegalPage === 'dmca' && (
        <>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
            <ShieldAlert className="w-7 h-7 text-amber-400 shrink-0" />
            <span>DMCA &amp; Content Report Policy</span>
          </h1>
          <p className="text-sm text-zinc-400">Published by nRnWorld · Updated December 14, 2026</p>
          <p>
            nRnWorld respects intellectual property rights and responds promptly to valid copyright or trademark
            takedown notices. If you believe any prompt text or reference image on SecretPrompts infringes your
            rights, email{' '}
            <a href={`mailto:${OWNER_EMAIL}?subject=${encodeURIComponent('[SecretPrompts DMCA Notice]')}`} className="text-blue-400 underline">
              {OWNER_EMAIL}
            </a>{' '}
            with:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>The exact SecretPrompts URL(s) of the content in question.</li>
            <li>A description of the copyrighted work or trademark you own.</li>
            <li>Your contact information and a good-faith statement that the use is unauthorized.</li>
          </ul>
          <p>Verified requests are reviewed and removed promptly.</p>
        </>
      )}
    </article>
  );
};
