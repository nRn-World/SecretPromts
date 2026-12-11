import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { PromptItem } from '../data/initialPrompts';
import { PromptCard } from './PromptCard';

interface CinemaRowProps {
  title: string;
  subtitle?: string;
  items: PromptItem[];
  onSeeAll?: () => void;
  seeAllLabel?: string;
}

export const CinemaRow: React.FC<CinemaRowProps> = ({
  title,
  subtitle,
  items,
  onSeeAll,
  seeAllLabel = 'See all',
}) => {
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  if (items.length === 0) return null;

  const scrollByAmount = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.max(320, Math.round(el.clientWidth * 0.8));
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  return (
    <div className="relative group/row space-y-3.5">
      {/* Row Header */}
      <div className="flex items-end justify-between gap-4 px-1">
        <div>
          <h2 className="text-lg sm:text-xl font-black tracking-tight text-white flex items-center gap-2.5">
            <span>{title}</span>
            <span className="text-[11px] font-bold text-zinc-500 tracking-normal">
              {items.length}
            </span>
          </h2>
          {subtitle && (
            <p className="text-xs text-zinc-500 mt-0.5">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onSeeAll && (
            <button
              type="button"
              onClick={onSeeAll}
              className="inline-flex items-center gap-1 text-xs font-bold text-zinc-400 hover:text-white transition-colors mr-1"
            >
              <span>{seeAllLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollByAmount(-1)}
              aria-label={`Scroll ${title} left`}
              className="p-1.5 rounded-full bg-white/[0.06] hover:bg-white/15 border border-white/10 text-zinc-300 hover:text-white transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount(1)}
              aria-label={`Scroll ${title} right`}
              className="p-1.5 rounded-full bg-white/[0.06] hover:bg-white/15 border border-white/10 text-zinc-300 hover:text-white transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Scroll Track */}
      <div
        ref={scrollerRef}
        className="flex gap-5 overflow-x-auto pb-3 pt-1 snap-x snap-mandatory no-scrollbar scroll-smooth"
      >
        {items.map((prompt) => (
          <div
            key={prompt.id}
            className="w-[280px] sm:w-[320px] lg:w-[340px] shrink-0 snap-start"
          >
            <PromptCard prompt={prompt} />
          </div>
        ))}
      </div>
    </div>
  );
};
