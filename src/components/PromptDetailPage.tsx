import React, { useState } from 'react';
import { ArrowLeft, Check, Copy, Sparkles } from 'lucide-react';
import { usePrompts } from '../context/PromptContext';
import { useLanguage } from '../context/LanguageContext';
import { getPromptImages } from '../utils/images';
import { copyToClipboard } from '../utils/clipboard';
import { buildPromptEditorialGuide } from '../utils/promptGuideBuilder';
import { showToast } from './Toast';

export const PromptDetailPage: React.FC = () => {
  const { selectedPromptForDetail, setSelectedPromptForDetail } = usePrompts();
  const { language, categoryLabel } = useLanguage();
  const [copied, setCopied] = useState(false);

  if (!selectedPromptForDetail) return null;

  const prompt = selectedPromptForDetail;
  const images = getPromptImages(prompt);
  const guide = buildPromptEditorialGuide(prompt);
  const isSv = language === 'sv';

  const handleCopy = async () => {
    const ok = await copyToClipboard(prompt.promptText);
    if (ok) {
      setCopied(true);
      showToast(isSv ? 'Prompt kopierad!' : 'Prompt copied!', 'success');
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 text-zinc-200 space-y-8">
      <button
        type="button"
        onClick={() => setSelectedPromptForDetail(null)}
        className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-sm font-semibold text-blue-300 border border-white/10 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{isSv ? 'Tillbaka till galleriet' : 'Back to Prompt Directory'}</span>
      </button>

      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <span className="px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30">
            {categoryLabel(prompt.category)}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-white/10 text-zinc-200">
            Model: {prompt.model}
          </span>
          {prompt.aspectRatio && (
            <span className="px-2.5 py-1 rounded-full bg-white/10 text-zinc-200">
              Aspect Ratio: {prompt.aspectRatio}
            </span>
          )}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          {prompt.title}
        </h1>
        {prompt.description && (
          <p className="text-base text-zinc-300 leading-relaxed max-w-3xl">
            {prompt.description}
          </p>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {images[0] && (
          <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-white/10 bg-[#111116]">
            <img
              src={images[0]}
              alt={prompt.title}
              className="w-full h-auto max-h-[540px] object-contain bg-black"
            />
          </div>
        )}

        <div className={`${images[0] ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-6`}>
          <section className="rounded-2xl border border-white/10 bg-[#111116] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Prompt Text</span>
              </h2>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? (isSv ? 'Kopierad' : 'Copied') : (isSv ? 'Kopiera prompt' : 'Copy Prompt')}</span>
              </button>
            </div>
            <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-zinc-100 bg-black/60 p-4 rounded-xl border border-white/10">
              {prompt.promptText}
            </pre>
            {prompt.negativePrompt && (
              <div className="text-sm text-zinc-300">
                <strong className="text-white">Negative prompt:</strong> {prompt.negativePrompt}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#111116] p-5 sm:p-6 space-y-4 text-[15px] leading-relaxed">
            <h2 className="text-xl font-bold text-white">Purpose &amp; Creative Intent</h2>
            <p className="text-zinc-200">{guide.purpose}</p>

            <h3 className="text-lg font-bold text-white pt-1">Recommended Model &amp; Portability</h3>
            <p className="text-zinc-200">{guide.modelNotes}</p>

            <h3 className="text-lg font-bold text-white pt-1">Settings &amp; Parameters</h3>
            <p className="text-zinc-200">{guide.settings}</p>

            <h3 className="text-lg font-bold text-white pt-1">Practical Variations</h3>
            <ul className="list-disc pl-5 space-y-2 text-zinc-200">
              {guide.variations.map((v, idx) => (
                <li key={idx}>{v}</li>
              ))}
            </ul>

            <h3 className="text-lg font-bold text-white pt-1">Expected Result</h3>
            <p className="text-zinc-200">{guide.expectedResult}</p>
          </section>
        </div>
      </div>
    </article>
  );
};
