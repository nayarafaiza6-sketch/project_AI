"""
Unified Response Envelope Helpers for HairAI Backend.
Complies with API_SPECIFICATION.md Section 2.
"""
import uuid
from django.utils import timezone
from rest_framework.response import Response


def api_success_response(data=None, message="Operasi berhasil diselesaikan", status_code=200, request_id=None):
    """
    Constructs a standard unified success response envelope.
    """
    if data is None:
        data = {}

    req_id = request_id or f"req-{uuid.uuid4().hex[:8]}"

    payload = {
        "success": True,
        "status_code": status_code,
        "message": message,
        "data": data,
        "meta": {
            "timestamp": timezone.now().isoformat(),
            "request_id": req_id
        }
    }
    return Response(payload, status=status_code)


def api_error_response(message="Terjadi kesalahan", errors=None, status_code=400, request_id=None, code=None):
    """
    Constructs a standard unified error response envelope.
    """
    if errors is None:
        errors = []

    req_id = request_id or f"req-{uuid.uuid4().hex[:8]}"

    payload = {
        "success": False,
        "status_code": status_code,
        "message": message,
        "errors": errors,
        "meta": {
            "timestamp": timezone.now().isoformat(),
            "request_id": req_id
        }
    }
    if code:
        payload["code"] = code
    return Response(payload, status=status_code)

