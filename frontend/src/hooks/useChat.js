import { useState, useEffect, useCallback } from 'react';
import { resolveMediaUrl } from '../services/api';
import {
  getChatSessions,
  createChatSession,
  getChatMessages,
  sendChatMessage,
  uploadChatImage,
  deleteChatSession,
} from '../services/chatService';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const TWENTY_MINUTES_MS = 20 * 60 * 1000;

function fileToBase64(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result);
    reader.onerror = () => resolve(URL.createObjectURL(file));
    reader.readAsDataURL(file);
  });
}

function formatBackendMessage(m) {
  return {
    id: m.id,
    sender: m.role === 'user' ? 'user' : 'assistant',
    timestamp: m.created_at
      ? new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : '',
    text: m.content || '',
    filePreview: m.metadata?.image_url ? resolveMediaUrl(m.metadata.image_url) : null,
    fileName: m.metadata?.original_filename || null,
    recommendedStyles: m.metadata?.recommended_styles || [],
  };
}

function checkAndGetSavedChat() {
  const lastActiveStr = localStorage.getItem('hairai_chat_last_active');
  const savedSessionStr = localStorage.getItem('hairai_chat_session');
  const savedMessagesStr = localStorage.getItem('hairai_chat_messages');

  if (!savedSessionStr) {
    return { session: null, messages: [] };
  }

  const now = Date.now();
  if (lastActiveStr) {
    const lastActive = parseInt(lastActiveStr, 10);
    if (!isNaN(lastActive) && now - lastActive >= TWENTY_MINUTES_MS) {
      localStorage.removeItem('hairai_chat_session');
      localStorage.removeItem('hairai_chat_messages');
      localStorage.removeItem('hairai_chat_last_active');
      return { session: null, messages: [] };
    }
  }

  try {
    const parsedSession = JSON.parse(savedSessionStr);
    if (!parsedSession || !parsedSession.id || !UUID_REGEX.test(parsedSession.id)) {
      localStorage.removeItem('hairai_chat_session');
      localStorage.removeItem('hairai_chat_messages');
      localStorage.removeItem('hairai_chat_last_active');
      return { session: null, messages: [] };
    }

    let parsedMessages = [];
    if (savedMessagesStr) {
      try {
        const msgs = JSON.parse(savedMessagesStr);
        if (Array.isArray(msgs)) parsedMessages = msgs;
      } catch {
        parsedMessages = [];
      }
    }

    localStorage.setItem('hairai_chat_last_active', now.toString());
    return { session: parsedSession, messages: parsedMessages };
  } catch {
    localStorage.removeItem('hairai_chat_session');
    localStorage.removeItem('hairai_chat_messages');
    localStorage.removeItem('hairai_chat_last_active');
    return { session: null, messages: [] };
  }
}

export function useChat() {
  const initialData = checkAndGetSavedChat();
  const [session, setSession] = useState(initialData.session);
  const [draftCategory, setDraftCategory] = useState(
    initialData.session?.style_category || initialData.session?.category || null
  );
  const [messages, setMessages] = useState(initialData.messages);
  const [sessionsHistory, setSessionsHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState(null);

  const refreshSessionsHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const list = await getChatSessions(30);
      if (Array.isArray(list)) {
        setSessionsHistory(list);
      }
    } catch {
      // Ignore silently if unauthenticated or network error
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    refreshSessionsHistory();
  }, [refreshSessionsHistory]);

  // 20-minute inactivity expiration monitor
  useEffect(() => {
    const updateActiveTime = () => {
      localStorage.setItem('hairai_chat_last_active', Date.now().toString());
    };
    const interval = setInterval(updateActiveTime, 20000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const lastActiveStr = localStorage.getItem('hairai_chat_last_active');
        if (lastActiveStr) {
          const lastActive = parseInt(lastActiveStr, 10);
          if (!isNaN(lastActive) && Date.now() - lastActive >= TWENTY_MINUTES_MS) {
            localStorage.removeItem('hairai_chat_session');
            localStorage.removeItem('hairai_chat_messages');
            localStorage.removeItem('hairai_chat_last_active');
            setSession(null);
            setMessages([]);
            setDraftCategory(null);
          }
        }
      }
      updateActiveTime();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', updateActiveTime);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', updateActiveTime);
    };
  }, []);

  useEffect(() => {
    if (session && session.id) {
      localStorage.setItem('hairai_chat_session', JSON.stringify(session));
      localStorage.setItem('hairai_chat_last_active', Date.now().toString());
    }
  }, [session]);

  useEffect(() => {
    if (messages && messages.length > 0) {
      localStorage.setItem('hairai_chat_messages', JSON.stringify(messages));
      localStorage.setItem('hairai_chat_last_active', Date.now().toString());
    }
  }, [messages]);

  const selectGender = (cat) => {
    setError(null);
    setDraftCategory(cat === 'female' ? 'female' : 'male');
  };

  // Create a fresh empty state for a New Chat (preserving previous sessions in sidebar)
  const prepareNewChat = () => {
    setSession(null);
    setMessages([]);
    setDraftCategory(null);
    setError(null);
    localStorage.removeItem('hairai_chat_session');
    localStorage.removeItem('hairai_chat_messages');
  };

  // Load an existing session from sidebar history so user can continue chatting
  const loadSession = async (targetSession) => {
    if (!targetSession?.id) return;
    setError(null);
    const sessionObj = {
      id: targetSession.id,
      category: targetSession.style_category || 'male',
      style_category: targetSession.style_category || 'male',
      title: targetSession.title,
    };
    setSession(sessionObj);
    setDraftCategory(sessionObj.style_category);

    try {
      const msgs = await getChatMessages(targetSession.id);
      const formatted = Array.isArray(msgs) ? msgs.map(formatBackendMessage) : [];
      setMessages(formatted);
      localStorage.setItem('hairai_chat_session', JSON.stringify(sessionObj));
      localStorage.setItem('hairai_chat_messages', JSON.stringify(formatted));
    } catch (err) {
      console.error('Failed to load session messages:', err);
      setError('Gagal memuat riwayat percakapan.');
    }
  };

  const removeSession = async (sessionId) => {
    try {
      await deleteChatSession(sessionId);
      setSessionsHistory((prev) => prev.filter((s) => s.id !== sessionId));
      if (session?.id === sessionId) {
        prepareNewChat();
      }
    } catch (err) {
      console.error('Failed to delete session:', err);
    }
  };

  const clearAllHistory = async () => {
    try {
      await Promise.allSettled(sessionsHistory.map((s) => deleteChatSession(s.id)));
      setSessionsHistory([]);
      prepareNewChat();
    } catch (err) {
      console.error('Failed to clear chat history:', err);
    }
  };

  const ensureSession = async (initialTitle = 'Konsultasi Gaya Rambut') => {
    if (session && session.id && UUID_REGEX.test(session.id)) {
      return session;
    }
    if (!draftCategory) {
      throw new Error('Silakan pilih kategori gender (Pria / Wanita) terlebih dahulu.');
    }
    const cleanTitle = initialTitle.replace(/\s+/g, ' ').trim().slice(0, 60);
    const created = await createChatSession(
      cleanTitle || `Konsultasi ${draftCategory === 'female' ? 'Wanita' : 'Pria'}`,
      draftCategory
    );
    const sessionObj = {
      id: created.id,
      category: created.style_category || draftCategory,
      style_category: created.style_category || draftCategory,
      title: created.title,
    };
    setSession(sessionObj);
    localStorage.setItem('hairai_chat_session', JSON.stringify(sessionObj));
    return sessionObj;
  };

  const sendMessage = async (text, analysisId = null) => {
    if (!text.trim()) return;
    if (!session && !draftCategory) {
      setError('Pilih kategori Pria atau Wanita terlebih dahulu sebelum mengirim pesan.');
      return;
    }

    const userMessage = {
      id: 'usr-' + Date.now(),
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: text.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);
    setError(null);
    localStorage.setItem('hairai_chat_last_active', Date.now().toString());

    try {
      const activeSession = await ensureSession(text.trim().slice(0, 60));
      const res = await sendChatMessage(activeSession.id, text.trim(), analysisId);

      if (res.session_title) {
        setSession((prev) => (prev ? { ...prev, title: res.session_title } : prev));
      }

      const assistantMessage = {
        id: res.message?.id || 'ast-' + Date.now(),
        sender: 'assistant',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: res.message?.content || 'Pilihan gaya rambut yang tepat akan membuat fitur wajah Anda tampak lebih proporsional.',
        recommendedStyles: res.message?.metadata?.recommended_styles || [],
      };

      setMessages((prev) => [...prev, assistantMessage]);
      refreshSessionsHistory();
    } catch (err) {
      console.error('Failed to send chat message:', err);
      setError(err.message || 'Gagal mengirim pesan. Silakan coba kembali.');
    } finally {
      setIsTyping(false);
      localStorage.setItem('hairai_chat_last_active', Date.now().toString());
    }
  };

  const uploadAndSendPhoto = async (file, customText = null) => {
    if (!file) return;
    if (!session && !draftCategory) {
      setError('Pilih kategori Pria atau Wanita terlebih dahulu sebelum mengunggah foto.');
      return;
    }

    const previewUrl = await fileToBase64(file);
    const displayText = customText && customText.trim()
      ? customText.trim()
      : `[Mengunggah foto: ${file.name}]`;

    const userPhotoMessage = {
      id: 'usr-photo-' + Date.now(),
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: displayText,
      filePreview: previewUrl,
      fileName: file.name,
    };

    setMessages((prev) => [...prev, userPhotoMessage]);
    setIsTyping(true);
    setError(null);
    localStorage.setItem('hairai_chat_last_active', Date.now().toString());

    try {
      const activeSession = await ensureSession(customText?.trim()?.slice(0, 60) || `Analisis Foto ${file.name}`);
      const analysisData = await uploadChatImage(file);
      const analysisId = analysisData.analysis_id || analysisData.id;
      const detectedShape = analysisData.predicted_shape || 'Oval';

      const followUpText = customText && customText.trim()
        ? `${customText.trim()} (Foto terunggah, bentuk wajah teranalisis: ${detectedShape})`
        : `Saya telah mengunggah foto wajah dan terdeteksi bentuk wajah ${detectedShape}. Apa rekomendasi gaya rambut yang cocok untuk saya?`;
      const chatRes = await sendChatMessage(activeSession.id, followUpText, analysisId);

      const assistantMessage = {
        id: chatRes.message?.id || 'ast-' + Date.now(),
        sender: 'assistant',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: chatRes.message?.content || `Wajah Anda teranalisis sebagai ${detectedShape}. Rekomendasi gaya rambut telah disiapkan!`,
        recommendedStyles: chatRes.message?.metadata?.recommended_styles || [],
      };

      setMessages((prev) => [...prev, assistantMessage]);
      refreshSessionsHistory();
    } catch (err) {
      console.error('Failed to upload/analyze image in chat:', err);
      const errMsg = err.data?.message || err.message || 'Foto gagal dianalisis.';
      setError(errMsg);
      setMessages((prev) => [
        ...prev,
        {
          id: 'ast-err-' + Date.now(),
          sender: 'assistant',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          text: errMsg,
        },
      ]);
    } finally {
      setIsTyping(false);
      localStorage.setItem('hairai_chat_last_active', Date.now().toString());
    }
  };

  return {
    session,
    category: session?.style_category || session?.category || draftCategory,
    messages,
    sessionsHistory,
    loadingHistory,
    isTyping,
    error,
    selectGender,
    prepareNewChat,
    loadSession,
    removeSession,
    clearAllHistory,
    sendMessage,
    uploadAndSendPhoto,
  };
}
