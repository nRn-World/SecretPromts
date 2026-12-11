import React, { useMemo } from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { PromptItem } from '../data/initialPrompts';
import { usePrompts } from '../context/PromptContext';
import { useLanguage } from '../context/LanguageContext';
import { getPromptImages } from '../utils/images';

interface CollectionDef {
  id: string;
  titleSv: string;
  titleEn: string;
  subtitleSv: string;
  subtitleEn: string;
  accent: string;
  match: (p: PromptItem) => boolean;
  onSelect: () => void;
}

export const CollectionsRow: React.FC = () => {
  const { prompts, setSelectedCategory, setSearchQuery } = usePrompts();
  const { language } = useLanguage();
  const isSv = language === 'sv';

  const collections = useMemo(() => {
    const defs: CollectionDef[] = [
      {
        id: 'dark-portraits',
        titleSv: 'Dark Editorial Portraits',
        titleEn: 'Dark Editorial Portraits',
        subtitleSv: 'Dramatiskt ljus & tidlösa porträtt',
        subtitleEn: 'Dramatic lighting & editorial portraits',
        accent: 'from-amber-500/20 to-zinc-950/90',
        match: (p) => p.category === 'Porträtt',
        onSelect: () => setSelectedCategory('Porträtt'),
      },
      {
        id: 'cinema-action',
        titleSv: 'Action, 3D & Sci-Fi',
        titleEn: 'Action, 3D & Sci-Fi',
        subtitleSv: 'Filmaffischer, 3D-karaktärer & neon',
        subtitleEn: 'Movie posters, 3D characters & sci-fi',
        accent: 'from-purple-500/25 to-zinc-950/90',
        match: (p) =>
          p.category === '3D & Anime' ||
          p.category === 'Fantasy & Sci-Fi' ||
          p.category === 'Konceptkonst' ||
          /matrix|poster|3d|cinema/i.test(`${p.title} ${p.description}`),
        onSelect: () => setSelectedCategory('3D & Anime'),
      },
      {
        id: 'fashion-viral',
        titleSv: 'Fashion & Social Media',
        titleEn: 'Fashion & Social Media',
        subtitleSv: 'Studio-mode, streetwear & virala edits',
        subtitleEn: 'Studio fashion, streetwear & viral edits',
        accent: 'from-emerald-500/20 to-zinc-950/90',
        match: (p) =>
          p.category === 'Mode & Kläder' ||
          p.category === 'Digital Konst' ||
          /fashion|studio|viral|instagram|coat|lemon/i.test(`${p.title} ${p.description}`),
        onSelect: () => setSearchQuery('studio'),
      },
      {
        id: 'sports-logos',
        titleSv: 'Sport, Posters & Logotyper',
        titleEn: 'Sports, Posters & Logos',
        subtitleSv: 'Matchaffischer, namnkollage & branding',
        subtitleEn: 'Match posters, name collages & branding',
        accent: 'from-sky-500/20 to-zinc-950/90',
        match: (p) =>
          p.category === 'Sport' ||
          p.category === 'Logotyper & Ikoner' ||
          /sport|football|sweden|logo|collage|name/i.test(`${p.title} ${p.description}`),
        onSelect: () => setSelectedCategory('Sport'),
      },
    ];

    return defs
      .map((def) => {
        const matched = prompts.filter((p) => def.match(p) && getPromptImages(p).length > 0);
        const previews = matched.slice(0, 3).map((p) => getPromptImages(p)[0]);
        return { ...def, count: matched.length, previews };
      })
      .filter((c) => c.previews.length > 0);
  }, [prompts, setSelectedCategory, setSearchQuery]);

  if (collections.length === 0) return null;

  return (
    <div className="space-y-3.5">
      <div className="flex items-end justify-between px-1">
        <div>
          <h2 className="text-lg sm:text-xl font-black tracking-tight text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>{isSv ? 'Kurerade samlingar' : 'Curated Collections'}</span>
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            {isSv ? 'Utvalda stilar och teman samlade på ett ställe' : 'Hand-picked styles & themes grouped for instant inspiration'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {collections.map((col) => (
          <button
            key={col.id}
            type="button"
            onClick={col.onSelect}
            className="group relative text-left rounded-2xl overflow-hidden bg-[#111116] border border-white/[0.08] hover:border-white/30 p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/80"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${col.accent} opacity-60 group-hover:opacity-90 transition-opacity pointer-events-none`} />

            {/* 3 Fanned Preview Images */}
            <div className="relative h-32 mb-4 flex items-center justify-center">
              {col.previews.map((img, i) => {
                const fanClasses =
                  col.previews.length === 1
                    ? 'z-20 w-24 h-28'
                    : i === 0
                      ? 'z-10 -translate-x-10 -rotate-6 w-20 h-26 opacity-80 group-hover:-translate-x-12 group-hover:-rotate-10'
                      : i === 1
                        ? 'z-30 w-24 h-30 shadow-2xl group-hover:scale-105'
                        : 'z-20 translate-x-10 rotate-6 w-20 h-26 opacity-85 group-hover:translate-x-12 group-hover:rotate-10';
                return (
                  <div
                    key={`${col.id}-${i}`}
                    className={`absolute rounded-xl overflow-hidden bg-zinc-950 border border-white/20 shadow-xl transition-all duration-500 ${fanClasses}`}
                  >
                    <img src={img} alt="" loading="lazy" className="w-full h-full object-cover object-[center_20%]" />
                  </div>
                );
              })}
            </div>

            {/* Collection Title & Count */}
            <div className="relative z-10 flex items-end justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-black text-white truncate">
                  {isSv ? col.titleSv : col.titleEn}
                </p>
                <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                  {isSv ? col.subtitleSv : col.subtitleEn}
                </p>
              </div>
              <span className="inline-flex items-center gap-0.5 px-2 py-1 rounded-lg bg-white/10 text-[10px] font-black text-white shrink-0 group-hover:bg-white group-hover:text-zinc-950 transition-colors">
                {col.count}
                <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
