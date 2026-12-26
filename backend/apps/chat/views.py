import uuid
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.utils import timezone
from .models import ChatSession, ChatMessage
from .serializers import ChatSessionSerializer, ChatMessageSerializer
from apps.face_analysis.models import FaceAnalysis
from apps.hairstyles.models import Hairstyle
from apps.recommendations.models import Recommendation
from ai.llm_client import OllamaClient
from config.responses import api_success_response, api_error_response
from config.permissions import IsSessionOwner


class ChatSessionListView(APIView):
    """
    POST /api/v1/chat/sessions/ - Create new session (requires style_category: 'male' or 'female')
    GET /api/v1/chat/sessions/ - List user's sessions (Authenticated only)
    """
    def get(self, request):
        if not request.user.is_authenticated:
            return api_error_response(
                message="Autentikasi diperlukan untuk melihat riwayat sesi percakapan",
                status_code=status.HTTP_401_UNAUTHORIZED,
                code="UNAUTHORIZED"
            )

        page = int(request.query_params.get('page', 1))
        limit = min(int(request.query_params.get('limit', 10)), 50)
        offset = (page - 1) * limit

        sessions = ChatSession.objects.filter(
            user=request.user,
            is_archived=False
        ).order_by('-updated_at')

        total_count = sessions.count()
        paginated_sessions = sessions[offset:offset + limit]

        data = {
            'sessions': ChatSessionSerializer(paginated_sessions, many=True).data,
            'pagination': {
                'page': page,
                'limit': limit,
                'total_count': total_count,
                'has_next': (offset + limit) < total_count
            }
        }
        return api_success_response(data=data, message="Daftar sesi chat berhasil diambil")

    def post(self, request):
        style_category = request.data.get('style_category')
        if style_category not in ('male', 'female'):
            return api_error_response(
                message='style_category wajib diisi dengan nilai "male" atau "female"',
                status_code=status.HTTP_400_BAD_REQUEST,
                code="INVALID_STYLE_CATEGORY"
            )

        title = request.data.get('title')
        if not title:
            title = f"Konsultasi Gaya Rambut ({'Pria' if style_category == 'male' else 'Wanita'})"

        user = request.user if request.user.is_authenticated else None

        session = ChatSession.objects.create(
            user=user,
            title=title,
            style_category=style_category
        )

        return api_success_response(
            data={'session': ChatSessionSerializer(session).data},
            message="Sesi percakapan baru berhasil dibuat",
            status_code=status.HTTP_201_CREATED
        )


class ChatSessionDetailView(APIView):
    """
    GET /api/v1/chat/sessions/<id>/
    DELETE /api/v1/chat/sessions/<id>/
    """
    def get_object(self, pk, user):
        try:
            # Handle invalid UUID gracefully
            try:
                uuid_obj = uuid.UUID(str(pk))
            except (ValueError, AttributeError):
                return None, 'NOT_FOUND'

            session = ChatSession.objects.get(pk=uuid_obj)
            # If session belongs to a user and request is from another user
            if session.user is not None:
                if not user.is_authenticated or session.user != user:
                    return None, 'FORBIDDEN'
            return session, None
        except ChatSession.DoesNotExist:
            return None, 'NOT_FOUND'

    def get(self, request, pk):
        session, error = self.get_object(pk, request.user)
        if error == 'NOT_FOUND' or session is None:
            return api_error_response("Sesi chat tidak ditemukan", status_code=status.HTTP_404_NOT_FOUND, code="NOT_FOUND")
        if error == 'FORBIDDEN':
            return api_error_response("Akses ditolak ke sesi chat ini", status_code=status.HTTP_403_FORBIDDEN, code="FORBIDDEN")

        return api_success_response(data=ChatSessionSerializer(session).data)

    def delete(self, request, pk):
        session, error = self.get_object(pk, request.user)
        if error == 'NOT_FOUND' or session is None:
            return api_error_response("Sesi chat tidak ditemukan", status_code=status.HTTP_404_NOT_FOUND, code="NOT_FOUND")
        if error == 'FORBIDDEN':
            return api_error_response("Akses ditolak untuk menghapus sesi chat ini", status_code=status.HTTP_403_FORBIDDEN, code="FORBIDDEN")

        session.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ChatMessageListView(APIView):
    """
    GET /api/v1/chat/sessions/<session_id>/messages/
    POST /api/v1/chat/sessions/<session_id>/messages/
    """
    def get_session(self, session_id, user):
        try:
            # Handle invalid UUID gracefully
            try:
                uuid_obj = uuid.UUID(str(session_id))
            except (ValueError, AttributeError):
                return None, 'NOT_FOUND'

            session = ChatSession.objects.get(pk=uuid_obj)
            if session.user is not None and (not user.is_authenticated or session.user != user):
                return None, 'FORBIDDEN'
            return session, None
        except ChatSession.DoesNotExist:
            return None, 'NOT_FOUND'

    def get(self, request, session_id):
        session, error = self.get_session(session_id, request.user)
        if error == 'NOT_FOUND' or session is None:
            return api_error_response("Sesi chat tidak ditemukan", status_code=status.HTTP_404_NOT_FOUND, code="NOT_FOUND")
        if error == 'FORBIDDEN':
            return api_error_response("Akses ditolak ke pesan sesi ini", status_code=status.HTTP_403_FORBIDDEN, code="FORBIDDEN")

        messages = ChatMessage.objects.filter(session=session).order_by('created_at')
        serialized = ChatMessageSerializer(messages, many=True).data

        # Backfill image_url for historical user messages linked to an analysis_id
        for item in serialized:
            meta = item.get('metadata') or {}
            if item.get('role') == 'user' and not meta.get('image_url') and meta.get('analysis_id'):
                try:
                    analysis = FaceAnalysis.objects.select_related('image').get(pk=meta['analysis_id'])
                    if analysis.image_id:
                        meta['image_url'] = f'/api/v1/images/{analysis.image_id}/file/'
                        meta['original_filename'] = analysis.image.original_filename
                        item['metadata'] = meta
                except (FaceAnalysis.DoesNotExist, ValueError):
                    pass

        return api_success_response(
            data={'messages': serialized},
            message="Riwayat pesan berhasil diambil"
        )

    def post(self, request, session_id):
        session, error = self.get_session(session_id, request.user)
        if error == 'NOT_FOUND' or session is None:
            return api_error_response("Sesi chat tidak ditemukan", status_code=status.HTTP_404_NOT_FOUND, code="NOT_FOUND")
        if error == 'FORBIDDEN':
            return api_error_response("Akses ditolak untuk mengirim pesan ke sesi ini", status_code=status.HTTP_403_FORBIDDEN, code="FORBIDDEN")

        content = request.data.get('content', '').strip()
        if not content:
            return api_error_response(
                message="Isi pesan (content) tidak boleh kosong",
                status_code=status.HTTP_400_BAD_REQUEST,
                code="EMPTY_CONTENT"
            )

        analysis_id = request.data.get('analysis_id')
        explicit_analysis_id = analysis_id
        if not analysis_id:
            # Check latest analysis_id from previous messages in the same session
            for prev in ChatMessage.objects.filter(session=session, role='user').order_by('-created_at'):
                if prev.metadata and prev.metadata.get('analysis_id'):
                    analysis_id = prev.metadata['analysis_id']
                    break

        analysis_context = None
        analysis_obj = None
        if analysis_id:
            try:
                analysis_obj = FaceAnalysis.objects.select_related('image').get(pk=analysis_id)
                analysis_context = {
                    'face_shape': analysis_obj.predicted_shape or 'Oval',
                    'confidence': float(analysis_obj.confidence) if analysis_obj.confidence is not None else 0.0,
                }
            except (FaceAnalysis.DoesNotExist, ValueError):
                pass

        # Save user message (persist uploaded photo URL when this turn carries an explicit analysis_id)
        user_meta = None
        user_foto = None
        if explicit_analysis_id and analysis_obj and analysis_obj.image_id:
            user_foto = analysis_obj.image
            user_meta = {
                'analysis_id': explicit_analysis_id,
                'image_id': str(analysis_obj.image_id),
                'image_url': f'/api/v1/images/{analysis_obj.image_id}/file/',
                'original_filename': analysis_obj.image.original_filename,
            }
        elif explicit_analysis_id:
            user_meta = {'analysis_id': explicit_analysis_id}

        user_msg = ChatMessage.objects.create(
            session=session,
            role='user',
            content=content,
            foto=user_foto,
            metadata=user_meta
        )

        # Determine if this is the first assistant reply in this user's session
        is_first_turn = not ChatMessage.objects.filter(session=session, role='assistant').exists()
        text_lower = content.lower()

        # Detect explicit user request for hairstyle reference images
        image_request_keywords = (
            'gambar', 'foto', 'contoh', 'tampilkan', 'lihat', 'liat',
            'kirim', 'tunjuk', 'referensi', 'image', 'photo', 'picture', 'show',
        )
        style_intent_keywords = (
            'rekomendasi', 'gaya', 'rambut', 'potongan', 'model', 'cocok',
            'hairstyle', 'haircut', 'fade', 'crop', 'bob', 'bangs', 'layer', 'quiff',
        )
        user_asks_for_image = any(kw in text_lower for kw in image_request_keywords)
        has_style_intent = any(kw in text_lower for kw in style_intent_keywords)

        # Fetch official catalog matching gender (style_category) and detected/mentioned face_shape
        from apps.hairstyles.views import has_valid_image, normalize_face_shape, FACE_SHAPE_ALIASES
        catalog_queryset = Hairstyle.objects.filter(category=session.style_category, is_active=True)
        target_shape = normalize_face_shape(analysis_context['face_shape']) if analysis_context else None
        if not target_shape:
            for alias, canonical in FACE_SHAPE_ALIASES.items():
                if alias in text_lower:
                    target_shape = canonical
                    break

        catalog_styles = []
        for style in catalog_queryset:
            if not has_valid_image(style):
                continue
            if target_shape:
                shapes = [normalize_face_shape(s) for s in (style.face_shapes or [])]
                if target_shape not in shapes:
                    continue
            catalog_styles.append({
                'name': style.name,
                'slug': style.slug,
                'category': style.category,
                'face_shapes': style.face_shapes or [],
                'description': style.description,
                'suitability_reason': style.suitability_reason,
                'image_url': style.image_url,
            })

        # Decide whether to attach hairstyle_dataset images on this turn:
        # - Explicit photo upload (analysis_id) -> YES
        # - User explicitly asks for images (even on 2nd/3rd turn!) -> YES
        # - First turn WITH style intent or detected face shape -> YES
        # - Pure greeting ("halo gw rijal") or follow-up text-only question -> NO
        should_attach_images = (
            bool(explicit_analysis_id)
            or user_asks_for_image
            or (is_first_turn and (bool(analysis_context) or bool(target_shape) or has_style_intent))
        )

        # Load THIS user's session history strictly from PostgreSQL so Ollama remembers context
        llm = OllamaClient()
        recent_messages = list(ChatMessage.objects.filter(session=session).order_by('-created_at')[:12])
        recent_messages.reverse()

        assistant_content = llm.generate_chat_response(
            messages=recent_messages,
            style_category=session.style_category,
            structured_context=analysis_context,
            catalog_styles=catalog_styles,
            is_first_turn=is_first_turn,
            will_attach_images=should_attach_images and bool(catalog_styles),
        )

        matched_recommended = []
        if should_attach_images and catalog_styles:
            content_lower = (assistant_content or '').lower()
            seen_slugs = set()
            for item in catalog_styles:
                base_name = item['name'].split(' (')[0].strip().lower()
                if item['slug'] in seen_slugs:
                    continue
                if item['name'].lower() in content_lower or (base_name and base_name in content_lower):
                    seen_slugs.add(item['slug'])
                    matched_recommended.append({
                        'name': item['name'],
                        'slug': item['slug'],
                        'category': item['category'],
                        'face_shapes': item['face_shapes'],
                        'image_url': item['image_url'],
                    })

            if not matched_recommended:
                for item in catalog_styles[:3]:
                    matched_recommended.append({
                        'name': item['name'],
                        'slug': item['slug'],
                        'category': item['category'],
                        'face_shapes': item['face_shapes'],
                        'image_url': item['image_url'],
                    })

        assistant_metadata = {}
        if analysis_context:
            assistant_metadata['analysis_context'] = analysis_context
        if should_attach_images and matched_recommended:
            assistant_metadata['recommended_styles'] = matched_recommended[:4]

        assistant_msg = ChatMessage.objects.create(
            session=session,
            role='assistant',
            content=assistant_content,
            metadata=assistant_metadata or None
        )

        # Auto-title session from first user message if it still has a generic default title
        update_fields = ['updated_at']
        if session.title.startswith('Sesi Konsultasi') or session.title.startswith('Konsultasi Gaya Rambut'):
            clean_title = ' '.join(content.split())[:60]
            if clean_title:
                session.title = clean_title
                update_fields.append('title')

        session.updated_at = timezone.now()
        session.save(update_fields=update_fields)

        return api_success_response(
            data={
                'message': ChatMessageSerializer(assistant_msg).data,
                'user_message': ChatMessageSerializer(user_msg).data,
                'session_title': session.title,
            },
            message="Pesan berhasil diproses",
            status_code=status.HTTP_201_CREATED
        )


class ChatSessionSummaryView(APIView):
    """
    GET /api/v1/chat/sessions/<id>/summary/
    Generate printable barbershop consultation summary sheet.
    """
    def get(self, request, pk):
        try:
            try:
                uuid_obj = uuid.UUID(str(pk))
            except (ValueError, AttributeError):
                return api_error_response("Sesi chat tidak ditemukan", status_code=status.HTTP_404_NOT_FOUND, code="NOT_FOUND")

            session = ChatSession.objects.get(pk=uuid_obj)
            if session.user is not None and (not request.user.is_authenticated or session.user != request.user):
                return api_error_response("Akses ditolak ke sesi chat ini", status_code=status.HTTP_403_FORBIDDEN, code="FORBIDDEN")
        except ChatSession.DoesNotExist:
            return api_error_response("Sesi chat tidak ditemukan", status_code=status.HTTP_404_NOT_FOUND, code="NOT_FOUND")

        # Extract latest analysis if present in messages metadata
        analysis_id = None
        for msg in ChatMessage.objects.filter(session=session, role='user').order_by('-created_at'):
            if msg.metadata and 'analysis_id' in msg.metadata:
                analysis_id = msg.metadata['analysis_id']
                break

        detected_shape = "Oval"
        confidence = 0.90
        model_version = "yolo26n-v1"
        recommendations = []

        if analysis_id:
            try:
                analysis = FaceAnalysis.objects.get(pk=analysis_id)
                detected_shape = (analysis.predicted_shape or "Oval").capitalize()
                confidence = float(analysis.confidence) if analysis.confidence is not None else 0.0
                model_version = analysis.model_version

                recs = Recommendation.objects.filter(analysis=analysis).select_related('hairstyle').order_by('rank')[:3]
                for r in recs:
                    h = r.hairstyle
                    clipper = h.clipper_specs or "Tidak ditentukan"
                    top_len = h.length_range or "Tidak ditentukan"
                    product = h.styling_products or "Tidak ditentukan"
                    recommendations.append({
                        'hairstyle_name': h.name,
                        'clipper_specs': clipper,
                        'top_length': top_len,
                        'styling_product': product,
                        'talking_points_for_barber': [
                            f"Model potongan: {h.name}.",
                            f"Clipper specs rekomendasi: {clipper}.",
                            f"Panjang bagian atas/rentang disisakan: {top_len}.",
                            f"Gaya sesuai bentuk wajah {detected_shape}."
                        ]
                    })
            except (FaceAnalysis.DoesNotExist, ValueError):
                pass

        # If no analysis recommendations were linked, pull fallback style for the category
        if not recommendations:
            styles = Hairstyle.objects.filter(category=session.style_category)[:2]
            for s in styles:
                clipper = s.clipper_specs or "Tidak ditentukan"
                top_len = s.length_range or "Tidak ditentukan"
                product = s.styling_products or "Tidak ditentukan"
                recommendations.append({
                    'hairstyle_name': s.name,
                    'clipper_specs': clipper,
                    'top_length': top_len,
                    'styling_product': product,
                    'talking_points_for_barber': [
                        f"Tolong buatkan model {s.name}.",
                        f"Gunakan setelan clipper: {clipper}.",
                        f"Panjang atas/rentang sekitar: {top_len}."
                    ]
                })

        summary_data = {
            'summary_title': 'HairAI Barbershop Consultation Sheet',
            'user_profile': {
                'detected_face_shape': detected_shape,
                'confidence': confidence,
                'model_version': model_version,
                'style_category': session.style_category
            },
            'consultation_notes': (
                f"Kombinasi bentuk wajah {detected_shape} dan kategori gaya {session.style_category} "
                "menghasilkan rekomendasi proporsional untuk konsultasi barber/salon."
            ),
            'barber_instructions': recommendations
        }

        return api_success_response(
            data=summary_data,
            message="Ringkasan konsultasi siap cetak berhasil digenerate"
        )
