import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  loginWithCredentials,
  registerUser,
  loginWithGoogle,
  requestGoogleAccessToken,
  requestPasswordReset,
  confirmPasswordReset,
} from '../services/authService';
import { getInitialTheme, toggleThemeWithRipple } from '../utils/theme';
import HairAILogo from '../components/ui/HairAILogo';

const DESKTOP_PATHS = {
  main: [
    'M0,0 L438,0 C468,58 437,118 459,178 C481,238 441,298 463,358 C485,418 447,488 465,560 L0,560 C4,495 -4,430 3,373 C-4,310 4,245 2,187 C-3,120 4,60 0,0 Z',
    'M0,0 L868,0 C900,58 866,118 890,178 C908,238 868,298 892,358 C910,418 872,488 888,560 L0,560 C4,495 -4,430 3,373 C-4,310 4,245 2,187 C-3,120 4,60 0,0 Z',
    'M456,0 L900,0 C905,58 895,118 900,178 C905,238 895,298 900,358 C905,418 896,488 900,560 L456,560 C442,495 468,430 451,373 C437,310 464,245 447,187 C436,120 463,60 456,0 Z',
  ],
  light: [
    'M0,0 L462,0 C492,58 461,118 483,178 C505,238 465,298 487,358 C509,418 471,488 489,560 L0,560 C4,495 -4,430 3,373 C-4,310 4,245 2,187 C-3,120 4,60 0,0 Z',
    'M0,0 L884,0 C912,58 880,118 902,178 C918,238 882,298 904,358 C920,418 884,488 900,560 L0,560 C4,495 -4,430 3,373 C-4,310 4,245 2,187 C-3,120 4,60 0,0 Z',
    'M432,0 L900,0 C905,58 895,118 900,178 C905,238 895,298 900,358 C905,418 896,488 900,560 L432,560 C418,495 444,430 427,373 C413,310 440,245 423,187 C412,120 439,60 432,0 Z',
  ],
};

const MOBILE_PATHS = {
  main: [
    'M0,0 L900,0 C900,180 900,360 900,340 C750,368 600,312 450,344 C300,376 150,314 0,346 C0,240 0,120 0,0 Z',
    'M0,0 L900,0 C900,280 900,560 900,560 C750,560 600,560 450,560 C300,560 150,560 0,560 C0,380 0,190 0,0 Z',
    'M0,260 L900,260 C900,360 900,460 900,560 C750,560 600,560 450,560 C300,560 150,560 0,560 C0,460 0,360 0,260 Z',
  ],
  light: [
    'M0,0 L900,0 C900,180 900,360 900,358 C750,388 600,330 450,362 C300,394 150,332 0,364 C0,240 0,120 0,0 Z',
    'M0,0 L900,0 C900,280 900,560 900,560 C750,560 600,560 450,560 C300,560 150,560 0,560 C0,380 0,190 0,0 Z',
    'M0,244 L900,244 C900,360 900,460 900,560 C750,560 600,560 450,560 C300,560 150,560 0,560 C0,460 0,360 0,244 Z',
  ],
};

function parsePathNumbers(pathStr) {
  return pathStr.match(/-?\d+\.?\d*/g).map(Number);
}

function interpolatePath(template, numbersA, numbersB, progress) {
  const mixed = numbersA.map((val, idx) => val + (numbersB[idx] - val) * progress);
  let i = 0;
  return template.replace(/-?\d+\.?\d*/g, () => mixed[i++].toFixed(1));
}

function easeInOutCubic(x) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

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

function EyeIcon({ visible }) {
  if (visible) {
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function AnimatedSelfieCard() {
  return (
    <div className="relative w-44 h-44 mx-auto mb-5 hairai-bob group">
      <div className="relative w-full h-full rounded-[22px] overflow-hidden border border-white/20 bg-gradient-to-b from-white/[0.08] to-white/[0.02] shadow-[0_16px_40px_rgba(0,0,0,0.45)] flex items-center justify-center">
        {/* Fictional Monochrome Character Vector Illustration */}
        <svg
          className="w-full h-full"
          viewBox="0 0 180 180"
          fill="none"
          aria-hidden="true"
        >
          {/* Subtle studio halo behind character */}
          <circle cx="90" cy="78" r="50" fill="white" fillOpacity="0.06" />
          <circle cx="90" cy="78" r="38" stroke="white" strokeOpacity="0.12" strokeWidth="1" strokeDasharray="4 4" />

          {/* Shoulders / Jacket */}
          <path
            d="M44 166C44 134 62 118 90 118C118 118 136 134 136 166H44Z"
            fill="#242424"
            stroke="white"
            strokeOpacity="0.22"
            strokeWidth="1.4"
          />
          {/* Shirt collar / V-neck */}
          <path d="M75 119L90 137L105 119" fill="#141414" stroke="white" strokeOpacity="0.3" strokeWidth="1.2" />

          {/* Neck */}
          <rect x="82" y="101" width="16" height="20" rx="7" fill="#E5E5E5" />

          {/* Ears */}
          <circle cx="64" cy="79" r="5.5" fill="#D4D4D4" />
          <circle cx="116" cy="79" r="5.5" fill="#D4D4D4" />

          {/* Face */}
          <rect x="65" y="48" width="50" height="58" rx="24" fill="#F5F5F5" />

          {/* Stylized Layered Hair */}
          <path
            d="M62 72C60 52 72 36 91 36C111 36 121 50 118 72C116 61 109 55 100 54C91 53 84 58 77 56C70 54 65 62 62 72Z"
            fill="#141414"
            stroke="white"
            strokeOpacity="0.25"
            strokeWidth="1.2"
          />
          <path
            d="M73 46C79 40 92 38 103 43"
            stroke="white"
            strokeOpacity="0.3"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          {/* Eyes & Brows */}
          <path d="M74 71C77 69 81 69 84 71" stroke="#181818" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M96 71C99 69 103 69 106 71" stroke="#181818" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="79" cy="77" r="2.6" fill="#181818" />
          <circle cx="101" cy="77" r="2.6" fill="#181818" />
          <circle cx="79.9" cy="76.1" r="0.8" fill="white" />
          <circle cx="101.9" cy="76.1" r="0.8" fill="white" />

          {/* Nose & Friendly Smile */}
          <path d="M90 79V85" stroke="#A3A3A3" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M83 91C86.5 94.5 93.5 94.5 97 91" stroke="#181818" strokeWidth="1.8" strokeLinecap="round" />

          {/* Fictional Hand + Smartphone Selfie */}
          <g className="hairai-float-a">
            <rect
              x="29"
              y="84"
              width="24"
              height="40"
              rx="5.5"
              fill="#111111"
              stroke="white"
              strokeOpacity="0.65"
              strokeWidth="1.4"
            />
            <rect x="33" y="88" width="9" height="11" rx="2.5" fill="#2A2A2A" />
            <circle cx="36" cy="91.5" r="1.4" fill="white" fillOpacity="0.7" />
            <circle cx="39.5" cy="95" r="1.4" fill="white" fillOpacity="0.7" />
            {/* Stylized Hand */}
            <path
              d="M46 112C51 112 54 115 54 120V136C54 140 50 144 45 144H39C35 144 33 141 33 137V120C33 116 36 112 41 112H46Z"
              fill="#E5E5E5"
              stroke="#141414"
              strokeWidth="1.2"
            />
          </g>

          {/* Floating Scissors Icon on Right */}
          <g className="hairai-float-b" opacity="0.85">
            <circle cx="144" cy="56" r="12" fill="white" fillOpacity="0.08" stroke="white" strokeOpacity="0.22" />
            <circle cx="140.5" cy="59.5" r="2.2" stroke="white" strokeWidth="1.3" />
            <circle cx="147.5" cy="59.5" r="2.2" stroke="white" strokeWidth="1.3" />
            <path d="M142 57.5L147 50M146 57.5L141 50" stroke="white" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        </svg>

        {/* Corner scan brackets */}
        <span className="absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t-2 border-l-2 border-white/75 rounded-tl-sm" />
        <span className="absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t-2 border-r-2 border-white/75 rounded-tr-sm" />
        <span className="absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b-2 border-l-2 border-white/75 rounded-bl-sm" />
        <span className="absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b-2 border-r-2 border-white/75 rounded-br-sm" />

        {/* Face Scan Ready pill */}
        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-full bg-black/75 border border-white/20 backdrop-blur-sm flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          <span className="text-[10px] font-semibold tracking-wide text-white">Face Scan Ready</span>
        </div>
      </div>

      {/* Twinkling accent stars */}
      <svg
        className="w-3.5 h-3.5 text-white/80 absolute -top-2 -right-2 hairai-twinkle"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8Z" />
      </svg>
    </div>
  );
}

export default function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const isRegister = location.pathname === '/register';
  const isForgot = location.pathname === '/forgot-password';
  const isReset = location.pathname === '/reset-password';
  const resetToken = new URLSearchParams(location.search).get('token') || '';
  const redirectTo = location.state?.from || '/';

  // toForm = true -> Login / Forgot / Reset on left, Blob on right (t = 1)
  // toForm = false -> Blob on left, Register on right (t = 0)
  const toForm = !isRegister;

  const [theme, setTheme] = useState(() => getInitialTheme());

  // Morphing SVG blob refs
  const mainBlobRef = useRef(null);
  const lightBlobRef = useRef(null);
  const currentTRef = useRef(toForm ? 1 : 0);
  const animIdRef = useRef(null);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);

  // Register form state
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);

  // Forgot & Reset password state
  const [forgotEmail, setForgotEmail] = useState('');
  const [devResetLink, setDevResetLink] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetConfirmPass, setResetConfirmPass] = useState('');
  const [showResetPass, setShowResetPass] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);

  const renderBlobAt = useCallback((t) => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
    const set = isMobile ? MOBILE_PATHS : DESKTOP_PATHS;
    const seg = t <= 0.5 ? 0 : 1;
    const u = Math.max(0, Math.min(1, t <= 0.5 ? t * 2 : (t - 0.5) * 2));

    if (mainBlobRef.current) {
      mainBlobRef.current.setAttribute(
        'd',
        interpolatePath(
          set.main[seg],
          parsePathNumbers(set.main[seg]),
          parsePathNumbers(set.main[seg + 1]),
          u
        )
      );
    }
    if (lightBlobRef.current) {
      lightBlobRef.current.setAttribute(
        'd',
        interpolatePath(
          set.light[seg],
          parsePathNumbers(set.light[seg]),
          parsePathNumbers(set.light[seg + 1]),
          u
        )
      );
    }
  }, []);

  const animateBlobTo = useCallback(
    (target) => {
      if (animIdRef.current) {
        cancelAnimationFrame(animIdRef.current);
      }
      const from = currentTRef.current;
      const duration = 1200 * Math.max(Math.abs(target - from), 0.35);
      const start = performance.now();

      const frame = (now) => {
        const raw = Math.min(1, (now - start) / duration);
        const eased = easeInOutCubic(raw);
        const nextT = from + (target - from) * eased;
        currentTRef.current = nextT;
        renderBlobAt(nextT);
        if (raw < 1) {
          animIdRef.current = requestAnimationFrame(frame);
        } else {
          animIdRef.current = null;
        }
      };

      animIdRef.current = requestAnimationFrame(frame);
    },
    [renderBlobAt]
  );

  // Initial draw + resize listener
  useEffect(() => {
    renderBlobAt(currentTRef.current);
    const onResize = () => renderBlobAt(currentTRef.current);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      if (animIdRef.current) cancelAnimationFrame(animIdRef.current);
    };
  }, [renderBlobAt]);

  // Animate blob whenever route switches between /login and /register
  useEffect(() => {
    setError('');
    const target = toForm ? 1 : 0;
    if (Math.abs(currentTRef.current - target) > 0.001) {
      animateBlobTo(target);
    }
  }, [toForm, animateBlobTo]);

  const triggerError = (msg) => {
    setError(msg);
    setShakeKey((k) => k + 1);
  };

  const switchMode = (targetMode) => {
    setError('');
    setSuccessMsg('');
    setDevResetLink('');
    navigate(targetMode === 'register' ? '/register' : '/login', {
      state: location.state,
    });
  };

  const openForgotPassword = () => {
    setError('');
    setSuccessMsg('');
    setDevResetLink('');
    setForgotEmail(loginEmail);
    navigate('/forgot-password', { state: location.state });
  };

  const handleForgotRequest = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setDevResetLink('');
    if (!forgotEmail.trim()) {
      triggerError('Masukkan email akun Anda.');
      return;
    }
    setSubmitting(true);
    try {
      const data = await requestPasswordReset({ email: forgotEmail.trim() });
      if (data?.dev_reset_link) {
        setDevResetLink(data.dev_reset_link);
      }
      setSuccessMsg(
        'Jika email tersebut terdaftar untuk akun manual, tautan reset kata sandi telah dikirim (berlaku 15 menit).'
      );
    } catch (err) {
      triggerError(err.message || 'Gagal mengirim tautan reset kata sandi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetConfirm = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!resetToken) {
      triggerError('Tautan reset tidak valid atau token tidak ditemukan.');
      return;
    }
    if (resetNewPass.length < 8 || !/\d/.test(resetNewPass)) {
      triggerError('Kata sandi baru minimal 8 karakter dan wajib mengandung minimal 1 angka.');
      return;
    }
    if (resetNewPass !== resetConfirmPass) {
      triggerError('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }
    setSubmitting(true);
    try {
      await confirmPasswordReset({
        token: resetToken,
        newPassword: resetNewPass,
      });
      setLoginPassword('');
      setResetNewPass('');
      setResetConfirmPass('');
      navigate('/login', { state: location.state });
      setSuccessMsg('Kata sandi berhasil diperbarui! Silakan masuk dengan kata sandi baru Anda.');
    } catch (err) {
      triggerError(err.message || 'Tautan reset tidak valid atau sudah kedaluwarsa.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!loginEmail.trim() || !loginPassword) {
      triggerError('Email dan kata sandi wajib diisi.');
      return;
    }
    setSubmitting(true);
    try {
      await loginWithCredentials({ email: loginEmail.trim(), password: loginPassword });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      triggerError(err.message || 'Gagal masuk. Periksa kembali email dan kata sandi Anda.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!regUsername.trim() || !regEmail.trim() || !regPassword) {
      triggerError('Username, email, dan kata sandi wajib diisi.');
      return;
    }
    if (regPassword.length < 8 || !/\d/.test(regPassword)) {
      triggerError('Kata sandi minimal 8 karakter dan wajib mengandung minimal 1 angka.');
      return;
    }
    if (regPassword !== regConfirm) {
      triggerError('Konfirmasi kata sandi tidak cocok.');
      return;
    }
    setSubmitting(true);
    try {
      await registerUser({
        username: regUsername.trim(),
        email: regEmail.trim(),
        password: regPassword,
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      triggerError(err.message || 'Registrasi gagal. Periksa kembali data yang Anda masukkan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleAuth = async (mode) => {
    setError('');
    setGoogleLoading(true);
    try {
      const accessToken = await requestGoogleAccessToken();
      await loginWithGoogle({ access_token: accessToken, mode });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      triggerError(err.message || 'Autentikasi Google gagal.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const blobMainFill = theme === 'dark' ? '#161616' : '#111111';
  const blobLightFill = theme === 'dark' ? 'rgba(255, 255, 255, 0.10)' : 'rgba(17, 17, 17, 0.18)';

  return (
    <div className="min-h-screen bg-surface relative overflow-hidden flex flex-col justify-center px-4 sm:px-8 py-5">
      {/* Subtle Ambient Background Curves */}
      <svg
        className="fixed inset-0 w-full h-full pointer-events-none opacity-45"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M-80 180 C 260 40, 420 420, 740 240 C 1020 80, 1220 340, 1520 160"
          stroke="rgb(var(--color-surface-mint))"
          strokeWidth="44"
          strokeLinecap="round"
        />
        <path
          d="M-120 760 C 240 580, 560 880, 920 690 C 1180 550, 1340 780, 1540 660"
          stroke="rgb(var(--color-surface-mint))"
          strokeWidth="44"
          strokeLinecap="round"
        />
      </svg>

      {/* Top Header */}
      <div className="relative z-10 w-full max-w-[1000px] mx-auto mb-4 flex items-center justify-between">
        <Link to="/" className="flex items-center group" aria-label="Beranda HairAI">
          <HairAILogo
            variant="compact"
            className="h-12 sm:h-14 transition-transform group-hover:scale-105"
          />
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={(e) => toggleThemeWithRipple(e, theme, setTheme)}
            className="w-9 h-9 rounded-full border border-border bg-surface-raised hover:bg-surface-mint flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
            title={theme === 'dark' ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
            aria-label="Ganti Tema"
          >
            {theme === 'dark' ? (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" strokeLinecap="round" />
              </svg>
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
              </svg>
            )}
          </button>

          <Link
            to="/"
            className="text-xs font-medium text-text-secondary hover:text-text-primary transition-colors flex items-center gap-1.5 px-2.5 py-1.5 rounded-full hover:bg-surface-mint"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5m7-7-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Kembali ke Obrolan
          </Link>
        </div>
      </div>

      {/* Main Morphing Auth Card */}
      <div
        className={`auth-blob-card ${toForm ? 'to-form' : ''} relative z-10 w-full max-w-[1000px] mx-auto rounded-[28px] overflow-hidden bg-surface-raised border border-border shadow-[0_24px_64px_rgba(0,0,0,0.12)] min-h-[760px] md:min-h-[590px]`}
      >
        {/* Subtle floating decorative rings inside card */}
        <div className="pointer-events-none absolute top-6 right-12 w-10 h-10 rounded-xl border border-border/70 opacity-60 hairai-float-a hidden md:block" />
        <div className="pointer-events-none absolute bottom-8 left-10 w-6 h-6 rounded-full border border-border/70 opacity-60 hairai-float-b hidden md:block" />

        {/* === LAYER 1: REGISTER FORM (Right on desktop, Bottom on mobile when t=0) === */}
        <div className="auth-panel-right-form absolute bottom-0 left-0 right-0 h-[62%] md:top-0 md:left-auto md:right-0 md:w-[50%] md:h-full z-[3] flex items-center justify-center px-6 py-6 sm:px-10 md:px-10 overflow-y-auto">
          <div className="w-full max-w-[380px]">
            <div className="mb-4">
              <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-text-primary">
                Buat Akun HairAI
              </h1>
              <p className="text-xs text-text-secondary mt-1">
                Daftar untuk menyimpan riwayat analisis wajah & konsultasi gaya rambut.
              </p>
            </div>

            {error && !toForm && (
              <div
                key={`err-reg-${shakeKey}`}
                className="hairai-shake mb-3.5 rounded-2xl bg-red-500/10 border border-red-500/25 px-3.5 py-2 text-xs text-red-600 dark:text-red-400 leading-relaxed"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-text-primary mb-1 ml-1">
                  Nama Pengguna
                </label>
                <input
                  type="text"
                  autoComplete="username"
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  placeholder="contoh: andi_pratama"
                  className="w-full h-10 px-4 rounded-full bg-surface border border-border text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-text-primary transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-text-primary mb-1 ml-1">
                  Email
                </label>
                <input
                  type="email"
                  autoComplete="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full h-10 px-4 rounded-full bg-surface border border-border text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-text-primary transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-text-primary mb-1 ml-1">
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <input
                      type={showRegPass ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Min. 8 + angka"
                      className="w-full h-10 pl-4 pr-9 rounded-full bg-surface border border-border text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-text-primary transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPass((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary cursor-pointer"
                      aria-label="Lihat kata sandi"
                    >
                      <EyeIcon visible={showRegPass} />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-text-primary mb-1 ml-1">
                    Konfirmasi
                  </label>
                  <input
                    type={showRegPass ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={regConfirm}
                    onChange={(e) => setRegConfirm(e.target.value)}
                    placeholder="Ulangi sandi"
                    className="w-full h-10 px-4 rounded-full bg-surface border border-border text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-text-primary transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || googleLoading}
                className="w-full h-10 rounded-full bg-primary text-on-primary text-sm font-semibold hover:opacity-90 active:scale-[0.99] transition-all disabled:opacity-50 cursor-pointer mt-1"
              >
                {submitting ? 'Memproses...' : 'Daftar Sekarang'}
              </button>
            </form>

            <div className="my-3.5 flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <span className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
                atau daftar dengan
              </span>
              <div className="h-px flex-1 bg-border" />
            </div>

            <button
              type="button"
              disabled={googleLoading || submitting}
              onClick={() => handleGoogleAuth('register')}
              className="w-full h-10 rounded-full bg-surface border border-border hover:bg-surface-mint text-sm font-semibold text-text-primary flex items-center justify-center gap-2.5 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <GoogleMark />
              <span>{googleLoading ? 'Menghubungkan Google...' : 'Lanjutkan dengan Google'}</span>
            </button>
          </div>
        </div>

        {/* === LAYER 2: LOGIN / FORGOT / RESET PASSWORD FORM (Left on desktop, Top on mobile when t=1) === */}
        <div className="auth-panel-left-form absolute top-0 left-0 right-0 h-[56%] md:h-full md:w-[50%] z-[4] flex items-center justify-center px-6 py-6 sm:px-10 md:px-10 overflow-y-auto">
          <div className="w-full max-w-[360px]">
            {isForgot ? (
              <>
                <div className="mb-5">
                  <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-text-primary">
                    Lupa Kata Sandi?
                  </h1>
                  <p className="text-xs sm:text-sm text-text-secondary mt-1.5 leading-relaxed">
                    Masukkan email yang terdaftar. Kami akan mengirimkan tautan untuk mengatur ulang kata sandi.
                  </p>
                </div>

                {error && toForm && (
                  <div
                    key={`err-fgt-${shakeKey}`}
                    className="hairai-shake mb-4 rounded-2xl bg-red-500/10 border border-red-500/25 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400 leading-relaxed"
                  >
                    {error}
                  </div>
                )}

                {successMsg && (
                  <div className="mb-4 rounded-2xl bg-surface border border-border px-3.5 py-2.5 text-xs text-text-primary leading-relaxed">
                    {successMsg}
                  </div>
                )}

                {devResetLink && (
                  <div className="mb-4 rounded-2xl bg-surface border border-border px-3.5 py-2.5 text-xs text-text-primary space-y-2">
                    <p className="text-text-secondary">
                      Mode Dev (SMTP belum dikonfigurasi):
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const url = new URL(devResetLink);
                        navigate(`${url.pathname}${url.search}`, { state: location.state });
                      }}
                      className="w-full h-9 rounded-full bg-surface-mint border border-border text-xs font-semibold text-text-primary hover:opacity-85 transition-opacity cursor-pointer"
                    >
                      Buka Tautan Reset Kata Sandi
                    </button>
                  </div>
                )}

                <form onSubmit={handleForgotRequest} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-text-primary mb-1.5 ml-1">
                      Email
                    </label>
                    <input
                      type="email"
                      autoComplete="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full h-11 px-4 rounded-full bg-surface border border-border text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-text-primary transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full h-11 rounded-full bg-primary text-on-primary text-sm font-semibold hover:opacity-90 active:scale-[0.99] transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? 'Mengirim Tautan...' : 'Kirim Link Reset'}
                  </button>
                </form>

                <div className="mt-5 text-center">
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-text-primary cursor-pointer transition-colors"
                  >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M19 12H5m7-7-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Kembali ke Login
                  </button>
                </div>
              </>
            ) : isReset ? (
              <>
                <div className="mb-5">
                  <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-text-primary">
                    Buat Kata Sandi Baru
                  </h1>
                  <p className="text-xs sm:text-sm text-text-secondary mt-1.5 leading-relaxed">
                    Masukkan kata sandi baru untuk akun HairAI Anda.
                  </p>
                </div>

                {error && toForm && (
                  <div
                    key={`err-rst-${shakeKey}`}
                    className="hairai-shake mb-4 rounded-2xl bg-red-500/10 border border-red-500/25 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400 leading-relaxed"
                  >
                    {error}
                  </div>
                )}

                {!resetToken && (
                  <div className="mb-4 rounded-2xl bg-red-500/10 border border-red-500/25 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400 leading-relaxed">
                    Token reset tidak ditemukan pada URL. Silakan ajukan tautan reset ulang.
                  </div>
                )}

                <form onSubmit={handleResetConfirm} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-text-primary mb-1.5 ml-1">
                      Kata Sandi Baru
                    </label>
                    <div className="relative">
                      <input
                        type={showResetPass ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={resetNewPass}
                        onChange={(e) => setResetNewPass(e.target.value)}
                        placeholder="Minimal 8 karakter + 1 angka"
                        className="w-full h-11 pl-4 pr-11 rounded-full bg-surface border border-border text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-text-primary transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowResetPass((v) => !v)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary cursor-pointer"
                        aria-label="Lihat kata sandi baru"
                      >
                        <EyeIcon visible={showResetPass} />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-text-primary mb-1.5 ml-1">
                      Konfirmasi Kata Sandi
                    </label>
                    <input
                      type={showResetPass ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={resetConfirmPass}
                      onChange={(e) => setResetConfirmPass(e.target.value)}
                      placeholder="Ulangi kata sandi baru"
                      className="w-full h-11 px-4 rounded-full bg-surface border border-border text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-text-primary transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || !resetToken}
                    className="w-full h-11 rounded-full bg-primary text-on-primary text-sm font-semibold hover:opacity-90 active:scale-[0.99] transition-all disabled:opacity-50 cursor-pointer mt-1"
                  >
                    {submitting ? 'Menyimpan...' : 'Simpan Kata Sandi'}
                  </button>
                </form>

                <div className="mt-5 text-center">
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-text-primary cursor-pointer transition-colors"
                  >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M19 12H5m7-7-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Kembali ke Login
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="mb-5">
                  <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-text-primary">
                    Masuk ke HairAI
                  </h1>
                  <p className="text-xs sm:text-sm text-text-secondary mt-1">
                    Gunakan email dan kata sandi akun Anda.
                  </p>
                </div>

                {error && toForm && (
                  <div
                    key={`err-log-${shakeKey}`}
                    className="hairai-shake mb-4 rounded-2xl bg-red-500/10 border border-red-500/25 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400 leading-relaxed"
                  >
                    {error}
                  </div>
                )}

                {successMsg && (
                  <div className="mb-4 rounded-2xl bg-surface border border-border px-3.5 py-2.5 text-xs text-text-primary leading-relaxed">
                    {successMsg}
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-text-primary mb-1.5 ml-1">
                      Email
                    </label>
                    <input
                      type="email"
                      autoComplete="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full h-11 px-4 rounded-full bg-surface border border-border text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-text-primary transition-colors"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5 px-1">
                      <label className="block text-xs font-semibold text-text-primary">
                        Kata Sandi
                      </label>
                      <button
                        type="button"
                        onClick={openForgotPassword}
                        className="text-[11px] font-semibold text-text-secondary hover:text-text-primary hover:underline cursor-pointer transition-colors"
                      >
                        Lupa kata sandi?
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        type={showLoginPass ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Minimal 8 karakter"
                        className="w-full h-11 pl-4 pr-11 rounded-full bg-surface border border-border text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-text-primary transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPass((v) => !v)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary cursor-pointer"
                        aria-label="Lihat kata sandi"
                      >
                        <EyeIcon visible={showLoginPass} />
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || googleLoading}
                    className="w-full h-11 rounded-full bg-primary text-on-primary text-sm font-semibold hover:opacity-90 active:scale-[0.99] transition-all disabled:opacity-50 cursor-pointer mt-1"
                  >
                    {submitting ? 'Memproses...' : 'Masuk'}
                  </button>
                </form>

                <div className="my-4 flex items-center gap-3">
                  <div className="h-px flex-1 bg-border" />
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
                    atau masuk dengan
                  </span>
                  <div className="h-px flex-1 bg-border" />
                </div>

                <button
                  type="button"
                  disabled={googleLoading || submitting}
                  onClick={() => handleGoogleAuth('login')}
                  className="w-full h-11 rounded-full bg-surface border border-border hover:bg-surface-mint text-sm font-semibold text-text-primary flex items-center justify-center gap-2.5 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <GoogleMark />
                  <span>{googleLoading ? 'Menghubungkan Google...' : 'Lanjutkan dengan Google'}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* === LAYER 3: MORPHING SVG WAVE BLOB === */}
        <div className="absolute inset-0 z-[5] pointer-events-none">
          <svg
            className="w-full h-full block"
            viewBox="0 0 900 560"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path ref={lightBlobRef} fill={blobLightFill} />
            <path ref={mainBlobRef} fill={blobMainFill} />
          </svg>
        </div>

        {/* === LAYER 4: WELCOME PANEL (Inside Left Blob when t=0 / Register) === */}
        <div className="auth-welcome-panel absolute top-0 left-0 right-0 h-[38%] md:h-full md:w-[50%] z-[6] flex flex-col justify-between p-6 sm:p-8 text-white">
          <div className="flex items-center justify-end">
            <div className="w-8 h-8 rounded-full border border-white/15 hidden sm:flex items-center justify-center hairai-float-c">
              <span className="w-2 h-2 rounded-full bg-white/70" />
            </div>
          </div>

          <div className="text-center max-w-[300px] mx-auto my-auto py-2">
            <div className="hidden md:block">
              <AnimatedSelfieCard />
            </div>
            <h2 className="text-xl sm:text-3xl font-bold tracking-tight mb-2">
              Selamat Datang Kembali!
            </h2>
            <p className="text-xs sm:text-sm text-white/75 leading-relaxed mb-5">
              Sudah punya akun HairAI? Masuk untuk melanjutkan obrolan & melihat riwayat analisis wajahmu.
            </p>
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="px-9 py-2.5 rounded-full border-[1.6px] border-white/85 text-white text-xs font-bold tracking-[1.4px] uppercase hover:bg-white hover:text-[#111111] transition-colors cursor-pointer"
            >
              SIGN IN
            </button>
          </div>

          <div className="hidden md:block h-4" />
        </div>

        {/* === LAYER 5: HELLO PANEL (Inside Right Blob when t=1 / Login) === */}
        <div className="auth-hello-panel absolute bottom-0 left-0 right-0 h-[44%] md:top-0 md:left-auto md:right-0 md:w-[50%] md:h-full z-[7] flex flex-col justify-between p-6 sm:p-8 text-white">
          <div className="flex items-center justify-end">
            <div className="w-8 h-8 rounded-lg border border-white/15 hidden sm:flex items-center justify-center hairai-float-b">
              <span className="w-1.5 h-1.5 rounded-full bg-white/70" />
            </div>
          </div>

          <div className="text-center max-w-[300px] mx-auto my-auto py-2">
            <div className="hidden md:block">
              <AnimatedSelfieCard />
            </div>
            <h2 className="text-xl sm:text-3xl font-bold tracking-tight mb-2">
              Halo, Teman Baru!
            </h2>
            <p className="text-xs sm:text-sm text-white/75 leading-relaxed mb-5">
              Daftarkan akunmu untuk menyimpan riwayat analisis bentuk wajah dan rekomendasi gaya rambut AI.
            </p>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className="px-9 py-2.5 rounded-full border-[1.6px] border-white/85 text-white text-xs font-bold tracking-[1.4px] uppercase hover:bg-white hover:text-[#111111] transition-colors cursor-pointer"
            >
              SIGN UP
            </button>
          </div>

          <div className="hidden md:block h-4" />
        </div>
      </div>
    </div>
  );
}
