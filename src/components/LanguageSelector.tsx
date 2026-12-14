import React from 'react';
import { Globe2, ChevronDown } from 'lucide-react';
import { LANGUAGES, LanguageCode, useLanguage } from '../context/LanguageContext';

export const LanguageSelector: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();

  return (
    <label
      className="relative flex items-center gap-1 sm:gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950 px-2 sm:px-2.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white shrink-0 cursor-pointer"
      title={t('language')}
    >
      <Globe2 className="hidden sm:block h-4 w-4 text-purple-400 shrink-0" />
      <span className="hidden xl:inline">{t('language')}</span>

      {/* Compact 2-letter code on mobile (< sm) to prevent 375px header overflow */}
      <span className="sm:hidden inline-flex items-center gap-0.5 text-[11px] font-black uppercase text-white">
        {language.toUpperCase()}
        <ChevronDown className="w-3 h-3 text-zinc-400" />
      </span>

      <select
        value={language}
        onChange={(event) => setLanguage(event.target.value as LanguageCode)}
        className="absolute inset-0 opacity-0 sm:static sm:opacity-100 cursor-pointer bg-transparent text-[11px] sm:text-xs font-black text-white outline-none"
        aria-label={t('language')}
      >
        {LANGUAGES.map(item => (
          <option key={item.code} value={item.code} className="bg-zinc-900 text-white">
            {item.label}
          </option>
        ))}
      </select>
    </label>
  );
};
