import React from 'react';
import { Link } from 'react-router-dom';

function GoogleMark() {
  return (
    <svg className="w-[18px] h-[18px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export default function AuthLayout({
  mode = 'login',
  title,
  subtitle,
  error,
  onGoogleClick,
  googleLoading = false,
  children,
}) {
  const isLogin = mode === 'login';

  return (
    <div className="min-h-screen bg-surface flex flex-col justify-center px-4 sm:px-6 py-8">
      <div className="w-full max-w-5xl mx-auto space-y-5">
        {/* Standalone Top Brand Bar (without Beranda Navbar) */}
        <div className="flex items-center justify-between px-1">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-surface-mint flex items-center justify-center text-primary border border-border/60 shadow-sm group-hover:bg-primary group-hover:text-white transition-colors">
              <span className="material-symbols-outlined text-[19px]">content_cut</span>
            </div>
            <span className="font-heading font-extrabold text-xl text-primary tracking-tight">HairAI</span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            <span>Kembali ke Beranda</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden bg-surface-raised border border-border/70 shadow-neumorph-lg">
        {/* Left Editorial Studio Panel */}
        <div className="lg:col-span-5 bg-[#122d24] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle architectural proportion lines */}
          <svg
            className="absolute -right-12 -bottom-12 w-72 h-72 text-white/[0.06] pointer-events-none"
            viewBox="0 0 200 200"
            fill="none"
          >
            <circle cx="100" cy="100" r="88" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
            <ellipse cx="100" cy="100" rx="54" ry="74" stroke="currentColor" strokeWidth="1.2" />
            <line x1="20" y1="84" x2="180" y2="84" stroke="currentColor" strokeWidth="0.8" />
            <line x1="28" y1="120" x2="172" y2="120" stroke="currentColor" strokeWidth="0.8" />
          </svg>

          <div className="relative z-10 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-[#bcedd9]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#bcedd9]" />
              HairAI Studio Account
            </div>

            <div className="space-y-3">
              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight text-white">
                {isLogin ? 'Selamat Datang Kembali.' : 'Mulai Konsultasi Terarah.'}
              </h1>
              <p className="text-sm text-white/75 leading-relaxed">
                Simpan riwayat analisis bentuk wajah, lanjutkan sesi konsultasi AI Assistant, dan akses panduan barber kapan saja.
              </p>
            </div>
          </div>

          <div className="relative z-10 pt-10 mt-8 border-t border-white/15 space-y-3 text-xs text-white/80">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[16px] text-[#bcedd9]">verified_user</span>
              <span>Autentikasi aman berbasis JWT & Google OAuth 2.0</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[16px] text-[#bcedd9]">history</span>
              <span>Riwayat konsultasi tersinkronisasi per akun</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[16px] text-[#bcedd9]">content_cut</span>
              <span>Katalog referensi 3 sudut pandang siap cetak</span>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-7 sm:p-10 md:p-12 flex flex-col justify-center bg-surface">
          {/* Mode Switch Tabs */}
          <div className="inline-flex self-start p-1 rounded-full bg-surface-container border border-border/60 mb-7">
            <Link
              to="/login"
              className={`px-5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                isLogin
                  ? 'bg-surface-raised text-primary shadow-sm'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Masuk
            </Link>
            <Link
              to="/register"
              className={`px-5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                !isLogin
                  ? 'bg-surface-raised text-primary shadow-sm'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Daftar Akun
            </Link>
          </div>

          <div className="space-y-1.5 mb-6">
            <h2 className="font-heading text-2xl font-bold text-text-primary tracking-tight">
              {title}
            </h2>
            <p className="text-sm text-text-secondary">{subtitle}</p>
          </div>

          {/* Error Alert */}
          {error && (
            <div
              role="alert"
              className="mb-5 px-4 py-3 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-start gap-2.5"
            >
              <span className="material-symbols-outlined text-[18px] text-red-600 shrink-0 mt-0.5">
                error
              </span>
              <span>{error}</span>
            </div>
          )}

          {children}

          {/* Google OAuth Button placed BELOW manual form (e.g. Register) */}
          {onGoogleClick && (
            <>
              {/* Divider */}
              <div className="flex items-center gap-3 my-5">
                <div className="flex-1 h-px bg-border/70" />
                <span className="text-[11px] font-medium uppercase tracking-wider text-text-muted">
                  {isLogin ? 'atau masuk dengan' : 'atau daftar dengan'}
                </span>
                <div className="flex-1 h-px bg-border/70" />
              </div>

              <button
                type="button"
                onClick={onGoogleClick}
                disabled={googleLoading}
                className="w-full flex items-center justify-center gap-3 px-5 py-3 rounded-full bg-surface-raised border border-border hover:border-primary/40 hover:bg-surface-mint/30 text-sm font-semibold text-text-primary shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                <GoogleMark />
                <span>{googleLoading ? 'Menghubungkan ke Google...' : 'Lanjutkan dengan Google'}</span>
              </button>

              <p className="text-xs text-center text-text-secondary pt-4">
                {isLogin ? (
                  <>
                    Belum punya akun?{' '}
                    <Link to="/register" className="font-semibold text-primary hover:underline">
                      Daftar sekarang
                    </Link>
                  </>
                ) : (
                  <>
                    Sudah punya akun?{' '}
                    <Link to="/login" className="font-semibold text-primary hover:underline">
                      Masuk di sini
                    </Link>
                  </>
                )}
              </p>
            </>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
