import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import AuthLayout from '../components/auth/AuthLayout';
import PillButton from '../components/ui/PillButton';
import {
  loginWithCredentials,
  loginWithGoogle,
  requestGoogleAccessToken,
} from '../services/authService';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      await loginWithCredentials({ email: email.trim(), password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Gagal masuk. Periksa kembali email dan kata sandi Anda.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      const accessToken = await requestGoogleAccessToken();
      await loginWithGoogle({ access_token: accessToken });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Autentikasi Google gagal.');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <AuthLayout
      mode="login"
      title="Masuk ke HairAI"
      subtitle="Masukkan email dan kata sandi akun HairAI Anda untuk melanjutkan."
      error={error}
      onGoogleClick={handleGoogleLogin}
      googleLoading={googleLoading}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="login-email" className="block text-xs font-semibold text-text-primary">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            className="w-full px-4 py-3 rounded-2xl bg-surface-raised border border-border/80 focus:border-primary focus:outline-none text-sm text-text-primary placeholder:text-text-muted transition-colors"
            disabled={submitting || googleLoading}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="login-password" className="block text-xs font-semibold text-text-primary">
            Kata Sandi
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="w-full pl-4 pr-11 py-3 rounded-2xl bg-surface-raised border border-border/80 focus:border-primary focus:outline-none text-sm text-text-primary placeholder:text-text-muted transition-colors"
              disabled={submitting || googleLoading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-primary transition-colors cursor-pointer"
              aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
            >
              <span className="material-symbols-outlined text-[19px]">
                {showPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
        </div>

        <div className="pt-2">
          <PillButton
            type="submit"
            variant="primary"
            size="lg"
            disabled={submitting || googleLoading}
            className="w-full justify-center shadow-md"
          >
            {submitting ? 'Memproses...' : 'Masuk'}
          </PillButton>
        </div>
      </form>
    </AuthLayout>
  );
}
