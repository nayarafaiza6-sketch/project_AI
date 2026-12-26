"""
Custom Object-Level Permissions for HairAI REST API.
"""
from rest_framework import permissions


class IsOwner(permissions.BasePermission):
    """
    Object-level permission to only allow owners of an object to access or edit it.
    """
    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        # If model has user attribute
        if hasattr(obj, 'user'):
            return obj.user == request.user
        return False


class IsOwnerOrReadOnly(permissions.BasePermission):
    """
    Object-level permission to allow read-only to anyone, but write only to owner.
    """
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        if not request.user or not request.user.is_authenticated:
            return False
        if hasattr(obj, 'user'):
            return obj.user == request.user
        return False


class IsSessionOwner(permissions.BasePermission):
    """
    Ensures that a chat session or message can only be accessed by its owner.
    If the session has no user (guest session), access is granted or controlled.
    """
    def has_object_permission(self, request, view, obj):
        session = getattr(obj, 'session', obj)
        if session.user is None:
            # Guest session: accessible by anyone with the UUID (frictionless guest per PRD)
            return True
        if not request.user or not request.user.is_authenticated:
            return False
        return session.user == request.user
