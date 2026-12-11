import React, { useEffect, useMemo, useState } from 'react';
import {
  Search, Sparkles, Copy, Check, Play, ChevronLeft, ChevronRight, Lock,
} from 'lucide-react';
import { usePrompts } from '../context/PromptContext';
import { useLanguage } from '../context/LanguageContext';
import { getPromptImages } from '../utils/images';
import { copyToClipboard } from '../utils/clipboard';
import { showToast } from './Toast';

export const Hero: React.FC = () => {
  const {
    prompts, searchQuery, setSearchQuery, selectedCategory,
    setSelectedPromptForDetail, incrementView, isAdmin,
    totalPrompts, totalAuthors, totalLikes,
  } = usePrompts();
  const { t, language, promptTitle, categoryLabel } = useLanguage();

  const [slideIdx, setSlideIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const featuredPrompts = useMemo(() => {
    const withImages = prompts.filter((p) => getPromptImages(p).length > 0);
    return withImages.slice(0, 6);
  }, [prompts]);

  useEffect(() => {
    if (featuredPrompts.length <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % featuredPrompts.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [featuredPrompts.length, isPaused]);

  if (selectedCategory !== 'Alla') return null;

  const isSv = language === 'sv';
  const safeIdx = featuredPrompts.length > 0 ? slideIdx % featuredPrompts.length : 0;
  const active = featuredPrompts[safeIdx];
  const activeImages = active ? getPromptImages(active) : [];
  const heroImg = activeImages[0] ?? '';
  const isPremium = active?.tier === 'premium';
  const displayTitle = active ? promptTitle(active.id, active.title, active.isCustom) : t('heroTitleLine1');

  const handleCopyFeatured = async () => {
    if (!active) return;
    if (isPremium && !isAdmin) {
      setSelectedPromptForDetail(active);
      incrementView(active.id);
      return;
    }
    const ok = await copyToClipboard(active.promptText);
    if (ok) {
      setCopiedId(active.id);
      showToast(isSv ? 'Prompt kopierad!' : 'Prompt copied!', 'success');
      window.setTimeout(() => setCopiedId((curr) => (curr === active.id ? null : curr)), 2000);
    }
  };

  const handleOpenFeatured = () => {
    if (!active) return;
    setSelectedPromptForDetail(active);
    incrementView(active.id);
  };

  const stepSlide = (delta: number) => {
    if (featuredPrompts.length <= 1) return;
    setSlideIdx((prev) => (prev + delta + featuredPrompts.length) % featuredPrompts.length);
  };

  const trendingTags = isSv
    ? ['Porträtt', 'Fashion', '3D', 'Cyberpunk', 'Logotyp', 'Minimalism']
    : ['Portrait', 'Fashion', '3D', 'Cyberpunk', 'Logo', 'Minimalism'];

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden bg-[#08080a] border-b border-white/[0.06]"
    >
      {/* Full-bleed atmospheric cinema backdrop */}
      {heroImg && (
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <img
            key={heroImg}
            src={heroImg}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover scale-110 blur-3xl opacity-35 transition-opacity duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#08080a] via-[#08080a]/80 to-[#08080a]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08080a] via-[#08080a]/40 to-[#08080a]/60" />
        </div>
      )}

      <div className="relative z-10 max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-8 sm:pt-12 sm:pb-10">
        {/* Main Cinematic Spotlight */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center min-h-[340px] sm:min-h-[410px]">
          {/* Left Editorial Copy */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-300">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 backdrop-blur-md border border-white/15 text-white">
                <Sparkles className="w-3 h-3 text-amber-400" />
                {isSv ? 'Utvald Prompt' : 'Featured Showcase'}
              </span>
              {active && (
                <>
                  <span className="px-2.5 py-1 rounded-md bg-black/50 border border-white/10 text-zinc-200">
                    {active.model}
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-black/50 border border-white/10 text-zinc-400">
                    AR {active.aspectRatio}
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-black/50 border border-white/10 text-purple-300">
                    {categoryLabel(active.category)}
                  </span>
                </>
              )}
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white uppercase leading-[1.03] drop-shadow-2xl">
              {displayTitle}
            </h1>

            <p className="text-sm sm:text-base text-zinc-300/90 max-w-2xl leading-relaxed line-clamp-3">
              {active?.description || t('heroDescription')}
            </p>

            {/* Netflix / A24 Primary Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleCopyFeatured}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs sm:text-sm font-black uppercase tracking-wider shadow-xl shadow-white/10 transition-all active:scale-95"
              >
                {copiedId === active?.id ? (
                  <><Check className="w-4 h-4 text-emerald-600" /><span>{isSv ? 'Kopierad!' : 'Copied!'}</span></>
                ) : isPremium && !isAdmin ? (
                  <><Lock className="w-4 h-4" /><span>{isSv ? 'Lås upp prompt' : 'Unlock Prompt'}</span></>
                ) : (
                  <><Copy className="w-4 h-4" /><span>{isSv ? 'Kopiera prompt' : 'Copy Prompt'}</span></>
                )}
              </button>

              <button
                type="button"
                onClick={handleOpenFeatured}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/15 text-white text-xs sm:text-sm font-bold uppercase tracking-wider transition-all active:scale-95"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isSv ? 'Utforska' : 'Explore'}</span>
              </button>

              {featuredPrompts.length > 1 && (
                <div className="flex items-center gap-1.5 ml-auto sm:ml-2">
                  <button
                    type="button"
                    onClick={() => stepSlide(-1)}
                    aria-label="Previous featured prompt"
                    className="p-2.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-zinc-200 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepSlide(1)}
                    aria-label="Next featured prompt"
                    className="p-2.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-zinc-200 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Slide Indicator Bars */}
            {featuredPrompts.length > 1 && (
              <div className="flex items-center gap-2 pt-1">
                {featuredPrompts.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    aria-label={`Spotlight ${idx + 1}`}
                    className={`h-1 rounded-full transition-all duration-300 ${
                      idx === safeIdx ? 'w-10 bg-white' : 'w-4 bg-white/25 hover:bg-white/50'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right Uncropped Cinema Poster Frame */}
          {heroImg && (
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <button
                type="button"
                onClick={handleOpenFeatured}
                className="group relative w-full max-w-[360px] sm:max-w-[400px] aspect-[4/4] sm:aspect-[4/4] rounded-2xl overflow-hidden bg-black/60 border border-white/15 shadow-2xl shadow-black/80 transition-transform duration-500 hover:scale-[1.02] focus:outline-none"
                aria-label={displayTitle}
              >
                <img
                  src={heroImg}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-35"
                />
                <img
                  src={heroImg}
                  alt={displayTitle}
                  className="relative z-10 w-full h-full object-contain p-2 transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </button>
            </div>
          )}
        </div>

        {/* Integrated Cinema Search + Stats Bar */}
        <div className="mt-8 pt-6 border-t border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex-1 max-w-2xl">
            <div className="relative flex items-center bg-white/[0.05] hover:bg-white/[0.07] focus-within:bg-white/[0.09] rounded-xl border border-white/10 focus-within:border-white/25 transition-colors">
              <Search className="absolute left-3.5 w-4 h-4 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchPlaceholder')}
                className="w-full pl-10 pr-20 py-3 bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none font-medium"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 px-2.5 py-1 text-xs text-zinc-300 hover:text-white bg-white/10 rounded-lg transition-colors"
                >
                  {t('clear')}
                </button>
              )}
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="uppercase tracking-widest text-[10px] font-bold text-zinc-500 mr-1">
                {isSv ? 'Populärt:' : 'Trending:'}
              </span>
              {trendingTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSearchQuery(tag)}
                  className="px-2.5 py-0.5 rounded-full bg-white/[0.05] hover:bg-white/15 border border-white/10 text-zinc-300 hover:text-white font-semibold transition-colors"
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>

          {/* Minimal A24-style Telemetry Stats */}
          <div className="flex items-center gap-6 text-xs text-zinc-400 shrink-0">
            <div>
              <p className="text-lg font-black text-white leading-none">{totalPrompts}+</p>
              <p className="text-[10px] uppercase tracking-widest text-zinc-500 mt-1">{t('statsPrompts')}</p>
            </div>
            <div className="w-px h-7 bg-white/10" />
            <div>
              <p className="text-lg font-black text-white leading-none">{totalAuthors}+</p>
              <p className="text-[10px] uppercase tracking-widest text-zinc-500 mt-1">{t('statsAuthors')}</p>
            </div>
            <div className="w-px h-7 bg-white/10" />
            <div>
              <p className="text-lg font-black text-white leading-none">{totalLikes}+</p>
              <p className="text-[10px] uppercase tracking-widest text-zinc-500 mt-1">{t('statsLikes')}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
