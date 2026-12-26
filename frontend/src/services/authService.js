import { request, setAuthTokens, clearAuthStorage, getAccessToken } from './api';

const USER_KEY = 'hairai_user';

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function isAuthenticated() {
  return Boolean(getAccessToken() && getStoredUser());
}

/**
 * Login with email (or username) & password -> saves JWT access, refresh, and user
 */
export async function loginWithCredentials({ email, username, password }) {
  const res = await request('/api/v1/auth/login/', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify({
      ...(email ? { email } : {}),
      ...(username ? { username } : {}),
      password,
    }),
  });

  const payload = res?.data || res;
  setAuthTokens({
    access: payload?.tokens?.access,
    refresh: payload?.tokens?.refresh,
    user: payload?.user,
  });

  return payload?.user;
}

/**
 * Register a new account, then automatically sign in to obtain JWT tokens
 */
export async function registerUser({ username, email, password }) {
  await request('/api/v1/auth/register/', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify({ username, email: email || null, password }),
  });

  return await loginWithCredentials({ username, password });
}

/**
 * Authenticate via Google OAuth 2.0 (verifies token on backend via django-allauth + dj-rest-auth)
 */
export async function loginWithGoogle({ access_token, id_token, code, mode = 'login' }) {
  const body = { mode };
  if (access_token) body.access_token = access_token;
  if (id_token) body.id_token = id_token;
  if (code) body.code = code;

  const res = await request('/api/v1/auth/google/', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify(body),
  });

  // dj-rest-auth returns { access, refresh, user }
  const access = res?.access || res?.data?.access;
  const refresh = res?.refresh || res?.data?.refresh;
  const user = res?.user || res?.data?.user;

  if (!access || !user) {
    throw new Error('Respons autentikasi Google dari server tidak lengkap.');
  }

  setAuthTokens({ access, refresh, user });
  return user;
}

/**
 * Fetch current authenticated user from /api/v1/auth/me/
 */
export async function fetchCurrentUser() {
  const res = await request('/api/v1/auth/me/', { method: 'GET' });
  const user = res?.data?.user || res?.user;
  if (user) {
    setAuthTokens({ user });
  }
  return user;
}

/**
 * Logout user & clear JWT storage
 */
export async function logoutUser() {
  try {
    await request('/api/v1/auth/logout/', { method: 'POST' });
  } catch {
    // Best-effort server session logout; always clear local JWT state
  } finally {
    clearAuthStorage();
  }
}

/**
 * Dynamically load Google Identity Services script and request an OAuth2 access token
 */
export function requestGoogleAccessToken() {
  const clientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();
  if (!clientId) {
    return Promise.reject(
      new Error('VITE_GOOGLE_CLIENT_ID belum diatur di file frontend/.env.')
    );
  }

  return new Promise((resolve, reject) => {
    const initAndPrompt = () => {
      try {
        const tokenClient = window.google.accounts.oauth2.initTokenClient({
          client_id: clientId,
          scope: 'openid email profile',
          callback: (tokenResponse) => {
            if (tokenResponse?.error) {
              reject(new Error(tokenResponse.error_description || 'Login Google dibatalkan.'));
              return;
            }
            if (!tokenResponse?.access_token) {
              reject(new Error('Token akses Google tidak diterima.'));
              return;
            }
            resolve(tokenResponse.access_token);
          },
          error_callback: () => {
            reject(new Error('Popup login Google ditutup atau diblokir browser.'));
          },
        });
        tokenClient.requestAccessToken({ prompt: 'select_account' });
      } catch (err) {
        reject(err);
      }
    };

    if (window.google?.accounts?.oauth2) {
      initAndPrompt();
      return;
    }

    const existingScript = document.querySelector('script[data-google-gsi="true"]');
    if (existingScript) {
      existingScript.addEventListener('load', initAndPrompt, { once: true });
      existingScript.addEventListener('error', () => reject(new Error('Gagal memuat layanan Google.')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.setAttribute('data-google-gsi', 'true');
    script.onload = initAndPrompt;
    script.onerror = () => reject(new Error('Gagal memuat Google Identity Services.'));
    document.head.appendChild(script);
  });
}

/**
 * Request a single-use password reset link for the given local account email
 */
export async function requestPasswordReset({ email }) {
  const res = await request('/api/v1/auth/password-reset/request/', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify({ email }),
  });
  return res?.data || res;
}

/**
 * Confirm password reset with single-use token and new password
 */
export async function confirmPasswordReset({ token, newPassword }) {
  const res = await request('/api/v1/auth/password-reset/confirm/', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify({
      token,
      new_password: newPassword,
    }),
  });
  return res?.data || res;
}
