import { useState } from 'react';
import { uploadAndAnalyzeFace } from '../services/analysisService';

function fileToDataUrl(file) {
  return new Promise((resolve) => {
    if (!file) return resolve(null);
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result || null);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

export function useFaceAnalysis() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(
    "https://lh3.googleusercontent.com/aida-public/AB6AXuCziJRDpso215tTIp2l3JdsCDIgnuEQsCQ6bszGXueKvLKNqPnD3hVTcUZjohmafE5q06I0AAcgmHRnTezd3q0XSPGbBbHfif9frAhcnOuAlqdplkkwDL0FlXB0DwKEBOKFts1oqaGzo__83mRBEMONitPNzJH6TR5_CW-5UVp_TD3hbdAy2bHGA-co_eIWcAGqu6SQ9v3y-fYOi0plzu0hETWA18hQ2Cm-xRZKiDE"
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [validationError, setValidationError] = useState(null);

  const handleFileSelect = (file) => {
    setValidationError(null);
    if (!file) {
      setValidationError('File tidak boleh kosong.');
      return false;
    }

    // Validasi tipe format file
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setValidationError('Format file tidak didukung. Harap unggah foto berekstensi JPEG, PNG, atau WebP.');
      return false;
    }

    // Validasi ukuran file (maksimal 5MB, selaras dengan backend)
    if (file.size > 5 * 1024 * 1024) {
      setValidationError('Ukuran foto terlalu besar. Maksimal ukuran file adalah 5 MB.');
      return false;
    }

    // Validasi file kosong (0 bytes)
    if (file.size === 0) {
      setValidationError('File foto kosong (0 bytes). Harap pilih file foto yang valid.');
      return false;
    }

    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return true;
  };

  const clearSelection = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setValidationError(null);
    setAnalysisResult(null);
    setProgress(0);
  };

  const startAnalysis = async () => {
    if (!previewUrl && !selectedFile) {
      setValidationError('Harap pilih foto terlebih dahulu sebelum memulai analisis.');
      return false;
    }

    setIsAnalyzing(true);
    setValidationError(null);
    setProgress(15);

    try {
      // Step-by-step progress simulation for realistic feedback
      await new Promise((r) => setTimeout(r, 200));
      setProgress(40);
      await new Promise((r) => setTimeout(r, 250));
      setProgress(75);
      await new Promise((r) => setTimeout(r, 300));
      setProgress(100);

      const res = await uploadAndAnalyzeFace(selectedFile);
      setAnalysisResult(res);
      // Simpan hasil secara persisten (base64 image + result) agar tidak hilang saat refresh atau buka Ringkasan Cetak
      if (res) {
        const persistentPreview = (await fileToDataUrl(selectedFile)) || previewUrl;
        const payload = JSON.stringify({
          result: res,
          previewUrl: persistentPreview,
          savedAt: Date.now(),
        });
        localStorage.setItem('hairai_last_analysis', payload);
        sessionStorage.setItem('hairai_last_analysis', payload);
      }
      return true;
    } catch (err) {
      const errorMsg = err?.data?.message || err?.message || 'Terjadi kesalahan saat memproses foto. Silakan coba lagi.';
      setValidationError(errorMsg);
      return false;
    } finally {
      setIsAnalyzing(false);
    }
  };

  return {
    selectedFile,
    previewUrl,
    isAnalyzing,
    progress,
    analysisResult,
    validationError,
    setValidationError,
    handleFileSelect,
    clearSelection,
    startAnalysis
  };
}
