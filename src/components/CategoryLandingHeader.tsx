import React from 'react';
import { ArrowLeft, Layers, Sparkles } from 'lucide-react';
import { usePrompts } from '../context/PromptContext';
import { useLanguage } from '../context/LanguageContext';
import { getCategoryByKey } from '../data/taxonomy';
import { buildAppPath } from '../utils/router';

export const CategoryLandingHeader: React.FC = () => {
  const { selectedCategory, filteredPrompts, goHome } = usePrompts();
  const { language, categoryLabel } = useLanguage();

  if (selectedCategory === 'Alla') return null;

  const meta = getCategoryByKey(selectedCategory);
  const title = meta
    ? (language === 'sv' ? meta.svName : meta.enName)
    : categoryLabel(selectedCategory);
  const description = meta?.seoDescription ??
    (language === 'sv'
      ? `Utforska testade AI-promptar inom ${title} med referensbilder och kopiera med ett klick.`
      : `Explore tested ${title} AI prompts with reference images and copy with one click.`);

  return (
    <section className="relative overflow-hidden border-b border-zinc-800/60 bg-zinc-950/60 py-8 sm:py-12">
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[480px] h-[220px] bg-purple-600/10 blur-[110px] rounded-full pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-zinc-400 mb-4">
          <a
            href={buildAppPath({ type: 'home' })}
            onClick={(e) => { e.preventDefault(); goHome(); }}
            className="inline-flex items-center gap-1.5 hover:text-white transition-colors font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{language === 'sv' ? 'Alla promptar' : 'All Prompts'}</span>
          </a>
          <span className="text-zinc-600">/</span>
          <span className="text-zinc-200 font-bold">{title}</span>
        </nav>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-300 text-[11px] font-bold uppercase tracking-wider mb-3">
              <Layers className="w-3.5 h-3.5" />
              <span>{language === 'sv' ? 'Kategorisida' : 'Category'}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
              {title} <span className="text-gradient">AI Prompts</span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-zinc-400 leading-relaxed">
              {description}
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-zinc-900/90 border border-zinc-800 text-xs font-bold text-zinc-300 self-start md:self-auto shrink-0">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>
              {filteredPrompts.length}{' '}
              {language === 'sv' ? 'promptar i denna kategori' : 'prompts in this category'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
