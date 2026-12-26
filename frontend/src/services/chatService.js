import { request } from './api';
import { MOCK_CHAT_THREAD } from '../assets/data/mockData';

/**
 * Service AI Chat Assistant
 * Sesuai BACKEND.md, FRONTEND.md, dan User Requirement:
 * Kategori rekomendasi gaya rambut ('male' | 'female') terikat pada sesi chat.
 */

export async function getChatSessions(limit = 30) {
  const response = await request(`/api/v1/chat/sessions/?limit=${limit}`, {
    method: 'GET',
  });
  return response.data?.sessions || [];
}

export async function createChatSession(title = 'Konsultasi Gaya Rambut', style_category = 'male') {
  const payload = {
    title,
    style_category: style_category === 'female' ? 'female' : 'male'
  };
  const response = await request('/api/v1/chat/sessions/', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return response.data?.session || response.data || response;
}

export async function getChatMessages(sessionId) {
  const response = await request(`/api/v1/chat/sessions/${sessionId}/messages/`, {
    method: 'GET',
  });
  return response.data?.messages || [];
}

export async function sendChatMessage(sessionId, content, analysisId = null) {
  const payload = {
    content,
    ...(analysisId ? { analysis_id: analysisId } : {})
  };
  const response = await request(`/api/v1/chat/sessions/${sessionId}/messages/`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return response.data || response;
}

export async function uploadChatImage(file) {
  const formData = new FormData();
  formData.append('image', file);

  const response = await request('/api/v1/analyses/', {
    method: 'POST',
    body: formData,
  });
  return response.data || response;
}

export async function deleteChatSession(sessionId) {
  return await request(`/api/v1/chat/sessions/${sessionId}/`, {
    method: 'DELETE',
  });
}
