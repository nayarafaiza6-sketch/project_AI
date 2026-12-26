import { request } from './api';
import { MOCK_HAIRSTYLES } from '../assets/data/mockData';

/**
 * Service Katalog Gaya Rambut
 * Sesuai BACKEND.md & FRONTEND.md
 */

export async function getHairstyles(filters = {}) {
  const queryParams = new URLSearchParams();
  if (filters.category && filters.category !== 'Semua') queryParams.set('category', filters.category);
  if (filters.length && filters.length !== 'Semua') queryParams.set('length', filters.length);
  if (filters.maintenance && filters.maintenance !== 'Semua') queryParams.set('maintenance', filters.maintenance);
  if (filters.face_shape && filters.face_shape !== 'Semua') queryParams.set('face_shape', filters.face_shape);
  if (filters.search) queryParams.set('search', filters.search);

  const endpoint = `/api/v1/styles/?${queryParams.toString()}`;
  try {
    const res = await request(endpoint, { method: 'GET' });
    // Backend API returns { success: true, data: { hairstyles: [...], pagination: {...} } }
    if (res?.data?.hairstyles) {
      return res.data.hairstyles;
    }
    if (Array.isArray(res?.data)) {
      return res.data;
    }
    return res;
  } catch (err) {
    // Filter secara lokal pada mock dataset jika backend offline / endpoint belum terhubung
    let results = [...MOCK_HAIRSTYLES];
    if (filters.search) {
      const q = filters.search.toLowerCase();
      results = results.filter(h => h.name.toLowerCase().includes(q) || h.description.toLowerCase().includes(q));
    }
    if (filters.category && filters.category !== 'Semua' && filters.category !== 'all') {
      results = results.filter(h => (h.genderCategory || h.category || '').toLowerCase() === filters.category.toLowerCase());
    }
    if (filters.length && filters.length !== 'Semua' && filters.length !== 'all') {
      results = results.filter(h => (h.length_category || h.category || '').toLowerCase() === filters.length.toLowerCase());
    }
    if (filters.maintenance && filters.maintenance !== 'Semua' && filters.maintenance !== 'all') {
      results = results.filter(h => (h.maintenance_level || h.maintenanceLevel || '').toLowerCase() === filters.maintenance.toLowerCase());
    }
    return results;
  }
}

export async function getHairstyleBySlug(slug) {
  try {
    const res = await request(`/api/v1/styles/${slug}/`, { method: 'GET' });
    if (res?.data) {
      return res.data;
    }
    return res;
  } catch (err) {
    const found = MOCK_HAIRSTYLES.find(h => h.slug === slug);
    return found || MOCK_HAIRSTYLES[0];
  }
}
