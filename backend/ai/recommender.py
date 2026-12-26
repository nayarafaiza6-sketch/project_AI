"""
Recommendation Engine (Rule-based) per PRD.md §9.1 & BACKEND.md §5D.
Filters catalog by style_category (male/female) and ranks styles based on face shape & preferences.
"""
import logging

logger = logging.getLogger(__name__)


class HairstyleRecommender:
    """
    Rule-based recommendation engine for HairAI.
    """
    def __init__(self):
        pass

    def recommend(self, style_category, predicted_shape, preferences=None, top_n=3):
        """
        Produce top-n recommendations based on style_category ('male'/'female')
        and predicted face shape.

        If no hairstyles match the exact predicted face shape, falls back to general
        styles within the same category, setting `is_fallback: True` on each item and
        explaining that this is a general recommendation rather than a face shape match.
        """
        from apps.hairstyles.models import Hairstyle
        from apps.hairstyles.views import has_valid_image, normalize_face_shape

        # Filter strictly by category per FR-12 and ensure valid image exists
        queryset = [
            s for s in Hairstyle.objects.filter(category=style_category, is_active=True)
            if has_valid_image(s)
        ]

        # Match face shape
        matched_styles = []
        is_fallback = False
        target_shape = normalize_face_shape(predicted_shape)

        for style in queryset:
            shapes = [normalize_face_shape(s) for s in style.face_shapes] if isinstance(style.face_shapes, list) else []
            if target_shape and target_shape in shapes:
                matched_styles.append(style)

        if not matched_styles:
            # Fallback to general styles in category
            matched_styles = queryset[:top_n]
            is_fallback = True

        # Rank styles
        recommendations = []
        for rank, style in enumerate(matched_styles[:top_n], start=1):
            if is_fallback:
                explanation = (
                    f"Rekomendasi umum gaya rambut {style_category}. "
                    f"Belum ada gaya spesifik yang dipetakan khusus untuk bentuk wajah {predicted_shape}."
                )
            else:
                explanation = (
                    style.suitability_reason or
                    f"Pilihan gaya yang harmonis untuk proporsi bentuk wajah {predicted_shape}."
                )

            recommendations.append({
                'rank': rank,
                'hairstyle': style,
                'score': round(0.95 - (rank * 0.05), 2),
                'explanation': explanation,
                'is_fallback': is_fallback
            })

        return recommendations
