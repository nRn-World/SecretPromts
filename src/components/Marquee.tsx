import React, { useMemo, useState } from 'react';
import { Copy, Check, Lock } from 'lucide-react';
import { usePrompts } from '../context/PromptContext';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { PromptItem } from '../data/initialPrompts';
import { getPromptImages } from '../utils/images';
import { copyToClipboard } from '../utils/clipboard';
import { showToast } from './Toast';

interface MarqueeTrackProps {
  items: PromptItem[];
  reverse?: boolean;
  copiedKey: string | null;
  onCopy: (e: React.MouseEvent, prompt: PromptItem, key: string) => void;
  onOpen: (prompt: PromptItem) => void;
}

const MarqueeTrack: React.FC<MarqueeTrackProps> = ({
  items, reverse = false, copiedKey, onCopy, onOpen,
}) => {
  const { promptTitle, language } = useLanguage();
  const { isAdmin } = usePrompts();
  const isSv = language === 'sv';

  // Duplicate twice for seamless -50% infinite loop
  const looped = useMemo(() => [...items, ...items], [items]);

  return (
    <div className={reverse ? 'animate-marquee-reverse gap-4' : 'animate-marquee gap-4'}>
      {looped.map((prompt, index) => {
        const title = promptTitle(prompt.id, prompt.title, prompt.isCustom);
        const imgUrl = getPromptImages(prompt)[0];
        const key = `${reverse ? 'rev' : 'fwd'}-${prompt.id}-${index}`;
        const isPremium = prompt.tier === 'premium' && !isAdmin;
        const isCopied = copiedKey === key;

        return (
          <div
            key={key}
            onClick={() => onOpen(prompt)}
            className="relative flex-shrink-0 w-[215px] h-[152px] sm:w-[260px] sm:h-[176px] rounded-xl overflow-hidden cursor-pointer group bg-[#0e0e12] border border-white/[0.08] hover:border-white/75 hover:shadow-[0_0_26px_-4px_rgba(255,255,255,0.35)] transition-all duration-300 hover:scale-[1.03] hover:z-10"
            title={title}
          >
            {/* Ambient color backdrop */}
            <img
              src={imgUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-35 pointer-events-none"
            />
            {/* Edge-to-edge artwork (portrait-safe top crop, zero dark sidebars) */}
            <img
              src={imgUrl}
              alt={title}
              loading="lazy"
              className="relative z-10 w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
            />

            {/* Netflix / A24 Hover Overlay + Centered "Copy Prompt" Pill */}
            <div className="absolute inset-0 z-20 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center p-3">
              <button
                type="button"
                onClick={(e) => onCopy(e, prompt, key)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-zinc-900/85 hover:bg-white text-white hover:text-zinc-950 backdrop-blur-md border border-white/25 text-xs font-bold shadow-xl transition-all active:scale-95"
              >
                {isCopied ? (
                  <><Check className="w-3.5 h-3.5 text-emerald-400" /><span>{isSv ? 'Kopierad!' : 'Copied!'}</span></>
                ) : isPremium ? (
                  <><Lock className="w-3.5 h-3.5 text-amber-400" /><span>Premium</span></>
                ) : (
                  <><Copy className="w-3.5 h-3.5" /><span>{isSv ? 'Kopiera prompt' : 'Copy Prompt'}</span></>
                )}
              </button>
              <span className="mt-2 text-[11px] font-bold text-white/90 truncate max-w-full drop-shadow">
                {title}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const Marquee: React.FC = () => {
  const { prompts, setSelectedPromptForDetail, incrementView, likeOnce, isAdmin } = usePrompts();
  const { language } = useLanguage();
  const { isGuest, setIsAuthModalOpen } = useAuth();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const isSv = language === 'sv';

  const { rowOne, rowTwo } = useMemo(() => {
    const valid = prompts.filter((p) => getPromptImages(p).length > 0);
    if (valid.length === 0) return { rowOne: [], rowTwo: [] };

    // Split into two completely disjoint sets so Row 1 and Row 2 never share the same images
    const firstSet = valid.filter((_, idx) => idx % 2 === 0);
    const secondSet = valid.filter((_, idx) => idx % 2 === 1);

    // Ensure at least 8 items per row for smooth wide-screen infinite scrolling
    const pad = (list: PromptItem[]) => {
      if (list.length === 0) return [];
      const out = [...list];
      while (out.length < 8) out.push(...list);
      return out;
    };

    return {
      rowOne: pad(firstSet),
      rowTwo: pad(secondSet.length > 0 ? secondSet : firstSet),
    };
  }, [prompts]);

  if (rowOne.length === 0) return null;

  const handleOpen = (prompt: PromptItem) => {
    setSelectedPromptForDetail(prompt);
    incrementView(prompt.id);
  };

  const handleCopy = async (e: React.MouseEvent, prompt: PromptItem, key: string) => {
    e.stopPropagation();
    if (isGuest) {
      showToast(
        isSv ? 'Du måste logga in för att kopiera prompten!' : 'You need to sign in to copy this prompt!',
        'warning'
      );
      setIsAuthModalOpen(true);
      return;
    }
    if (prompt.tier === 'premium' && !isAdmin) {
      handleOpen(prompt);
      return;
    }
    const ok = await copyToClipboard(prompt.promptText);
    if (ok) {
      likeOnce(prompt.id);
      setCopiedKey(key);
      showToast(isSv ? 'Prompt kopierad!' : 'Prompt copied!', 'success');
      window.setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1800);
    }
  };

  return (
    <div className="relative w-full overflow-hidden bg-[#070709] py-3 border-y border-white/[0.06] space-y-3">
      {/* Row 1: rolls left ← */}
      <MarqueeTrack
        items={rowOne}
        copiedKey={copiedKey}
        onCopy={handleCopy}
        onOpen={handleOpen}
      />

      {/* Row 2: rolls right → */}
      <MarqueeTrack
        items={rowTwo}
        reverse
        copiedKey={copiedKey}
        onCopy={handleCopy}
        onOpen={handleOpen}
      />

      {/* Smooth Cinema Fade Edges */}
      <div className="absolute top-0 bottom-0 left-0 w-24 bg-gradient-to-r from-[#070709] to-transparent pointer-events-none z-20" />
      <div className="absolute top-0 bottom-0 right-0 w-24 bg-gradient-to-l from-[#070709] to-transparent pointer-events-none z-20" />
    </div>
  );
};
