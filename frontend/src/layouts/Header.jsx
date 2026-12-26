import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getStoredUser } from '../services/authService';
import { getInitialTheme, toggleThemeWithRipple } from '../utils/theme';
import HairAILogo from '../components/ui/HairAILogo';

export default function Header() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState(() => getStoredUser());
  const [theme, setTheme] = useState(() => getInitialTheme());

  useEffect(() => {
    const syncAuth = () => setUser(getStoredUser());
    window.addEventListener('hairai-auth-changed', syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener('hairai-auth-changed', syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);

  const navLinks = [
    { label: 'Obrolan AI', path: '/' },
    { label: 'Deteksi Wajah', path: '/deteksi' },
    { label: 'FAQ', path: '/faq' },
  ];

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/' || location.pathname === '/chat';
    }
    if (path === '/deteksi') {
      return location.pathname === '/deteksi' || location.pathname === '/analysis';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-navbar/95 backdrop-blur-md border-b border-border/70">
      <div className="h-14 w-full px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Left: Compact Logo + Inline Nav Links */}
        <div className="flex items-center gap-6 min-w-0">
          <Link to="/" className="flex items-center shrink-0 group py-1">
            <HairAILogo
              variant="compact"
              className="h-9 sm:h-10 w-auto text-primary group-hover:opacity-80 transition-opacity"
            />
          </Link>

          <nav className="hidden md:flex items-center gap-5">
            {navLinks.map((item) => {
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`text-[13.5px] font-medium transition-colors whitespace-nowrap ${active
                      ? 'text-primary font-semibold'
                      : 'text-text-secondary hover:text-text-primary'
                    }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Theme Toggle, Masuk (when logged out) & Mobile Menu */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={(e) => toggleThemeWithRipple(e, theme, setTheme)}
            title={theme === 'dark' ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
            aria-label="Ganti Tema Terang atau Gelap"
            className="w-8 h-8 rounded-full flex items-center justify-center text-text-secondary hover:text-primary hover:bg-surface-mint/70 border border-border/60 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          {!user && (
            <Link
              to="/login"
              className="text-[13.5px] font-semibold text-text-primary hover:text-primary px-2 py-1 transition-colors"
            >
              Masuk
            </Link>
          )}

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center text-text-primary hover:bg-surface-mint transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            <span className="material-symbols-outlined text-[21px]">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-navbar border-b border-border shadow-lg px-4 py-3 space-y-1.5">
          {navLinks.map((item) => {
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-xl text-sm font-medium transition-colors ${active
                    ? 'bg-surface-mint text-primary font-semibold'
                    : 'text-text-secondary hover:bg-surface-raised'
                  }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
