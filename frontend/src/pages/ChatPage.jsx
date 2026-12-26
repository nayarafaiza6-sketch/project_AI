import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import ChatSidebar from '../components/chat/ChatSidebar';
import ChatWindow from '../components/chat/ChatWindow';
import ChatComposer from '../components/chat/ChatComposer';
import PillButton from '../components/ui/PillButton';
import Badge from '../components/ui/Badge';
import { useChat } from '../hooks/useChat';
import { isAuthenticated } from '../services/authService';

export default function ChatPage() {
  const navigate = useNavigate();
  const {
    session,
    category,
    messages,
    sessionsHistory,
    loadingHistory,
    isTyping,
    error,
    selectGender,
    prepareNewChat,
    loadSession,
    removeSession,
    clearAllHistory,
    sendMessage,
    uploadAndSendPhoto,
  } = useChat();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarPinnedRef = useRef(false);
  const hoverCloseTimerRef = useRef(null);

  const clearHoverCloseTimer = useCallback(() => {
    if (hoverCloseTimerRef.current) {
      clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  }, []);

  const handleSidebarHoverEnter = useCallback(() => {
    clearHoverCloseTimer();
    setSidebarOpen(true);
  }, [clearHoverCloseTimer]);

  const handleSidebarHoverLeave = useCallback(() => {
    if (sidebarPinnedRef.current) return;
    clearHoverCloseTimer();
    hoverCloseTimerRef.current = setTimeout(() => {
      if (!sidebarPinnedRef.current) {
        setSidebarOpen(false);
      }
      hoverCloseTimerRef.current = null;
    }, 200);
  }, [clearHoverCloseTimer]);

  const handleSidebarInteract = useCallback(() => {
    clearHoverCloseTimer();
    sidebarPinnedRef.current = true;
  }, [clearHoverCloseTimer]);

  const handleSidebarClose = useCallback(() => {
    clearHoverCloseTimer();
    sidebarPinnedRef.current = false;
    setSidebarOpen(false);
  }, [clearHoverCloseTimer]);

  const handleSidebarToggleClick = useCallback(() => {
    clearHoverCloseTimer();
    setSidebarOpen((prev) => {
      const next = !prev;
      sidebarPinnedRef.current = next;
      return next;
    });
  }, [clearHoverCloseTimer]);

  useEffect(() => {
    return () => clearHoverCloseTimer();
  }, [clearHoverCloseTimer]);

  const malePresets = [
    { label: 'Gaya Wajah Oval', prompt: 'Rekomendasikan gaya rambut untuk wajah oval' },
    { label: 'Textured Crop', prompt: 'Bagaimana cara menata Textured Crop?' },
    { label: 'Two Block Cut', prompt: 'Apakah Two Block cocok untuk rambut lurus?' },
    { label: 'Panduan Clipper', prompt: 'Nomor clipper yang pas untuk fade samping natural' },
  ];

  const femalePresets = [
    { label: 'Butterfly Cut', prompt: 'Apakah Butterfly Cut cocok untuk wajah oval?' },
    { label: 'Curtain Bangs', prompt: 'Cara styling Curtain Bangs agar bervolume' },
    { label: 'Long Layered', prompt: 'Rekomendasi gaya Long Layered yang mudah diatur' },
    { label: 'Shoulder Lob', prompt: 'Model Shoulder-Length Lob cocok untuk wajah apa?' },
  ];

  const activePresets = category === 'female' ? femalePresets : malePresets;
  const isEmptyState = messages.length === 0;

  const handleGuardedSend = (text) => {
    if (!isAuthenticated()) {
      navigate('/login', { state: { from: '/' } });
      return;
    }
    if (!category) {
      selectGender('male');
    }
    sendMessage(text);
  };

  const handleGuardedUpload = (file, customText) => {
    if (!isAuthenticated()) {
      navigate('/login', { state: { from: '/' } });
      return;
    }
    if (!category) {
      selectGender('male');
    }
    uploadAndSendPhoto(file, customText);
  };

  return (
    <div className="relative flex h-[calc(100vh-3.5rem)] min-h-[560px] w-full bg-surface overflow-hidden">
      {/* Left Collapsible Sidebar */}
      <ChatSidebar
        isOpen={sidebarOpen}
        onToggle={handleSidebarClose}
        onHoverEnter={handleSidebarHoverEnter}
        onHoverLeave={handleSidebarHoverLeave}
        onInteract={handleSidebarInteract}
        onNewChat={prepareNewChat}
        sessions={sessionsHistory}
        activeSessionId={session?.id}
        onSelectSession={(item) => {
          loadSession(item);
          if (window.innerWidth < 1024) setSidebarOpen(false);
        }}
        onDeleteSession={removeSession}
        onClearHistory={clearAllHistory}
        loadingHistory={loadingHistory}
      />

      {/* Right Main Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 relative">
        {/* Top Slim Controls Bar */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-2.5 border-b border-border/40 bg-surface/80 backdrop-blur-sm shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={handleSidebarToggleClick}
              onMouseEnter={handleSidebarHoverEnter}
              onMouseLeave={handleSidebarHoverLeave}
              className="hidden lg:flex w-8 h-8 rounded-lg items-center justify-center text-text-secondary hover:text-primary hover:bg-surface-mint/70 transition-colors cursor-pointer"
              title="Buka Sidebar Riwayat"
              aria-label="Toggle Sidebar"
            >
              <span className="material-symbols-outlined text-[20px]">dock_to_left</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sidebarPinnedRef.current = true;
                setSidebarOpen(true);
              }}
              onMouseEnter={handleSidebarHoverEnter}
              onMouseLeave={handleSidebarHoverLeave}
              className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center text-text-secondary hover:text-primary hover:bg-surface-mint/70 transition-colors cursor-pointer"
              aria-label="Buka Sidebar"
            >
              <span className="material-symbols-outlined text-[20px]">menu</span>
            </button>

            <span className="text-sm font-semibold text-text-primary truncate">
              {session?.title || 'Obrolan AI'}
            </span>
            {category && (
              <Badge variant={category === 'female' ? 'purple' : 'mint'} size="xs">
                {category === 'female' ? 'Wanita' : 'Pria'}
              </Badge>
            )}
          </div>

          {!isEmptyState && (
            <PillButton
              variant="outline"
              size="sm"
              icon="print"
              onClick={() => navigate('/chat/summary')}
            >
              Ringkasan Cetak
            </PillButton>
          )}
        </div>

        {error && (
          <div className="mx-auto mt-3 px-4 py-2 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px]">error</span>
            <span>{error}</span>
          </div>
        )}

        {/* Body: Centered Empty State vs Active Conversation Stream */}
        {isEmptyState ? (
          <div className="flex-1 flex flex-col justify-between px-4 sm:px-8 py-6 overflow-y-auto">
            <div />

            {/* Centered Hero Workspace (matching reference layout) */}
            <div className="w-full max-w-3xl mx-auto flex flex-col items-center gap-6">
              {/* Split Title + Short Description */}
              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 text-center sm:text-left">
                <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight shrink-0">
                  Obrolan AI
                </h1>
                <div className="hidden sm:block w-px h-12 bg-border/80" />
                <p className="text-xs sm:text-sm text-text-secondary max-w-sm leading-relaxed">
                  HairAI adalah asisten gaya rambut AI. Pilih kategori gender, unggah foto wajah, atau tanyakan panduan potongan rambut.
                </p>
              </div>

              {/* Centered Pill Composer with inline Gender selector */}
              <div className="w-full">
                <ChatComposer
                  onSendMessage={handleGuardedSend}
                  onUploadPhoto={handleGuardedUpload}
                  disabled={isTyping}
                  selectedGender={category}
                  onSelectGender={(val) => selectGender(val)}
                />
              </div>

              {/* Quick Action & Preset Chips (2 clean rows like reference) */}
              <div className="flex flex-wrap items-center justify-center gap-2 max-w-2xl">
                <button
                  type="button"
                  onClick={() => navigate('/deteksi')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-mint text-primary border border-primary/30 text-xs font-semibold hover:bg-primary hover:text-on-primary transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[15px]">photo_camera</span>
                  <span>Deteksi Wajah</span>
                </button>

                <button
                  type="button"
                  onClick={() => selectGender('male')}
                  className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                    category === 'male'
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-raised text-text-secondary border-border hover:border-primary/40'
                  }`}
                >
                  <span>Pria</span>
                </button>

                <button
                  type="button"
                  onClick={() => selectGender('female')}
                  className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                    category === 'female'
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-raised text-text-secondary border-border hover:border-primary/40'
                  }`}
                >
                  <span>Wanita</span>
                </button>

                {activePresets.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleGuardedSend(preset.prompt)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-raised border border-border/70 text-xs font-medium text-text-secondary hover:text-primary hover:border-primary/40 transition-all cursor-pointer"
                  >
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Subtle Bottom Disclaimer */}
            <p className="text-[11px] text-text-muted text-center pt-6">
              HairAI dapat membuat kesalahan. Harap periksa kembali rekomendasi sebelum memotong rambut.
            </p>
          </div>
        ) : (
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain" data-lenis-prevent>
            <ChatWindow
              messages={messages}
              isTyping={isTyping}
              onSendMessage={handleGuardedSend}
              onUploadPhoto={handleGuardedUpload}
            />
          </div>
        )}
      </div>
    </div>
  );
}
