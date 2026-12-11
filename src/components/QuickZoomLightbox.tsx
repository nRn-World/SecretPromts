import React, { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Copy, Check, ExternalLink, Lock } from 'lucide-react';
import { PromptItem } from '../data/initialPrompts';
import { usePrompts } from '../context/PromptContext';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { getPromptImages } from '../utils/images';
import { copyToClipboard } from '../utils/clipboard';
import { showToast } from './Toast';

const ZOOM_EVENT = 'sp:open-quick-zoom';

export function openQuickZoom(prompt: PromptItem): void {
  window.dispatchEvent(new CustomEvent<PromptItem>(ZOOM_EVENT, { detail: prompt }));
}

export const QuickZoomLightbox: React.FC = () => {
  const { filteredPrompts, setSelectedPromptForDetail, incrementView, likeOnce, isAdmin } = usePrompts();
  const { language, promptTitle } = useLanguage();
  const { isGuest, setIsAuthModalOpen } = useAuth();
  const [activePrompt, setActivePrompt] = useState<PromptItem | null>(null);
  const [copied, setCopied] = useState(false);
  const isSv = language === 'sv';

  useEffect(() => {
    const onOpen = (e: Event) => {
      const prompt = (e as CustomEvent<PromptItem>).detail;
      if (prompt) setActivePrompt(prompt);
    };
    window.addEventListener(ZOOM_EVENT, onOpen);
    return () => window.removeEventListener(ZOOM_EVENT, onOpen);
  }, []);

  const currentIdx = activePrompt
    ? filteredPrompts.findIndex((p) => p.id === activePrompt.id)
    : -1;

  const step = (delta: number) => {
    if (filteredPrompts.length <= 1 || currentIdx < 0) return;
    const nextIdx = (currentIdx + delta + filteredPrompts.length) % filteredPrompts.length;
    setActivePrompt(filteredPrompts[nextIdx]);
    setCopied(false);
  };

  useEffect(() => {
    if (!activePrompt) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePrompt(null);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!activePrompt) return null;

  const imgUrl = getPromptImages(activePrompt)[0] ?? '';
  const title = promptTitle(activePrompt.id, activePrompt.title, activePrompt.isCustom);
  const isLocked = activePrompt.tier === 'premium' && !isAdmin;

  const handleCopy = async () => {
    if (isGuest) {
      showToast(
        isSv ? 'Du måste logga in för att kopiera prompten!' : 'You need to sign in to copy this prompt!',
        'warning'
      );
      setActivePrompt(null);
      setIsAuthModalOpen(true);
      return;
    }
    if (isLocked) {
      setSelectedPromptForDetail(activePrompt);
      incrementView(activePrompt.id);
      setActivePrompt(null);
      return;
    }
    const ok = await copyToClipboard(activePrompt.promptText);
    if (ok) {
      likeOnce(activePrompt.id);
      setCopied(true);
      showToast(isSv ? 'Prompt kopierad!' : 'Prompt copied!', 'success');
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div
      onClick={() => setActivePrompt(null)}
      className="fixed inset-0 z-50 bg-black/92 backdrop-blur-xl flex flex-col items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Close */}
      <button
        type="button"
        onClick={() => setActivePrompt(null)}
        aria-label="Close zoom"
        className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors z-20"
      >
        <X className="w-5 h-5" />
      </button>

      {/* Prev / Next arrows */}
      {filteredPrompts.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); step(-1); }}
            aria-label="Previous image"
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors z-20"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); step(1); }}
            aria-label="Next image"
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors z-20"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      {/* Fullscreen Uncropped Image */}
      <img
        src={imgUrl}
        alt={title}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[78vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl border border-white/10 select-none"
      />

      {/* Cinema Bottom Action Strip */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="mt-5 flex flex-wrap items-center justify-center gap-3 px-4 py-2.5 rounded-2xl bg-zinc-900/90 border border-white/15 backdrop-blur-md shadow-2xl"
      >
        <span className="text-xs sm:text-sm font-black text-white px-2 max-w-[240px] truncate">
          {title}
        </span>
        <span className="text-[11px] font-semibold text-zinc-400 hidden sm:inline">
          {activePrompt.model} • AR {activePrompt.aspectRatio}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-black transition-all ${
            copied
              ? 'bg-emerald-500 text-zinc-950'
              : 'bg-white hover:bg-zinc-200 text-zinc-950'
          }`}
        >
          {copied ? (
            <><Check className="w-3.5 h-3.5" /><span>{isSv ? 'Kopierad!' : 'Copied!'}</span></>
          ) : isLocked ? (
            <><Lock className="w-3.5 h-3.5" /><span>Premium</span></>
          ) : (
            <><Copy className="w-3.5 h-3.5" /><span>{isSv ? 'Kopiera prompt' : 'Copy Prompt'}</span></>
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            setSelectedPromptForDetail(activePrompt);
            incrementView(activePrompt.id);
            setActivePrompt(null);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>{isSv ? 'Detaljer' : 'Details'}</span>
        </button>
      </div>
    </div>
  );
};
