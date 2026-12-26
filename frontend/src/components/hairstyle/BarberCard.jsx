import React from 'react';
import NeumorphicCard from '../ui/NeumorphicCard';
import PillButton from '../ui/PillButton';

export default function BarberCard({ hairstyle, onPrint }) {
  if (!hairstyle) return null;

  const handlePrint = () => {
    if (onPrint) {
      onPrint();
    } else {
      window.print();
    }
  };

  return (
    <NeumorphicCard elevation="flat" className="p-6 md:p-8 space-y-6 border border-primary/20 bg-surface">
      {/* Header Cheatsheet */}
      <div className="flex items-center justify-between pb-4 border-b border-border/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-surface-mint flex items-center justify-center text-primary shadow-sm">
            <span className="material-symbols-outlined text-[22px]">content_cut</span>
          </div>
          <div>
            <span className="text-[11px] font-semibold text-primary uppercase tracking-wider">Panduan Teknis Barber</span>
            <h3 className="font-heading font-bold text-lg text-text-primary leading-tight">{hairstyle.name}</h3>
          </div>
        </div>
        <div className="print:hidden">
          <PillButton variant="secondary" size="sm" icon="print" onClick={handlePrint}>
            Cetak Panduan
          </PillButton>
        </div>
      </div>

      {/* Specifications Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="p-3.5 rounded-2xl bg-surface-container-low border border-border/30 space-y-1">
          <span className="text-text-muted font-medium block">Spesifikasi Clipper / Samping:</span>
          <span className="text-text-primary font-semibold block text-sm">
            {hairstyle.clipperSpecs || 'Mid Fade No. 1.5 - 2, Transisi Halus'}
          </span>
        </div>
        <div className="p-3.5 rounded-2xl bg-surface-container-low border border-border/30 space-y-1">
          <span className="text-text-muted font-medium block">Panjang Bagian Atas:</span>
          <span className="text-text-primary font-semibold block text-sm">
            {hairstyle.lengthRange || '3 - 5 cm (Point Cutting Texturizing)'}
          </span>
        </div>
        <div className="p-3.5 rounded-2xl bg-surface-container-low border border-border/30 space-y-1">
          <span className="text-text-muted font-medium block">Rekomendasi Produk Styling:</span>
          <span className="text-text-primary font-semibold block text-sm">
            {hairstyle.stylingProducts || 'Matte Clay / Sea Salt Spray'}
          </span>
        </div>
        <div className="p-3.5 rounded-2xl bg-surface-container-low border border-border/30 space-y-1">
          <span className="text-text-muted font-medium block">Tipe Tengkuk:</span>
          <span className="text-text-primary font-semibold block text-sm">
            Natural Taper (Clean Blended)
          </span>
        </div>
      </div>

      {/* Instructions for Barber */}
      <div className="p-4 rounded-2xl bg-surface-mint/50 border border-primary/20 space-y-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-primary">
          <span className="material-symbols-outlined text-[16px]">info</span>
          <span>Catatan untuk Barber Langganan Anda:</span>
        </div>
        <p className="text-xs text-text-secondary leading-relaxed">
          Tunjukkan instruksi ini kepada barber Anda. Potongan ini dirancang khusus untuk mempertahankan proporsi seimbang tanpa membuat kening tampak terlalu sempit atau rahang tampak terlalu lebar.
        </p>
      </div>
    </NeumorphicCard>
  );
}
