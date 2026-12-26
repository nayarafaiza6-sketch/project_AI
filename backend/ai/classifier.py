"""
Face-Shape Classifier using Ultralytics YOLO11n-cls fine-tuned on Face_ShapeV1 dataset.
Complies with PRD.md §9.1 and BACKEND.md §5C.
Classes (5): Heart, Oblong, Oval, Round, Square (No Diamond in Face_ShapeV1).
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


class FaceShapeClassifier:
    """
    Ultralytics YOLO11n-cls classifier trained on Face_ShapeV1 dataset.
    Extracts actual predicted face shape class and probability from model inference.
    """
    # 5 classes strictly aligned with Face_ShapeV1 dataset
    CLASSES = ["Heart", "Oblong", "Oval", "Round", "Square"]
    PRODUCTION_MODEL_VERSION = "yolo11n-cls-v1"
    BENCHMARK_MODEL_VERSION = "yolo11n-cls-benchmark-1epoch"

    def __init__(self, model_path=None):
        self.is_benchmark = False
        self.model_path = model_path or self._resolve_model_path()
        self.model = None
        self.load_error = None

        # Determine version string based on resolved path
        if self.model_path and "benchmark_1epoch" in self.model_path:
            self.model_version = self.BENCHMARK_MODEL_VERSION
            self.is_benchmark = True
        else:
            self.model_version = self.PRODUCTION_MODEL_VERSION
            self.is_benchmark = False

        if self.model_path and os.path.isfile(self.model_path):
            self.load_model()
        else:
            self.load_error = (
                f"Model classifier weights tidak ditemukan di '{self.model_path}'. "
                "Training belum selesai atau file best.pt belum tersedia."
            )

    def _resolve_model_path(self):
        """
        Resolves path to best.pt weights in standard locations with strict priority:
        1. Environment variable FACE_SHAPE_MODEL_PATH (highest priority)
        2. backend/ai/weights/best.pt
        3. training/best.pt
        4. runs/classify/hairai_faceshape_v1/weights/best.pt
        5. runs/classify/benchmark_1epoch/weights/best.pt (benchmark only, never ImageNet yolo11n-cls.pt)
        """
        env_path = os.getenv("FACE_SHAPE_MODEL_PATH")
        if env_path and os.path.isfile(env_path):
            return env_path

        candidates = [
            os.path.join(os.path.dirname(__file__), "weights", "best.pt"),
            os.path.join(str(PROJECT_ROOT), "training", "best.pt"),
            os.path.join(str(PROJECT_ROOT), "runs", "classify", "hairai_faceshape_v1", "weights", "best.pt"),
            os.path.join(str(PROJECT_ROOT), "runs", "classify", "benchmark_1epoch", "weights", "best.pt"),
        ]
        for path in candidates:
            if os.path.isfile(path):
                return path

        # If none exist on disk, return target production path
        return candidates[0]

    def is_available(self):
        """Returns True if classification model weights are loaded."""
        return self.model is not None

    def load_model(self):
        """Loads Ultralytics classification model weights."""
        if YOLO is None:
            self.load_error = "Ultralytics module tidak terinstal di environment."
            logger.warning(self.load_error)
            return

        if not self.model_path or not os.path.isfile(self.model_path):
            self.load_error = (
                f"File bobot model '{self.model_path}' tidak ditemukan. "
                "Pastikan model telah dilatih dan file best.pt tersedia."
            )
            logger.warning(self.load_error)
            return

        try:
            self.model = YOLO(self.model_path)
            self.load_error = None
            logger.info(f"Loaded YOLO classifier from {self.model_path} (is_benchmark={self.is_benchmark})")
        except Exception as e:
            self.model = None
            self.load_error = f"Gagal memuat model classifier dari {self.model_path}: {e}"
            logger.warning(self.load_error)

    def predict(self, face_crop_path):
        """
        Predicts face shape class and confidence score from a cropped face image.

        Args:
            face_crop_path: File path (str/Path) or PIL Image of the cropped face.

        Returns:
            dict: {
                'status': 'success' or 'error',
                'predicted_shape': str or None,
                'confidence': float,
                'model_version': str,
                'is_benchmark': bool,
                'all_probabilities': dict,
                'error': str (if status == 'error')
            }
        """
        # 1. Model Availability Check
        if self.model is None:
            return {
                'status': 'error',
                'predicted_shape': None,
                'confidence': 0.0,
                'model_version': self.model_version,
                'is_benchmark': self.is_benchmark,
                'all_probabilities': {},
                'error': self.load_error or 'Model classifier belum siap atau gagal dimuat.'
            }

        # 2. Input Validation
        if isinstance(face_crop_path, (str, Path)):
            str_crop = str(face_crop_path)
            if not os.path.isfile(str_crop):
                return {
                    'status': 'error',
                    'predicted_shape': None,
                    'confidence': 0.0,
                    'model_version': self.model_version,
                    'is_benchmark': self.is_benchmark,
                    'all_probabilities': {},
                    'error': f"File gambar wajah '{str_crop}' tidak ditemukan."
                }
            try:
                with Image.open(str_crop) as img:
                    img.verify()
            except Exception as e:
                return {
                    'status': 'error',
                    'predicted_shape': None,
                    'confidence': 0.0,
                    'model_version': self.model_version,
                    'is_benchmark': self.is_benchmark,
                    'all_probabilities': {},
                    'error': f"File crop wajah tidak valid atau rusak: {e}"
                }
        elif not isinstance(face_crop_path, Image.Image):
            return {
                'status': 'error',
                'predicted_shape': None,
                'confidence': 0.0,
                'model_version': self.model_version,
                'is_benchmark': self.is_benchmark,
                'all_probabilities': {},
                'error': "Input crop wajah harus berupa path file atau PIL Image."
            }

        # 3. Perform Real Model Inference
        try:
            results = list(self.model(face_crop_path, verbose=False))
        except Exception as e:
            logger.error(f"Inference error in FaceShapeClassifier: {e}")
            return {
                'status': 'error',
                'predicted_shape': None,
                'confidence': 0.0,
                'model_version': self.model_version,
                'is_benchmark': self.is_benchmark,
                'all_probabilities': {},
                'error': f"Terjadi kesalahan saat inferensi klasifikasi: {e}"
            }

        if not results or len(results) == 0:
            return {
                'status': 'error',
                'predicted_shape': None,
                'confidence': 0.0,
                'model_version': self.model_version,
                'is_benchmark': self.is_benchmark,
                'all_probabilities': {},
                'error': "Model tidak menghasilkan output probabilitas."
            }

        first_result = results[0]  # type: ignore[index]
        probs = getattr(first_result, 'probs', None)
        if probs is None:
            return {
                'status': 'error',
                'predicted_shape': None,
                'confidence': 0.0,
                'model_version': self.model_version,
                'is_benchmark': self.is_benchmark,
                'all_probabilities': {},
                'error': "Model tidak menghasilkan output probabilitas."
            }

        top1_idx = int(probs.top1)
        top1_conf = float(probs.top1conf.item()) if hasattr(probs.top1conf, 'item') else float(probs.top1conf)

        names = getattr(first_result, 'names', {})
        predicted_shape = names.get(top1_idx, self.CLASSES[top1_idx] if top1_idx < len(self.CLASSES) else "Unknown")

        # Extract all class probabilities
        all_probs = {}
        for idx, class_name in names.items():
            prob_val = float(probs.data[idx].item()) if hasattr(probs.data[idx], 'item') else float(probs.data[idx])
            all_probs[class_name] = round(prob_val, 4)

        return {
            'status': 'success',
            'predicted_shape': predicted_shape,
            'confidence': round(top1_conf, 4),
            'model_version': self.model_version,
            'is_benchmark': self.is_benchmark,
            'all_probabilities': all_probs
        }
