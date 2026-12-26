import React from 'react';
import HairstyleCard from '../hairstyle/HairstyleCard';
import PillButton from '../ui/PillButton';
import { useNavigate } from 'react-router-dom';

/**
 * TopPicksGrid: Menampilkan kartu rekomendasi gaya rambut teratas hasil analisis
 */
export default function TopPicksGrid({ hairstyles = [], onConsultAi }) {
  const navigate = useNavigate();

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-text-primary">
            Rekomendasi Gaya Rambut Terpilih
          </h2>
          <p className="text-sm text-text-secondary">
            Diselaraskan dengan kontur rahang, garis dahi, dan proporsi wajah Anda.
          </p>
        </div>
        <PillButton 
          variant="outline" 
          size="sm" 
          icon="tune"
          onClick={() => navigate('/styles')}
        >
          Lihat Semua di Katalog
        </PillButton>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {hairstyles.map((style, idx) => (
          <HairstyleCard 
            key={style.id || idx} 
            hairstyle={style} 
            matchScore={idx === 0 ? "Kecocokan Utama" : "Pilihan Alternatif"}
          />
        ))}
      </div>
    </section>
  );
}
