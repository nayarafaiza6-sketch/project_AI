from django.core.management.base import BaseCommand
from apps.hairstyles.models import Hairstyle

HAIRSTYLES_SEED = [
    {
        "name": "Textured Crop",
        "slug": "textured-crop",
        "category": "male",
        "subtitle": "French Crop Modern Bertekstur",
        "description": "Potongan rambut pendek modern dengan bagian atas bertekstur dan sisi samping fade rapi.",
        "length_category": "short",
        "maintenance_level": "low",
        "face_shapes": ["oval", "round", "square"],
        "clipper_specs": "Mid Fade 1.5 - 2, Natural Taper",
        "styling_products": "Matte Clay / Sea Salt Spray",
        "suitability_reason": "Menonjolkan garis rahang dan memberi dimensi di bagian dahi.",
        "image_url": "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=600&auto=format&fit=crop&q=80",
        "rating": 4.9,
        "is_active": True,
    },
    {
        "name": "Two Block Cut",
        "slug": "two-block-cut",
        "category": "male",
        "subtitle": "Gaya Khas Korea Layered",
        "description": "Gaya khas Korea di mana bagian samping dan belakang dipotong pendek sementara bagian atas dibiarkan jatuh berlayer.",
        "length_category": "medium",
        "maintenance_level": "medium",
        "face_shapes": ["oval", "heart", "oblong"],
        "clipper_specs": "Undercut clipper #3 atau #4",
        "styling_products": "Hair Oil / Styling Cream",
        "suitability_reason": "Memberikan ilusi wajah lebih proporsional bagi bentuk oblong atau heart.",
        "image_url": "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=600&auto=format&fit=crop&q=80",
        "rating": 4.8,
        "is_active": True,
    },
    {
        "name": "Comma Hair",
        "slug": "comma-hair",
        "category": "male",
        "subtitle": "K-Wave Curved Fringe",
        "description": "Gaya poni melengkung menyerupai tanda koma di satu sisi dahi, memberikan kesan trendi dan elegan.",
        "length_category": "medium",
        "maintenance_level": "medium",
        "face_shapes": ["oval", "heart", "diamond"],
        "clipper_specs": "Low Taper atau Soft Scissor Taper",
        "styling_products": "Water-based Pomade / Hair Spray",
        "suitability_reason": "Mempertegas tulang pipi dan memberi kesan rapi sekaligus stylish.",
        "image_url": "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=600&auto=format&fit=crop&q=80",
        "rating": 4.85,
        "is_active": True,
    },
    {
        "name": "Classic Side Part",
        "slug": "classic-side-part",
        "category": "male",
        "subtitle": "Gentleman Pompadour Part",
        "description": "Potongan belah samping klasik yang formal, maskulin, dan abadi untuk profesional modern.",
        "length_category": "medium",
        "maintenance_level": "medium",
        "face_shapes": ["oval", "square", "round"],
        "clipper_specs": "Low Fade atau Scissor over comb",
        "styling_products": "Classic Pomade High Hold",
        "suitability_reason": "Membentuk siluet maskulin yang sangat cocok untuk pertemuan bisnis formal.",
        "image_url": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&auto=format&fit=crop&q=80",
        "rating": 4.75,
        "is_active": True,
    },
    {
        "name": "Wolf Cut",
        "slug": "wolf-cut",
        "category": "female",
        "subtitle": "Shaggy Mullet Fusion",
        "description": "Kombinasi shaggy dan mullet modern dengan volume di bagian mahkota kepala dan ujung bertekstur dinamis.",
        "length_category": "medium",
        "maintenance_level": "high",
        "face_shapes": ["oval", "round", "heart", "oblong"],
        "clipper_specs": "Scissor Layering Only",
        "styling_products": "Mousse / Texturizing Paste",
        "suitability_reason": "Memberikan volume natural dan menyamarkan pipi chubby pada wajah round.",
        "image_url": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80",
        "rating": 4.9,
        "is_active": True,
    },
    {
        "name": "Korean Curtain Bangs",
        "slug": "korean-curtain-bangs",
        "category": "female",
        "subtitle": "Face-Framing Soft Layers",
        "description": "Poni tirai lembut yang membingkai kedua sisi wajah dengan anggun, menyamarkan tulang pipi lebar atau dahi tinggi.",
        "length_category": "long",
        "maintenance_level": "medium",
        "face_shapes": ["oval", "round", "square", "heart"],
        "clipper_specs": "Scissor Cut Only",
        "styling_products": "Hair Serum / Roll Poni",
        "suitability_reason": "Melembutkan sudut rahang persegi dan menciptakan kontur feminin yang seimbang.",
        "image_url": "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&auto=format&fit=crop&q=80",
        "rating": 4.88,
        "is_active": True,
    },
    {
        "name": "Blunt Bob",
        "slug": "blunt-bob",
        "category": "female",
        "subtitle": "Clean Sharp Jawline Cut",
        "description": "Potongan bob lurus tanpa layer berujung tegas sejajar rahang, menonjolkan garis leher dan struktur wajah.",
        "length_category": "short",
        "maintenance_level": "low",
        "face_shapes": ["oval", "heart", "oblong"],
        "clipper_specs": "Precision Scissor Cut",
        "styling_products": "Smoothing Shine Spray",
        "suitability_reason": "Menonjolkan leher jenjang dan memberikan aura percaya diri minimalis.",
        "image_url": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600&auto=format&fit=crop&q=80",
        "rating": 4.79,
        "is_active": True,
    }
]


class Command(BaseCommand):
    help = "Seed initial curated hairstyles into the database"

    def handle(self, *args, **options):
        count = 0
        for item in HAIRSTYLES_SEED:
            obj, created = Hairstyle.objects.update_or_create(
                slug=item["slug"],
                defaults=item
            )
            count += 1
            action = "Created" if created else "Updated"
            self.stdout.write(self.style.SUCCESS(f"{action} hairstyle: {obj.name} ({obj.category})"))

        self.stdout.write(self.style.SUCCESS(f"Successfully processed {count} hairstyles!"))
