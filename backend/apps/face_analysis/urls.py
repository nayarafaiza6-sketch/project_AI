from django.urls import path
from .views import AnalysisView

urlpatterns = [
    path('', AnalysisView.as_view(), name='analysis-create'),
    path('<uuid:pk>/', AnalysisView.as_view(), name='analysis-detail'),
]
