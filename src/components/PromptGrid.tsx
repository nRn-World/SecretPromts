import React, { useMemo, useState } from 'react';
import { usePrompts } from '../context/PromptContext';
import { useLanguage } from '../context/LanguageContext';
import { PromptCard } from './PromptCard';
import { CinemaRow } from './CinemaRow';
import { Sparkles, Heart, FolderPlus, RotateCcw, Film, LayoutGrid } from 'lucide-react';
import { getDateSortValue } from '../utils/date';

export const PromptGrid: React.FC = () => {
  const {
    filteredPrompts,
    isLoadingPrompts,
    activeTab,
    setIsCreateModalOpen,
    searchQuery,
    selectedCategory,
    selectedModel,
    selectedTag,
    selectedTier,
    isAdmin,
    goHome,
  } = usePrompts();
  const { t, language } = useLanguage();
  const isSv = language === 'sv';
  const [viewMode, setViewMode] = useState<'cinema' | 'grid'>('cinema');

  const isDefaultHomeView =
    activeTab === 'all' &&
    selectedCategory === 'Alla' &&
    selectedModel === 'Alla' &&
    selectedTier === 'all' &&
    !searchQuery.trim() &&
    (!selectedTag || selectedTag === 'Alla');

  const showCinemaRows = isDefaultHomeView && viewMode === 'cinema';

  const cinemaSections = useMemo(() => {
    if (!showCinemaRows) return null;

    const trending = [...filteredPrompts]
      .sort((a, b) => ((b.likesCount ?? 0) * 3 + (b.viewCount ?? 0)) - ((a.likesCount ?? 0) * 3 + (a.viewCount ?? 0)))
      .slice(0, 10);

    const trendingIds = new Set(trending.map((p) => p.id));

    // Strictly exclude Top 10 from Latest Drops so zero images repeat across rows
    const sortedByNewest = [...filteredPrompts].sort(
      (a, b) => getDateSortValue(b.createdAt) - getDateSortValue(a.createdAt)
    );
    const latest = sortedByNewest.filter((p) => !trendingIds.has(p.id)).slice(0, 10);

    const shownIds = new Set([...trendingIds, ...latest.map((p) => p.id)]);
    // Remaining gallery items never shown above — 100% unique scroll experience
    const remaining = sortedByNewest.filter((p) => !shownIds.has(p.id));

    return { trending, latest, remaining };
  }, [filteredPrompts, showCinemaRows]);

  if (isLoadingPrompts) {
    return (
      <section id="prompt-gallery" className="py-6 sm:py-8 max-w-[94rem] mx-auto px-4 sm:px-6 lg:px-8" aria-busy="true">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 gap-5">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-white/[0.07] bg-[#111115]/80 overflow-hidden"
            >
              <div className="w-full aspect-[4/5] animate-shimmer-bg" />
              <div className="p-4 space-y-2.5">
                <div className="h-3 w-20 rounded bg-zinc-800 animate-pulse" />
                <div className="h-4 w-3/4 rounded bg-zinc-800 animate-pulse" />
                <div className="h-3 w-full rounded bg-zinc-800/70 animate-pulse" />
                <div className="h-9 w-full rounded-xl bg-zinc-800/80 animate-pulse mt-2" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (filteredPrompts.length === 0) {
    return (
      <section id="prompt-gallery" className="py-16 text-center max-w-md mx-auto px-4">
        {activeTab === 'favorites' && (
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-pink-500/10 text-pink-500 flex items-center justify-center mb-4">
              <Heart className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">{t('noFavoritesTitle')}</h3>
            <p className="mt-2 text-sm text-zinc-400">{t('noFavoritesText')}</p>
          </div>
        )}

        {activeTab === 'my-creations' && (
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-purple-500/10 text-purple-400 flex items-center justify-center mb-4">
              <FolderPlus className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">{t('noCustomTitle')}</h3>
            <p className="mt-2 text-sm text-zinc-400">{t('noCustomText')}</p>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(true)}
                className="mt-6 px-4 py-2 bg-white text-zinc-950 font-bold text-xs rounded-xl shadow-md"
              >
                {t('saveNewPrompt')}
              </button>
            )}
          </div>
        )}

        {activeTab === 'all' && (
          <div className="flex flex-col items-center p-6 rounded-3xl bg-[#111115]/80 border border-white/10">
            <div className="w-12 h-12 rounded-full bg-amber-500/10 text-amber-400 flex items-center justify-center mb-4">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">
              {isSv ? 'Inga promptar hittades' : 'No prompts found'}
            </h3>
            <p className="mt-2 text-sm text-zinc-400">
              {searchQuery
                ? t('noResultsText', { query: searchQuery })
                : (isSv
                    ? 'Prova att rensa dina filter eller utforska en annan kategori.'
                    : 'Try resetting your filters or exploring another category.')}
            </p>
            <button
              type="button"
              onClick={goHome}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isSv ? 'Visa alla promptar' : 'Show all prompts'}</span>
            </button>
          </div>
        )}
      </section>
    );
  }

  return (
    <section id="prompt-gallery" className="py-5 sm:py-7 max-w-[94rem] mx-auto px-4 sm:px-6 lg:px-8">
      {/* Cinema Rows vs Full Grid Toggle (shown on default Home view) */}
      {isDefaultHomeView && (
        <div className="flex items-center justify-stretch sm:justify-end mb-4 sm:mb-5">
          <div className="w-full sm:w-auto flex sm:inline-flex items-center p-1 rounded-xl bg-white/[0.04] border border-white/10">
            <button
              type="button"
              onClick={() => setViewMode('cinema')}
              className={`flex-1 sm:flex-initial justify-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'cinema'
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              <span>{isSv ? 'Cinema-rader' : 'Cinema Rows'}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`flex-1 sm:flex-initial justify-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === 'grid'
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{isSv ? 'Alla i rutnät' : 'All Grid'}</span>
            </button>
          </div>
        </div>
      )}

      {showCinemaRows && cinemaSections ? (
        <div className="space-y-10 sm:space-y-12">
          <CinemaRow
            title={isSv ? 'Topp 10 — Trendar just nu' : 'Top 10 — Trending Now'}
            subtitle={isSv ? 'Mest gillade och utforskade promptar' : 'Most liked and viewed community prompts'}
            items={cinemaSections.trending}
            ranked
            onSeeAll={() => setViewMode('grid')}
            seeAllLabel={isSv ? 'Visa alla' : 'View all'}
          />

          {cinemaSections.latest.length > 0 && (
            <CinemaRow
              title={isSv ? 'Senaste tillskotten' : 'Latest Drops'}
              subtitle={isSv ? 'Nyligen tillagda AI-promptar' : 'Freshly added AI prompts'}
              items={cinemaSections.latest}
              onSeeAll={() => setViewMode('grid')}
              seeAllLabel={isSv ? 'Visa alla' : 'View all'}
            />
          )}

          {/* Remaining unique prompts — zero duplicates anywhere on the page */}
          {cinemaSections.remaining.length > 0 && (
            <div className="space-y-4 border-t border-white/[0.06] pt-8">
              <div className="flex flex-wrap items-end justify-between gap-3 px-1">
                <div>
                  <h2 className="text-lg sm:text-xl font-black tracking-tight text-white flex items-center gap-2.5">
                    <span>{isSv ? 'Mer att upptäcka' : 'More to Discover'}</span>
                    <span className="text-[11px] font-bold text-zinc-500 tracking-normal tabular-nums">
                      {cinemaSections.remaining.length}
                    </span>
                  </h2>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {isSv
                      ? 'Fler unika AI-promptar från galleriet — utan dubbletter'
                      : 'More unique AI prompts from the gallery — zero duplicates'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/12 border border-white/10 text-xs font-bold text-zinc-300 hover:text-white transition-colors"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    {isSv
                      ? `Visa alla ${filteredPrompts.length} i rutnät`
                      : `View all ${filteredPrompts.length} in Grid`}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 gap-5">
                {cinemaSections.remaining.map((prompt) => (
                  <PromptCard key={prompt.id} prompt={prompt} />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 gap-5">
          {filteredPrompts.map((prompt) => (
            <PromptCard key={prompt.id} prompt={prompt} />
          ))}
        </div>
      )}
    </section>
  );
};
