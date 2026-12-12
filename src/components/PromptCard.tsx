import React, { useState } from 'react';
import { PromptItem } from '../data/initialPrompts';
import { usePrompts } from '../context/PromptContext';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import {
  Heart, Sparkles, ThumbsUp, Edit2, Trash2, User, Trophy,
  ShieldAlert, Award, Copy, Check, Crown, Maximize2, Share2,
} from 'lucide-react';
import { showToast } from './Toast';
import { PromptThumbnail } from './PromptThumbnail';
import { openQuickZoom } from './QuickZoomLightbox';
import { getPromptImages } from '../utils/images';
import { copyToClipboard } from '../utils/clipboard';
import { getPromptSlug } from '../utils/slug';
import { buildAppPath } from '../utils/router';
import { formatSavedDate } from '../utils/date';

interface PromptCardProps {
  prompt: PromptItem;
}

function truncateAtWord(text: string, maxChars = 88): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return clean;
  const sliced = clean.slice(0, maxChars);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced).replace(/[.,;:!?-]+$/, '')}…`;
}

export const PromptCard: React.FC<PromptCardProps> = ({ prompt }) => {
  const {
    toggleFavorite, toggleLike, likeOnce, setSelectedPromptForDetail,
    incrementView, isAdmin, deletePrompt, setEditingPrompt,
    openUserProfile, prompts,
  } = usePrompts();
  const { t, promptTitle, categoryLabel, language } = useLanguage();
  const { isGuest, setIsAuthModalOpen } = useAuth();
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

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
    if (isGuest) {
      showToast(
        language === 'sv' ? 'Du måste logga in för att kopiera prompten!' : 'You need to sign in to copy this prompt!',
        'warning'
      );
      setIsAuthModalOpen(true);
      return;
    }
    if (isPremium && !isAdmin) {
      openDetail();
      return;
    }
    const ok = await copyToClipboard(prompt.promptText);
    if (ok) {
      likeOnce(prompt.id);
      setCopied(true);
      showToast(language === 'sv' ? 'Kopierad!' : 'Copied!', 'success');
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSharePrompt = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const shareUrl = `${window.location.origin}${promptUrl}`;
    const ok = await copyToClipboard(shareUrl);
    if (ok) {
      setShared(true);
      showToast(language === 'sv' ? 'Direktlänk kopierad!' : 'Direct link copied!', 'info');
      window.setTimeout(() => setShared(false), 1800);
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
      className={`group relative w-full h-full flex flex-col bg-[#111115]/95 rounded-2xl border overflow-hidden glass-panel-hover cursor-pointer focus-within:ring-2 focus-within:ring-white/40 transition-all duration-300 ${
        copied
          ? 'border-emerald-400/80 ring-2 ring-emerald-400/50 shadow-[0_0_32px_-4px_rgba(52,211,153,0.45)]'
          : 'border-white/[0.08]'
      }`}
    >
      {/* Image Container */}
      <a
        href={promptUrl}
        onClick={(e) => {
          e.preventDefault();
          openDetail();
        }}
        className="relative block w-full aspect-[4/5] overflow-hidden bg-zinc-950 focus:outline-none"
        aria-label={displayTitle}
      >
        <PromptThumbnail images={promptImages} alt={displayTitle} />

        {/* Top Overlay */}
        <div className="absolute top-2.5 left-2.5 right-2.5 sm:top-3 sm:left-3 sm:right-3 flex items-center justify-between gap-1.5 sm:gap-2 pointer-events-none z-20">
          <div className="flex items-center flex-nowrap gap-1 sm:gap-1.5 min-w-0">
            <span className="px-2 sm:px-2.5 py-1 rounded-lg bg-zinc-950/85 backdrop-blur-md text-[10px] font-bold text-zinc-100 border border-white/10 tracking-wide flex items-center gap-1 shadow-md whitespace-nowrap truncate">
              <Sparkles className="w-2.5 h-2.5 text-amber-400 shrink-0" />
              <span className="truncate">{prompt.model}</span>
            </span>
            {isPremium && (
              <span className="px-1.5 sm:px-2 py-1 rounded-lg bg-amber-500/90 text-zinc-950 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-md shrink-0">
                <Crown className="w-2.5 h-2.5" />
                <span className="hidden sm:inline">Premium</span>
              </span>
            )}
            {isAdmin && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); e.preventDefault(); setEditingPrompt(prompt); }}
                  className="pointer-events-auto p-1 sm:p-1.5 rounded-lg bg-zinc-950/80 hover:bg-zinc-950 backdrop-blur-md border border-white/10 text-zinc-300 hover:text-amber-400 transition-all"
                  title="Redigera prompt"
                >
                  <Edit2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.preventDefault(); handleDelete(e); }}
                  className="pointer-events-auto p-1 sm:p-1.5 rounded-lg bg-zinc-950/80 hover:bg-zinc-950 backdrop-blur-md border border-white/10 text-zinc-300 hover:text-red-400 transition-all"
                  title="Ta bort prompt"
                >
                  <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                openQuickZoom(prompt);
              }}
              className="pointer-events-auto p-2 rounded-full bg-zinc-950/75 hover:bg-white hover:text-zinc-950 backdrop-blur-md border border-white/15 text-zinc-200 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all active:scale-90"
              title={language === 'sv' ? 'Snabbzoom (fullskärm)' : 'Quick Zoom (fullscreen)'}
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>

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
        </div>

        {/* Bottom Overlay */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none z-20">
          <span className="px-2 py-0.5 rounded-md bg-zinc-950/85 backdrop-blur-md text-[10px] font-semibold text-zinc-200 border border-white/10">
            AR {prompt.aspectRatio}
          </span>
          {!isGuest ? (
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
              <span className="text-[10px] font-bold tabular-nums">{prompt.likesCount ?? 0}</span>
            </button>
          ) : (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-950/85 backdrop-blur-md border border-white/10 text-white shadow-md">
              <ThumbsUp className={`w-3 h-3 ${prompt.isLiked ? 'fill-blue-500 text-blue-500' : 'text-zinc-300'}`} />
              <span className="text-[10px] font-bold tabular-nums">{prompt.likesCount ?? 0}</span>
            </span>
          )}
        </div>
      </a>

      {/* Card Body */}
      <div className="p-3.5 flex-1 flex flex-col gap-2.5">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] uppercase font-bold text-amber-300/90 tracking-wider bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20 truncate">
              {categoryLabel(prompt.category)}
            </span>
            <span className="text-[10px] text-zinc-500 font-medium shrink-0 tabular-nums">
              {formatSavedDate(prompt.createdAt)}
            </span>
          </div>

          <a
            href={promptUrl}
            onClick={(e) => { e.preventDefault(); openDetail(); }}
            className="block text-sm font-extrabold text-white group-hover:text-amber-300 transition-colors line-clamp-1 focus:outline-none focus:underline"
          >
            {displayTitle}
          </a>

          <p className="text-xs text-zinc-400 line-clamp-2 leading-[1.45] h-[2.175rem]">
            {truncateAtWord(
              prompt.description ||
                (isGuest
                  ? (language === 'sv' ? 'Logga in för att se & kopiera hela prompten.' : 'Sign in to view & copy the full prompt.')
                  : prompt.promptText),
              88
            )}
          </p>
        </div>

        {/* Always-visible 1-click Copy Prompt + Share */}
        <div className="pt-0.5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyPrompt}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all duration-300 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-white/40 ${
                copied
                  ? 'bg-emerald-500 text-zinc-950 border border-emerald-400 shadow-lg shadow-emerald-500/30'
                  : isPremium && !isAdmin
                  ? 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30'
                  : 'bg-white/[0.07] hover:bg-white text-white hover:text-zinc-950 border border-white/10 hover:border-white'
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
                  <span>{language === 'sv' ? 'Premium-prompt' : 'Premium Prompt'}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{language === 'sv' ? 'Kopiera prompt' : 'Copy prompt'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleSharePrompt}
              title={language === 'sv' ? 'Kopiera direktlänk' : 'Copy direct link'}
              className={`p-2.5 rounded-xl border transition-all active:scale-95 ${
                shared
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-white/[0.05] hover:bg-white/15 text-zinc-300 hover:text-white border-white/10'
              }`}
            >
              {shared ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Author Row */}
      {prompt.authorId && prompt.authorName && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); openUserProfile(prompt.authorId!); }}
          className="group/author flex items-center gap-2 px-3.5 py-2.5 hover:bg-white/[0.03] border-t border-white/[0.06] transition-all duration-200 w-full text-left"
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
