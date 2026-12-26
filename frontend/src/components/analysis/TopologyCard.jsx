import React from 'react';
import Badge from '../ui/Badge';
import PillButton from '../ui/PillButton';
import NeumorphicCard from '../ui/NeumorphicCard';

/**
 * TopologyCard: Komponen visualisasi hasil analisis topologi & geometri wajah
 * Mengadopsi styling Soft Mint Neumorphic dari Stitch hasil-analisis-rekomendasi.html
 * Memenuhi PRD: Netralisasi klaim akurasi ("Estimasi visual estetika, bukan diagnosa medis").
 */
export default function TopologyCard({ diagnostic, onRetake }) {
  const data = diagnostic || {
    faceShape: "Oval",
    ratioLengthWidth: "1 : 1.45",
    jawType: "Tirus Seimbang (122°)",
    hairType: "Lurus Bervolume",
    sampleImage: "https://lh3.googleusercontent.com/aida-public/AB6AXuBioZokHK3wdudDEHXF3Xe8XLKTJhQ-d8bMubptfAdK6w6H7cxmjN8MRGD-z4W1K_sIh7yjiJs2CnGdgJuKIY-9AoxSjv37lyz0-RnGvVSG-sUyVJ3ORbJ97AvWeXoMON9IH0LAI_PRVjICNpfC87tzq8HfQ1WFW1c_fJYOopGwW8Ft_3p2lP8Lh5Wzbu212i3EP8-9kEB4kLnLk_SA_i4vCmHdtTMZmGPkJEZshfA"
  };

  return (
    <NeumorphicCard className="p-6 md:p-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Image with facial landmarks overlay */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-surface-mint shadow-inner border border-border group">
            <img 
              src={data.sampleImage} 
              alt="Face Topology Scan" 
              className="w-full h-full object-cover"
            />
            {/* SVG Landmark Overlay Simulation */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-70" viewBox="0 0 100 125">
              <ellipse cx="50" cy="58" rx="28" ry="38" fill="none" stroke="#256b56" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="22" y1="52" x2="78" y2="52" stroke="#256b56" strokeWidth="0.8" strokeDasharray="2 2" />
              <line x1="28" y1="72" x2="72" y2="72" stroke="#256b56" strokeWidth="0.8" strokeDasharray="2 2" />
              <circle cx="36" cy="50" r="1.5" fill="#174739" />
              <circle cx="64" cy="50" r="1.5" fill="#174739" />
              <circle cx="50" cy="62" r="1.5" fill="#174739" />
              <circle cx="50" cy="80" r="1.5" fill="#174739" />
            </svg>
            <div className="absolute top-3 left-3 bg-surface/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-primary shadow-sm flex items-center gap-1.5 border border-border">
              <span className="material-symbols-outlined text-sm text-primary">view_in_ar</span>
              Mesh 68 Titik Kontur
            </div>
          </div>

            {/* Topology Confidence / Visual Indication */}
            <div className="rounded-xl p-4 bg-surface-mint/60 shadow-[inset_1px_2px_4px_rgba(40,65,54,0.03)] flex flex-col gap-2">
              <div className="flex items-center justify-between text-sm text-text-primary">
                <span className="flex items-center gap-1.5 font-medium">
                  <span className="material-symbols-outlined text-sm text-primary">tune</span>
                  Kesesuaian Bentuk Wajah
                </span>
                <span className="font-bold text-primary">
                  {data.confidence ? `${Math.round(data.confidence * 100)}%` : 'Sesuai Profil'}
                </span>
              </div>
              <div className="w-full bg-surface rounded-full h-2 overflow-hidden shadow-inner">
                <div 
                  className="bg-primary h-2 rounded-full transition-all duration-500" 
                  style={{ width: `${Math.round((data.confidence || 0.94) * 100)}%` }} 
                />
              </div>
              <p className="text-xs text-text-secondary flex items-center gap-1 mt-0.5">
                <span className="material-symbols-outlined text-xs text-text-muted">info</span>
                {data.confidenceLabel || 'Estimasi estetika visual, bukan diagnosa medis biometrik.'}
              </p>
            </div>
        </div>

        {/* Right Column: Geometry Details */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Badge variant="primary" size="lg">
                Bentuk Wajah: {data.faceShape}
              </Badge>
              <Badge variant="mint" size="lg">
                Proporsi Seimbang
              </Badge>
            </div>
            {onRetake && (
              <PillButton variant="ghost" size="sm" onClick={onRetake} icon="photo_camera">
                Analisis Foto Lain
              </PillButton>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-bold text-text-primary">
              Karakteristik & Detail Geometri
            </h2>
            <p className="text-text-secondary leading-relaxed">
              Garis rahang tirus halus, rasio panjang-ke-lebar sangat harmonis (~1.45:1), dahi sedikit lebih lebar dari dagu dengan tonjolan tulang pipi yang proporsional dan simetris.
            </p>
          </div>

          {/* Metric Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-surface shadow-neumorph-sm border border-border/50 flex flex-col gap-1">
              <span className="text-xs uppercase font-medium text-text-secondary">Rasio Vertikal</span>
              <span className="text-xl font-bold text-primary">{data.ratioLengthWidth || "1 : 1.45"}</span>
              <span className="text-xs text-text-muted">Proporsi ideal standar estetika</span>
            </div>
            <div className="p-4 rounded-2xl bg-surface shadow-neumorph-sm border border-border/50 flex flex-col gap-1">
              <span className="text-xs uppercase font-medium text-text-secondary">Sudut Rahang</span>
              <span className="text-xl font-bold text-primary">122°</span>
              <span className="text-xs text-text-muted">Tirus halus tanpa sudut tajam</span>
            </div>
            <div className="p-4 rounded-2xl bg-surface shadow-neumorph-sm border border-border/50 flex flex-col gap-1">
              <span className="text-xs uppercase font-medium text-text-secondary">Lebar Dahi vs Dagu</span>
              <span className="text-xl font-bold text-primary">Simetris</span>
              <span className="text-xs text-text-muted">Gradasi transisi seimbang</span>
            </div>
          </div>

          {/* Feature Highlights Note */}
          <div className="rounded-2xl p-4 bg-surface-mint/70 shadow-[inset_1px_2px_4px_rgba(40,65,54,0.04)] flex items-start gap-4 border border-border/40">
            <div className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-sm mt-0.5">
              <span className="material-symbols-outlined text-xl">auto_awesome</span>
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="font-semibold text-primary">
                Kelebihan Bentuk Wajah {data.faceShape}
              </h3>
              <p className="text-sm text-text-primary leading-relaxed">
                Bentuk {data.faceShape.toLowerCase()} adalah siluet paling fleksibel dalam penataan rambut. Hampir seluruh gaya rambut dapat diterapkan dengan baik. Kuncinya adalah mempertahankan volume atau tekstur alami di bagian atas tanpa membuat wajah terlihat terlalu memanjang.
              </p>
            </div>
          </div>
        </div>
      </div>
    </NeumorphicCard>
  );
}
