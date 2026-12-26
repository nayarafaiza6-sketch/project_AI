from django.urls import path
from .views import ImageDetailView, ImageFileView

urlpatterns = [
    path('<uuid:pk>/', ImageDetailView.as_view(), name='image-detail'),
    path('<uuid:pk>/file/', ImageFileView.as_view(), name='image-file'),
]
