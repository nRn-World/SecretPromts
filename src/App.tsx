import { useEffect } from 'react';
import { PromptProvider, usePrompts } from './context/PromptContext';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';

import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { CategoryLandingHeader } from './components/CategoryLandingHeader';
import { Filters } from './components/Filters';
import { PromptGrid } from './components/PromptGrid';
import { PromptDetailPage } from './components/PromptDetailPage';
import { LegalPageView } from './components/LegalPageView';
import { CreatePromptModal } from './components/CreatePromptModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { ManageCategoriesModal } from './components/ManageCategoriesModal';
import { EditPromptModal } from './components/EditPromptModal';
import { AuthorApplication } from './components/AuthorApplication';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { ParticleBackground } from './components/ParticleBackground';
import { UserProfileModal } from './components/UserProfileModal';
import { ToastContainer } from './components/Toast';
import { QuickZoomLightbox } from './components/QuickZoomLightbox';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ensureUserProfile } from './firebase/firestore';

function UserProfileSync() {
  const { user, isGuest } = useAuth();
  useEffect(() => {
    if (isGuest || !user.id) return;
    ensureUserProfile(user.id, user.displayName, user.email).catch(console.error);
  }, [user.id, user.displayName, user.email, isGuest]);
  return null;
}

function MainRouterContent() {
  const { activeLegalPage, selectedPromptForDetail } = usePrompts();

  if (activeLegalPage) {
    return <LegalPageView />;
  }
  if (selectedPromptForDetail) {
    return <PromptDetailPage />;
  }

  return (
    <>
      <CategoryLandingHeader />
      <Hero />
      <Filters />
      <PromptGrid />
      <AuthorApplication />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <PromptProvider>
            <div className="min-h-screen flex flex-col bg-[#08080a] text-zinc-100 antialiased selection:bg-white selection:text-zinc-950">
              <ParticleBackground />
              <UserProfileSync />
              <Header />
              <main className="relative z-10 flex-1">
                <MainRouterContent />
              </main>
              <CreatePromptModal />
              <AuthModal />
              <AdminLoginModal />
              <ManageCategoriesModal />
              <EditPromptModal />
              <UserProfileModal />
              <QuickZoomLightbox />
              <ToastContainer />
              <Footer />
            </div>
          </PromptProvider>
        </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
