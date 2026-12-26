import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';

import AnalysisPage from '../pages/AnalysisPage';
import ResultPage from '../pages/ResultPage';
import ChatPage from '../pages/ChatPage';
import ChatSummaryPage from '../pages/ChatSummaryPage';
import StyleDetailPage from '../pages/StyleDetailPage';
import FaqPage from '../pages/FaqPage';
import AuthPage from '../pages/AuthPage';
import ProtectedRoute from '../components/auth/ProtectedRoute';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <ChatPage />,
      },
      {
        path: 'beranda',
        element: <Navigate to="/" replace />,
      },
      {
        path: 'deteksi',
        element: <AnalysisPage />,
      },
      {
        path: 'analysis',
        element: <AnalysisPage />,
      },
      {
        path: 'result',
        element: <ResultPage />,
      },
      {
        path: 'chat',
        element: <ChatPage />,
      },
      {
        path: 'chat/summary',
        element: (
          <ProtectedRoute>
            <ChatSummaryPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'styles/:slug',
        element: <StyleDetailPage />,
      },
      {
        path: 'faq',
        element: <FaqPage />,
      },
      {
        path: '*',
        element: <Navigate to="/" replace />,
      },
    ],
  },
  {
    element: <AuthPage />,
    children: [
      {
        path: '/login',
        element: <></>,
      },
      {
        path: '/register',
        element: <></>,
      },
      {
        path: '/forgot-password',
        element: <></>,
      },
      {
        path: '/reset-password',
        element: <></>,
      },
    ],
  },
]);
