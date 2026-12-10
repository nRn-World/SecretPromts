import React from 'react';
import { usePrompts } from '../context/PromptContext';
import { useLanguage } from '../context/LanguageContext';
import { PromptCard } from './PromptCard';
import { Sparkles, Heart, FolderPlus, RotateCcw } from 'lucide-react';

export const PromptGrid: React.FC = () => {
  const {
    filteredPrompts,
    isLoadingPrompts,
    activeTab,
    setIsCreateModalOpen,
    searchQuery,
    isAdmin,
    goHome,
  } = usePrompts();
  const { t, language } = useLanguage();
  const isSv = language === 'sv';

  if (isLoadingPrompts) {
    return (
      <section id="prompt-gallery" className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-busy="true">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-3xl border border-zinc-800/80 bg-zinc-900/70 overflow-hidden"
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
                className="mt-6 px-4 py-2 bg-gradient-to-r from-amber-500 to-pink-600 text-white font-bold text-xs rounded-xl shadow-md"
              >
                {t('saveNewPrompt')}
              </button>
            )}
          </div>
        )}

        {activeTab === 'all' && (
          <div className="flex flex-col items-center p-6 rounded-3xl bg-zinc-900/60 border border-zinc-800/80">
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
              className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold border border-zinc-700 transition-colors"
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
    <section id="prompt-gallery" className="py-6 sm:py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {filteredPrompts.map(prompt => (
          <PromptCard key={prompt.id} prompt={prompt} />
        ))}
      </div>
    </section>
  );
};
