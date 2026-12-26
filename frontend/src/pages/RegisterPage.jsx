import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AuthLayout from '../components/auth/AuthLayout';
import PillButton from '../components/ui/PillButton';
import {
  registerUser,
  loginWithGoogle,
  requestGoogleAccessToken,
} from '../services/authService';

export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/chat';
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !email.trim() || !password) {
      setError('Username, email, dan kata sandi wajib diisi.');
      return;
    }
    if (password.length < 8 || !/\d/.test(password)) {
      setError('Kata sandi minimal 8 karakter dan wajib mengandung minimal 1 angka.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setSubmitting(true);
    try {
      await registerUser({
        username: username.trim(),
        email: email.trim(),
        password,
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Registrasi gagal. Periksa kembali data yang Anda masukkan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleRegister = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      const accessToken = await requestGoogleAccessToken();
      await loginWithGoogle({ access_token: accessToken, mode: 'register' });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Registrasi dengan Google gagal.');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <AuthLayout
      mode="register"
      title="Buat Akun Baru"
      subtitle="Daftar dengan Google atau buat akun HairAI dalam hitungan detik."
      error={error}
      onGoogleClick={handleGoogleRegister}
      googleLoading={googleLoading}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="reg-username" className="block text-xs font-semibold text-text-primary">
              Username
            </label>
            <input
              id="reg-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="misal: budi_santoso"
              className="w-full px-4 py-3 rounded-2xl bg-surface-raised border border-border/80 focus:border-primary focus:outline-none text-sm text-text-primary placeholder:text-text-muted transition-colors"
              disabled={submitting || googleLoading}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-email" className="block text-xs font-semibold text-text-primary">
              Email
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full px-4 py-3 rounded-2xl bg-surface-raised border border-border/80 focus:border-primary focus:outline-none text-sm text-text-primary placeholder:text-text-muted transition-colors"
              disabled={submitting || googleLoading}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="reg-password" className="block text-xs font-semibold text-text-primary">
            Kata Sandi
          </label>
          <div className="relative">
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter & 1 angka"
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

        <div className="space-y-1.5">
          <label htmlFor="reg-confirm" className="block text-xs font-semibold text-text-primary">
            Konfirmasi Kata Sandi
          </label>
          <input
            id="reg-confirm"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Ulangi kata sandi"
            className="w-full px-4 py-3 rounded-2xl bg-surface-raised border border-border/80 focus:border-primary focus:outline-none text-sm text-text-primary placeholder:text-text-muted transition-colors"
            disabled={submitting || googleLoading}
          />
        </div>

        <div className="pt-2">
          <PillButton
            type="submit"
            variant="primary"
            size="lg"
            disabled={submitting || googleLoading}
            className="w-full justify-center shadow-md"
          >
            {submitting ? 'Mendaftarkan...' : 'Buat Akun'}
          </PillButton>
        </div>
      </form>
    </AuthLayout>
  );
}
