import React, { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { useCurrentRoute } from './router';
import { HomePage } from './pages/HomePage';
import { PersonalQrPage } from './pages/PersonalQrPage';
import { BusinessQrPage } from './pages/BusinessQrPage';
import { AuthPage } from './pages/AuthPages';
import { DashboardPage } from './pages/DashboardPage';
import { AdminPage } from './pages/AdminPage';
import { PublicProfilePage } from './pages/PublicProfilePage';
import { AiChatButton } from './components/ai-chat/AiChatButton';
import { AiChatWindow } from './components/ai-chat/AiChatWindow';
import { MotionToastContainer } from './components/motion/MotionToast';
import { PageTransition } from './components/motion/PageTransition';

export default function App() {
  const currentPath = useCurrentRoute();
  const [isAiOpen, setIsAiOpen] = useState(false);

  const renderCurrentPage = () => {
    if (currentPath === '/personal') {
      return <PersonalQrPage />;
    }

    if (currentPath === '/business') {
      return <BusinessQrPage />;
    }

    if (currentPath === '/login' || currentPath === '/register') {
      return <AuthPage />;
    }

    if (currentPath === '/dashboard') {
      return <DashboardPage />;
    }

    if (currentPath.startsWith('/admin')) {
      return <AdminPage />;
    }

    if (currentPath.startsWith('/q/')) {
      const slug = currentPath.replace('/q/', '');
      return <PublicProfilePage slug={slug} />;
    }

    return <HomePage />;
  };

  const isAdminPage = currentPath === '/admin';

  return (
    <>
      {/* Site-wide Animated Toast Container */}
      <MotionToastContainer />

      {/* Page Transitions */}
      <AnimatePresence mode="wait">
        <PageTransition key={currentPath}>
          {renderCurrentPage()}
        </PageTransition>
      </AnimatePresence>

      {/* Floating AI Assistant Trigger & Widget */}
      <AiChatButton isOpen={isAiOpen} onClick={() => setIsAiOpen(!isAiOpen)} />
      <AiChatWindow
        isOpen={isAiOpen}
        onClose={() => setIsAiOpen(false)}
        isAdminContext={isAdminPage}
      />
    </>
  );
}
