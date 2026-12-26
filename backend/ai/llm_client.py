"""
Ollama Adapter for AI Hair Assistant per BACKEND.md §5E & PRD.md §9.3.
Communicates with local Ollama runtime via REST API (model: Qwen3.5 4B).
"""
import os
import logging
import requests

logger = logging.getLogger(__name__)


class OllamaClient:
    """
    Client adapter for local Ollama LLM runtime.
    """
    def __init__(self, host=None, model=None, timeout=180):
        self.host = host or os.getenv('OLLAMA_HOST', 'http://localhost:11434')
        self.model = model or os.getenv('LLM_MODEL', 'qwen3.5:4b')
        self.timeout = timeout

    def generate_chat_response(
        self,
        messages,
        style_category,
        structured_context=None,
        catalog_styles=None,
        is_first_turn=True,
        will_attach_images=False,
    ):
        """
        Sends conversation messages (per-session DB history for this user only)
        and strict system prompt guardrails to Ollama.
        - is_first_turn=True: Slightly detailed yet concise recommendation explanation.
        - is_first_turn=False: Fresh follow-up reply grounded in prior conversation context,
          without repeating previous responses verbatim.
        """
        context_note = ""
        if structured_context and structured_context.get('face_shape'):
            context_note = f" Bentuk wajah terdeteksi: {structured_context['face_shape']}."

        image_note = (
            " PENTING: Sistem HairAI OTOMATIS melampirkan foto referensi dari data yang kami miliki di bawah balasan Anda. "
            "JANGAN PERNAH berkata bahwa Anda tidak bisa mengirim gambar atau file foto."
            if will_attach_images
            else " Jika pengguna meminta gambar, sebutkan nama gaya rambut dari data yang kami miliki agar sistem HairAI dapat menampilkannya. Jangan berkata Anda tidak mampu mengirim gambar."
        )

        catalog_instruction = ""
        if catalog_styles is not None:
            if len(catalog_styles) == 0:
                catalog_instruction = (
                    " DATA KOSONG: Tidak ada gaya rambut yang tersedia pada data yang kami miliki untuk kombinasi "
                    "bentuk wajah dan kategori ini. Beri tahu pengguna dengan sopan bahwa rekomendasi belum tersedia, "
                    "dan JANGAN mengarang atau menyebutkan nama gaya rambut baru."
                )
            else:
                catalog_lines = []
                for item in catalog_styles:
                    name = item.get('name', '')
                    reason = item.get('suitability_reason') or item.get('description') or ''
                    catalog_lines.append(f"- {name}: {reason[:120]}")
                catalog_text = "\n".join(catalog_lines)
                catalog_instruction = (
                    f"\nDATA YANG KAMI MILIKI (kategori {style_category}):\n{catalog_text}\n"
                    "ATURAN WAJIB:\n"
                    "1. Anda HANYA BOLEH merekomendasikan nama gaya rambut yang persis ada pada DATA YANG KAMI MILIKI di atas.\n"
                    "2. Jelaskan alasan mengapa gaya tersebut cocok dengan proporsi wajah atau kebutuhan pengguna.\n"
                    "3. DILARANG membuat atau menyebut nama gaya rambut baru di luar daftar tersebut.\n"
                    "4. Gunakan frasa \"data yang kami miliki\" (JANGAN gunakan kata \"katalog\" atau \"katalog resmi\")."
                )

        if is_first_turn:
            style_rule = (
                "ATURAN GAYA JAWABAN (PESAN PERTAMA): Berikan penjelasan yang cukup jelas dan sedikit detail "
                "namun tetap ringkas dan tidak bertele-tele (sekitar 3-5 kalimat atau 2-3 poin singkat). "
                "Jelaskan alasan kecocokan gaya dan sedikit tips perawatan/styling dasar."
            )
        else:
            style_rule = (
                "ATURAN GAYA JAWABAN (PESAN LANJUTAN): Gunakan riwayat percakapan di atas HANYA sebagai konteks "
                "agar jawaban tetap nyambung dengan pertanyaan/hasil analisis sebelumnya. "
                "WAJIB berikan jawaban BARU yang fokus langsung menjawab pertanyaan terbaru pengguna (2-4 kalimat singkat). "
                "JANGAN menyalin atau mengulang jawaban sebelumnya mentah-mentah."
            )

        system_prompt = (
            f"Anda adalah HairAI Assistant untuk Kategori Gaya {style_category.upper()}.{context_note} "
            "Rekomendasikan gaya rambut yang sesuai dengan sopan, netral, dan masuk akal. "
            f"Dilarang merekomendasikan gaya di luar kategori {style_category}. "
            "Jangan mengklaim hasil analisis wajah sebagai vonis medis absolut. "
            f"{style_rule}"
            f"{image_note}"
            f"{catalog_instruction}"
        )

        formatted_messages = [{'role': 'system', 'content': system_prompt}]
        for msg in messages:
            formatted_messages.append({'role': msg.role, 'content': msg.content})

        payload = {
            'model': self.model,
            'messages': formatted_messages,
            'stream': False,
            'think': False,
            'options': {
                'temperature': 0.7,
                'num_predict': 450 if is_first_turn else 350,
            }
        }

        try:
            url = f"{self.host.rstrip('/')}/api/chat"
            response = requests.post(url, json=payload, timeout=self.timeout)
            if response.status_code == 200:
                data = response.json()
                return data.get('message', {}).get('content', '')
            logger.warning(f"Ollama returned status {response.status_code}: {response.text}")
        except Exception as e:
            logger.error(f"Error communicating with Ollama: {e}")

        # Safe fallback response if Ollama is unreachable
        if catalog_styles is not None and len(catalog_styles) == 0:
            return (
                f"Maaf, saat ini rekomendasi gaya rambut kategori {style_category} untuk bentuk wajah tersebut belum tersedia pada data yang kami miliki."
            )
        if catalog_styles:
            names = ", ".join([s.get('name', '') for s in catalog_styles[:3] if s.get('name')])
            return (
                f"Berdasarkan data yang kami miliki untuk kategori {style_category}, pilihan yang tersedia adalah: {names}. "
                "Gaya tersebut dipilih karena proporsional dengan bentuk wajah Anda."
            )
        return (
            f"Terima kasih atas pertanyaannya. Saat ini saya berfokus pada rekomendasi gaya rambut "
            f"kategori {style_category}. Silakan jelaskan preferensi panjang rambut atau kemudahan perawatan yang Anda inginkan."
        )

    def generate_rejection_response(self, rejection_code, style_category="male"):
        """
        Generates a friendly and natural rejection response in Indonesian using Ollama Qwen3.5 4B
        when an uploaded image fails face detection validation.

        rejection_code options:
        - 'no_face': Image does not contain a human face (e.g. cat, car, food, scenery).
        - 'multiple_faces': Image contains multiple dominant faces.
        - 'low_confidence': Face is detected but too blurry, dark, or uncertain.
        """
        system_prompt = (
            "Anda adalah AI Assistant ramah dan sopan dari HairAI, aplikasi analisis bentuk wajah "
            "dan rekomendasi gaya rambut. Tugas Anda adalah memberikan pesan penolakan yang bersahabat, "
            "singkat (2-3 kalimat saja), dan jelas dalam Bahasa Indonesia ketika pengguna mengunggah gambar yang tidak memenuhi syarat."
        )

        user_prompts = {
            'no_face': (
                "Pengguna baru saja mengunggah foto yang bukan wajah manusia (misalnya hewan/kucing, mobil, makanan, atau pemandangan). "
                "Berikan respons penolakan yang ramah dan sopan bahwa HairAI khusus menganalisis foto wajah manusia tampak depan "
                "untuk rekomendasi gaya rambut, lalu ajak pengguna mengunggah foto selfie wajah yang jelas."
            ),
            'multiple_faces': (
                "Pengguna mengunggah foto yang memiliki beberapa orang/wajah sekaligus. "
                "Jelaskan dengan ramah bahwa HairAI memerlukan foto satu orang (selfie tunggal) agar analisis bentuk wajah "
                "dan rekomendasi gaya rambut bisa akurat. Minta pengguna mengunggah foto diri sendiri saja."
            ),
            'low_confidence': (
                "Wajah pengguna pada foto terlihat kurang jelas, buram, terlalu gelap, atau terhalang. "
                "Jelaskan dengan sopan bahwa foto belum bisa dianalisis dengan baik dan sarankan untuk mengambil foto selfie "
                "dengan pencahayaan yang cukup, wajah tegak lurus, dan tidak terhalang aksesori atau masker."
            ),
        }

        user_content = user_prompts.get(rejection_code, user_prompts['no_face'])

        payload = {
            'model': self.model,
            'messages': [
                {'role': 'system', 'content': system_prompt},
                {'role': 'user', 'content': user_content}
            ],
            'stream': False,
            'think': False,
            'options': {
                'temperature': 0.7,
                'num_predict': 200,
            }
        }

        try:
            url = f"{self.host.rstrip('/')}/api/chat"
            response = requests.post(url, json=payload, timeout=self.timeout)
            if response.status_code == 200:
                data = response.json()
                content = data.get('message', {}).get('content', '').strip()
                if content:
                    return content
            logger.warning(f"Ollama rejection generation returned status {response.status_code}: {response.text}")
        except Exception as e:
            logger.error(f"Error communicating with Ollama for rejection response: {e}")

        # Fallbacks if Ollama is offline or unavailable
        fallbacks = {
            'no_face': (
                "Maaf, gambar yang kamu unggah sepertinya bukan gambar wajah manusia. "
                "HairAI hanya dapat menganalisis foto wajah manusia untuk menentukan bentuk wajah "
                "dan memberikan rekomendasi gaya rambut. Silakan unggah foto selfie wajah yang jelas agar saya bisa membantu kamu."
            ),
            'multiple_faces': (
                "Wah, ada beberapa wajah yang terdeteksi pada foto ini! "
                "Agar hasil analisis bentuk wajah dan rekomendasi gaya rambut akurat untukmu, "
                "silakan unggah foto selfie yang hanya menampilkan satu orang ya."
            ),
            'low_confidence': (
                "Wajah pada foto belum dapat terdeteksi dengan jelas. "
                "Pastikan foto selfie diambil dari tampak depan dengan pencahayaan yang cukup dan wajah tidak terhalang ya."
            ),
        }
        return fallbacks.get(rejection_code, fallbacks['no_face'])

    def generate_analysis_summary(self, face_shape, style_category="male", catalog_styles=None):
        """
        Generates a concise 2-sentence summary from Ollama for the face analysis result page,
        strictly referencing only styles available in the catalog.
        """
        if not catalog_styles:
            return (
                f"Bentuk wajah Anda terdeteksi sebagai {face_shape}. "
                f"Saat ini rekomendasi untuk kategori {style_category} pada bentuk wajah {face_shape} belum tersedia pada data yang kami miliki."
            )

        style_names = ", ".join([s.get("name", "") for s in catalog_styles[:6] if s.get("name")])
        system_prompt = (
            f"Anda adalah HairAI Assistant. Bentuk wajah pengguna adalah {face_shape} (kategori {style_category}). "
            f"Data yang kami miliki: {style_names}. "
            "ATURAN WAJIB: Jawab dalam 2 kalimat sangat singkat saja (maksimal 40 kata). "
            "Hanya sebut nama gaya rambut yang ada di daftar data yang kami miliki di atas dan jelaskan singkat alasannya. "
            "Gunakan frasa \"data yang kami miliki\" (jangan gunakan kata \"katalog\" atau \"katalog resmi\"). "
            "Jangan membuat nama gaya rambut baru."
        )

        payload = {
            'model': self.model,
            'messages': [
                {'role': 'system', 'content': system_prompt},
                {'role': 'user', 'content': f"Berikan ringkasan singkat rekomendasi gaya rambut untuk wajah {face_shape}."}
            ],
            'stream': False,
            'think': False,
            'options': {
                'temperature': 0.5,
                'num_predict': 160,
            }
        }

        try:
            url = f"{self.host.rstrip('/')}/api/chat"
            response = requests.post(url, json=payload, timeout=30)
            if response.status_code == 200:
                content = response.json().get('message', {}).get('content', '').strip()
                if content:
                    return content
            logger.warning(f"Ollama analysis summary returned status {response.status_code}")
        except Exception as e:
            logger.error(f"Error communicating with Ollama for analysis summary: {e}")

        return (
            f"Wajah Anda terdeteksi {face_shape}. Pilihan gaya yang sesuai dari data yang kami miliki antara lain {style_names} "
            f"karena menjaga proporsi wajah tetap seimbang."
        )
