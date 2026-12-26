import math
import os
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from django.core.paginator import Paginator, EmptyPage
from config.responses import api_success_response, api_error_response
from .models import Hairstyle
from .serializers import HairstyleSerializer

FACE_SHAPE_ALIASES = {
    'oval': 'oval',
    'round': 'round',
    'bulat': 'round',
    'square': 'square',
    'persegi': 'square',
    'kotak': 'square',
    'heart': 'heart',
    'hati': 'heart',
    'oblong': 'oblong',
    'lonjong': 'oblong',
}


def normalize_face_shape(value):
    if not value:
        return None
    return FACE_SHAPE_ALIASES.get(str(value).strip().lower(), str(value).strip().lower())


def has_valid_image(hairstyle):
    """Ensure only hairstyles with a valid existing dataset image (or external URL) are returned."""
    url = (hairstyle.image_url or '').strip()
    if not url:
        return False
    if url.startswith('/hairstyle_dataset/'):
        rel_path = url.lstrip('/')
        full_path = os.path.join(str(settings.BASE_DIR.parent), rel_path)
        return os.path.isfile(full_path) and os.path.getsize(full_path) > 0
    return url.startswith('http://') or url.startswith('https://')


class HairstyleListView(APIView):
    """
    GET /api/v1/styles/
    Filter parameters:
    - category / gender: 'male' or 'female' (or 'pria'/'wanita')
    - length: 'Pendek', 'Sedang', 'Panjang', 'Klasik'
    - maintenance: 'Rendah', 'Sedang', 'Tinggi'
    - face_shape: 'Oval', 'Round', 'Square', 'Heart', 'Oblong' (and Indonesian aliases)
    - search: string search on name or description
    - page: page number (default 1)
    - limit: items per page (default 20)
    """
    permission_classes = [AllowAny]

    def get(self, request):
        queryset = Hairstyle.objects.filter(is_active=True)

        raw_category = request.query_params.get('category') or request.query_params.get('gender')
        if raw_category:
            cat_lower = raw_category.strip().lower()
            if cat_lower in ('male', 'pria'):
                queryset = queryset.filter(category='male')
            elif cat_lower in ('female', 'wanita'):
                queryset = queryset.filter(category='female')

        length = request.query_params.get('length')
        if length:
            queryset = queryset.filter(length_category__iexact=length)

        maintenance = request.query_params.get('maintenance')
        if maintenance:
            queryset = queryset.filter(maintenance_level__iexact=maintenance)

        face_shape = normalize_face_shape(request.query_params.get('face_shape'))

        search = request.query_params.get('search')
        if search:
            queryset = queryset.filter(name__icontains=search) | queryset.filter(description__icontains=search)

        queryset = queryset.order_by('-rating', 'name')

        # Filter in Python for normalized face_shape and valid image existence on disk
        valid_styles = []
        for style in queryset:
            if not has_valid_image(style):
                continue
            if face_shape:
                shapes = [normalize_face_shape(s) for s in (style.face_shapes or [])]
                if face_shape not in shapes:
                    continue
            valid_styles.append(style)

        # Pagination
        try:
            page_number = int(request.query_params.get('page', 1))
        except ValueError:
            page_number = 1

        try:
            limit = int(request.query_params.get('limit', 20))
            if limit <= 0 or limit > 100:
                limit = 20
        except ValueError:
            limit = 20

        total_items = len(valid_styles)
        paginator = Paginator(valid_styles, limit)
        total_pages = math.ceil(total_items / limit) if total_items > 0 else 1

        try:
            page_obj = paginator.page(page_number)
            serializer = HairstyleSerializer(page_obj.object_list, many=True)
            hairstyles_data = serializer.data
        except EmptyPage:
            hairstyles_data = []

        return api_success_response(
            data={
                'hairstyles': hairstyles_data,
                'pagination': {
                    'total_items': total_items,
                    'total_pages': total_pages,
                    'current_page': page_number,
                    'limit': limit,
                }
            },
            message='Katalog gaya rambut berhasil diambil',
            status_code=200
        )


class HairstyleDetailView(APIView):
    """
    GET /api/v1/styles/<slug>/
    Retrieves detailed specifications of a single hairstyle by slug.
    """
    permission_classes = [AllowAny]

    def get(self, request, slug):
        try:
            hairstyle = Hairstyle.objects.get(slug=slug, is_active=True)
            serializer = HairstyleSerializer(hairstyle)
            return api_success_response(
                data=serializer.data,
                message='Detail gaya rambut berhasil ditemukan',
                status_code=200
            )
        except Hairstyle.DoesNotExist:
            return api_error_response(
                message=f'Gaya rambut dengan slug "{slug}" tidak ditemukan',
                errors=[{'field': 'slug', 'message': 'Gaya rambut tidak terdaftar di katalog'}],
                status_code=404
            )
