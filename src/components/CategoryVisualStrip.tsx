import React, { useMemo, useRef } from 'react';
import { ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import { usePrompts } from '../context/PromptContext';
import { useLanguage } from '../context/LanguageContext';
import { CANONICAL_CATEGORIES, getCategorySlug } from '../data/taxonomy';
import { buildAppPath } from '../utils/router';
import { getPromptImages } from '../utils/images';

export const CategoryVisualStrip: React.FC = () => {
  const { prompts, selectedCategory, setSelectedCategory, isLoadingPrompts } = usePrompts();
  const { language, categoryLabel } = useLanguage();
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const isSv = language === 'sv';

  const categoryCards = useMemo(() => {
    const counts = new Map<string, number>();
    const thumbs = new Map<string, string>();

    prompts.forEach((p) => {
      counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
      if (!thumbs.has(p.category)) {
        const img = getPromptImages(p)[0];
        if (img) thumbs.set(p.category, img);
      }
    });

    // Only show non-empty categories, using the single canonical categoryLabel() everywhere
    const mapped = CANONICAL_CATEGORIES.map((cat) => ({
      key: cat.key,
      slug: getCategorySlug(cat.key) ?? cat.slug,
      label: categoryLabel(cat.key),
      count: counts.get(cat.key) ?? 0,
      thumb: thumbs.get(cat.key) ?? '',
    })).filter((cat) => cat.count > 0);

    return mapped.sort((a, b) => b.count - a.count);
  }, [prompts, categoryLabel]);

  const firstThumb = useMemo(() => {
    for (const p of prompts) {
      const img = getPromptImages(p)[0];
      if (img) return img;
    }
    return '';
  }, [prompts]);

  const scroll = (dir: -1 | 1) => {
    scrollerRef.current?.scrollBy({ left: dir * 420, behavior: 'smooth' });
  };

  if (isLoadingPrompts) {
    return (
      <div className="flex items-center gap-2.5 overflow-hidden py-1" aria-busy="true">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-[50px] w-32 rounded-xl border border-white/[0.06] animate-shimmer-bg shrink-0"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="relative group/cats">
      <div
        ref={scrollerRef}
        className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1 scroll-smooth"
      >
        {/* "All" Visual Card */}
        <a
          href={buildAppPath({ type: 'home' })}
          onClick={(e) => {
            e.preventDefault();
            setSelectedCategory('Alla');
          }}
          className={`group relative flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-xl border transition-all shrink-0 ${
            selectedCategory === 'Alla'
              ? 'bg-white text-zinc-950 border-white shadow-lg shadow-white/10'
              : 'bg-[#121217] hover:bg-[#1a1a22] text-zinc-200 border-white/[0.08] hover:border-white/20'
          }`}
        >
          <div className="relative w-9 h-9 rounded-lg overflow-hidden bg-zinc-900 shrink-0 flex items-center justify-center">
            {firstThumb ? (
              <img src={firstThumb} alt="" className="w-full h-full object-cover opacity-85" />
            ) : (
              <Layers className="w-4 h-4 text-zinc-400" />
            )}
          </div>
          <div className="leading-tight">
            <p className="text-xs font-black whitespace-nowrap">{categoryLabel('Alla')}</p>
            <p className={`text-[10px] font-bold ${selectedCategory === 'Alla' ? 'text-zinc-600' : 'text-zinc-500'}`}>
              {prompts.length} {isSv ? 'st' : 'items'}
            </p>
          </div>
        </a>

        {/* Category Visual Cards */}
        {categoryCards.map((cat) => {
          const active = selectedCategory === cat.key;
          return (
            <a
              key={cat.key}
              href={buildAppPath({ type: 'category', slug: cat.slug, categoryKey: cat.key })}
              onClick={(e) => {
                e.preventDefault();
                setSelectedCategory(cat.key);
              }}
              className={`group relative flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-xl border transition-all shrink-0 ${
                active
                  ? 'bg-white text-zinc-950 border-white shadow-lg shadow-white/10'
                  : cat.count > 0
                    ? 'bg-[#121217] hover:bg-[#1a1a22] text-zinc-200 border-white/[0.08] hover:border-white/25'
                    : 'bg-[#0e0e12]/70 hover:bg-[#16161c] text-zinc-400 border-white/[0.05] opacity-70 hover:opacity-100'
              }`}
            >
              {cat.thumb ? (
                <div className="relative w-9 h-9 rounded-lg overflow-hidden bg-zinc-950 shrink-0 border border-white/10">
                  <img
                    src={cat.thumb}
                    alt=""
                    loading="lazy"
                    className="w-full h-full object-cover object-top bg-zinc-950 transition-transform duration-300 group-hover:scale-110"
                  />
                </div>
              ) : (
                <div className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/[0.06] shrink-0 flex items-center justify-center">
                  <Layers className="w-3.5 h-3.5 text-zinc-500" />
                </div>
              )}
              <div className="leading-tight">
                <p className="text-xs font-bold whitespace-nowrap">{cat.label}</p>
                <p className={`text-[10px] font-semibold ${active ? 'text-zinc-600' : 'text-zinc-500'}`}>
                  {cat.count} {cat.count === 1 ? 'prompt' : (isSv ? 'promptar' : 'prompts')}
                </p>
              </div>
            </a>
          );
        })}
      </div>

      {/* Subtle Scroll Arrows on Desktop Hover */}
      <button
        type="button"
        onClick={() => scroll(-1)}
        aria-label="Scroll categories left"
        className="hidden md:flex items-center justify-center absolute left-0 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/85 hover:bg-black border border-white/15 text-white opacity-0 group-hover/cats:opacity-100 transition-opacity shadow-lg z-10"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => scroll(1)}
        aria-label="Scroll categories right"
        className="hidden md:flex items-center justify-center absolute right-0 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/85 hover:bg-black border border-white/15 text-white opacity-0 group-hover/cats:opacity-100 transition-opacity shadow-lg z-10"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
};
