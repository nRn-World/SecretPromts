import { useEffect } from 'react';
import { PromptProvider } from './context/PromptContext';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';

import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { CategoryLandingHeader } from './components/CategoryLandingHeader';
import { Filters } from './components/Filters';
import { PromptGrid } from './components/PromptGrid';
import { CreatePromptModal } from './components/CreatePromptModal';
import { PromptDetailModal } from './components/PromptDetailModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { ManageCategoriesModal } from './components/ManageCategoriesModal';
import { EditPromptModal } from './components/EditPromptModal';
import { AuthorApplication } from './components/AuthorApplication';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { LegalModal } from './components/LegalModal';
import { UserProfileModal } from './components/UserProfileModal';
import { ParticleBackground } from './components/ParticleBackground';
import { ToastContainer } from './components/Toast';
import { QuickZoomLightbox } from './components/QuickZoomLightbox';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useAuth } from './context/AuthContext';
import { ensureUserProfile } from './firebase/firestore';


/** Syncs Firebase Auth user → Firestore users/{uid} on login */
function UserProfileSync() {
  const { user, isGuest } = useAuth();
  useEffect(() => {
    if (isGuest || !user.id) return;
    ensureUserProfile(user.id, user.displayName, user.email).catch(console.error);
  }, [user.id, user.displayName, user.email, isGuest]);
  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <PromptProvider>
            <div className="min-h-screen flex flex-col bg-[#08080a] text-zinc-100 antialiased selection:bg-white selection:text-zinc-950">

              {/* Particle background */}
              <ParticleBackground />

              {/* Sync logged-in user to Firestore */}
              <UserProfileSync />

              {/* Sticky Header */}
              <Header />

              {/* Main interactive content */}
              <main className="relative z-10 flex-1">
                <CategoryLandingHeader />
                <Hero />
                <Filters />
                <PromptGrid />
                <AuthorApplication />
              </main>

              {/* Modals */}
              <CreatePromptModal />
              <PromptDetailModal />
              <LegalModal />
              <AuthModal />
              <AdminLoginModal />
              <ManageCategoriesModal />
              <EditPromptModal />
              <UserProfileModal />
              <QuickZoomLightbox />
              <ToastContainer />

              {/* Professional Footer */}
              <Footer />

            </div>
          </PromptProvider>
        </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}
