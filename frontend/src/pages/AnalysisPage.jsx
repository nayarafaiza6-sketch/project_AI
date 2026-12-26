import React from 'react';
import { useNavigate } from 'react-router-dom';
import Dropzone from '../components/upload/Dropzone';
import CameraGuide from '../components/upload/CameraGuide';
import PillButton from '../components/ui/PillButton';
import Badge from '../components/ui/Badge';
import NeumorphicCard from '../components/ui/NeumorphicCard';
import Accordion from '../components/ui/Accordion';
import { MOCK_FAQS } from '../assets/data/mockData';
import { useFaceAnalysis } from '../hooks/useFaceAnalysis';

export default function AnalysisPage() {
  const navigate = useNavigate();
  const { 
    selectedFile,
    previewUrl,
    isAnalyzing, 
    progress, 
    validationError,
    handleFileSelect,
    clearSelection,
    startAnalysis 
  } = useFaceAnalysis();

  const handleStart = async () => {
    const success = await startAnalysis();
    if (success) {
      navigate('/result');
    }
  };

  return (
    <div className="flex flex-col gap-10 py-4 max-w-5xl mx-auto">
      {/* Header */}
      <div className="text-center flex flex-col items-center gap-2 max-w-2xl mx-auto">
        <Badge variant="mint">
          Computer Vision v1.0
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
          Analisis Bentuk Wajah & Karakteristik
        </h1>
        <p className="text-text-secondary text-sm sm:text-base">
          Unggah foto selfie tampak depan Anda. Sistem AI akan mengekstraksi 68 titik kontur untuk menentukan bentuk wajah dan rekomendasi gaya rambut paling presisi.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Dropzone & File Preview */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <NeumorphicCard className="p-6">
            <Dropzone 
              onFileSelect={handleFileSelect} 
              previewUrl={null} 
            />

            {/* Validation Error Message */}
            {validationError && (
              <div 
                id="validation-error-alert"
                className="mt-4 p-3.5 rounded-2xl bg-red-50 text-red-700 text-xs flex items-center gap-2 border border-red-200 shadow-sm"
              >
                <span className="material-symbols-outlined text-sm">error</span>
                <span className="font-medium">{validationError}</span>
              </div>
            )}

            {/* Selected File / Demo Photo Card */}
            {previewUrl && (
              <div id="preview-photo-card" className="mt-6 bg-surface-mint/30 rounded-2xl p-4 border border-border">
                <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-14 h-14 rounded-xl overflow-hidden shadow-sm shrink-0 bg-surface-mint border border-border">
                      <img 
                        src={previewUrl} 
                        alt="Preview Selfie" 
                        className="w-full h-full object-cover" 
                      />
                      <span className="absolute bottom-1 right-1 text-on-primary material-symbols-outlined text-xs bg-black/40 rounded-full p-0.5">
                        center_focus_strong
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-text-primary truncate">
                        {selectedFile ? selectedFile.name : "sample_selfie_frontal.jpg"}
                      </p>
                      <p className="text-xs text-text-muted">
                        {selectedFile ? `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB` : "1.8 MB • Frontal Studio Demo"}
                      </p>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-mint text-primary text-xs font-semibold border border-primary/20">
                    <span className="material-symbols-outlined text-sm">check_circle</span>
                    <span>Wajah Terdeteksi Valid ✓</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border/50 text-xs">
                  <div className="flex items-center gap-2 text-text-secondary">
                    <span>Pencahayaan: <strong className="text-primary font-semibold">Optimal</strong></span>
                    <span>•</span>
                    <span>Orientasi: <strong className="text-primary font-semibold">Tegak (0°)</strong></span>
                  </div>
                  <button 
                    id="btn-reset-photo"
                    onClick={clearSelection}
                    className="text-red-600 hover:underline font-medium cursor-pointer"
                  >
                    Ganti / Hapus Foto
                  </button>
                </div>
              </div>
            )}

            {/* Analysis Progress Bar */}
            {isAnalyzing && (
              <div id="analysis-progress-container" className="mt-6 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-text-primary font-medium flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-sm text-primary animate-spin">sync</span>
                    <span>Mendeteksi proporsi wajah dan garis rahang...</span>
                  </span>
                  <span className="text-primary font-bold">{progress}%</span>
                </div>
                <div className="w-full h-3 rounded-full bg-surface-mint p-0.5 overflow-hidden shadow-inner">
                  <div 
                    className="h-full bg-primary rounded-full transition-all duration-300" 
                    style={{ width: `${progress}%` }} 
                  />
                </div>
                <p className="text-xs text-text-muted flex items-center justify-between pt-1">
                  <span>Landmark: 68 titik kontur terpasang</span>
                  <span className="font-mono text-primary">focal_ratio: 1.45 • jaw_arc: 122°</span>
                </p>
              </div>
            )}

            {/* Start Button */}
            <div className="mt-6">
              <PillButton 
                id="btn-start-analysis"
                variant="primary" 
                size="lg" 
                className="w-full justify-center"
                onClick={handleStart}
                disabled={isAnalyzing || !previewUrl}
                icon={isAnalyzing ? "hourglass_empty" : "insights"}
              >
                {isAnalyzing ? "Memproses Analisis Wajah..." : "Mulai Analisis Bentuk Wajah"}
              </PillButton>
            </div>
          </NeumorphicCard>

          {/* Pipeline Stage Indicators */}
          <NeumorphicCard className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-text-primary">Alur Pemrosesan AI</h3>
              <Badge variant="mint" size="sm">
                4 Tahap Presisi
              </Badge>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="bg-surface-mint/40 p-3 rounded-xl border border-border/50 flex flex-col items-center gap-1">
                <span className="material-symbols-outlined text-primary text-base">verified</span>
                <span className="text-xs font-bold text-text-primary">1. Validasi</span>
                <span className="text-[10px] text-text-muted">Format & Rasio</span>
              </div>
              <div className="bg-surface-mint/40 p-3 rounded-xl border border-border/50 flex flex-col items-center gap-1">
                <span className="material-symbols-outlined text-primary text-base">center_focus_weak</span>
                <span className="text-xs font-bold text-text-primary">2. Bounding</span>
                <span className="text-[10px] text-text-muted">Kunci Wajah</span>
              </div>
              <div className="bg-surface-mint/40 p-3 rounded-xl border border-border/50 flex flex-col items-center gap-1">
                <span className="material-symbols-outlined text-primary text-base">view_in_ar</span>
                <span className="text-xs font-bold text-text-primary">3. Landmarks</span>
                <span className="text-[10px] text-text-muted">68 Titik Kontur</span>
              </div>
              <div className="bg-surface-mint/40 p-3 rounded-xl border border-border/50 flex flex-col items-center gap-1">
                <span className="material-symbols-outlined text-primary text-base">auto_fix_high</span>
                <span className="text-xs font-bold text-text-primary">4. Rekomendasi</span>
                <span className="text-[10px] text-text-muted">Katalog Gaya</span>
              </div>
            </div>
          </NeumorphicCard>
        </div>

        {/* Right Column: Camera & Photography Guidelines */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <CameraGuide />

          <NeumorphicCard className="p-5 flex items-start gap-3">
            <span className="material-symbols-outlined text-primary text-xl mt-0.5">lock</span>
            <div className="flex flex-col gap-1">
              <h4 className="text-sm font-bold text-text-primary">Jaminan Privasi Foto</h4>
              <p className="text-xs text-text-secondary leading-relaxed">
                Foto Anda diproses langsung untuk inferensi deteksi bentuk wajah. Kami tidak membagikan foto Anda ke pihak ketiga dan Anda dapat menghapus data kapan saja.
              </p>
            </div>
          </NeumorphicCard>
        </div>
      </div>

      {/* FAQ & Bantuan Deteksi */}
      <section className="mt-8 flex flex-col gap-6 pt-10 border-t border-border/60">
        <div className="text-center max-w-xl mx-auto flex flex-col gap-2">
          <Badge variant="mint" className="self-center">FAQ Deteksi</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
            Pertanyaan Umum Seputar Deteksi Wajah
          </h2>
          <p className="text-xs sm:text-sm text-text-secondary">
            Pelajari lebih lanjut mengenai kriteria foto selfie, akurasi deteksi AI, dan keamanan privasi Anda.
          </p>
        </div>
        <NeumorphicCard className="p-6">
          <Accordion items={MOCK_FAQS} />
        </NeumorphicCard>
      </section>
    </div>
  );
}
