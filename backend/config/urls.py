"""
URL configuration for HairAI project.
"""
from django.contrib import admin
from django.urls import path, include, re_path
from django.http import JsonResponse
from django.utils import timezone
from django.conf import settings
from django.views.static import serve


def health_check(request):
    """Health check endpoint at /health/ or /api/v1/health/"""
    from django.db import connection
    from ai.face_detector import FaceDetector
    from ai.classifier import FaceShapeClassifier

    db_connected = False
    try:
        connection.ensure_connection()
        db_connected = True
    except Exception:
        db_connected = False

    detector = FaceDetector()
    classifier = FaceShapeClassifier()

    return JsonResponse({
        'status': 'healthy' if db_connected else 'degraded',
        'service': 'hairai-django-backend',
        'version': '1.0.0',
        'timestamp': timezone.now().isoformat(),
        'database': {
            'engine': 'PostgreSQL' if not connection.settings_dict.get('ENGINE', '').endswith('sqlite3') else 'SQLite',
            'connected': db_connected,
        },
        'ai_services': {
            'detector': {
                'available': detector.is_available(),
                'backend': detector.active_backend,
                'model_name': detector.model_name,
            },
            'classifier': {
                'available': classifier.is_available(),
                'model_version': classifier.model_version,
                'is_benchmark': classifier.is_benchmark,
            },
            'ollama': 'configured',
        }
    }, status=200 if db_connected else 503)


urlpatterns = [
    path('admin/', admin.site.urls),
    path('health/', health_check, name='health-check'),
    path('api/v1/health/', health_check, name='api-health-check'),
    
    # API App Routes (prefix /api/v1/)
    path('api/v1/auth/', include('apps.accounts.urls')),
    path('api/v1/styles/', include('apps.hairstyles.urls')),
    path('api/v1/images/', include('apps.uploads.urls')),
    path('api/v1/analyses/', include('apps.face_analysis.urls')),
    path('api/v1/recommendations/', include('apps.recommendations.urls')),
    path('api/v1/chat/', include('apps.chat.urls')),
    re_path(
        r'^hairstyle_dataset/(?P<path>.*)$',
        serve,
        {'document_root': str(settings.BASE_DIR.parent / 'hairstyle_dataset')},
    ),
]
