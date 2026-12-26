"""
Development settings for HairAI project.
"""
from .base import *

DEBUG = True

# Allow all local dev origins (localhost, 127.0.0.1, LAN IPs) in development
CORS_ALLOW_ALL_ORIGINS = True

# In development, fallback to SQLite if PostgreSQL is not available
USE_SQLITE_FALLBACK = os.getenv('USE_SQLITE_FALLBACK', 'False').lower() in ('true', '1', 't')
if USE_SQLITE_FALLBACK:
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': BASE_DIR / 'db.sqlite3',
        }
    }
