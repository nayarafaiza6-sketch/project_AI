import os
import uuid
import time
import hashlib
import logging
from PIL import Image
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.permissions import AllowAny
from config.responses import api_success_response, api_error_response
from apps.uploads.models import UploadedImage
from apps.recommendations.models import Recommendation
from ai.face_detector import FaceDetector
from ai.classifier import FaceShapeClassifier
from ai.recommender import HairstyleRecommender
from ai.llm_client import OllamaClient
from .models import FaceAnalysis

logger = logging.getLogger(__name__)


def get_confidence_label(confidence):
    """Dynamically generates confidence label based on actual score."""
    if confidence is None:
        return "Tingkat Keyakinan Tidak Tersedia"
    if confidence >= 0.75:
        return "Tingkat Keyakinan Tinggi (Estimasi Estetika)"
    elif confidence >= 0.45:
        return "Tingkat Keyakinan Sedang (Estimasi Estetika)"
    return "Tingkat Keyakinan Rendah (Estimasi Estetika)"


class AnalysisView(APIView):
    """
    POST /api/v1/analyses/ - Upload selfie & execute face analysis
    GET /api/v1/analyses/<id>/ - Retrieve saved face analysis results
    """
    parser_classes = [MultiPartParser, FormParser]
    permission_classes = [AllowAny]

    MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB
    ALLOWED_EXTENSIONS = ('.jpg', '.jpeg', '.png', '.webp')
    ALLOWED_MIME_TYPES = ('image/jpeg', 'image/png', 'image/webp')

    def get(self, request, pk=None):
        try:
            analysis = FaceAnalysis.objects.get(pk=pk)
            recs = Recommendation.objects.filter(analysis=analysis).select_related('hairstyle').order_by('rank')
            reco_list = []
            for r in recs:
                reco_list.append({
                    'rank': r.rank,
                    'name': r.hairstyle.name,
                    'slug': r.hairstyle.slug,
                    'category': r.hairstyle.category,
                    'match_score': float(r.score) if r.score else 0.90,
                    'reason': r.explanation or r.hairstyle.suitability_reason,
                    'image_url': r.hairstyle.image_url,
                })

            conf_val = float(analysis.confidence) if analysis.confidence is not None else 0.0

            return api_success_response(
                data={
                    'analysis_id': str(analysis.id),
                    'status': analysis.status,
                    'predicted_shape': analysis.predicted_shape,
                    'confidence': conf_val,
                    'confidence_label': get_confidence_label(conf_val),
                    'disclaimer': 'Estimasi estetika visual, bukan diagnosa medis biometrik.',
                    'model_version': analysis.model_version,
                    'processing_ms': analysis.processing_ms or 0,
                    'recommendations': reco_list,
                    'image_metadata': {
                        'image_id': str(analysis.image.id),
                        'original_filename': analysis.image.original_filename,
                        'file_size': analysis.image.file_size,
                    }
                },
                message='Hasil analisis bentuk wajah berhasil diambil',
                status_code=200
            )
        except FaceAnalysis.DoesNotExist:
            return api_error_response(
                message='Hasil analisis tidak ditemukan',
                errors=[{'field': 'id', 'message': 'ID analisis tidak terdaftar'}],
                status_code=404
            )

    def post(self, request):
        start_time = time.time()
        image_file = request.FILES.get('image')

        # 1. Validation: File Existence
        if not image_file:
            return api_error_response(
                message='File gambar wajib diunggah',
                errors=[{'field': 'image', 'message': 'Field "image" wajib diisi'}],
                status_code=400
            )

        # 2. Validation: File Size (Max 5MB)
        if image_file.size > self.MAX_FILE_SIZE:
            return api_error_response(
                message='Ukuran file foto melebihi batas maksimal 5 MB',
                errors=[{'field': 'image', 'message': f'Ukuran file {image_file.size} bytes melebihi 5 MB'}],
                status_code=413
            )

        # 3. Validation: Extension & MIME
        ext = os.path.splitext(image_file.name)[1].lower()
        if ext not in self.ALLOWED_EXTENSIONS or image_file.content_type not in self.ALLOWED_MIME_TYPES:
            return api_error_response(
                message='Format file foto tidak didukung',
                errors=[{'field': 'image', 'message': 'Hanya file dengan format JPEG, PNG, atau WebP yang diizinkan'}],
                status_code=400
            )

        # 4. Validation: File Integrity (Pillow validation)
        try:
            image_file.seek(0)
            img = Image.open(image_file)
            img.verify()
            image_file.seek(0)
        except Exception:
            return api_error_response(
                message='File gambar rusak atau tidak valid',
                errors=[{'field': 'image', 'message': 'File gambar biner tidak dapat didecode'}],
                status_code=400
            )

        # 5. Save Securely to Private Storage
        file_bytes = image_file.read()
        sha256_hash = hashlib.sha256(file_bytes).hexdigest()
        unique_filename = f"{uuid.uuid4().hex}{ext}"
        storage_path = os.path.join(settings.PRIVATE_MEDIA_ROOT, unique_filename)

        with open(storage_path, 'wb') as f:
            f.write(file_bytes)

        user = request.user if request.user.is_authenticated else None
        uploaded_image = UploadedImage.objects.create(
            user=user,
            storage_key=unique_filename,
            original_filename=image_file.name,
            mime_type=image_file.content_type,
            file_size=image_file.size,
            sha256_hash=sha256_hash,
            status='uploaded'
        )

        # 6. Face Detection Execution (YOLO or OpenCV Haar Cascade)
        detector = FaceDetector()
        detection = detector.detect(storage_path)

        # Handle condition: Model unavailable / failed to load
        if not detector.is_available() and not detection.get('found'):
            reason = detection.get('reason', 'Layanan deteksi wajah tidak tersedia')
            elapsed_ms = int((time.time() - start_time) * 1000)
            FaceAnalysis.objects.create(
                image=uploaded_image,
                model_version=getattr(detector, 'model_name', 'face-detector'),
                status='failed',
                processing_ms=elapsed_ms,
                result_metadata={
                    'stage': 'detection',
                    'detector_backend': None,
                    'error': reason
                }
            )
            return api_error_response(
                message='Layanan deteksi wajah sedang tidak tersedia',
                errors=[{'field': 'service', 'message': reason}],
                status_code=503
            )

        # Handle condition: Face Detection Rejected (No face, Multiple faces, Low confidence)
        if not detection.get('found'):
            rejection_code = detection.get('rejection_code', 'no_face')
            category = request.data.get('style_category') or request.data.get('preferred_gender') or 'male'
            if category not in ('male', 'female'):
                category = 'male'

            # Request natural rejection explanation from Ollama Qwen3.5 4B (with backend fallback)
            llm = OllamaClient()
            llm_message = llm.generate_rejection_response(rejection_code=rejection_code, style_category=category)

            elapsed_ms = int((time.time() - start_time) * 1000)
            FaceAnalysis.objects.create(
                image=uploaded_image,
                model_version=getattr(detector, 'model_name', 'face-detector'),
                status='no_face' if rejection_code != 'multiple_faces' else 'multiple_faces',
                confidence=float(detection.get('confidence') or 0.0),
                processing_ms=elapsed_ms,
                result_metadata={
                    'rejection_code': rejection_code,
                    'detection_reason': detection.get('reason', 'Wajah tidak memenuhi syarat analisis'),
                    'detector_backend': detection.get('detector_backend'),
                    'faces_count': detection.get('faces_count', 0),
                    'llm_rejection_message': llm_message
                }
            )
            return api_error_response(
                message=llm_message,
                errors=[{
                    'field': 'image',
                    'code': rejection_code,
                    'message': detection.get('reason', 'Foto tidak memenuhi syarat analisis wajah')
                }],
                status_code=400
            )

        # 7. Crop Detected Face Bounding Box
        box = detection.get('box')  # [x1, y1, x2, y2]
        if not box or len(box) < 4:
            return api_error_response(
                message='Koordinat deteksi wajah tidak valid',
                errors=[{'field': 'image', 'message': 'Area deteksi wajah tidak dapat ditentukan dari foto.'}],
                status_code=400
            )

        detector_backend = detection.get('detector_backend', 'opencv_haar')
        temp_crop_filename = f"crop_{uuid.uuid4().hex}.jpg"
        temp_crop_path = os.path.join(settings.PRIVATE_MEDIA_ROOT, temp_crop_filename)

        try:
            with Image.open(storage_path) as full_img:
                img_w, img_h = full_img.size
                x1, y1, x2, y2 = box
                x1 = max(0, min(int(x1), img_w - 1))
                y1 = max(0, min(int(y1), img_h - 1))
                x2 = max(x1 + 1, min(int(x2), img_w))
                y2 = max(y1 + 1, min(int(y2), img_h))
                cropped_face = full_img.crop((x1, y1, x2, y2))
                if cropped_face.mode != 'RGB':
                    cropped_face = cropped_face.convert('RGB')
                cropped_face.save(temp_crop_path, format='JPEG', quality=95)
        except Exception as e:
            logger.error(f"Error cropping face image: {e}")
            elapsed_ms = int((time.time() - start_time) * 1000)
            FaceAnalysis.objects.create(
                image=uploaded_image,
                model_version=getattr(detector, 'model_name', 'face-detector'),
                status='failed',
                processing_ms=elapsed_ms,
                result_metadata={
                    'stage': 'crop',
                    'detector_backend': detector_backend,
                    'error': str(e)
                }
            )
            return api_error_response(
                message='Gagal memproses crop wajah dari foto',
                errors=[{'field': 'image', 'message': 'Terjadi kesalahan saat memotong area wajah.'}],
                status_code=500
            )

        # 8. Face Shape Classification Execution (Ultralytics YOLO11n-cls)
        # Safe classifier instantiation
        classifier = None
        pred_result = {'status': 'error', 'error': 'Inisialisasi classifier gagal'}
        try:
            classifier = FaceShapeClassifier()
            pred_result = classifier.predict(temp_crop_path)
        except Exception as e:
            logger.error(f"Error executing classifier: {e}")
            pred_result = {'status': 'error', 'error': f"Gagal menjalankan classifier: {e}"}
        finally:
            # Clean up temporary crop file securely
            if os.path.exists(temp_crop_path):
                try:
                    os.remove(temp_crop_path)
                except OSError:
                    pass

        # Handle condition: Classifier Model unavailable or inference error
        if pred_result.get('status') != 'success' or not pred_result.get('predicted_shape'):
            error_msg = pred_result.get('error', 'Klasifikasi bentuk wajah gagal')
            elapsed_ms = int((time.time() - start_time) * 1000)
            raw_model_ver = getattr(classifier, 'model_version', 'yolo11n-cls') if classifier else 'yolo11n-cls'
            model_ver = raw_model_ver if isinstance(raw_model_ver, str) else str(raw_model_ver)
            raw_bench = getattr(classifier, 'is_benchmark', False) if classifier else False
            is_bench = raw_bench if isinstance(raw_bench, bool) else False
            FaceAnalysis.objects.create(
                image=uploaded_image,
                model_version=model_ver,
                status='failed',
                processing_ms=elapsed_ms,
                result_metadata={
                    'stage': 'classification',
                    'detector_backend': str(detector_backend),
                    'is_benchmark': is_bench,
                    'error': str(error_msg)
                }
            )
            return api_error_response(
                message='Layanan analisis bentuk wajah sedang tidak tersedia',
                errors=[{'field': 'service', 'message': error_msg}],
                status_code=503
            )

        # 9. Process Valid Prediction Results
        predicted_shape = pred_result['predicted_shape'].capitalize()
        confidence = float(pred_result['confidence'])
        raw_model_version = pred_result.get('model_version') or getattr(classifier, 'model_version', 'yolo11n-cls-v1')
        model_version = raw_model_version if isinstance(raw_model_version, str) else str(raw_model_version)
        raw_is_benchmark = pred_result.get('is_benchmark', getattr(classifier, 'is_benchmark', False))
        is_benchmark = bool(raw_is_benchmark)
        analysis_status = 'low_confidence' if confidence < 0.40 else 'success'

        # 10. Recommendation Engine Execution (Only after valid prediction)
        category = request.data.get('style_category') or request.data.get('preferred_gender') or 'male'
        if category not in ('male', 'female'):
            category = 'male'

        recommender = HairstyleRecommender()
        recommended_styles = recommender.recommend(
            style_category=category,
            predicted_shape=predicted_shape,
            top_n=12
        )

        elapsed_ms = int((time.time() - start_time) * 1000)

        # Clean metadata dictionary so all values are JSON serializable
        clean_box = [int(v) if isinstance(v, (int, float)) else v for v in box] if isinstance(box, (list, tuple)) else []
        raw_conf = detection.get('confidence')
        det_conf = float(raw_conf) if isinstance(raw_conf, (int, float)) else 0.0
        raw_det_model = getattr(detector, 'model_name', 'face-detector')
        det_model = raw_det_model if isinstance(raw_det_model, str) else str(raw_det_model)

        # 11. Persistence to Database
        result_meta = {
            'face_box': clean_box,
            'detection_confidence': det_conf,
            'faces_count': int(detection.get('faces_count', 1)),
            'probabilities': pred_result.get('all_probabilities', {}),
            'detector_backend': str(detector_backend),
            'detector_model': det_model,
            'classifier_model': model_version,
            'is_benchmark': is_benchmark,
        }

        analysis = FaceAnalysis.objects.create(
            image=uploaded_image,
            model_version=model_version,
            predicted_shape=predicted_shape,
            confidence=confidence,
            status=analysis_status,
            processing_ms=elapsed_ms,
            result_metadata=result_meta
        )

        uploaded_image.status = 'processed'
        uploaded_image.save(update_fields=['status'])

        reco_response_data = []
        for item in recommended_styles:
            style = item['hairstyle']
            Recommendation.objects.create(
                analysis=analysis,
                hairstyle=style,
                rank=item['rank'],
                score=item['score'],
                explanation=item['explanation']
            )
            reco_response_data.append({
                'rank': item['rank'],
                'name': style.name,
                'slug': style.slug,
                'category': style.category,
                'description': style.description,
                'face_shapes': style.face_shapes,
                'match_score': item['score'],
                'reason': item['explanation'],
                'image_url': style.image_url,
                'is_fallback': item.get('is_fallback', False)
            })

        # Generate concise Ollama summary grounded strictly in the matched catalog
        ollama_catalog_input = [
            {'name': item['hairstyle'].name, 'description': item['hairstyle'].description}
            for item in recommended_styles
            if not item.get('is_fallback')
        ]
        ollama_summary = OllamaClient().generate_analysis_summary(
            face_shape=predicted_shape,
            style_category=category,
            catalog_styles=ollama_catalog_input
        )

        return api_success_response(
            data={
                'analysis_id': str(analysis.id),
                'status': analysis_status,
                'predicted_shape': predicted_shape,
                'confidence': confidence,
                'confidence_label': get_confidence_label(confidence),
                'disclaimer': 'Estimasi estetika visual, bukan diagnosa medis biometrik.',
                'model_version': model_version,
                'is_benchmark': is_benchmark,
                'detector_backend': detector_backend,
                'processing_ms': elapsed_ms,
                'ollama_summary': ollama_summary,
                'recommendations': reco_response_data,
                'image_metadata': {
                    'image_id': str(uploaded_image.id),
                    'original_filename': uploaded_image.original_filename,
                    'file_size': uploaded_image.file_size
                }
            },
            message='Analisis bentuk wajah berhasil diselesaikan',
            status_code=201
        )
