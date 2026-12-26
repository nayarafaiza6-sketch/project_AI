from django.urls import path
from .views import HairstyleListView, HairstyleDetailView

urlpatterns = [
    path('', HairstyleListView.as_view(), name='hairstyle-list'),
    path('<slug:slug>/', HairstyleDetailView.as_view(), name='hairstyle-detail'),
]
