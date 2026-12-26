import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MultiAngleView from '../components/hairstyle/MultiAngleView';
import BarberCard from '../components/hairstyle/BarberCard';
import PillButton from '../components/ui/PillButton';
import Badge from '../components/ui/Badge';
import NeumorphicCard from '../components/ui/NeumorphicCard';
import { getHairstyleBySlug } from '../services/hairstyleService';
import { resolveMediaUrl } from '../services/api';
import { MOCK_HAIRSTYLES } from '../assets/data/mockData';

export default function StyleDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [hairstyle, setHairstyle] = useState(() => {
    return MOCK_HAIRSTYLES.find((h) => h.slug === slug) || null;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    getHairstyleBySlug(slug)
      .then((data) => {
        if (data) {
          // Normalize API fields with mock structure
          const normalized = {
            ...data,
            id: data.id || data.slug,
            name: data.name,
            slug: data.slug,
            category: data.length_category || data.category || 'Sedang',
            genderCategory: data.category === 'female' ? 'Wanita' : 'Pria',
            lengthRange: data.length_range || data.lengthRange || 'Standar',
            maintenanceLevel: data.maintenance_level || data.maintenanceLevel || 'Sedang',
            faceShapeCompatibility: data.face_shapes || data.faceShapeCompatibility || ['Oval'],
            rating: data.rating || 4.8,
            description: data.description,
            image: resolveMediaUrl(data.image_url || data.image) || 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=600&q=80',
            clipperSpecs: data.clipper_specs || data.clipperSpecs,
            stylingProducts: data.styling_products || data.stylingProducts,
            suitabilityReason: data.suitability_reason || data.suitabilityReason,
            galleryAngles: data.gallery_angles || data.galleryAngles || []
          };
          setHairstyle(normalized);
        }
      })
      .catch((err) => {
        console.warn('Could not fetch hairstyle from API, falling back to local item:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [slug]);

  // If slug is invalid, show graceful fallback UI
  if (!hairstyle) {
    return (
      <div className="py-12 max-w-xl mx-auto text-center flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-surface-mint flex items-center justify-center text-primary text-3xl">
          <span className="material-symbols-outlined">content_cut</span>
        </div>
        <h1 className="text-2xl font-bold text-text-primary">Gaya Rambut Tidak Ditemukan</h1>
        <p className="text-sm text-text-secondary leading-relaxed">
          Gaya rambut dengan kode slug <code className="px-2 py-0.5 rounded bg-surface-mint text-primary font-mono text-xs font-bold">{slug}</code> tidak tersedia dalam katalog kami saat ini.
        </p>
        <PillButton 
          variant="primary" 
          size="md" 
          icon="arrow_back"
          onClick={() => navigate(-1)}
        >
          Kembali
        </PillButton>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 py-4 max-w-5xl mx-auto">
      {/* Back Button & Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <PillButton 
          variant="ghost" 
          size="sm" 
          icon="arrow_back"
          onClick={() => navigate(-1)}
        >
          Kembali
        </PillButton>

        <div className="flex items-center gap-2">
          <PillButton 
            variant="outline" 
            size="sm" 
            icon="print"
            onClick={() => navigate('/chat/summary')}
          >
            Cetak Panduan Barber
          </PillButton>
          <PillButton 
            variant="primary" 
            size="sm" 
            icon="forum"
            onClick={() => navigate('/chat')}
          >
            Konsultasi Gaya Ini
          </PillButton>
        </div>
      </div>

      {/* Main Title & Badges */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="mint">{hairstyle.category}</Badge>
          <Badge variant="neutral">Perawatan: {hairstyle.maintenanceLevel}</Badge>
          {hairstyle.rating && (
            <span className="text-xs font-bold text-amber-600 flex items-center gap-1">
              ★ {hairstyle.rating}
            </span>
          )}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
          {hairstyle.name}
        </h1>
        {hairstyle.subtitle && (
          <p className="text-base text-primary font-medium">{hairstyle.subtitle}</p>
        )}
        <p className="text-text-secondary text-sm sm:text-base leading-relaxed max-w-2xl mt-1">
          {hairstyle.description}
        </p>
      </div>

      {/* Multi Angle Visual Gallery */}
      <NeumorphicCard className="p-6">
        <h2 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined text-primary">view_in_ar</span>
          Galeri Tampilan Multi-Sudut
        </h2>
        <MultiAngleView 
          mainImage={hairstyle.image} 
          galleryAngles={hairstyle.galleryAngles} 
        />
      </NeumorphicCard>

      {/* Barber Technical Specifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 flex flex-col gap-6">
          <BarberCard hairstyle={hairstyle} />

          {/* Styling & Care Guide */}
          <NeumorphicCard className="p-6 flex flex-col gap-4">
            <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">clean_hands</span>
              Panduan Perawatan & Penataan Harian
            </h3>
            <div className="space-y-3 text-sm text-text-secondary">
              <div className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-surface-mint text-primary flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</span>
                <div>
                  <strong className="text-text-primary">Produk Rekomendasi:</strong> Gunakan {hairstyle.stylingProducts || "Matte Clay atau Sea Salt Spray"} untuk hasil tekstur natural tanpa kilap berlebih.
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-surface-mint text-primary flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</span>
                <div>
                  <strong className="text-text-primary">Waktu Styling:</strong> Sekitar 2-3 menit saat rambut setengah kering sehabis keramas.
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-surface-mint text-primary flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</span>
                <div>
                  <strong className="text-text-primary">Jadwal Rapikan:</strong> Kunjungi barber setiap 2 hingga 3 minggu sekali untuk menjaga ketajaman garis fade samping dan tengkuk.
                </div>
              </div>
            </div>
          </NeumorphicCard>
        </div>

        {/* Compatibility & Harmonization Info */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <NeumorphicCard className="p-6 flex flex-col gap-4">
            <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">face</span>
              Kesesuaian Bentuk Wajah
            </h3>
            <p className="text-sm text-text-secondary leading-relaxed">
              {hairstyle.suitabilityReason || "Potongan ini memberikan keseimbangan visual yang sangat baik untuk fitur wajah terstruktur."}
            </p>

            <div className="pt-2">
              <span className="text-xs uppercase font-semibold text-text-muted block mb-2">
                Paling Cocok Untuk:
              </span>
              <div className="flex flex-wrap gap-2">
                {hairstyle.faceShapeCompatibility?.map((shape, idx) => (
                  <Badge key={idx} variant="primary" size="md">
                    {shape}
                  </Badge>
                ))}
              </div>
            </div>
          </NeumorphicCard>

          {/* Quick Consultation CTA Card */}
          <div className="rounded-3xl bg-surface-mint p-6 border border-border flex flex-col gap-3 shadow-neumorph">
            <h4 className="font-bold text-text-primary">Ingin Menanyakan Gaya Ini?</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              Tanyakan pada AI Assistant bagaimana potongan ini dapat disesuaikan dengan jenis rambut Anda (lurus, bergelombang, atau ikal).
            </p>
            <PillButton 
              variant="primary" 
              size="sm" 
              icon="forum"
              onClick={() => navigate('/chat')}
              className="mt-1"
            >
              Tanya Asisten AI Sekarang
            </PillButton>
          </div>
        </div>
      </div>
    </div>
  );
}
