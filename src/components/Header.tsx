import React, { useState } from 'react';
import { Plus, Heart, FolderGit2, Sparkles, User, LogOut, Bell, UserPlus, ThumbsUp, Shield, Crown, AlertTriangle, Megaphone } from 'lucide-react';
import { usePrompts } from '../context/PromptContext';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { LanguageSelector } from './LanguageSelector';
import { BrandLogo } from './BrandLogo';
import {
  subscribeUserProfile,
  markNotificationsRead,
  subscribePendingApplicationCount,
  type UserProfile
} from '../firebase/firestore';
import { AdminDashboardModal } from './AdminDashboard';
import { WarningModal } from './WarningModal';
import { AdminNewsModal } from './AdminNewsModal';


export const Header: React.FC = () => {
  const { t } = useLanguage();
  const { user, isGuest, setIsAuthModalOpen, logout } = useAuth();
  const { 
    activeTab, 
    setActiveTab, 
    setIsCreateModalOpen, 
    prompts,
    isAdmin,
    isAuthor,
    openUserProfile,
    goHome,
  } = usePrompts();
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [adminNewsId, setAdminNewsId] = useState<string | null>(null);
  const [pendingAuthorApps, setPendingAuthorApps] = useState(0);
  const [authorAppsLoadError, setAuthorAppsLoadError] = useState(false);

  const customCount = prompts.filter(p => p.isCustom).length;

  const [myProfile, setMyProfile] = React.useState<UserProfile | null>(null);
  const [isNotifOpen, setIsNotifOpen] = React.useState(false);

  React.useEffect(() => {
    if (isGuest || !user.id) return;
    const unsub = subscribeUserProfile(user.id, setMyProfile);
    return unsub;
  }, [user.id, isGuest]);

  React.useEffect(() => {
    if (isGuest && activeTab !== 'all') {
      setActiveTab('all');
    }
  }, [activeTab, isGuest, setActiveTab]);

  React.useEffect(() => {
    if (!isAdmin) {
      setPendingAuthorApps(0);
      setAuthorAppsLoadError(false);
      return;
    }
    const unsub = subscribePendingApplicationCount(
      setPendingAuthorApps,
      () => setAuthorAppsLoadError(true)
    );
    return unsub;
  }, [isAdmin]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.06] bg-[#08080a]/80 backdrop-blur-xl">
      <div className="max-w-[94rem] mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-20 gap-1.5 sm:gap-2">
          
          {/* Left: Editorial Brand Wordmark */}
          <div className="cursor-pointer min-w-0 shrink-0" onClick={goHome}>
            <BrandLogo subtitle={t('brandSubtitle')} />
          </div>

          {/* Center: Navigation Tabs (only when signed in) */}
          {!isGuest && (
            <nav className="hidden md:flex items-center gap-1 bg-white/[0.04] p-1 rounded-full border border-white/10">
              <button
                onClick={() => setActiveTab('all')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'all'
                    ? 'bg-white text-zinc-950 shadow-sm'
                    : 'text-zinc-400 hover:text-white hover:bg-white/10'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t('gallery')}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${activeTab === 'all' ? 'bg-zinc-950/15 text-zinc-950' : 'bg-white/10 text-zinc-300'}`}>
                  {prompts.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('favorites')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'favorites'
                    ? 'bg-white text-zinc-950 shadow-sm'
                    : 'text-zinc-400 hover:text-white hover:bg-white/10'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${activeTab === 'favorites' ? 'fill-current' : ''}`} />
                <span>{t('favorites')}</span>
              </button>

              <button
                onClick={() => setActiveTab('my-creations')}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'my-creations'
                    ? 'bg-white text-zinc-950 shadow-sm'
                    : 'text-zinc-400 hover:text-white hover:bg-white/10'
                }`}
              >
                <FolderGit2 className="w-3.5 h-3.5" />
                <span>{t('myPrompts')}</span>
                {customCount > 0 && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${activeTab === 'my-creations' ? 'bg-zinc-950/15 text-zinc-950' : 'bg-white/10 text-zinc-300'}`}>
                    {customCount}
                  </span>
                )}
              </button>
            </nav>
          )}

          {/* Actions */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <LanguageSelector />

            {/* Notifications */}
            {!isGuest && (
              <div className="relative">
                <button
                  onClick={() => {
                    setIsNotifOpen(!isNotifOpen);
                    if (!isNotifOpen && myProfile?.notifications?.some(n => !n.read)) {
                      markNotificationsRead(user.id!, myProfile.notifications);
                    }
                  }}
                  className="relative p-1.5 sm:p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
                >
                  <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                  {((myProfile?.friendRequests?.length || 0) + (myProfile?.notifications?.filter(n => !n.read).length || 0)) > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-zinc-950"></span>
                  )}
                </button>

                {isNotifOpen && (
                  <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl z-50">
                    <div className="p-3 border-b border-zinc-800">
                      <h3 className="text-sm font-bold text-white">Aviseringar</h3>
                    </div>
                    {((myProfile?.notifications?.length || 0) === 0 && (myProfile?.friendRequests?.length || 0) === 0) ? (
                      <div className="p-4 text-center text-xs text-zinc-500">Inga nya händelser</div>
                    ) : (
                      <div className="flex flex-col">
                        {myProfile?.friendRequests?.map(req => (
                          <div key={req} className="p-3 border-b border-zinc-800/50 hover:bg-zinc-800/50 transition-colors flex gap-3 items-center cursor-pointer" onClick={() => { setIsNotifOpen(false); openUserProfile(user.id!); }}>
                            <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
                              <UserPlus className="w-4 h-4" />
                            </div>
                            <div className="text-xs text-zinc-300">
                              <span className="font-bold text-white">Någon</span> skickade en vänförfrågan till dig! Klicka för att hantera.
                            </div>
                          </div>
                        ))}
                        {[...(myProfile?.notifications || [])].reverse().map(n => (
                          <div
                            key={n.id}
                            className={`p-3 border-b border-zinc-800/50 flex gap-3 items-center transition-colors ${
                              n.type === 'admin_news' || n.type === 'warning'
                                ? 'cursor-pointer hover:bg-zinc-800/50'
                                : ''
                            }`}
                            onClick={() => {
                              if (n.type === 'admin_news') {
                                setIsNotifOpen(false);
                                setAdminNewsId(n.id);
                              } else if (n.type === 'warning') {
                                setIsNotifOpen(false);
                                setShowWarningModal(true);
                              }
                            }}
                          >
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                              n.type === 'like' ? 'bg-pink-500/20 text-pink-400' :
                              n.type === 'warning' ? 'bg-amber-500/20 text-amber-400' :
                              n.type === 'admin_news' ? 'bg-purple-500/20 text-purple-400' :
                              n.type === 'author_granted' ? 'bg-emerald-500/20 text-emerald-400' :
                              'bg-purple-500/20 text-purple-400'
                            }`}>
                              {n.type === 'like' ? <ThumbsUp className="w-4 h-4" /> :
                               n.type === 'warning' ? <AlertTriangle className="w-4 h-4" /> :
                               n.type === 'admin_news' ? <Megaphone className="w-4 h-4" /> :
                               n.type === 'author_granted' ? <Crown className="w-4 h-4" /> :
                               <User className="w-4 h-4" />}
                            </div>
                            <div className="text-xs text-zinc-300">
                              {n.type === 'like' ? (
                                 <>{n.fromUid ? <button type="button" onClick={() => { setIsNotifOpen(false); if (n.fromUid) openUserProfile(n.fromUid); }} className="font-bold text-white hover:text-purple-400 transition-colors">{n.fromName}</button> : <span className="font-bold text-white">{n.fromName}</span>} gillade din prompt "{n.promptTitle}".</>
                                ) : n.type === 'warning' ? (
                                 <span><span className="font-bold text-amber-400">Varning!</span> Admin har skickat ett meddelande till dig. <span className="text-purple-400">Klicka för att läsa.</span></span>
                               ) : n.type === 'admin_news' ? (
                                 <span><span className="font-bold text-purple-300">{t('adminNewsNotifTitle')}</span> {t('adminNewsNotifBody')} <span className="text-purple-400">Klicka för att läsa.</span></span>
                               ) : n.type === 'author_granted' ? (
                                 <span><span className="font-bold text-emerald-400">Grattis!</span> Du har blivit godkänd som skapare!</span>
                               ) : (
                                 <><span className="font-bold text-white">{n.fromName}</span> {n.type === 'friend_request_accepted' ? 'accepterade din vänförfrågan' : ''}</>
                               )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center gap-0.5 sm:gap-1 rounded-xl border border-zinc-800 bg-zinc-950 px-1 sm:px-2 py-1 sm:py-1.5">
              <button
                onClick={() => isGuest ? setIsAuthModalOpen(true) : openUserProfile(user.id!)}
                className="flex items-center gap-1.5 px-1.5 sm:px-2 py-1 text-xs font-bold text-zinc-300 transition hover:text-white"
                title={isGuest ? t('authGuest') : `${t('authSignedInAs')} ${user.email} (Klicka för din profil)`}
              >
                <User className="h-3.5 w-3.5 text-purple-400" />
                <span className="hidden xl:inline max-w-[120px] truncate">
                  {isGuest ? t('authGuest') : user.displayName}
                </span>
              </button>
              {!isGuest && (
                <button
                  onClick={logout}
                  className="rounded-lg p-1 text-zinc-500 transition hover:bg-zinc-800 hover:text-white"
                  title={t('authLogout')}
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              )}
            {isAdmin && (
                <button
                  onClick={() => setShowAdminPanel(true)}
                  className="relative flex items-center gap-1 px-1.5 sm:px-2 py-1 text-[10px] font-bold text-amber-400 hover:text-amber-300 transition"
                  title={
                    pendingAuthorApps > 0
                      ? t('adminPendingAuthorAppsTitle').replace('{count}', String(pendingAuthorApps))
                      : t('adminPanelTitle')
                  }
                >
                  <Shield className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                  <span className="hidden sm:inline">Admin</span>
                  {pendingAuthorApps > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full bg-amber-500 text-[9px] font-black text-zinc-950 leading-none">
                      {pendingAuthorApps > 9 ? '9+' : pendingAuthorApps}
                    </span>
                  )}
                </button>
              )}
            </div>

            {!isAdmin && !isAuthor && (
              <a
                href="#become-author"
                className="hidden lg:flex items-center gap-2 rounded-xl border border-purple-500/20 bg-purple-500/10 px-3.5 py-2.5 text-xs font-bold text-purple-300 transition-colors hover:bg-purple-500/20 hover:text-white"
              >
                <Sparkles className="w-4 h-4" />
                <span>{t('becomeAuthor')}</span>
              </a>
            )}

            {(isAdmin || isAuthor) && (
              <button
                onClick={() => setIsCreateModalOpen(true)}
                aria-label={t('saveNewPrompt')}
                title={t('saveNewPrompt')}
                className="flex items-center justify-center gap-1.5 sm:gap-2 bg-gradient-to-r from-amber-500 to-pink-600 hover:from-amber-400 hover:to-pink-500 text-white font-bold text-xs sm:text-sm p-2 sm:px-4 sm:py-2.5 rounded-xl shadow-lg shadow-pink-500/20 transition-all active:scale-95 shrink-0"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span className="hidden sm:inline">{t('saveNewPrompt')}</span>
              </button>
            )}
          </div>

        </div>

        {/* Mobile Navigation Row */}
        <div className="flex md:hidden items-center justify-between gap-1 py-2 border-t border-zinc-800/60">
          <button
            onClick={() => setActiveTab('all')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium ${
              activeTab === 'all' ? 'bg-zinc-800 text-white' : 'text-zinc-400'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('gallery')}</span>
          </button>
          {!isGuest && (
            <button
              onClick={() => setActiveTab('favorites')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium ${
                activeTab === 'favorites' ? 'bg-zinc-800 text-white' : 'text-zinc-400'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              <span>{t('favorites')}</span>
            </button>
          )}
          {!isGuest && (
            <button
              onClick={() => setActiveTab('my-creations')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium ${
                activeTab === 'my-creations' ? 'bg-zinc-800 text-white' : 'text-zinc-400'
              }`}
            >
              <FolderGit2 className="w-3.5 h-3.5" />
              <span>{t('myPrompts')}</span>
            </button>
          )}
        </div>

        {isAdmin && pendingAuthorApps > 0 && (
          <div className="border-t border-amber-500/20 bg-amber-500/10 px-4 py-2.5 sm:px-6">
            <button
              type="button"
              onClick={() => setShowAdminPanel(true)}
              className="mx-auto flex max-w-[90rem] w-full items-center justify-between gap-3 text-left"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Crown className="h-4 w-4 shrink-0 text-amber-400" />
                <p className="text-xs font-bold text-amber-100 sm:text-sm">
                  {t('adminPendingAuthorAppsBanner').replace('{count}', String(pendingAuthorApps))}
                </p>
              </div>
              <span className="shrink-0 text-[10px] font-black uppercase tracking-wide text-amber-300">
                {t('adminReviewApplications')}
              </span>
            </button>
          </div>
        )}

        {isAdmin && authorAppsLoadError && pendingAuthorApps === 0 && (
          <div className="border-t border-red-500/20 bg-red-500/10 px-4 py-2 text-center text-xs text-red-300">
            {t('adminAuthorAppsLoadError')}
          </div>
        )}

      </div>
      {showAdminPanel && isAdmin && (
        <AdminDashboardModal
          onClose={() => setShowAdminPanel(false)}
          initialPendingCount={pendingAuthorApps}
        />
      )}
      {showWarningModal && myProfile?.warnings && myProfile.warnings.length > 0 && (
        <WarningModal warnings={myProfile.warnings} onClose={() => setShowWarningModal(false)} />
      )}
      {adminNewsId && (
        <AdminNewsModal newsId={adminNewsId} onClose={() => setAdminNewsId(null)} />
      )}
    </header>
  );
};
