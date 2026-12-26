import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PillButton from '../components/ui/PillButton';
import Badge from '../components/ui/Badge';
import NeumorphicCard from '../components/ui/NeumorphicCard';
import { MOCK_DIAGNOSTIC_RESULT } from '../assets/data/mockData';

export default function ResultPage() {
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
          const dataObj = parsed.result.data || parsed.result;
          setAnalysisData(dataObj);
        }
        if (parsed.previewUrl) {
          setUserPreview(parsed.previewUrl);
        }
      } catch (e) {
        console.error('Failed to parse saved analysis data', e);
      }
    }
  }, []);

  const diagnostic = analysisData ? {
    faceShape: analysisData.predicted_shape || 'Oval',
    confidence: analysisData.confidence,
    confidenceLabel: analysisData.confidence_label,
    sampleImage: userPreview || analysisData.image_url || MOCK_DIAGNOSTIC_RESULT.sampleImage,
    ollamaSummary: analysisData.ollama_summary || null,
  } : {
    faceShape: MOCK_DIAGNOSTIC_RESULT.faceShape,
    confidence: 0.94,
    confidenceLabel: 'Estimasi estetika visual, bukan diagnosa medis biometrik.',
    sampleImage: MOCK_DIAGNOSTIC_RESULT.sampleImage,
    ollamaSummary: null,
  };

  const summaryText =
    diagnostic.ollamaSummary ||
    `Bentuk wajah Anda terdeteksi ${diagnostic.faceShape}. Anda dapat melanjutkan konsultasi di AI Assistant untuk mendapatkan rekomendasi potongan rambut beserta contoh gambarnya.`;

  return (
    <div className="flex flex-col gap-6 py-6 max-w-4xl mx-auto">
      <NeumorphicCard className="p-6 sm:p-8 border border-border/60">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          {/* Foto Wajah yang Dianalisis */}
          <div className="relative w-28 h-36 sm:w-36 sm:h-44 rounded-2xl overflow-hidden bg-surface-mint shrink-0 border border-border shadow-sm">
            <img
              src={diagnostic.sampleImage}
              alt="Foto Analisis Wajah"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Hasil Deteksi Bentuk Wajah + Jawaban Teks Ollama */}
          <div className="flex-1 min-w-0 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary" size="md">
                Bentuk Wajah: {diagnostic.faceShape}
              </Badge>
              {diagnostic.confidence && (
                <Badge variant="mint" size="sm">
                  Keyakinan {Math.round(diagnostic.confidence * 100)}%
                </Badge>
              )}
              <span className="text-xs text-text-muted">
                Estimasi visual estetika, bukan diagnosa medis
              </span>
            </div>

            <div className="rounded-2xl bg-surface-mint/50 border border-border/50 p-4 flex items-start gap-3">
              <span className="material-symbols-outlined text-primary text-[20px] mt-0.5 shrink-0">
                smart_toy
              </span>
              <p className="text-sm sm:text-base text-text-primary leading-relaxed">
                {summaryText}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <PillButton
                variant="primary"
                size="sm"
                icon="forum"
                onClick={() => navigate('/chat')}
              >
                Tanya Chatbot
              </PillButton>
              <PillButton
                variant="outline"
                size="sm"
                icon="photo_camera"
                onClick={() => navigate('/deteksi')}
              >
                Pindai Ulang
              </PillButton>
              <PillButton
                variant="ghost"
                size="sm"
                icon="print"
                onClick={() => navigate('/chat/summary')}
              >
                Ringkasan Cetak
              </PillButton>
            </div>
          </div>
        </div>
      </NeumorphicCard>
    </div>
  );
}
