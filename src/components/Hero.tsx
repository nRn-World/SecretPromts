import React, { useEffect, useMemo, useState } from 'react';
import {
  Search, Sparkles, Copy, Check, Play, ChevronLeft, ChevronRight, Lock, Shuffle,
} from 'lucide-react';
import { usePrompts } from '../context/PromptContext';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { getPromptImages } from '../utils/images';
import { copyToClipboard } from '../utils/clipboard';
import { showToast } from './Toast';
import { Marquee } from './Marquee';

function isWideAspect(ar?: string): boolean {
  if (!ar) return false;
  const parts = ar.split(':').map(Number);
  return parts.length === 2 && parts[0] > parts[1];
}

export const Hero: React.FC = () => {
  const {
    prompts, searchQuery, setSearchQuery, selectedCategory,
    setSelectedPromptForDetail, incrementView, likeOnce, isAdmin,
    totalPrompts, totalLikes,
  } = usePrompts();
  const { t, language, promptTitle, categoryLabel } = useLanguage();
  const { isGuest, setIsAuthModalOpen } = useAuth();

  const [slideIdx, setSlideIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Pick up to 6 diverse spotlight prompts (preferring wide/cinematic shots first, then diverse categories)
  const featuredPrompts = useMemo(() => {
    const withImages = prompts.filter((p) => getPromptImages(p).length > 0);
    const wide = withImages.filter((p) => isWideAspect(p.aspectRatio));
    const rest = withImages.filter((p) => !isWideAspect(p.aspectRatio));
    const ordered = [...wide, ...rest];

    const seenCats = new Set<string>();
    const diverse: typeof withImages = [];
    for (const p of ordered) {
      if (!seenCats.has(p.category) && diverse.length < 6) {
        seenCats.add(p.category);
        diverse.push(p);
      }
    }
    for (const p of ordered) {
      if (diverse.length >= 6) break;
      if (!diverse.some((d) => d.id === p.id)) diverse.push(p);
    }
    return diverse;
  }, [prompts]);

  useEffect(() => {
    if (featuredPrompts.length <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % featuredPrompts.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [featuredPrompts.length, isPaused]);

  if (selectedCategory !== 'Alla') return null;

  const isSv = language === 'sv';
  const safeIdx = featuredPrompts.length > 0 ? slideIdx % featuredPrompts.length : 0;
  const active = featuredPrompts[safeIdx];
  const heroImg = active ? (getPromptImages(active)[0] ?? '') : '';
  const isPremium = active?.tier === 'premium';
  const displayTitle = active ? promptTitle(active.id, active.title, active.isCustom) : t('heroTitleLine1');

  const handleCopyFeatured = async () => {
    if (!active) return;
    if (isGuest) {
      showToast(
        isSv ? 'Du måste logga in för att kopiera prompten!' : 'You need to sign in to copy this prompt!',
        'warning'
      );
      setIsAuthModalOpen(true);
      return;
    }
    if (isPremium && !isAdmin) {
      setSelectedPromptForDetail(active);
      incrementView(active.id);
      return;
    }
    const ok = await copyToClipboard(active.promptText);
    if (ok) {
      likeOnce(active.id);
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

  const handleSurpriseMe = () => {
    if (prompts.length === 0) return;
    const random = prompts[Math.floor(Math.random() * prompts.length)];
    setSelectedPromptForDetail(random);
    incrementView(random.id);
  };

  const stepSlide = (delta: number) => {
    if (featuredPrompts.length <= 1) return;
    setSlideIdx((prev) => (prev + delta + featuredPrompts.length) % featuredPrompts.length);
  };

  return (
    <>
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden bg-[#070709] min-h-[300px] sm:min-h-[330px] lg:min-h-[355px] flex items-end"
    >
      {/* FULL-BLEED CINEMA BACKDROP + ZERO-ZOOM FEATHERED HERO IMAGE */}
      {heroImg && (
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          {/* Layer 1: Rich full-bleed color & lighting atmosphere across the entire hero (no black void) */}
          <img
            key={`bg-${heroImg}`}
            src={heroImg}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center scale-110 blur-2xl opacity-50 transition-all duration-700"
          />

          {/* Layer 2: Crisp, 100% UNCROPPED & ZERO-ZOOM subject melted seamlessly into the right side */}
          <div className="absolute inset-y-0 right-0 w-full sm:w-[68%] lg:w-[62%] flex items-center justify-center sm:justify-end pr-0 sm:pr-[4%] lg:pr-[8%]">
            <div
              className="relative h-full max-w-full flex items-center justify-center"
              style={{
                maskImage:
                  'linear-gradient(to right, transparent 0%, black 14%, black 88%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 6%, black 86%, transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(to right, transparent 0%, black 14%, black 88%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 6%, black 86%, transparent 100%)',
                maskComposite: 'intersect',
                WebkitMaskComposite: 'source-in',
              }}
            >
              <img
                key={`fg-${heroImg}`}
                src={heroImg}
                alt=""
                aria-hidden="true"
                className="h-full w-auto max-w-full object-contain opacity-95 transition-all duration-700"
              />
            </div>
          </div>

          {/* Silky Netflix / A24 Left & Bottom Fade-to-Black Vignettes */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#070709] via-[#070709]/80 via-[34%] to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/25 via-[22%] to-[#070709]/30" />
        </div>
      )}

      {/* FOREGROUND EDITORIAL CONTENT */}
      <div className="relative z-10 w-full max-w-[94rem] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-5 sm:pt-8 sm:pb-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          {/* Left A24 / Netflix Editorial Block */}
          <div className="max-w-xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em]">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/12 backdrop-blur-md border border-white/15 text-white">
                <Sparkles className="w-3 h-3 text-amber-400" />
                {isSv ? 'Utvald Prompt' : 'Featured Prompt'}
              </span>
              {active && (
                <>
                  <span className="px-2 py-1 rounded-md bg-black/55 backdrop-blur-md border border-white/10 text-zinc-200">
                    {active.model}
                  </span>
                  <span className="px-2 py-1 rounded-md bg-black/55 backdrop-blur-md border border-white/10 text-zinc-300">
                    AR {active.aspectRatio}
                  </span>
                  <span className="px-2 py-1 rounded-md bg-black/55 backdrop-blur-md border border-white/10 text-purple-200">
                    {categoryLabel(active.category)}
                  </span>
                </>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white uppercase leading-[1.02] drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)]">
              {displayTitle}
            </h1>

            <p className="text-xs sm:text-sm text-zinc-200/90 leading-snug line-clamp-2 drop-shadow">
              {active?.description || t('heroDescription')}
            </p>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={handleCopyFeatured}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-black uppercase tracking-wider shadow-xl shadow-black/50 transition-all active:scale-95"
              >
                {copiedId === active?.id ? (
                  <><Check className="w-4 h-4 text-emerald-600" /><span>{isSv ? 'Kopierad!' : 'Copied!'}</span></>
                ) : isPremium && !isAdmin ? (
                  <><Lock className="w-3.5 h-3.5" /><span>{isSv ? 'Lås upp' : 'Unlock'}</span></>
                ) : (
                  <><Copy className="w-3.5 h-3.5" /><span>{isSv ? 'Kopiera prompt' : 'Copy Prompt'}</span></>
                )}
              </button>

              <button
                type="button"
                onClick={handleOpenFeatured}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/12 hover:bg-white/22 backdrop-blur-md border border-white/20 text-white text-xs font-bold uppercase tracking-wider transition-all active:scale-95"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isSv ? 'Utforska' : 'Explore'}</span>
              </button>

              <button
                type="button"
                onClick={handleSurpriseMe}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-black/45 hover:bg-black/70 backdrop-blur-md border border-white/15 text-zinc-200 hover:text-white text-xs font-bold transition-all active:scale-95"
                title={isSv ? 'Öppna en slumpad prompt' : 'Open a random prompt'}
              >
                <Shuffle className="w-3.5 h-3.5 text-amber-400" />
                <span>{isSv ? 'Slumpa' : 'Surprise Me'}</span>
              </button>
            </div>

            {/* Integrated Sleek Search Bar + Telemetry */}
            <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1 flex items-center bg-black/55 hover:bg-black/65 focus-within:bg-black/80 backdrop-blur-xl rounded-xl border border-white/15 focus-within:border-white/35 transition-colors">
                <Search className="absolute left-3 w-4 h-4 text-zinc-400" />
                <input
                  id="hero-prompt-search"
                  name="search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="w-full pl-9 pr-14 py-2 bg-transparent text-xs text-white placeholder-zinc-400 focus:outline-none font-medium"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 px-2 py-1 text-[11px] text-zinc-300 hover:text-white bg-white/10 rounded-lg"
                  >
                    {t('clear')}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3 text-[11px] text-zinc-300 shrink-0 px-1 drop-shadow">
                <span><strong className="text-white font-black">{totalPrompts}+</strong> {t('statsPrompts')}</span>
                <span className="text-white/25">•</span>
                <span><strong className="text-white font-black">{totalLikes}+</strong> {t('statsLikes')}</span>
              </div>
            </div>
          </div>

          {/* Right Bottom Floating Glass Filmstrip Picker (keeps the full-bleed hero image clean!) */}
          {featuredPrompts.length > 1 && (
            <div className="flex items-center gap-2 self-start lg:self-end bg-black/50 backdrop-blur-xl p-2 rounded-2xl border border-white/15 shadow-2xl">
              <button
                type="button"
                onClick={() => stepSlide(-1)}
                aria-label="Previous featured"
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-zinc-200 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1.5">
                {featuredPrompts.map((item, idx) => {
                  const thumb = getPromptImages(item)[0] ?? '';
                  const isActive = idx === safeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSlideIdx(idx)}
                      className={`relative w-12 h-14 sm:w-14 sm:h-16 rounded-xl overflow-hidden bg-zinc-950 border transition-all duration-300 ${
                        isActive
                          ? 'border-white ring-2 ring-white/50 scale-105 opacity-100'
                          : 'border-white/15 opacity-60 hover:opacity-100'
                      }`}
                      title={promptTitle(item.id, item.title, item.isCustom)}
                    >
                      {thumb && (
                        <img
                          src={thumb}
                          alt={promptTitle(item.id, item.title, item.isCustom)}
                          className="w-full h-full object-cover object-[center_20%]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => stepSlide(1)}
                aria-label="Next featured"
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-zinc-200 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
    <Marquee />
    </>
  );
};
