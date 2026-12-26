"""
Face Detector for HairAI.
Detects human faces on selfie images and extracts primary face bounding box.
Supports:
1. Primary: Ultralytics YOLO Face Detector (when weights are present)
2. Fallback: OpenCV Haar Cascade Classifier (haarcascade_frontalface_default.xml)
Complies with PRD.md §9.1 and BACKEND.md §5B.
"""
import os
import logging
from pathlib import Path
from PIL import Image

logger = logging.getLogger(__name__)

# Ensure YOLO_CONFIG_DIR is configured to avoid Windows AppData permissions issue
PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
YOLO_DIR = PROJECT_ROOT / ".yolo"
YOLO_DIR.mkdir(parents=True, exist_ok=True)
os.environ.setdefault("YOLO_CONFIG_DIR", str(YOLO_DIR))

# Clean import of YOLO without hardcoded system site hacks
try:
    from ultralytics import YOLO
except ImportError:
    logger.warning("Ultralytics library is not installed in the active environment.")
    YOLO = None

# OpenCV import
try:
    import cv2
    import cv2.data
except ImportError:
    logger.warning("OpenCV (cv2) library is not installed in the active environment.")
    cv2 = None


class FaceDetector:
    """
    Dual-backend Face Detector.
    Uses YOLO face detection when weights exist, with automatic fallback to
    OpenCV Haar Cascade classifier.
    """
    TARGET_YOLO_NAME = "yolov8n-face.pt"

    def __init__(self, model_path=None, min_confidence=None):
        self.model_path = model_path or self._resolve_yolo_path()
        self.min_confidence = min_confidence if min_confidence is not None else float(os.getenv("FACE_DETECTOR_MIN_CONFIDENCE", "0.50"))
        self.yolo_model = None
        self.haar_cascade = None
        self.active_backend = None
        self.model_name = self.TARGET_YOLO_NAME
        self.load_error = None

        self._init_backends()

    def _resolve_yolo_path(self):
        """Finds YOLO face detector weights in standard locations if available."""
        env_path = os.getenv("FACE_DETECTOR_MODEL_PATH")
        if env_path and os.path.isfile(env_path):
            return env_path

        candidates = [
            os.path.join(os.path.dirname(__file__), "weights", self.TARGET_YOLO_NAME),
            os.path.join(os.path.dirname(__file__), "weights", "face_detector.pt"),
            os.path.join(str(PROJECT_ROOT), self.TARGET_YOLO_NAME),
        ]
        for path in candidates:
            if os.path.isfile(path):
                return path
        return candidates[0]

    def _init_backends(self):
        """Initializes primary YOLO model or fallback OpenCV Haar Cascade."""
        # 1. Try loading YOLO Face detector if weights exist
        if YOLO is not None and self.model_path and os.path.isfile(self.model_path):
            try:
                self.yolo_model = YOLO(self.model_path)
                self.active_backend = "yolo"
                self.model_name = os.path.basename(self.model_path)
                logger.info(f"Loaded YOLO face detector from {self.model_path}")
                return
            except Exception as e:
                logger.warning(f"Could not load YOLO face model from {self.model_path}: {e}")

        # 2. Try loading OpenCV Haar Cascade fallback
        if cv2 is not None:
            _cv2 = cv2  # local binding for type narrowing
            cascade_file = os.path.join(_cv2.data.haarcascades, "haarcascade_frontalface_default.xml")
            if os.path.isfile(cascade_file):
                try:
                    cascade = _cv2.CascadeClassifier(cascade_file)
                    if not cascade.empty():
                        self.haar_cascade = cascade
                        self.active_backend = "opencv_haar"
                        self.model_name = "opencv-haarcascade-frontalface"
                        logger.info("Loaded OpenCV Haar Cascade face detector as fallback.")
                        return
                except Exception as e:
                    logger.warning(f"Could not initialize OpenCV Haar cascade: {e}")

        self.load_error = (
            "Tidak ada backend deteksi wajah yang tersedia. "
            f"Bobot YOLO '{self.model_path}' tidak ditemukan dan OpenCV cascade tidak siap."
        )

    def is_available(self):
        """Returns True if either YOLO or OpenCV Haar Cascade backend is ready."""
        return self.active_backend in ("yolo", "opencv_haar")

    def detect(self, image_path):
        """
        Runs face detection on an input image.

        Args:
            image_path: Path to the image file (str/Path) or PIL Image

        Returns:
            dict: {
                'found': bool,
                'box': [x1, y1, x2, y2] (integers) or None,
                'confidence': float,
                'faces_count': int,
                'detector_backend': 'yolo' | 'opencv_haar' | None,
                'reason': str
            }
        """
        if not self.is_available():
            return {
                'found': False,
                'reason': self.load_error or 'Model face detector belum tersedia.',
                'box': None,
                'confidence': 0.0,
                'faces_count': 0,
                'detector_backend': None
            }

        # Validate and read image dimensions
        img_w, img_h = None, None
        if isinstance(image_path, (str, Path)):
            str_path = str(image_path)
            if not os.path.isfile(str_path):
                return {
                    'found': False,
                    'reason': f"File gambar '{str_path}' tidak ditemukan.",
                    'box': None,
                    'confidence': 0.0,
                    'faces_count': 0,
                    'detector_backend': self.active_backend
                }
            try:
                with Image.open(str_path) as img:
                    img_w, img_h = img.size
            except Exception as e:
                return {
                    'found': False,
                    'reason': f"File gambar rusak atau tidak valid: {e}",
                    'box': None,
                    'confidence': 0.0,
                    'faces_count': 0,
                    'detector_backend': self.active_backend
                }
        elif isinstance(image_path, Image.Image):
            img_w, img_h = image_path.size
            str_path = None
        else:
            return {
                'found': False,
                'reason': "Tipe input gambar tidak didukung.",
                'box': None,
                'confidence': 0.0,
                'faces_count': 0,
                'detector_backend': self.active_backend
            }

        # Route to active backend
        if self.active_backend == "yolo":
            return self._detect_yolo(image_path, img_w, img_h)
        else:
            return self._detect_opencv_haar(image_path, img_w, img_h)

    def _detect_yolo(self, image_path, img_w, img_h):
        if self.yolo_model is None:
            return {
                'found': False,
                'reason': 'YOLO model belum dimuat.',
                'box': None,
                'confidence': 0.0,
                'faces_count': 0,
                'detector_backend': 'yolo'
            }

        try:
            results = list(self.yolo_model(image_path, verbose=False))
        except Exception as e:
            logger.error(f"Inference error in YOLO FaceDetector: {e}")
            return {
                'found': False,
                'reason': f"Terjadi kesalahan saat inferensi YOLO face detector: {e}",
                'box': None,
                'confidence': 0.0,
                'faces_count': 0,
                'detector_backend': 'yolo'
            }

        if not results or len(results) == 0:
            return {
                'found': False,
                'reason': 'Wajah tidak terdeteksi pada foto.',
                'box': None,
                'confidence': 0.0,
                'faces_count': 0,
                'detector_backend': 'yolo'
            }

        first_result = results[0]  # type: ignore[index]
        result_boxes = getattr(first_result, 'boxes', None)
        if result_boxes is None or len(result_boxes) == 0:
            return {
                'found': False,
                'reason': 'Wajah tidak terdeteksi pada foto.',
                'box': None,
                'confidence': 0.0,
                'faces_count': 0,
                'detector_backend': 'yolo'
            }

        boxes = result_boxes
        detected_candidates = []

        for box in boxes:
            xyxy = box.xyxy[0].tolist()
            conf = float(box.conf[0].item()) if hasattr(box.conf[0], 'item') else float(box.conf[0])
            if conf < self.min_confidence:
                continue

            x1, y1, x2, y2 = xyxy
            # Clamp coordinates to image dimensions
            x1 = max(0, min(int(x1), img_w - 1))
            y1 = max(0, min(int(y1), img_h - 1))
            x2 = max(x1 + 1, min(int(x2), img_w))
            y2 = max(y1 + 1, min(int(y2), img_h))
            area = (x2 - x1) * (y2 - y1)
            detected_candidates.append({
                'box': [x1, y1, x2, y2],
                'conf': conf,
                'area': area
            })

        if not detected_candidates:
            return {
                'found': False,
                'reason': 'Wajah tidak terdeteksi pada foto atau tingkat keyakinan deteksi terlalu rendah.',
                'rejection_code': 'no_face' if len(boxes) == 0 else 'low_confidence',
                'box': None,
                'confidence': 0.0,
                'faces_count': 0,
                'detector_backend': 'yolo'
            }

        # Sort candidates by area descending
        detected_candidates.sort(key=lambda c: c['area'], reverse=True)
        num_faces = len(detected_candidates)
        primary = detected_candidates[0]

        # Check for multiple dominant faces: if 2nd face area is at least 45% of 1st face area
        if num_faces > 1 and detected_candidates[1]['area'] >= 0.45 * primary['area']:
            return {
                'found': False,
                'reason': 'Terdeteksi lebih dari satu wajah yang sama-sama dominan pada foto.',
                'rejection_code': 'multiple_faces',
                'box': primary['box'],
                'confidence': round(primary['conf'], 4),
                'faces_count': num_faces,
                'detector_backend': 'yolo'
            }

        return {
            'found': True,
            'box': primary['box'],
            'confidence': round(primary['conf'], 4),
            'faces_count': num_faces,
            'detector_backend': 'yolo',
            'reason': 'Wajah berhasil terdeteksi.',
            'rejection_code': None
        }

    def _detect_opencv_haar(self, image_path, img_w, img_h):
        if cv2 is None or self.haar_cascade is None:
            return {
                'found': False,
                'reason': 'OpenCV Haar cascade belum tersedia.',
                'box': None,
                'confidence': 0.0,
                'faces_count': 0,
                'detector_backend': 'opencv_haar'
            }

        _cv2 = cv2  # local binding for type narrowing
        _cascade = self.haar_cascade

        try:
            import numpy as np

            if isinstance(image_path, (str, Path)):
                img = _cv2.imread(str(image_path))
                if img is None:
                    # Fallback via PIL if cv2 cannot decode path (e.g. unicode path on Windows)
                    with Image.open(str(image_path)) as pil_img:
                        img = _cv2.cvtColor(np.array(pil_img.convert('RGB')), _cv2.COLOR_RGB2BGR)
            elif isinstance(image_path, Image.Image):
                img = _cv2.cvtColor(np.array(image_path.convert('RGB')), _cv2.COLOR_RGB2BGR)
            else:
                return {
                    'found': False,
                    'reason': 'Input gambar tidak dapat diproses oleh OpenCV.',
                    'box': None,
                    'confidence': 0.0,
                    'faces_count': 0,
                    'detector_backend': 'opencv_haar'
                }

            gray = _cv2.cvtColor(img, _cv2.COLOR_BGR2GRAY)
            # Detect faces with balanced scale and neighbors
            faces = _cascade.detectMultiScale(
                gray,
                scaleFactor=1.1,
                minNeighbors=4,
                minSize=(30, 30)
            )

            # Haar Cascade often fails on tightly-cropped face images (e.g. dataset
            # crops where the face fills the entire frame) because it needs some
            # background context around the face.  When initial detection finds
            # nothing, retry on a padded version of the image.
            padded_offset = 0
            if len(faces) == 0:
                pad = max(img_w, img_h) // 4  # 25% border on each side
                if pad < 20:
                    pad = 20
                padded_gray = np.full(
                    (img_h + 2 * pad, img_w + 2 * pad),
                    128,
                    dtype=np.uint8,
                )
                padded_gray[pad:pad + img_h, pad:pad + img_w] = gray
                faces = _cascade.detectMultiScale(
                    padded_gray,
                    scaleFactor=1.05,
                    minNeighbors=3,
                    minSize=(30, 30),
                )
                padded_offset = pad  # remember offset to adjust coordinates back

            if len(faces) == 0:
                return {
                    'found': False,
                    'reason': 'Wajah tidak terdeteksi pada foto.',
                    'rejection_code': 'no_face',
                    'box': None,
                    'confidence': 0.0,
                    'faces_count': 0,
                    'detector_backend': 'opencv_haar'
                }

            detected_candidates = []
            for (x, y, w, h) in faces:
                # Adjust coordinates back when detection used a padded image
                real_x = x - padded_offset
                real_y = y - padded_offset
                x1 = max(0, min(int(real_x), img_w - 1))
                y1 = max(0, min(int(real_y), img_h - 1))
                x2 = max(x1 + 1, min(int(real_x + w), img_w))
                y2 = max(y1 + 1, min(int(real_y + h), img_h))
                area = (x2 - x1) * (y2 - y1)
                detected_candidates.append({
                    'box': [x1, y1, x2, y2],
                    'area': area
                })

            detected_candidates.sort(key=lambda c: c['area'], reverse=True)
            num_faces = len(detected_candidates)
            primary = detected_candidates[0]

            # Check for multiple dominant faces: if 2nd face area is at least 45% of 1st face area
            if num_faces > 1 and detected_candidates[1]['area'] >= 0.45 * primary['area']:
                return {
                    'found': False,
                    'reason': 'Terdeteksi lebih dari satu wajah yang sama-sama dominan pada foto.',
                    'rejection_code': 'multiple_faces',
                    'box': primary['box'],
                    'confidence': 0.90,
                    'faces_count': num_faces,
                    'detector_backend': 'opencv_haar'
                }

            # Haar cascades do not produce soft probabilities like deep nets;
            # 0.90 reflects a confirmed positive cascade detection
            return {
                'found': True,
                'box': primary['box'],
                'confidence': 0.90,
                'faces_count': num_faces,
                'detector_backend': 'opencv_haar',
                'reason': 'Wajah berhasil terdeteksi via OpenCV Haar Cascade.',
                'rejection_code': None
            }
        except Exception as e:
            logger.error(f"Error in OpenCV Haar detection: {e}")
            return {
                'found': False,
                'reason': f"Terjadi kesalahan saat deteksi OpenCV: {e}",
                'box': None,
                'confidence': 0.0,
                'faces_count': 0,
                'detector_backend': 'opencv_haar'
            }
