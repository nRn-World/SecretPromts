import React, { useState } from 'react';
import { PromptItem } from '../data/initialPrompts';
import { usePrompts } from '../context/PromptContext';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import {
  Heart, Sparkles, ThumbsUp, Edit2, Trash2, User, Trophy,
  ShieldAlert, Award, Copy, Check, Crown
} from 'lucide-react';
import { showToast } from './Toast';
import { PromptThumbnail } from './PromptThumbnail';
import { getPromptImages } from '../utils/images';
import { copyToClipboard } from '../utils/clipboard';
import { getPromptSlug } from '../utils/slug';
import { buildAppPath } from '../utils/router';
import { formatSavedDate } from '../utils/date';

interface PromptCardProps {
  prompt: PromptItem;
}

export const PromptCard: React.FC<PromptCardProps> = ({ prompt }) => {
  const {
    toggleFavorite, toggleLike, setSelectedPromptForDetail,
    incrementView, isAdmin, deletePrompt, setEditingPrompt,
    openUserProfile, prompts,
  } = usePrompts();
  const { t, promptTitle, categoryLabel, language } = useLanguage();
  const { isGuest } = useAuth();
  const [copied, setCopied] = useState(false);

  const displayTitle = promptTitle(prompt.id, prompt.title, prompt.isCustom);
  const promptImages = getPromptImages(prompt);
  const promptUrl = buildAppPath({ type: 'prompt', slug: getPromptSlug(prompt, prompts) });
  const isPremium = prompt.tier === 'premium';

  const openDetail = () => {
    setSelectedPromptForDetail(prompt);
    incrementView(prompt.id);
  };

  const handleCopyPrompt = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (isPremium && !isAdmin) {
      openDetail();
      return;
    }
    const ok = await copyToClipboard(prompt.promptText);
    if (ok) {
      setCopied(true);
      showToast(language === 'sv' ? 'Kopierad!' : 'Copied!', 'success');
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(t('deletePromptConfirm', { title: displayTitle }))) {
      try {
        await deletePrompt(prompt.id);
        showToast(language === 'sv' ? 'Prompt raderad!' : 'Prompt deleted!', 'warning');
      } catch (err) {
        console.error('[SecretPrompts:PromptCard] Delete failed:', err);
        showToast(language === 'sv' ? 'Kunde inte ta bort prompten.' : 'Could not delete prompt.', 'warning');
      }
    }
  };

  const getCreatorRank = () => {
    if (prompt.authorId === 'admin' || prompt.authorName === 'Admin' || prompt.authorId === 'user-mock-2') {
      return { label: 'Admin', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20', icon: ShieldAlert };
    }
    const authorPromptsCount = prompts.filter(p => p.authorId === prompt.authorId).length;
    if (authorPromptsCount >= 3) {
      return { label: language === 'sv' ? 'Toppskapare' : 'Top Creator', color: 'text-purple-400 bg-purple-500/10 border-purple-500/20', icon: Trophy };
    }
    return { label: language === 'sv' ? 'Medlem' : 'Member', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', icon: Award };
  };

  const rank = getCreatorRank();

  return (
    <article
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('button, a')) return;
        openDetail();
      }}
      className="group relative flex flex-col bg-zinc-900/95 rounded-3xl border border-zinc-800/80 overflow-hidden glass-panel-hover cursor-pointer focus-within:ring-2 focus-within:ring-purple-500/60"
    >
      {/* Image Container */}
      <a
        href={promptUrl}
        onClick={(e) => {
          e.preventDefault();
          openDetail();
        }}
        className="relative block w-full pt-[75%] overflow-hidden bg-zinc-950 focus:outline-none"
        aria-label={displayTitle}
      >
        <PromptThumbnail images={promptImages} alt={displayTitle} />

        {/* Top Overlay */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 pointer-events-none z-20">
          <div className="flex items-center flex-wrap gap-1.5">
            <span className="px-2.5 py-1 rounded-lg bg-zinc-950/85 backdrop-blur-md text-[10px] font-bold text-zinc-100 border border-white/10 tracking-wide flex items-center gap-1 shadow-md">
              <Sparkles className="w-2.5 h-2.5 text-amber-400" />
              {prompt.model}
            </span>
            {isPremium && (
              <span className="px-2 py-1 rounded-lg bg-amber-500/90 text-zinc-950 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-md">
                <Crown className="w-2.5 h-2.5" />
                Premium
              </span>
            )}
            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); e.preventDefault(); setEditingPrompt(prompt); }}
                  className="pointer-events-auto p-1.5 rounded-lg bg-zinc-950/80 hover:bg-zinc-950 backdrop-blur-md border border-white/10 text-zinc-300 hover:text-amber-400 transition-all"
                  title="Redigera prompt"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.preventDefault(); handleDelete(e); }}
                  className="pointer-events-auto p-1.5 rounded-lg bg-zinc-950/80 hover:bg-zinc-950 backdrop-blur-md border border-white/10 text-zinc-300 hover:text-red-400 transition-all"
                  title="Ta bort prompt"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>

          {!isGuest && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                toggleFavorite(prompt.id);
                showToast(
                  !prompt.isFavorite
                    ? (language === 'sv' ? 'Tillagd i favoriter!' : 'Added to favorites!')
                    : (language === 'sv' ? 'Borttagen från favoriter!' : 'Removed from favorites!'),
                  'info'
                );
              }}
              className="pointer-events-auto p-2 rounded-full bg-zinc-950/75 hover:bg-zinc-950 backdrop-blur-md border border-white/10 text-white transition-all active:scale-90"
              title={prompt.isFavorite ? t('removeFromFavorites') : t('addToFavorites')}
            >
              <Heart className={`w-4 h-4 transition-colors ${prompt.isFavorite ? 'fill-pink-500 text-pink-500' : 'text-zinc-300 hover:text-white'}`} />
            </button>
          )}
        </div>

        {/* Bottom Overlay */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none z-20">
          <span className="px-2 py-0.5 rounded-md bg-zinc-950/85 backdrop-blur-md text-[10px] font-semibold text-zinc-200 border border-white/10">
            AR {prompt.aspectRatio}
          </span>
          {!isGuest && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                toggleLike(prompt.id);
                showToast(
                  !prompt.isLiked
                    ? (language === 'sv' ? 'Du gillade prompten!' : 'You liked the prompt!')
                    : (language === 'sv' ? 'Tog bort din gilla!' : 'Removed like!'),
                  'success'
                );
              }}
              className="pointer-events-auto flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-950/85 backdrop-blur-md border border-white/10 text-white transition-all active:scale-90 hover:bg-zinc-950 shadow-md"
              title={prompt.isLiked ? 'Ta bort gilla' : 'Gilla'}
            >
              <ThumbsUp className={`w-3 h-3 ${prompt.isLiked ? 'fill-blue-500 text-blue-500' : 'text-zinc-300'}`} />
              <span className="text-[10px] font-bold">{prompt.likesCount ?? 0}</span>
            </button>
          )}
        </div>
      </a>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] uppercase font-black text-theme-accent tracking-wider bg-theme-accent/10 px-2 py-0.5 rounded-md border border-theme-accent/20 truncate">
              {categoryLabel(prompt.category)}
            </span>
            <span className="text-[10px] text-zinc-500 font-medium shrink-0">
              {formatSavedDate(prompt.createdAt)}
            </span>
          </div>

          <a
            href={promptUrl}
            onClick={(e) => { e.preventDefault(); openDetail(); }}
            className="block text-sm sm:text-base font-extrabold text-white group-hover:text-theme-accent transition-colors line-clamp-1 focus:outline-none focus:underline"
          >
            {displayTitle}
          </a>

          <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed min-h-[2.25rem]">
            {prompt.description || prompt.promptText}
          </p>
        </div>

        {/* Always-visible 1-click Copy Prompt button */}
        <div className="pt-1 flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyPrompt}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3.5 rounded-xl text-xs font-extrabold transition-all active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-purple-500/60 ${
              copied
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : isPremium && !isAdmin
                ? 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30'
                : 'bg-zinc-800/90 hover:bg-gradient-to-r hover:from-purple-600 hover:to-pink-600 text-white border border-zinc-700/80 hover:border-transparent'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>{language === 'sv' ? 'Kopierad!' : 'Copied!'}</span>
              </>
            ) : isPremium && !isAdmin ? (
              <>
                <Crown className="w-3.5 h-3.5" />
                <span>{language === 'sv' ? 'Visa Premium-prompt' : 'View Premium Prompt'}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>{language === 'sv' ? 'Kopiera prompt' : 'Copy prompt'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Author Row */}
      {prompt.authorId && prompt.authorName && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); openUserProfile(prompt.authorId!); }}
          className="group/author flex items-center gap-2 px-4 py-3 hover:bg-theme-accent/5 border-t border-zinc-800/60 transition-all duration-200 w-full text-left"
          title={`Visa ${prompt.authorName}s profil`}
        >
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-[9px] font-black text-white shrink-0 overflow-hidden">
            {prompt.authorPhotoURL
              ? <img src={prompt.authorPhotoURL} alt={prompt.authorName} loading="lazy" className="w-full h-full object-cover" />
              : (prompt.authorName.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase() || <User className="w-3.5 h-3.5" />)
            }
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[11px] text-zinc-300 group-hover/author:text-white transition-colors truncate font-bold">
              {prompt.authorName}
            </span>
            <div className="flex items-center gap-1 mt-0.5">
              <rank.icon className="w-2.5 h-2.5 text-zinc-500" />
              <span className={`text-[8px] font-black tracking-wide uppercase px-1 rounded border ${rank.color}`}>
                {rank.label}
              </span>
            </div>
          </div>
          <span className="ml-auto text-[10px] text-zinc-500 group-hover/author:text-theme-accent transition-colors font-bold shrink-0">
            {language === 'sv' ? 'Profil →' : 'Profile →'}
          </span>
        </button>
      )}
    </article>
  );
};
