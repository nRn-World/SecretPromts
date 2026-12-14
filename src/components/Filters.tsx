import React, { useState } from 'react';
import { usePrompts } from '../context/PromptContext';
import { useLanguage } from '../context/LanguageContext';
import { CANONICAL_MODELS } from '../data/taxonomy';
import { CategoryVisualStrip } from './CategoryVisualStrip';
import {
  Settings, Key, Clock, ThumbsUp, Star, Users,
  SlidersHorizontal, RotateCcw, Crown, X,
} from 'lucide-react';
import { showToast } from './Toast';

const SORT_OPTIONS = [
  { key: 'newest', icon: Clock, labelKey: 'sortNewest' },
  { key: 'likes', icon: ThumbsUp, labelKey: 'sortLikes' },
  { key: 'favorites', icon: Star, labelKey: 'sortFavorites' },
  { key: 'top-users', icon: Users, labelKey: 'sortTopUsers' },
] as const;

export const Filters: React.FC = () => {
  const { t, language } = useLanguage();
  const {
    sortBy, setSortBy, filteredPrompts, isAdmin, isLoadingPrompts,
    setIsManageCategoriesOpen, setIsAdminLoginOpen,
    selectedCategory, selectedModel, setSelectedModel,
    selectedTier, setSelectedTier, goHome,
  } = usePrompts();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const isSv = language === 'sv';

  const activeExtraCount =
    (selectedModel !== 'Alla' ? 1 : 0) +
    (selectedTier !== 'all' ? 1 : 0) +
    (sortBy !== 'newest' ? 1 : 0);

  const hasActiveFilters = selectedCategory !== 'Alla' || activeExtraCount > 0;

  const handleResetFilters = () => {
    goHome();
    setSortBy('newest');
    showToast(isSv ? 'Filter återställda!' : 'Filters reset!', 'info');
  };

  return (
    <div className="max-w-[94rem] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-1">
      {/* Header Row: Browse Categories + Controls */}
      <div className="flex items-center justify-between gap-2 sm:gap-3 mb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.14em] sm:tracking-[0.18em] text-zinc-400 whitespace-nowrap">
            {isSv ? 'Utforska kategorier' : 'Browse Categories'}
          </span>
          {isLoadingPrompts ? (
            <span className="h-5 w-20 rounded-full animate-shimmer-bg shrink-0" aria-hidden="true" />
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/[0.08] text-[10px] font-bold text-zinc-400 tabular-nums whitespace-nowrap shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              {filteredPrompts.length} <span className="hidden xs:inline sm:inline">{t('prompts')}</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsDrawerOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-bold border transition-all whitespace-nowrap ${
              isDrawerOpen || activeExtraCount > 0
                ? 'bg-white text-zinc-950 border-white'
                : 'bg-white/[0.05] hover:bg-white/12 text-zinc-200 border-white/10'
            }`}
          >
            {isDrawerOpen ? <X className="w-3.5 h-3.5" /> : <SlidersHorizontal className="w-3.5 h-3.5" />}
            <span className="sm:hidden">{isSv ? 'Filter' : 'Filters'}</span>
            <span className="hidden sm:inline">{isSv ? 'Filter & Modeller' : 'Filters & Models'}</span>
            {activeExtraCount > 0 && (
              <span className="px-1.5 rounded-full bg-zinc-950 text-white text-[10px] font-black">
                {activeExtraCount}
              </span>
            )}
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              title={isSv ? 'Återställ filter' : 'Reset filters'}
              className="p-1.5 rounded-full bg-white/[0.05] hover:bg-white/15 border border-white/10 text-zinc-400 hover:text-white transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}

          {isAdmin ? (
            <button
              type="button"
              onClick={() => setIsManageCategoriesOpen(true)}
              title={t('manageCategoriesTitle')}
              className="p-1.5 rounded-full bg-white/[0.05] hover:bg-white/15 border border-white/10 text-zinc-300 hover:text-white transition-colors"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsAdminLoginOpen(true)}
              title={t('adminLoginTitle')}
              className="p-1.5 rounded-full bg-white/[0.05] hover:bg-white/15 border border-white/10 text-zinc-500 hover:text-zinc-200 transition-colors"
            >
              <Key className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Visual Category Thumbnail Strip */}
      <CategoryVisualStrip />

      {/* Collapsible Minimal Filter Drawer (Sort + AI Models + Tier) */}
      {isDrawerOpen && (
        <div className="mt-3 p-4 rounded-2xl bg-[#111116]/95 border border-white/10 space-y-4 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mr-1.5">
                {t('sortBy')}
              </span>
              {SORT_OPTIONS.map(({ key, icon: Icon, labelKey }) => {
                const active = sortBy === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSortBy(key)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      active
                        ? 'bg-white text-zinc-950'
                        : 'bg-white/[0.05] text-zinc-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>
                      {key === 'top-users'
                        ? (isSv ? 'Toppskapare' : 'Top Creators')
                        : t(labelKey)}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1 bg-black/50 p-1 rounded-lg border border-white/10">
              {(['all', 'free', 'premium'] as const).map((tierKey) => (
                <button
                  key={tierKey}
                  type="button"
                  onClick={() => setSelectedTier(tierKey)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                    selectedTier === tierKey
                      ? tierKey === 'premium'
                        ? 'bg-amber-400 text-zinc-950'
                        : 'bg-white text-zinc-950'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {tierKey === 'premium' && <Crown className="w-3 h-3" />}
                  <span>
                    {tierKey === 'all' ? (isSv ? 'Alla' : 'All') : tierKey === 'free' ? (isSv ? 'Gratis' : 'Free') : 'Premium'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-white/[0.07]">
            <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mr-1.5">
              {isSv ? 'AI-Modeller' : 'AI Models'}
            </span>
            <button
              type="button"
              onClick={() => setSelectedModel('Alla')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                selectedModel === 'Alla'
                  ? 'bg-white text-zinc-950'
                  : 'bg-white/[0.05] text-zinc-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {isSv ? 'Alla modeller' : 'All models'}
            </button>
            {CANONICAL_MODELS.map((model) => (
              <button
                key={model}
                type="button"
                onClick={() => setSelectedModel(model)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  selectedModel === model
                    ? 'bg-white text-zinc-950'
                    : 'bg-white/[0.05] text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {model}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
