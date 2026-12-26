import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PillButton from '../components/ui/PillButton';
import Badge from '../components/ui/Badge';
import BarberCard from '../components/hairstyle/BarberCard';
import { resolveMediaUrl } from '../services/api';
import { MOCK_HAIRSTYLES, MOCK_DIAGNOSTIC_RESULT } from '../assets/data/mockData';

export default function ChatSummaryPage() {
  const navigate = useNavigate();
  const [analysisData, setAnalysisData] = useState(null);
  const [userPreview, setUserPreview] = useState(null);

  useEffect(() => {
    const saved =
      localStorage.getItem('hairai_last_analysis') ||
      sessionStorage.getItem('hairai_last_analysis');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.result) {
          setAnalysisData(parsed.result.data || parsed.result);
        }
        if (parsed.previewUrl) {
          setUserPreview(parsed.previewUrl);
        }
      } catch (e) {
        console.error('Failed to parse saved analysis for summary', e);
      }
    }
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const faceShape = analysisData?.predicted_shape || MOCK_DIAGNOSTIC_RESULT.faceShape;
  const confidence = analysisData?.confidence;
  const photoSrc = userPreview || analysisData?.image_url || null;
  const ollamaSummary = analysisData?.ollama_summary;

  // Normalize recommendations from face analysis result (fallback to mock only if no analysis exists)
  const apiRecs = Array.isArray(analysisData?.recommendations)
    ? analysisData.recommendations.filter((r) => !r.is_fallback)
    : [];

  const displayStyles = (apiRecs.length > 0 ? apiRecs : MOCK_HAIRSTYLES.slice(0, 2))
    .slice(0, 2)
    .map((item) => ({
      ...item,
      image: resolveMediaUrl(item.image_url || item.image),
      lengthRange: item.length_range || item.lengthRange || 'Sesuai proporsi',
      maintenanceLevel: item.maintenance_level || item.maintenanceLevel || 'Mudah - Sedang',
      clipperSpecs:
        item.clipper_specs ||
        item.clipperSpecs ||
        `Sesuaikan taper samping untuk menyeimbangkan bentuk wajah ${faceShape}`,
      stylingProducts:
        item.styling_products ||
        item.stylingProducts ||
        'Matte Clay / Sea Salt Spray / Hair Tonic ringan',
      suitabilityReason:
        item.reason ||
        item.suitability_reason ||
        item.suitabilityReason ||
        item.description ||
        `Cocok untuk proporsi bentuk wajah ${faceShape}.`,
    }));

  const primaryStyleName = displayStyles[0]?.name || 'gaya pilihan';

  return (
    <div className="flex flex-col gap-8 py-4 max-w-4xl mx-auto print:p-0">
      {/* Action Header - Hidden during actual print */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          {analysisData && (
            <PillButton
              variant="outline"
              size="sm"
              icon="arrow_back"
              onClick={() => navigate('/result')}
            >
              Kembali ke Hasil Deteksi
            </PillButton>
          )}
          <PillButton
            variant="ghost"
            size="sm"
            icon="forum"
            onClick={() => navigate('/chat')}
          >
            Kembali ke Chat
          </PillButton>
        </div>

        <PillButton
          variant="primary"
          size="md"
          icon="print"
          onClick={handlePrint}
        >
          Cetak Panduan Barber
        </PillButton>
      </div>

      {/* Printable Sheet Container */}
      <div className="bg-surface border border-border rounded-3xl p-6 sm:p-10 shadow-neumorph print:border-none print:shadow-none print:p-0 flex flex-col gap-8">
        {/* Document Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-border">
          <div className="flex items-center gap-3.5">
            {photoSrc ? (
              <img
                src={photoSrc}
                alt="Foto Wajah Teranalisis"
                className="w-14 h-16 rounded-2xl object-cover border border-border shadow-sm"
              />
            ) : (
              <div className="w-10 h-10 rounded-2xl bg-primary text-on-primary flex items-center justify-center font-bold text-lg shadow-sm">
                H
              </div>
            )}
            <div>
              <div className="text-xl font-extrabold text-text-primary tracking-tight">HairAI</div>
              <div className="text-xs text-text-secondary">Barbershop Consultation Sheet</div>
            </div>
          </div>

          <div className="text-right space-y-1">
            <div className="text-sm font-bold text-primary">
              Bentuk Wajah: {faceShape}
            </div>
            {confidence && (
              <div className="text-xs text-text-muted">
                Tingkat Keyakinan Visual: {Math.round(confidence * 100)}%
              </div>
            )}
          </div>
        </div>

        {/* Executive Summary Rationale (terhubung dengan hasil deteksi + jawaban Ollama) */}
        <div className="rounded-2xl p-5 bg-surface-mint/60 border border-border flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Badge variant="mint" size="sm">Catatan Konsultasi AI</Badge>
            <span className="text-xs font-semibold text-text-primary">
              Bentuk Wajah {faceShape}
            </span>
          </div>
          <p className="text-sm text-text-primary leading-relaxed">
            {ollamaSummary ||
              `Berdasarkan analisis bentuk wajah ${faceShape}, potongan rambut diarahkan untuk menjaga keseimbangan proporsi dahi, tulang pipi, dan garis rahang.`}
          </p>
        </div>

        {/* Selected Hairstyle Detailed Specs */}
        <div className="flex flex-col gap-6">
          <h2 className="text-lg font-bold text-text-primary flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">content_cut</span>
            Instruksi Teknis Pemotongan (Barber Guide)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {displayStyles.map((style, idx) => (
              <BarberCard key={style.slug || idx} hairstyle={style} />
            ))}
          </div>
        </div>

        {/* Barber Communication Tips */}
        <div className="rounded-2xl p-5 bg-surface border border-border/70 flex flex-col gap-3">
          <h3 className="text-sm font-bold text-text-primary flex items-center gap-1.5">
            <span className="material-symbols-outlined text-sm text-primary">chat</span>
            Kalimat Efektif yang Bisa Anda Ucapkan ke Barber:
          </h3>
          <ul className="text-xs text-text-secondary space-y-2 list-disc list-inside">
            <li>
              <em>
                "Saya ingin potongan <strong>{primaryStyleName}</strong> yang disesuaikan untuk bentuk wajah <strong>{faceShape}</strong>."
              </em>
            </li>
            <li>
              <em>
                "Tolong sisakan panjang bagian atas agar masih bisa ditata natural, dan buat gradasi samping yang rapi."
              </em>
            </li>
            <li>
              <em>
                "Bagian tengkuk leher minta dibuat taper natural agar tumbuhnya tetap rapi setelah 2 minggu."
              </em>
            </li>
          </ul>
        </div>

        {/* Footer Notes */}
        <div className="pt-4 border-t border-border flex items-center justify-between text-xs text-text-muted">
          <span>HairAI • AI-Powered Haircut Consultation</span>
          <span>Dicetak untuk referensi potong rambut pribadi</span>
        </div>
      </div>
    </div>
  );
}
