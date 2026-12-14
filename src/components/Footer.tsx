import React from 'react';
import { Download, ShieldAlert, Mail } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { usePrompts } from '../context/PromptContext';
import { CANONICAL_CATEGORIES, OWNER_EMAIL } from '../data/taxonomy';
import { buildAppPath } from '../utils/router';
import { showToast } from './Toast';
import { BrandLogo } from './BrandLogo';

const FEATURED_SLUGS = ['portraits', 'fantasy', 'landscapes', 'digital-art', '3d-anime'];

export const Footer: React.FC = () => {
  const { t, language, categoryLabel } = useLanguage();
  const { prompts, setSelectedCategory, openLegalPage, exportPrompts, goHome } = usePrompts();
  const isSv = language === 'sv';

  const activeCategoryKeys = new Set(prompts.map((p) => p.category));
  const featuredCategories = CANONICAL_CATEGORIES.filter(
    (c) => FEATURED_SLUGS.includes(c.slug) && (prompts.length === 0 || activeCategoryKeys.has(c.key))
  );

  const handleExport = () => {
    exportPrompts();
    showToast(isSv ? 'JSON-backup exporterad!' : 'JSON backup exported!', 'success');
  };

  return (
    <footer className="relative z-10 border-t border-white/[0.06] bg-[#070709] py-10">
      <div className="max-w-[94rem] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          {/* Col 1: Brand */}
          <div className="sm:col-span-2 space-y-4">
            <a
              href={buildAppPath({ type: 'home' })}
              onClick={(e) => {
                e.preventDefault();
                goHome();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center focus:outline-none focus:ring-2 focus:ring-white/30 rounded-lg"
            >
              <BrandLogo compact />
            </a>

            <p className="text-xs text-zinc-400 max-w-sm leading-relaxed">
              {t('footerDescription')}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>{t('vaultSecure')}</span>
              </div>
              <a
                href={`mailto:${OWNER_EMAIL}?subject=${encodeURIComponent('[SecretPrompts DMCA / Content Report]')}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white text-[10px] font-bold border border-zinc-800 transition-colors"
              >
                <Mail className="w-3 h-3 text-amber-400" />
                <span>{OWNER_EMAIL}</span>
              </a>
            </div>
          </div>

          {/* Col 2: Category Landing Pages */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">{t('explore')}</h4>
            <ul className="space-y-2 text-xs text-zinc-400">
              {featuredCategories.map((cat) => (
                <li key={cat.slug}>
                  <a
                    href={buildAppPath({ type: 'category', slug: cat.slug, categoryKey: cat.key })}
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedCategory(cat.key);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {categoryLabel(cat.key)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Trust, Legal & Tools */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">{t('information')}</h4>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <a
                  href={buildAppPath({ type: 'legal', page: 'dmca' })}
                  onClick={(e) => { e.preventDefault(); openLegalPage('dmca'); }}
                  className="inline-flex items-center gap-1.5 hover:text-amber-300 transition-colors font-semibold text-zinc-300"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isSv ? 'Rapportera / DMCA' : 'Report / DMCA'}</span>
                </a>
              </li>
              <li>
                <a
                  href={buildAppPath({ type: 'legal', page: 'privacy' })}
                  onClick={(e) => { e.preventDefault(); openLegalPage('privacy'); }}
                  className="hover:text-white transition-colors"
                >
                  {isSv ? 'Integritetspolicy' : 'Privacy Policy'}
                </a>
              </li>
              <li>
                <a
                  href={buildAppPath({ type: 'legal', page: 'terms' })}
                  onClick={(e) => { e.preventDefault(); openLegalPage('terms'); }}
                  className="hover:text-white transition-colors"
                >
                  {isSv ? 'Användarvillkor' : 'Terms of Use'}
                </a>
              </li>
              <li>
                <a
                  href={buildAppPath({ type: 'legal', page: 'contact' })}
                  onClick={(e) => { e.preventDefault(); openLegalPage('contact'); }}
                  className="hover:text-white transition-colors"
                >
                  {isSv ? 'Kontakt' : 'Contact'}
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={handleExport}
                  className="inline-flex items-center gap-1.5 hover:text-white transition-colors text-left"
                >
                  <Download className="w-3.5 h-3.5 text-purple-400" />
                  <span>{isSv ? 'Exportera JSON-backup' : 'Export JSON Backup'}</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 mt-8 border-t border-zinc-900 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-zinc-400 text-center sm:text-left">
            &copy; {new Date().getFullYear()} SecretPrompts by{' '}
            <a href="https://nrnworld.one/" className="text-blue-400 hover:text-blue-300 underline">nRnWorld</a>. {t('footerRights')}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-zinc-400">
            <a href="https://nrnworld.one/about/" className="hover:text-white transition-colors">About nRnWorld</a>
            <a href="https://nrnworld.one/guides/" className="hover:text-white transition-colors">Guides</a>
            <a href="https://nrnworld.one/terms/" className="hover:text-white transition-colors">Site Terms</a>
            <a href="https://nrnworld.one/privacy/" className="hover:text-white transition-colors">Site Privacy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
