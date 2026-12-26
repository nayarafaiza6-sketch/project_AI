"""
Custom Exception Handler for Django REST Framework.
Formats all exceptions into the Unified Response Envelope per API_SPECIFICATION.md.
"""
import uuid
import logging
from django.utils import timezone
from django.http import Http404
from django.core.exceptions import PermissionDenied as DjangoPermissionDenied
from rest_framework.views import exception_handler
from rest_framework.exceptions import (
    APIException,
    ValidationError,
    AuthenticationFailed,
    NotAuthenticated,
    PermissionDenied,
    NotFound,
)
from rest_framework.response import Response

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    """
    Transforms any DRF exception into the standard Unified Error Envelope.
    """
    # Call REST framework's default exception handler first to get standard response
    response = exception_handler(exc, context)

    req_id = f"req-{uuid.uuid4().hex[:8]}"
    request = context.get('request')
    if request and hasattr(request, 'id'):
        req_id = request.id

    now = timezone.now().isoformat()

    # Handled exceptions (DRF recognized)
    if response is not None:
        status_code = response.status_code
        error_list = []
        message = "Terjadi kesalahan pada permintaan"

        if isinstance(exc, ValidationError):
            message = "Validasi permintaan gagal"
            if isinstance(response.data, dict):
                for field, val in response.data.items():
                    if isinstance(val, list):
                        for item in val:
                            error_list.append({"field": str(field), "message": str(item)})
                    elif isinstance(val, dict):
                        for subfield, subval in val.items():
                            error_list.append({"field": f"{field}.{subfield}", "message": str(subval)})
                    else:
                        error_list.append({"field": str(field), "message": str(val)})
            elif isinstance(response.data, list):
                for item in response.data:
                    error_list.append({"field": "non_field_errors", "message": str(item)})
        elif isinstance(exc, (AuthenticationFailed, NotAuthenticated)):
            message = "Autentikasi diperlukan atau token tidak valid"
            detail = response.data.get('detail', str(exc)) if isinstance(response.data, dict) else str(exc)
            error_list.append({"field": "authentication", "message": str(detail)})
        elif isinstance(exc, (PermissionDenied, DjangoPermissionDenied)):
            message = "Anda tidak memiliki hak akses untuk sumber daya ini"
            detail = response.data.get('detail', str(exc)) if isinstance(response.data, dict) else str(exc)
            error_list.append({"field": "permission", "message": str(detail)})
        elif isinstance(exc, (NotFound, Http404)):
            message = "Sumber daya tidak ditemukan"
            detail = response.data.get('detail', str(exc)) if isinstance(response.data, dict) else str(exc)
            error_list.append({"field": "resource", "message": str(detail)})
        else:
            detail = response.data.get('detail', str(exc)) if isinstance(response.data, dict) else str(exc)
            error_list.append({"field": "general", "message": str(detail)})

        custom_response_data = {
            "success": False,
            "status_code": status_code,
            "message": message,
            "errors": error_list,
            "meta": {
                "timestamp": now,
                "request_id": req_id
            }
        }
        response.data = custom_response_data
        return response

    # Unhandled server exceptions (500 Internal Server Error)
    logger.exception(f"Unhandled Server Error: {exc}", exc_info=exc)
    custom_response_data = {
        "success": False,
        "status_code": 500,
        "message": "Terjadi galat internal server",
        "errors": [
            {"field": "server", "message": "Kesalahan server internal. Silakan hubungi administrator."}
        ],
        "meta": {
            "timestamp": now,
            "request_id": req_id
        }
    }
    return Response(custom_response_data, status=500)
