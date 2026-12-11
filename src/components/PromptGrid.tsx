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
    setSelectedCategory,
    selectedModel,
    selectedTag,
    selectedTier,
    isAdmin,
    goHome,
  } = usePrompts();
  const { t, language, categoryLabel } = useLanguage();
  const isSv = language === 'sv';
  const [viewMode, setViewMode] = useState<'cinema' | 'grid'>('cinema');

  const isDefaultHomeView =
    activeTab === 'all' &&
    selectedCategory === 'Alla' &&
    selectedModel === 'Alla' &&
    selectedTier === 'all' &&
    !searchQuery.trim() &&
    !selectedTag;

  const showCinemaRows = isDefaultHomeView && viewMode === 'cinema';

  const cinemaSections = useMemo(() => {
    if (!showCinemaRows) return null;

    const trending = [...filteredPrompts]
      .sort((a, b) => ((b.likesCount ?? 0) * 3 + (b.viewCount ?? 0)) - ((a.likesCount ?? 0) * 3 + (a.viewCount ?? 0)))
      .slice(0, 12);

    const latest = [...filteredPrompts]
      .sort((a, b) => getDateSortValue(b.createdAt) - getDateSortValue(a.createdAt))
      .slice(0, 12);

    const byCategory = new Map<string, typeof filteredPrompts>();
    filteredPrompts.forEach((p) => {
      const key = p.category || 'Övrigt';
      const list = byCategory.get(key) ?? [];
      list.push(p);
      byCategory.set(key, list);
    });

    const categoryRows = Array.from(byCategory.entries())
      .filter(([, list]) => list.length >= 2)
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 6);

    return { trending, latest, categoryRows };
  }, [filteredPrompts, showCinemaRows]);

  if (isLoadingPrompts) {
    return (
      <section id="prompt-gallery" className="py-8 max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8" aria-busy="true">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-3xl border border-white/[0.07] bg-[#111115]/80 overflow-hidden"
            >
              <div className="w-full pt-[75%] animate-shimmer-bg" />
              <div className="p-5 space-y-3">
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
    <section id="prompt-gallery" className="py-6 sm:py-8 max-w-[90rem] mx-auto px-4 sm:px-6 lg:px-8">
      {/* Cinema Rows vs Full Grid Toggle (shown on default Home view) */}
      {isDefaultHomeView && (
        <div className="flex items-center justify-end mb-5">
          <div className="inline-flex items-center p-1 rounded-xl bg-white/[0.04] border border-white/10">
            <button
              type="button"
              onClick={() => setViewMode('cinema')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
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
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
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
        <div className="space-y-10">
          <CinemaRow
            title={isSv ? 'Trendar just nu' : 'Trending Now'}
            subtitle={isSv ? 'Mest gillade och utforskade promptar' : 'Most liked and viewed community prompts'}
            items={cinemaSections.trending}
            onSeeAll={() => setViewMode('grid')}
            seeAllLabel={isSv ? 'Visa alla' : 'View all'}
          />

          <CinemaRow
            title={isSv ? 'Senaste tillskotten' : 'Latest Drops'}
            subtitle={isSv ? 'Nyligen tillagda AI-promptar' : 'Freshly added AI prompts'}
            items={cinemaSections.latest}
            onSeeAll={() => setViewMode('grid')}
            seeAllLabel={isSv ? 'Visa alla' : 'View all'}
          />

          {cinemaSections.categoryRows.map(([catKey, items]) => (
            <CinemaRow
              key={catKey}
              title={categoryLabel(catKey)}
              items={items}
              onSeeAll={() => setSelectedCategory(catKey)}
              seeAllLabel={isSv ? 'Se kategori' : 'See category'}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredPrompts.map((prompt) => (
            <PromptCard key={prompt.id} prompt={prompt} />
          ))}
        </div>
      )}
    </section>
  );
};
