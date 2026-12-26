import { request } from './api';
import { MOCK_DIAGNOSTIC_RESULT } from '../assets/data/mockData';

/**
 * Service Analisis Bentuk Wajah
 * Sesuai BACKEND.md & FRONTEND.md
 */

export async function uploadAndAnalyzeFace(file) {
  const formData = new FormData();
  formData.append('image', file);

  // Jika env VITE_USE_MOCK secara eksplisit diaktifkan
  if (import.meta.env.VITE_USE_MOCK === 'true') {
    return {
      id: 'demo-analysis-' + Date.now(),
      status: 'success',
      predicted_shape: 'oval',
      confidence: 0.88,
      model_version: 'yolo26n-cls-v1 (demo)',
      is_mock_data: true,
      data: MOCK_DIAGNOSTIC_RESULT
    };
  }

  // Panggilan API resmi sesuai BACKEND.md: POST /api/v1/analyses/
  // Jangan menelan error atau silent fallback ke mock data
  return await request('/api/v1/analyses/', {
    method: 'POST',
    body: formData,
  });
}

export async function getAnalysisResult(analysisId) {
  if (import.meta.env.VITE_USE_MOCK === 'true') {
    return {
      id: analysisId,
      status: 'success',
      predicted_shape: 'oval',
      confidence: 0.88,
      is_mock_data: true,
      data: MOCK_DIAGNOSTIC_RESULT
    };
  }

  return await request(`/api/v1/analyses/${analysisId}/`, {
    method: 'GET',
  });
}

export async function deleteUploadedImage(imageId) {
  return await request(`/api/v1/images/${imageId}/`, {
    method: 'DELETE',
  });
}
