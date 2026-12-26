/**
 * Base API Client configuration with JWT Bearer + automatic token refresh
 */

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const ACCESS_TOKEN_KEY = 'hairai_access_token';
const REFRESH_TOKEN_KEY = 'hairai_refresh_token';
const USER_KEY = 'hairai_user';

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }
  if (url.startsWith('/')) {
    return `${API_BASE_URL}${url}`;
  }
  return `${API_BASE_URL}/${url}`;
}

export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setAuthTokens({ access, refresh, user } = {}) {
  if (access) localStorage.setItem(ACCESS_TOKEN_KEY, access);
  if (refresh) localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event('hairai-auth-changed'));
}

export function clearAuthStorage() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event('hairai-auth-changed'));
}

async function refreshAccessToken() {
  const refresh = getRefreshToken();
  if (!refresh) return null;

  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/auth/token/refresh/`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh }),
    });

    if (!res.ok) {
      clearAuthStorage();
      return null;
    }

    const data = await res.json();
    if (data?.access) {
      setAuthTokens({
        access: data.access,
        refresh: data.refresh || refresh,
      });
      return data.access;
    }
    return null;
  } catch {
    return null;
  }
}

export async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = {
    'Accept': 'application/json',
    ...(options.headers || {}),
  };

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const token = !options.skipAuth ? getAccessToken() : null;
  if (token && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    let response = await fetch(url, {
      ...options,
      headers,
    });

    // Attempt automatic JWT refresh once on 401
    const isAuthEndpoint =
      endpoint.includes('/auth/login') ||
      endpoint.includes('/auth/register') ||
      endpoint.includes('/auth/google') ||
      endpoint.includes('/auth/token/refresh');

    if (response.status === 401 && !options.skipAuth && !isAuthEndpoint && getRefreshToken()) {
      const newAccess = await refreshAccessToken();
      if (newAccess) {
        headers['Authorization'] = `Bearer ${newAccess}`;
        response = await fetch(url, {
          ...options,
          headers,
        });
      }
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const firstFieldError = Array.isArray(errorData.errors) && errorData.errors[0]?.message;
      const error = new Error(
        firstFieldError || errorData.detail || errorData.message || errorData.non_field_errors?.[0] || `HTTP Error ${response.status}`
      );
      error.status = response.status;
      error.data = errorData;
      throw error;
    }

    if (response.status === 204) {
      return null;
    }

    return await response.json();
  } catch (err) {
    console.warn(`[HairAI API] Request to ${endpoint} failed:`, err.message);
    if (err instanceof TypeError && err.message === 'Failed to fetch') {
      throw new Error(
        `Tidak dapat terhubung ke server backend (${API_BASE_URL}). Pastikan server Django berjalan.`
      );
    }
    throw err;
  }
}

export default { request, API_BASE_URL, resolveMediaUrl };
