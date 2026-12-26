import os
from django.conf import settings
from django.http import FileResponse
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework import status
from rest_framework.response import Response
from config.responses import api_success_response, api_error_response
from .models import UploadedImage
from .serializers import UploadedImageSerializer


class ImageDetailView(APIView):
    """
    DELETE /api/v1/images/<id>/ - Delete an uploaded user photo
    GET /api/v1/images/<id>/ - View metadata of an uploaded photo
    """
    permission_classes = [AllowAny]

    def get_object(self, pk):
        try:
            return UploadedImage.objects.get(pk=pk, status__in=['uploaded', 'processing', 'processed'])
        except UploadedImage.DoesNotExist:
            return None

    def get(self, request, pk):
        image = self.get_object(pk)
        if not image:
            return api_error_response(
                message='File gambar tidak ditemukan',
                errors=[{'field': 'id', 'message': 'ID gambar tidak valid'}],
                status_code=404
            )

        # Check authorization if image belongs to a registered user
        if image.user and (not request.user.is_authenticated or image.user != request.user):
            return api_error_response(
                message='Anda tidak memiliki hak akses untuk melihat file ini',
                errors=[{'field': 'permission', 'message': 'Akses ditolak'}],
                status_code=403
            )

        return api_success_response(
            data={'image': UploadedImageSerializer(image).data},
            message='Data gambar berhasil diambil',
            status_code=200
        )

    def delete(self, request, pk):
        image = self.get_object(pk)
        if not image:
            return api_error_response(
                message='File gambar tidak ditemukan',
                errors=[{'field': 'id', 'message': 'ID gambar tidak valid'}],
                status_code=404
            )

        # Authorization check: only owner can delete their photo
        if image.user and (not request.user.is_authenticated or image.user != request.user):
            return api_error_response(
                message='Anda tidak memiliki hak akses untuk menghapus file ini',
                errors=[{'field': 'permission', 'message': 'Akses ditolak'}],
                status_code=403
            )

        # Delete physical file from private media storage
        if image.storage_key:
            file_path = os.path.join(settings.PRIVATE_MEDIA_ROOT, image.storage_key)
            if os.path.exists(file_path):
                try:
                    os.remove(file_path)
                except OSError:
                    pass

        # Mark as deleted per retention policy (or soft delete)
        image.status = 'deleted'
        image.deleted_at = timezone.now()
        image.save()

        # Returns 204 No Content per API_SPECIFICATION.md
        return Response(status=status.HTTP_204_NO_CONTENT)


class ImageFileView(APIView):
    """
    GET /api/v1/images/<id>/file/ - Serve uploaded user photo binary from private storage
    for rendering inside chat history.
    """
    permission_classes = [AllowAny]

    def get(self, request, pk):
        try:
            image = UploadedImage.objects.get(pk=pk, status__in=['uploaded', 'processing', 'processed'])
        except UploadedImage.DoesNotExist:
            return api_error_response(
                message='File gambar tidak ditemukan',
                status_code=404
            )

        file_path = os.path.join(str(settings.PRIVATE_MEDIA_ROOT), image.storage_key)
        if not os.path.isfile(file_path):
            return api_error_response(
                message='File gambar fisik tidak ditemukan di server',
                status_code=404
            )

        return FileResponse(open(file_path, 'rb'), content_type=image.mime_type or 'image/jpeg')
