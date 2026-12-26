from django.urls import path
from .views import (
    ChatSessionListView,
    ChatSessionDetailView,
    ChatMessageListView,
    ChatSessionSummaryView
)

urlpatterns = [
    path('sessions/', ChatSessionListView.as_view(), name='chat-session-list'),
    path('sessions/<str:pk>/', ChatSessionDetailView.as_view(), name='chat-session-detail'),
    path('sessions/<str:session_id>/messages/', ChatMessageListView.as_view(), name='chat-message-list'),
    path('sessions/<str:pk>/summary/', ChatSessionSummaryView.as_view(), name='chat-session-summary'),
]
