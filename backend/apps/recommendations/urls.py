from django.urls import path
from .views import RecommendationFeedbackView

urlpatterns = [
    path('<uuid:pk>/feedback/', RecommendationFeedbackView.as_view(), name='recommendation-feedback'),
]
