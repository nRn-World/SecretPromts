import React, { useMemo } from 'react';
import { usePrompts } from '../context/PromptContext';
import { useLanguage } from '../context/LanguageContext';
import { PromptCard } from './PromptCard';
import { Sparkles, Heart, FolderPlus, RotateCcw } from 'lucide-react';

export const PromptGrid: React.FC = () => {
  const {
    filteredPrompts,
    activeTab,
    setIsCreateModalOpen,
    searchQuery,
    isAdmin,
    goHome,
  } = usePrompts();
  const { t, language } = useLanguage();
  const isSv = language === 'sv';

  // Deduplicate prompts strictly so no card ever repeats on the page
  const uniquePrompts = useMemo(() => {
    const seen = new Set<string>();
    return filteredPrompts.filter((p) => {
      const key = p.id || p.title;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [filteredPrompts]);

  if (uniquePrompts.length === 0) {
    return (
      <section id="prompt-gallery" className="py-16 text-center max-w-md mx-auto px-4">
        {activeTab === 'favorites' && (
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-pink-500/10 text-pink-500 flex items-center justify-center mb-4">
              <Heart className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">{t('noFavoritesTitle')}</h3>
            <p className="mt-2 text-sm text-zinc-300">{t('noFavoritesText')}</p>
          </div>
        )}

        {activeTab === 'my-creations' && (
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-purple-500/10 text-purple-400 flex items-center justify-center mb-4">
              <FolderPlus className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">{t('noCustomTitle')}</h3>
            <p className="mt-2 text-sm text-zinc-300">{t('noCustomText')}</p>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(true)}
                className="mt-6 px-4 py-2.5 min-h-[44px] bg-white text-zinc-950 font-bold text-xs rounded-xl shadow-md"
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
            <p className="mt-2 text-sm text-zinc-300">
              {searchQuery
                ? t('noResultsText', { query: searchQuery })
                : (isSv
                    ? 'Prova att rensa dina filter eller utforska en annan kategori.'
                    : 'Try resetting your filters or exploring another category.')}
            </p>
            <button
              type="button"
              onClick={goHome}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 transition-colors"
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
    <section id="prompt-gallery" className="py-6 sm:py-8 max-w-[94rem] mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-4 mb-5">
        <h2 className="text-lg sm:text-xl font-bold text-white">
          {isSv ? 'Alla promptar' : 'Prompt Directory'}
          <span className="ml-2 text-sm font-normal text-zinc-400">({uniquePrompts.length})</span>
        </h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {uniquePrompts.map((prompt) => (
          <PromptCard key={prompt.id} prompt={prompt} />
        ))}
      </div>
    </section>
  );
};
