import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStoredUser, logoutUser } from '../../services/authService';

export default function ChatSidebar({
  isOpen,
  onToggle,
  onHoverEnter,
  onHoverLeave,
  onInteract,
  onNewChat,
  sessions = [],
  activeSessionId,
  onSelectSession,
  onDeleteSession,
  onClearHistory,
  loadingHistory = false,
}) {
  const navigate = useNavigate();
  const user = getStoredUser();
  const [searchTerm, setSearchTerm] = useState('');
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [showAccountSwitcher, setShowAccountSwitcher] = useState(false);
  const accountMenuRef = useRef(null);

  useEffect(() => {
    if (!accountMenuOpen) return;
    const handleClickOutside = (e) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
        setShowAccountSwitcher(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setAccountMenuOpen(false);
        setShowAccountSwitcher(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [accountMenuOpen]);

  const handleLogout = async () => {
    setAccountMenuOpen(false);
    setShowAccountSwitcher(false);
    await logoutUser();
    navigate('/login');
  };

  const filteredSessions = sessions.filter((s) =>
    (s.title || 'Obrolan baru').toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  return (
    <>
      {isOpen && (
        <div
          onClick={onToggle}
          className="absolute inset-0 bg-black/20 backdrop-blur-[1px] z-30 lg:hidden"
        />
      )}

      <aside
        onMouseEnter={onHoverEnter}
        onMouseLeave={onHoverLeave}
        onMouseDown={(e) => {
          if (!e.target.closest('[data-sidebar-close="true"]')) {
            onInteract?.();
          }
        }}
        className={`absolute inset-y-0 left-0 z-40 w-72 flex flex-col bg-surface-raised border-r border-border/70 shadow-[12px_0_32px_rgba(0,0,0,0.08)] transform-gpu transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen
            ? 'translate-x-0 pointer-events-auto'
            : '-translate-x-full pointer-events-none'
        }`}
      >
        <div className="w-72 h-full flex flex-col p-3 gap-3 relative">
          {/* Top Row: Obrolan Baru + Close (X) Button */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onNewChat}
              className="flex-1 flex items-center gap-2.5 px-3.5 py-2.5 rounded-full bg-surface hover:bg-surface-mint/70 border border-border/80 hover:border-primary/40 text-sm font-semibold text-text-primary hover:text-primary transition-all shadow-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px] text-primary">edit_square</span>
              <span>Obrolan baru</span>
            </button>
            <button
              type="button"
              data-sidebar-close="true"
              onClick={onToggle}
              className="w-9 h-9 rounded-full flex items-center justify-center text-text-secondary hover:text-primary hover:bg-surface-mint/70 transition-colors cursor-pointer shrink-0"
              title="Tutup Sidebar"
              aria-label="Tutup Sidebar"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          {/* Search Bar: Cari obrolan... */}
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari obrolan..."
              className="w-full pl-3.5 pr-9 py-2 rounded-full bg-surface border border-border/70 focus:border-primary focus:outline-none text-xs text-text-primary placeholder:text-text-muted transition-colors"
            />
            <span className="material-symbols-outlined text-[17px] text-text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              search
            </span>
          </div>

          {/* Grouped History List */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-1 pr-1" data-lenis-prevent>
            <p className="px-2 pt-1 pb-1 text-[11px] font-semibold text-text-muted">
              Hari ini
            </p>

            {loadingHistory && sessions.length === 0 ? (
              <div className="px-2 py-3 text-xs text-text-muted">Memuat riwayat...</div>
            ) : filteredSessions.length === 0 ? (
              <div className="px-3 py-2.5 rounded-xl bg-surface/70 border border-border/40 text-xs text-text-muted">
                {searchTerm ? 'Obrolan tidak ditemukan.' : 'Obrolan baru'}
              </div>
            ) : (
              filteredSessions.map((item) => {
                const isActive = item.id === activeSessionId;
                return (
                  <div
                    key={item.id}
                    onClick={() => onSelectSession(item)}
                    className={`group flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-surface-mint text-primary font-semibold'
                        : 'text-text-secondary hover:bg-surface hover:text-text-primary'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px]">{item.title || 'Obrolan baru'}</p>
                      <span className="text-[10px] text-text-muted">
                        {item.style_category === 'female' ? 'Wanita' : 'Pria'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSession(item.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded-md text-text-muted hover:text-red-600 hover:bg-red-50 transition-all cursor-pointer shrink-0"
                      title="Hapus obrolan"
                    >
                      <span className="material-symbols-outlined text-[15px]">delete</span>
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Bottom Account Section (ChatGPT-style popover menu) */}
          <div className="pt-2 border-t border-border/50 space-y-2 relative" ref={accountMenuRef}>
            {sessions.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="w-full px-3.5 py-2 rounded-xl bg-surface hover:bg-red-50 border border-border/70 hover:border-red-200 text-xs font-semibold text-text-primary hover:text-red-700 transition-colors cursor-pointer text-center"
              >
                Hapus riwayat obrolan
              </button>
            )}

            {user ? (
              <>
                {/* Floating Popover Menu */}
                {accountMenuOpen && (
                  <div className="absolute bottom-14 left-0 w-full rounded-2xl bg-surface-raised border border-border shadow-xl p-1.5 z-50 space-y-0.5">
                    {/* Account Header with Switcher Toggle */}
                    <button
                      type="button"
                      onClick={() => setShowAccountSwitcher(!showAccountSwitcher)}
                      className="w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl hover:bg-surface-mint/60 transition-colors cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-surface-mint border border-border flex items-center justify-center text-primary text-xs font-bold overflow-hidden shrink-0">
                          {user.avatar_url ? (
                            <img src={user.avatar_url} alt={user.username} className="w-full h-full object-cover" />
                          ) : (
                            (user.username || 'U').charAt(0).toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-text-primary truncate">{user.username}</p>
                          <p className="text-[11px] text-text-muted truncate">Akun HairAI</p>
                        </div>
                      </div>
                      <span className="material-symbols-outlined text-[18px] text-text-muted">
                        chevron_right
                      </span>
                    </button>

                    {/* Side Submenu (like ChatGPT email / Personal account / Add account) */}
                    {showAccountSwitcher && (
                      <div className="lg:absolute lg:left-full lg:bottom-12 lg:ml-2 w-full lg:w-64 rounded-2xl bg-surface-raised border border-border shadow-xl p-1.5 space-y-0.5 z-50">
                        {user.email && (
                          <div className="flex items-center gap-2 px-3 py-2 text-xs text-text-muted border-b border-border/50">
                            <span className="material-symbols-outlined text-[16px]">account_circle</span>
                            <span className="truncate">{user.email}</span>
                          </div>
                        )}
                        <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-surface-mint/50 text-xs font-semibold text-primary">
                          <span>Akun pribadi</span>
                          <span className="material-symbols-outlined text-[16px]">check</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            setShowAccountSwitcher(false);
                            navigate('/login');
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-text-primary hover:bg-surface-mint/60 transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[16px]">add</span>
                          <span>Ganti / tambah akun</span>
                        </button>
                      </div>
                    )}

                    <div className="h-px bg-border/50 my-1" />

                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        navigate('/deteksi');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-text-primary hover:bg-surface-mint/60 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px] text-text-secondary">photo_camera</span>
                      <span>Deteksi Wajah</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        navigate('/faq');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-text-primary hover:bg-surface-mint/60 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px] text-text-secondary">help</span>
                      <span>Bantuan & FAQ</span>
                    </button>

                    <div className="h-px bg-border/50 my-1" />

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">logout</span>
                      <span>Keluar</span>
                    </button>
                  </div>
                )}

                {/* Bottom Trigger Button */}
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(!accountMenuOpen);
                    if (accountMenuOpen) setShowAccountSwitcher(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-xl transition-colors cursor-pointer text-left ${
                    accountMenuOpen ? 'bg-surface-mint/70' : 'hover:bg-surface'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-surface-mint border border-border flex items-center justify-center text-primary text-xs font-bold overflow-hidden shrink-0">
                      {user.avatar_url ? (
                        <img src={user.avatar_url} alt={user.username} className="w-full h-full object-cover" />
                      ) : (
                        (user.username || 'U').charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-text-primary truncate">{user.username}</p>
                      <p className="text-[10px] text-text-muted truncate">Gratis</p>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-[18px] text-text-muted shrink-0">
                    more_horiz
                  </span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111] text-white hover:bg-[#262626] dark:bg-white dark:text-[#111111] dark:hover:bg-neutral-200 border border-border text-xs font-semibold transition-colors cursor-pointer shadow-sm"
              >
                Masuk / Daftar
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
