import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PillButton from '../components/ui/PillButton';
import Badge from '../components/ui/Badge';
import NeumorphicCard from '../components/ui/NeumorphicCard';

const TYPING_PHRASES = [
  'Rambut yang Pas, Wajah Makin Percaya Diri',
  'Gaya Rambut Ideal Sesuai Bentuk Wajah',
  'Potongan Terbaik untuk Bentuk Wajahmu',
];

export default function LandingPage() {
  const navigate = useNavigate();

  // Typewriter effect state for hero title (looping, "Temukan" stays static)
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentPhrase = TYPING_PHRASES[phraseIndex];
    let timer;

    if (!isDeleting) {
      if (displayText.length < currentPhrase.length) {
        timer = setTimeout(() => {
          setDisplayText(currentPhrase.slice(0, displayText.length + 1));
        }, 70);
      } else {
        // Pause at full text
        timer = setTimeout(() => {
          setIsDeleting(true);
        }, 2200);
      }
    } else {
      if (displayText.length > 0) {
        timer = setTimeout(() => {
          setDisplayText(currentPhrase.slice(0, displayText.length - 1));
        }, 35);
      } else {
        // Move to next phrase and start typing again
        setIsDeleting(false);
        setPhraseIndex((prev) => (prev + 1) % TYPING_PHRASES.length);
      }
    }

    return () => clearTimeout(timer);
  }, [displayText, isDeleting, phraseIndex]);

  return (
    <div className="flex flex-col gap-24 md:gap-32 py-10 md:py-16">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-surface via-surface-mint/25 to-surface border border-border/60 p-8 sm:p-12 lg:p-16 shadow-neumorph-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Headline, 1 Kalimat, 2 Tombol */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="inline-flex items-center gap-2">
              <Badge variant="mint" size="md">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                AI Computer Vision
              </Badge>
            </div>

            {/* Headline with Looping Typewriter Effect */}
            <h1 
              data-no-scroll-split="true"
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-text-primary leading-[1.25] min-h-[3.6em] sm:min-h-[2.8em]"
            >
              Temukan <span className="text-primary">{displayText}</span>
              <span className="inline-block w-[3px] h-[0.85em] bg-primary ml-1.5 align-middle animate-pulse rounded-full" />
            </h1>

            {/* 1 Kalimat Deskripsi: Maksimal 2 baris */}
            <p className="text-base sm:text-lg text-text-secondary leading-relaxed max-w-xl">
              Analisis proporsi wajah secara instan dengan AI dan dapatkan rekomendasi potongan rambut yang paling proporsional.
            </p>

            {/* 2 Tombol: Mulai Deteksi -> /deteksi & Tanya Chatbot -> /chat */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <PillButton 
                variant="primary" 
                size="lg" 
                icon="photo_camera"
                onClick={() => navigate('/deteksi')}
                className="shadow-lg hover:shadow-xl"
              >
                Mulai Deteksi
              </PillButton>
              <PillButton 
                variant="outline" 
                size="lg" 
                icon="forum"
                onClick={() => navigate('/chat')}
              >
                Tanya Chatbot
              </PillButton>
            </div>
          </div>

          {/* Right Column: 1 Visual Mockup Wajah */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="relative w-full max-w-[340px] rounded-3xl overflow-hidden bg-surface shadow-neumorph-lg p-3 border border-border">
              <div className="relative rounded-2xl overflow-hidden aspect-[4/5] bg-surface-mint/40">
                <img 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBioZokHK3wdudDEHXF3Xe8XLKTJhQ-d8bMubptfAdK6w6H7cxmjN8MRGD-z4W1K_sIh7yjiJs2CnGdgJuKIY-9AoxSjv37lyz0-RnGvVSG-sUyVJ3ORbJ97AvWeXoMON9IH0LAI_PRVjICNpfC87tzq8HfQ1WFW1c_fJYOopGwW8Ft_3p2lP8Lh5Wzbu212i3EP8-9kEB4kLnLk_SA_i4vCmHdtTMZmGPkJEZshfA" 
                  alt="Portrait Face Analysis Mockup" 
                  className="w-full h-full object-cover"
                />
                
                {/* Visual landmark lines */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-85" viewBox="0 0 320 400">
                  <line x1="80" y1="120" x2="240" y2="120" stroke="#bcedd9" strokeWidth="1.5" strokeDasharray="3 3" />
                  <circle cx="80" cy="120" r="3.5" fill="#174739" />
                  <circle cx="240" cy="120" r="3.5" fill="#174739" />
                  <line x1="55" y1="185" x2="265" y2="185" stroke="#bcedd9" strokeWidth="1.5" strokeDasharray="3 3" />
                  <circle cx="55" cy="185" r="3.5" fill="#174739" />
                  <circle cx="265" cy="185" r="3.5" fill="#174739" />
                  <path d="M 68 240 L 160 310 L 252 240" stroke="#bcedd9" strokeWidth="2" strokeLinecap="round" fill="none" />
                  <circle cx="68" cy="240" r="4" fill="#bcedd9" />
                  <circle cx="160" cy="310" r="5" fill="#315f50" />
                  <circle cx="252" cy="240" r="4" fill="#bcedd9" />
                </svg>

                <div className="absolute top-3 right-3 bg-surface/90 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1.5 shadow-sm text-xs font-semibold text-primary border border-border">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  68 Landmarks
                </div>

                <div className="absolute bottom-3 inset-x-3 bg-surface/95 backdrop-blur-md rounded-2xl p-3 shadow-neumorph flex items-center justify-between border border-border">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-surface-mint flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[20px]">face_6</span>
                    </div>
                    <div>
                      <div className="text-[11px] text-text-muted">Bentuk Terdeteksi</div>
                      <div className="text-sm font-bold text-text-primary">Bentuk Oval</div>
                    </div>
                  </div>
                  <Badge variant="mint" size="sm">
                    Simetris
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CARA KERJA (3 LANGKAH, IKON + 1 BARIS TEKS) */}
      <section className="flex flex-col gap-10">
        <div className="text-center max-w-xl mx-auto flex flex-col gap-2">
          <Badge variant="mint" className="self-center">
            Alur Simpel
          </Badge>
          <h2 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
            Tiga Langkah Mudah Menemukan Gaya Rambut
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Langkah 1 */}
          <NeumorphicCard className="p-6 flex flex-col items-center text-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-surface-mint flex items-center justify-center text-primary shadow-sm">
              <span className="material-symbols-outlined text-2xl">photo_camera</span>
            </div>
            <p className="font-semibold text-text-primary text-base">
              1. Unggah foto selfie tampak depan
            </p>
          </NeumorphicCard>

          {/* Langkah 2 */}
          <NeumorphicCard className="p-6 flex flex-col items-center text-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-surface-mint flex items-center justify-center text-primary shadow-sm">
              <span className="material-symbols-outlined text-2xl">face_6</span>
            </div>
            <p className="font-semibold text-text-primary text-base">
              2. AI mendeteksi proporsi bentuk wajah
            </p>
          </NeumorphicCard>

          {/* Langkah 3 */}
          <NeumorphicCard className="p-6 flex flex-col items-center text-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-surface-mint flex items-center justify-center text-primary shadow-sm">
              <span className="material-symbols-outlined text-2xl">content_cut</span>
            </div>
            <p className="font-semibold text-text-primary text-base">
              3. Dapatkan kurasi rekomendasi gaya rambut
            </p>
          </NeumorphicCard>
        </div>
      </section>

      {/* 3. TEASER CHATBOT (1 BLOK KECIL + TOMBOL KE /chat, TANPA EMBED CHAT) */}
      <section className="w-full">
        <div className="rounded-3xl bg-surface-mint/60 border border-border p-6 sm:p-8 md:p-10 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-neumorph">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-sm">
              <span className="material-symbols-outlined text-2xl">smart_toy</span>
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="text-lg sm:text-xl font-bold text-text-primary tracking-tight">
                Konsultasi Styling Bersama AI Hair Assistant
              </h3>
              <p className="text-xs sm:text-sm text-text-secondary leading-relaxed max-w-xl">
                Punya preferensi panjang rambut atau pertanyaan styling? Diskusikan langsung bersama asisten AI.
              </p>
            </div>
          </div>

          <PillButton 
            variant="primary" 
            size="md" 
            icon="chat"
            onClick={() => navigate('/chat')}
            className="shrink-0 w-full sm:w-auto justify-center"
          >
            Tanya Chatbot
          </PillButton>
        </div>
      </section>
    </div>
  );
}
