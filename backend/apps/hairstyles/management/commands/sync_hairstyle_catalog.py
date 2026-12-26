from django.core.management.base import BaseCommand
from apps.hairstyles.models import Hairstyle

CATALOG_DATA = [
    # ==================== OVAL ====================
    # Male
    ("Textured Crop", "oval", "male", "textured_crop.jpg", "Pendek", "Rendah",
     "Potongan pendek bertekstur di bagian atas dengan poni ringan dan sisi samping rapi.",
     "Menjaga proporsi alami wajah oval tanpa menambah panjang berlebih."),
    ("Two Block", "oval", "male", "two_block.jpg", "Sedang", "Sedang",
     "Potongan berlapis dengan bagian atas lebih panjang dan sisi samping serta belakang dipangkas lebih tipis.",
     "Memberikan dimensi modern yang seimbang untuk kontur wajah oval."),
    ("Middle Part", "oval", "male", "middle_part.jpg", "Sedang", "Sedang",
     "Gaya rambut belah tengah dengan panjang medium yang jatuh natural membingkai sisi wajah.",
     "Menonjolkan simetri alami pada bentuk wajah oval."),
    ("Low Taper Fade", "oval", "male", "low_taper_fade.jpg", "Pendek", "Rendah",
     "Gradasi fade halus di area pelipis dan tengkuk dengan bagian atas tetap rapi dan bertekstur.",
     "Mempertahankan garis rahang dan proporsi wajah oval tetap bersih."),
    ("Quiff", "oval", "male", "quiff.jpg", "Sedang", "Sedang",
     "Bagian depan ditata bervolume ke atas dengan sisi samping lebih pendek dan rapi.",
     "Memberikan kesan tegas dan proporsional pada wajah oval."),
    ("Side Part", "oval", "male", "side_part.jpg", "Pendek", "Rendah",
     "Potongan klasik belah samping dengan sisiran rapi dan sisi samping yang meruncing halus.",
     "Tampilan serbaguna yang cocok dengan keseimbangan wajah oval."),
    # Female
    ("Butterfly Cut", "oval", "female", "butterfly_cut.jpg", "Panjang", "Sedang",
     "Potongan layer bertingkat menyerupai sayap kupu-kupu dengan layer pendek membingkai wajah.",
     "Menambah volume dinamis sambil menonjolkan tulang pipi wajah oval."),
    ("Long Layered", "oval", "female", "long_layered.jpg", "Panjang", "Sedang",
     "Rambut panjang dengan layer lembut bertahap agar terasa ringan dan jatuh natural.",
     "Menjaga keseimbangan panjang wajah oval tanpa terlihat berat."),
    ("Curtain Bangs", "oval", "female", "curtain_bangs.jpg", "Sedang", "Sedang",
     "Poni tirai belah tengah yang lembut membingkai pelipis dan tulang pipi.",
     "Memberikan bingkai wajah yang manis pada bentuk wajah oval."),
    ("French Bob", "oval", "female", "french_bob.jpg", "Pendek", "Rendah",
     "Potongan bob pendek setinggi rahang atau dagu dengan poni tipis bergaya klasik.",
     "Menonjolkan garis rahang proporsional milik wajah oval."),
    ("Wolf Cut", "oval", "female", "wolf_cut.jpg", "Sedang", "Sedang",
     "Perpaduan shaggy dan mullet modern dengan volume di mahkota dan ujung menipis.",
     "Memberi tekstur edgy yang tetap seimbang pada wajah oval."),
    ("Shoulder-Length Lob", "oval", "female", "shoulder_length_lob.jpg", "Sedang", "Rendah",
     "Long bob sepanjang bahu dengan potongan bersih dan sedikit tekstur di ujung.",
     "Panjang ideal yang selaras dengan proporsi wajah oval."),

    # ==================== ROUND ====================
    # Male
    ("Textured Quiff", "round", "male", "textured_quiff.jpg", "Sedang", "Sedang",
     "Quiff bertekstur dengan volume tinggi di bagian depan dan sisi samping lebih tipis.",
     "Menambah tinggi visual sehingga wajah bulat terlihat lebih tirus."),
    ("Pompadour", "round", "male", "pompadour.jpg", "Sedang", "Tinggi",
     "Bagian atas disisir ke belakang dengan volume tinggi dan sisi samping rapi.",
     "Menciptakan sudut vertikal yang menyeimbangkan pipi wajah bulat."),
    ("Side Swept Fringe", "round", "male", "side_swept_fringe.jpg", "Sedang", "Rendah",
     "Poni disisir menyamping secara diagonal dengan sisi samping meruncing.",
     "Garis diagonal membantu memanjangkan tampilan wajah bulat."),
    ("High Fade", "round", "male", "high_fade.jpg", "Pendek", "Rendah",
     "Fade tinggi di sisi samping untuk menonjolkan volume rambut bagian atas.",
     "Mengurangi lebar visual di sisi kepala sehingga wajah bulat tampak lebih tegas."),
    ("Faux Hawk", "round", "male", "faux_hawk.jpg", "Pendek", "Sedang",
     "Bagian tengah dibiarkan lebih tinggi dan bertekstur dengan sisi samping pendek.",
     "Mengarahkan fokus ke atas agar wajah bulat terlihat lebih jenjang."),
    ("Angular Fringe", "round", "male", "angular_fringe.jpg", "Pendek", "Sedang",
     "Poni bersudut tajam dengan sisi samping tipis untuk memberi definisi wajah.",
     "Sudut tajam menyeimbangkan garis lengkung pada wajah bulat."),
    # Female
    ("Long Layered", "round", "female", "long_layered.jpg", "Panjang", "Sedang",
     "Rambut panjang berlapis lembut yang jatuh melewati dagu dan bahu.",
     "Garis vertikal rambut panjang membantu menyamarkan lebar pipi wajah bulat."),
    ("Long Curtain Bangs", "round", "female", "long_curtain_bangs.jpg", "Panjang", "Sedang",
     "Poni tirai memanjang hingga tulang pipi yang menyatu dengan rambut panjang.",
     "Membingkai sisi pipi sehingga wajah bulat tampak lebih oval."),
    ("Asymmetrical Lob", "round", "female", "asymmetrical_lob.jpg", "Sedang", "Sedang",
     "Long bob asimetris dengan salah satu sisi sedikit lebih panjang di bawah dagu.",
     "Garis asimetris memecah kebulatan wajah agar tampak lebih tirus."),
    ("Side Swept Bangs", "round", "female", "side_swept_bangs.jpg", "Sedang", "Rendah",
     "Poni miring yang menyapu dahi dan membingkai satu sisi wajah.",
     "Menciptakan ilusi sudut wajah yang lebih panjang pada wajah bulat."),
    ("Long Shag", "round", "female", "long_shag.jpg", "Panjang", "Sedang",
     "Potongan shag panjang dengan layer bertekstur di bagian atas dan ujung ringan.",
     "Menambah tinggi di mahkota dan memperpanjang siluet wajah bulat."),
    ("Layered V-Cut", "round", "female", "layered_v_cut.jpg", "Panjang", "Sedang",
     "Potongan belakang membentuk huruf V dengan layer bertahap yang ringan.",
     "Bentuk V meruncingkan siluet keseluruhan agar wajah bulat lebih seimbang."),

    # ==================== SQUARE ====================
    # Male
    ("Crew Cut", "square", "male", "crew_cut.jpg", "Pendek", "Rendah",
     "Potongan pendek klasik rapi dengan bagian atas sedikit lebih panjang dari samping.",
     "Menonjolkan ketegasan rahang alami pada wajah persegi."),
    ("Buzz Cut", "square", "male", "buzz_cut.jpg", "Pendek", "Rendah",
     "Potongan sangat pendek merata yang bersih dan praktis.",
     "Mempertegas struktur tulang pipi dan rahang wajah persegi."),
    ("Textured Crop", "square", "male", "textured_crop.jpg", "Pendek", "Rendah",
     "Crop pendek bertekstur di bagian atas dengan poni ringan di dahi.",
     "Memberi tekstur lembut yang menyeimbangkan garis rahang persegi."),
    ("Slick Back", "square", "male", "slick_back.jpg", "Sedang", "Sedang",
     "Rambut disisir rapi ke belakang dengan kilau natural atau matte.",
     "Menampilkan proporsi wajah persegi yang kuat secara elegan."),
    ("Ivy League", "square", "male", "ivy_league.jpg", "Pendek", "Rendah",
     "Variasi crew cut yang lebih panjang di bagian depan agar bisa dibelah rapi.",
     "Memberi kesan klasik dan tegas yang cocok untuk rahang persegi."),
    ("Side Part", "square", "male", "side_part.jpg", "Pendek", "Rendah",
     "Belah samping rapi yang menciptakan kesan bersih dan profesional.",
     "Garis belahan membantu menyeimbangkan sudut dahi wajah persegi."),
    # Female
    ("Soft Layered Cut", "square", "female", "soft_layered_cut.jpg", "Sedang", "Sedang",
     "Layer halus di sekitar dagu dan bahu untuk melembutkan kontur wajah.",
     "Mengurangi kesan kaku pada garis rahang wajah persegi."),
    ("Long Waves", "square", "female", "long_waves.jpg", "Panjang", "Sedang",
     "Rambut panjang bergelombang lembut yang jatuh natural di sekitar bahu.",
     "Tekstur gelombang melembutkan sudut rahang wajah persegi."),
    ("Side Swept Bangs", "square", "female", "side_swept_bangs.jpg", "Sedang", "Rendah",
     "Poni miring lembut yang melewati pelipis untuk menyeimbangkan dahi lebar.",
     "Membantu melunakkan sudut dahi dan rahang pada wajah persegi."),
    ("Butterfly Cut", "square", "female", "butterfly_cut.jpg", "Panjang", "Sedang",
     "Layer bertingkat bervolume yang membingkai wajah dengan ujung melengkung halus.",
     "Menambah gerakan lembut di sekitar rahang wajah persegi."),
    ("Shoulder-Length Waves", "square", "female", "shoulder_length_waves.jpg", "Sedang", "Sedang",
     "Rambut sebahu dengan gelombang natural yang ringan dan bertekstur.",
     "Gelombang di area dagu membantu melembutkan rahang tegas."),
    ("Textured Lob", "square", "female", "textured_lob.jpg", "Sedang", "Rendah",
     "Long bob bertekstur di bawah bahu dengan ujung tidak terlalu tumpul.",
     "Menambah panjang visual dan melembutkan garis rahang persegi."),

    # ==================== HEART ====================
    # Male
    ("Side Part", "heart", "male", "side_part.jpg", "Pendek", "Rendah",
     "Belah samping rapi dengan volume sedang untuk menyeimbangkan dahi.",
     "Mengalihkan perhatian dari dahi yang lebih lebar pada wajah hati."),
    ("Textured Fringe", "heart", "male", "textured_fringe.jpg", "Pendek", "Rendah",
     "Poni bertekstur jatuh ke dahi untuk memperhalus proporsi bagian atas.",
     "Menyamarkan lebar dahi agar selaras dengan dagu wajah hati."),
    ("Medium Layered", "heart", "male", "medium_layered.jpg", "Sedang", "Sedang",
     "Potongan medium berlapis yang menambah volume di sekitar sisi bawah wajah.",
     "Memberi keseimbangan pada dagu yang meruncing pada wajah hati."),
    ("Classic Taper", "heart", "male", "classic_taper.jpg", "Pendek", "Rendah",
     "Taper halus di sisi samping dengan panjang atas yang mudah diatur.",
     "Menjaga sisi kepala tidak terlalu tipis agar dagu wajah hati seimbang."),
    ("Messy Fringe", "heart", "male", "messy_fringe.jpg", "Sedang", "Rendah",
     "Poni acak natural yang jatuh ringan menutupi sebagian dahi.",
     "Melembutkan area dahi yang lebar pada bentuk wajah hati."),
    ("Curtain Hair", "heart", "male", "curtain_hair.jpg", "Sedang", "Sedang",
     "Rambut belah tengah sepanjang pelipis yang membingkai tulang pipi.",
     "Menyeimbangkan lebar dahi dan merapikan transisi ke area dagu."),
    # Female
    ("Side Swept Bangs", "heart", "female", "side_swept_bangs.jpg", "Sedang", "Rendah",
     "Poni miring lembut yang memotong lebar dahi secara halus.",
     "Menyeimbangkan proporsi dahi lebar dan dagu runcing wajah hati."),
    ("Chin-Length Bob", "heart", "female", "chin_length_bob.jpg", "Pendek", "Rendah",
     "Bob sepanjang dagu yang memberi volume penuh di bagian bawah wajah.",
     "Menambah lebar visual di area rahang agar wajah hati lebih seimbang."),
    ("Shoulder-Length Lob", "heart", "female", "shoulder_length_lob.jpg", "Sedang", "Rendah",
     "Long bob sebahu dengan ujung bervolume ringan di sekitar leher.",
     "Mengisi ruang di sekitar dagu yang tirus pada wajah hati."),
    ("Long Layered", "heart", "female", "long_layered.jpg", "Panjang", "Sedang",
     "Layer panjang yang dimulai dari bawah dagu ke arah bahu.",
     "Menambah kepenuhan di bagian bawah tanpa memperlebar area dahi."),
    ("Wispy Bangs", "heart", "female", "wispy_bangs.jpg", "Sedang", "Rendah",
     "Poni tipis bertekstur ringan yang tidak menutup penuh seluruh dahi.",
     "Melembutkan garis dahi wajah hati tanpa terasa berat."),
    ("Wavy Bob", "heart", "female", "wavy_bob.jpg", "Pendek", "Sedang",
     "Bob bergelombang lembut yang memberi volume di sekitar rahang.",
     "Gelombang di bagian bawah menyeimbangkan dagu wajah hati."),

    # ==================== OBLONG ====================
    # Male
    ("French Crop", "oblong", "male", "french_crop.jpg", "Pendek", "Rendah",
     "Potongan pendek dengan poni rata atau bertekstur di dahi dan sisi rapi.",
     "Poni membantu memendekkan proporsi vertikal wajah lonjong."),
    ("Textured Fringe", "oblong", "male", "textured_fringe.jpg", "Pendek", "Rendah",
     "Poni depan bertekstur ringan dengan tinggi bagian atas tidak berlebihan.",
     "Mengurangi kesan wajah terlalu panjang pada bentuk lonjong."),
    ("Medium Curtain", "oblong", "male", "medium_curtain.jpg", "Sedang", "Sedang",
     "Belah tengah medium dengan volume di sisi pelipis dan pipi.",
     "Menambah lebar visual di sisi wajah lonjong agar lebih proporsional."),
    ("Classic Side Part", "oblong", "male", "classic_side_part.jpg", "Pendek", "Rendah",
     "Belah samping klasik dengan bagian atas tidak terlalu tinggi.",
     "Menjaga keseimbangan horizontal pada wajah lonjong."),
    ("Messy Fringe", "oblong", "male", "messy_fringe.jpg", "Sedang", "Rendah",
     "Poni berantakan natural yang jatuh ke dahi dengan sisi sedikit bervolume.",
     "Menutup sebagian dahi sehingga wajah lonjong tampak lebih pendek."),
    ("Textured Crew Cut", "oblong", "male", "textured_crew_cut.jpg", "Pendek", "Rendah",
     "Crew cut pendek bertekstur dengan tinggi atas minimal dan sisi natural.",
     "Tidak menambah tinggi ekstra di atas kepala wajah lonjong."),
    # Female
    ("Curtain Bangs", "oblong", "female", "curtain_bangs.jpg", "Sedang", "Sedang",
     "Poni tirai membingkai dahi dan tulang pipi untuk memberi dimensi horizontal.",
     "Memecah panjang vertikal wajah lonjong agar tampak lebih seimbang."),
    ("Chin-Length Bob", "oblong", "female", "chin_length_bob.jpg", "Pendek", "Rendah",
     "Bob setinggi dagu dengan volume lembut di sisi samping.",
     "Menambah lebar di area pipi dan memperpendek siluet wajah lonjong."),
    ("Blunt Bob", "oblong", "female", "blunt_bob.jpg", "Pendek", "Rendah",
     "Bob potongan rata yang tegas di sekitar dagu atau rahang.",
     "Garis horizontal ujung rambut memberi kesan wajah lebih lebar dan proporsional."),
    ("Shoulder-Length Layered", "oblong", "female", "shoulder_length_layered.jpg", "Sedang", "Sedang",
     "Potongan sebahu dengan layer bervolume di bagian samping.",
     "Menambah kepenuhan di sisi wajah tanpa menarik wajah ke bawah."),
    ("Wispy Bangs", "oblong", "female", "wispy_bangs.jpg", "Sedang", "Rendah",
     "Poni tipis ringan yang jatuh lembut di dahi.",
     "Mengurangi panjang area dahi pada bentuk wajah lonjong."),
    ("Wavy Lob", "oblong", "female", "wavy_lob.jpg", "Sedang", "Sedang",
     "Long bob bergelombang yang memberi tekstur dan lebar di sisi kepala.",
     "Gelombang horizontal menyeimbangkan proporsi panjang wajah lonjong."),
]


class Command(BaseCommand):
    help = "Sinkronisasi 60 katalog gaya rambut HairAI ke tabel model_rambut sesuai ERD & hairstyle_dataset."

    def handle(self, *args, **options):
        seen_names = set()
        created_count = 0
        updated_count = 0

        for raw_name, shape, gender, filename, length_cat, maint_lvl, desc, reason in CATALOG_DATA:
            shape_title = shape.capitalize()
            # Ensure unique name & slug in model_rambut when same style appears across multiple face shapes
            if raw_name in seen_names:
                unique_name = f"{raw_name} ({shape_title})"
            else:
                unique_name = raw_name
                seen_names.add(raw_name)

            base_slug = raw_name.lower().replace(" ", "-").replace("_", "-")
            unique_slug = f"{base_slug}-{shape}-{gender}"
            image_url = f"/hairstyle_dataset/{shape}/{gender}/{filename}"

            obj, created = Hairstyle.objects.update_or_create(
                slug=unique_slug,
                defaults={
                    "name": unique_name,
                    "category": gender,
                    "subtitle": f"Rekomendasi untuk Wajah {shape_title}",
                    "description": desc,
                    "length_category": length_cat,
                    "maintenance_level": maint_lvl,
                    "face_shapes": [shape_title],
                    "suitability_reason": reason,
                    "image_url": image_url,
                    "is_active": True,
                },
            )
            if created:
                created_count += 1
            else:
                updated_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Sinkronisasi selesai: {created_count} dibuat, {updated_count} diperbarui (Total: {len(CATALOG_DATA)})."
            )
        )
