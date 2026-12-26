import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { useScrollAnimations } from '../hooks/useScrollAnimations';

export default function MainLayout({ children }) {
  const location = useLocation();
  useScrollAnimations();

  const isChatWorkspace = location.pathname === '/' || location.pathname === '/chat';

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface relative overflow-x-hidden selection:bg-surface-mint selection:text-primary">
      {/* Ambient Mint Glow Background Decor */}
      <div className="fixed -top-32 left-1/2 -translate-x-1/2 w-[880px] h-[380px] bg-gradient-to-b from-surface-mint/60 via-surface-mint/15 to-transparent blur-3xl pointer-events-none -z-10 rounded-full" />

      {/* Global Header */}
      <Header />

      {/* Main Content Area */}
      <main
        className={
          isChatWorkspace
            ? 'w-full pt-14 flex-grow flex flex-col'
            : 'w-full pt-20 md:pt-24 flex-grow max-w-[1200px] mx-auto px-4 md:px-8 lg:px-12'
        }
      >
        {children || <Outlet />}
      </main>

      {/* Global Footer (hidden on main Chat Workspace for full-viewport layout) */}
      {!isChatWorkspace && <Footer />}
    </div>
  );
}
