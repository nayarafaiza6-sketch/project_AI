import React from 'react';
import { useNavigate } from 'react-router-dom';
import PillButton from '../components/ui/PillButton';
import Badge from '../components/ui/Badge';
import NeumorphicCard from '../components/ui/NeumorphicCard';
import HairstyleCard from '../components/hairstyle/HairstyleCard';
import { MOCK_HAIRSTYLES, MOCK_DIAGNOSTIC_RESULT } from '../assets/data/mockData';

export default function HomePage() {
  const navigate = useNavigate();
  const popularStyles = MOCK_HAIRSTYLES.slice(0, 4);

  return (
    <div className="flex flex-col gap-12 py-4">
      {/* SECTION 1: WELCOME & DIAGNOSTIC HERO */}
      <section className="relative overflow-hidden rounded-3xl bg-surface border border-border/80 p-6 sm:p-10 shadow-neumorph">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Greeting and Actions */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            <div className="flex items-center gap-2">
              <Badge variant="primary" size="sm">
                Dashboard Analisis
              </Badge>
              <span className="text-xs text-text-muted">Profil Aktif: Mode Demo</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
              Halo! Siap Menemukan Potongan Rambut Terbaikmu Hari Ini?
            </h1>

            <p className="text-text-secondary leading-relaxed text-sm sm:text-base">
              Gunakan teknologi AI Computer Vision untuk membaca rasio dahi, tulang pipi, dan dagu secara instan, atau konsultasikan preferensi styling kamu dengan asisten AI.
            </p>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <PillButton 
                variant="primary" 
                size="md" 
                icon="photo_camera"
                onClick={() => navigate('/analysis')}
              >
                Analisis Foto Baru
              </PillButton>
              <PillButton 
                variant="mint" 
                size="md" 
                icon="forum"
                onClick={() => navigate('/chat')}
              >
                Tanya AI Assistant
              </PillButton>
              <PillButton 
                variant="ghost" 
                size="md" 
                icon="grid_view"
                onClick={() => navigate('/styles')}
              >
                Buka Katalog
              </PillButton>
            </div>
          </div>

          {/* Right Column: Diagnostic Summary Card */}
          <div className="lg:col-span-5">
            <NeumorphicCard className="p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-semibold text-text-muted tracking-wider">
                  Hasil Pindai Terakhir
                </span>
                <Badge variant="mint" size="sm">
                  Aktif
                </Badge>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-surface-mint shrink-0 border border-border">
                  <img 
                    src={MOCK_DIAGNOSTIC_RESULT.sampleImage} 
                    alt="Last Diagnostic Face" 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <div className="text-xs text-text-muted">Bentuk Wajah</div>
                  <div className="text-xl font-bold text-primary">{MOCK_DIAGNOSTIC_RESULT.faceShape}</div>
                  <div className="text-xs text-text-secondary mt-0.5">Proporsi Seimbang (Golden Ratio)</div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center pt-2">
                <div className="p-2 rounded-xl bg-surface-mint/50 border border-border/40">
                  <span className="block text-[11px] text-text-muted">Rasio P/L</span>
                  <span className="block text-xs font-bold text-text-primary">{MOCK_DIAGNOSTIC_RESULT.ratioLengthWidth}</span>
                </div>
                <div className="p-2 rounded-xl bg-surface-mint/50 border border-border/40">
                  <span className="block text-[11px] text-text-muted">Tipe Rahang</span>
                  <span className="block text-xs font-bold text-text-primary">{MOCK_DIAGNOSTIC_RESULT.jawType}</span>
                </div>
                <div className="p-2 rounded-xl bg-surface-mint/50 border border-border/40">
                  <span className="block text-[11px] text-text-muted">Rambut</span>
                  <span className="block text-xs font-bold text-text-primary">{MOCK_DIAGNOSTIC_RESULT.hairType}</span>
                </div>
              </div>

              <PillButton 
                variant="outline" 
                size="sm" 
                className="w-full mt-1" 
                icon="visibility"
                onClick={() => navigate('/result')}
              >
                Lihat Detail Hasil Analisis
              </PillButton>
            </NeumorphicCard>
          </div>
        </div>
      </section>

      {/* SECTION 2: SECONDARY AI ASSISTANT BANNER */}
      <section className="w-full">
        <div className="bg-surface-mint rounded-3xl p-6 md:p-8 shadow-neumorph relative overflow-hidden border border-border">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-primary text-on-primary flex items-center justify-center shadow-md shrink-0">
                <span className="material-symbols-outlined text-[26px]">smart_toy</span>
              </div>
              <div className="space-y-1 max-w-xl">
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold text-primary tracking-tight">Tanya AI Hair Assistant</h3>
                  <span className="material-symbols-outlined text-primary text-[18px]">auto_awesome</span>
                </div>
                <p className="text-sm text-text-secondary">
                  Bingung styling rambut bergelombang atau cari potongan low maintenance? Tanyakan langsung ke AI untuk saran pomade, wax, atau arahan guntingan ke barber langganan.
                </p>
              </div>
            </div>
            <PillButton 
              variant="primary" 
              size="md" 
              icon="chat"
              onClick={() => navigate('/chat')}
              className="shrink-0"
            >
              Konsultasi Sekarang
            </PillButton>
          </div>
        </div>
      </section>

      {/* SECTION 3: INSPIRASI GAYA RAMBUT POPULER */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-primary" />
              <span className="text-xs uppercase tracking-wider text-text-muted font-semibold">Koleksi Terkurasi</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
              Inspirasi Gaya Rambut Populer
            </h2>
            <p className="text-sm text-text-secondary max-w-xl">
              Gaya rambut tren saat ini yang telah dikurasi oleh para barber profesional dan disinkronkan dengan proporsi wajah modern.
            </p>
          </div>
          <PillButton 
            variant="ghost" 
            size="sm" 
            icon="arrow_forward"
            onClick={() => navigate('/styles')}
          >
            Jelajahi Semua Gaya di Katalog
          </PillButton>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {popularStyles.map((style) => (
            <HairstyleCard key={style.id} hairstyle={style} />
          ))}
        </div>
      </section>
    </div>
  );
}
