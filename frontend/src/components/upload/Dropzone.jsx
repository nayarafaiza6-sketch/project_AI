import React, { useRef, useState } from 'react';
import PillButton from '../ui/PillButton';

export default function Dropzone({
  onFileSelect,
  previewUrl,
  onClear,
  isAnalyzing = false,
  onStartAnalysis,
  errorMessage = null,
}) {
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* Hidden Inputs */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleInputChange}
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
      />
      <input
        type="file"
        ref={cameraInputRef}
        onChange={handleInputChange}
        accept="image/*"
        capture="user"
        className="hidden"
      />

      {/* Main Upload Box */}
      {!previewUrl ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-card-lg p-8 sm:p-12 text-center flex flex-col items-center justify-center transition-all duration-200 cursor-pointer ${
            isDragOver
              ? 'border-primary bg-surface-mint/40 scale-[1.01]'
              : 'border-primary/40 bg-surface hover:bg-surface-raised hover:border-primary/70 shadow-neumorphic-flat'
          }`}
          onClick={() => fileInputRef.current?.click()}
        >
          {/* Circular Camera Icon Container */}
          <div className="w-16 h-16 rounded-full bg-surface-mint flex items-center justify-center text-primary-container shadow-md mb-4 group-hover:scale-105 transition-transform">
            <span className="material-symbols-outlined text-[32px]">photo_camera</span>
          </div>

          <h3 className="font-heading font-semibold text-lg text-text-primary mb-1">
            Unggah Foto Selfie Tampak Depan
          </h3>
          <p className="text-sm text-text-secondary max-w-sm mb-6 leading-relaxed">
            Tarik & lepas file foto Anda di sini, atau pilih melalui tombol di bawah.
          </p>

          {/* Action Buttons: Gallery & Camera */}
          <div className="flex flex-wrap items-center justify-center gap-3" onClick={(e) => e.stopPropagation()}>
            <PillButton
              variant="primary"
              size="sm"
              icon="photo_library"
              onClick={() => fileInputRef.current?.click()}
            >
              Pilih dari Galeri
            </PillButton>
            <PillButton
              variant="secondary"
              size="sm"
              icon="photo_camera"
              onClick={() => cameraInputRef.current?.click()}
            >
              Gunakan Kamera
            </PillButton>
          </div>

          <div className="mt-6 text-xs text-text-muted flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[15px]">info</span>
            <span>Mendukung JPEG, PNG, WebP hingga maksimal 10 MB.</span>
          </div>
        </div>
      ) : (
        /* Preview Card */
        <div className="bg-surface rounded-card-lg p-6 shadow-neumorphic-flat border border-border/60 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-success text-[20px]">check_circle</span>
              <span className="font-heading font-medium text-sm text-text-primary">Foto Terpilih</span>
            </div>
            <button
              type="button"
              onClick={onClear}
              className="text-xs text-danger hover:underline flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[15px]">delete</span>
              <span>Ganti Foto</span>
            </button>
          </div>

          <div className="relative aspect-[4/5] max-w-xs mx-auto rounded-card overflow-hidden bg-surface-container shadow-inner">
            <img src={previewUrl} alt="Preview Selfie" className="w-full h-full object-cover" />
            {isAnalyzing && (
              <div className="absolute inset-0 bg-primary/80 backdrop-blur-xs flex flex-col items-center justify-center text-on-primary space-y-2 p-4 text-center">
                <div className="w-10 h-10 border-3 border-white border-t-transparent rounded-full animate-spin" />
                <span className="font-heading font-medium text-sm">Memindai Topologi Wajah...</span>
                <span className="text-xs text-surface-mint">Model Vision v1.0</span>
              </div>
            )}
          </div>

          {!isAnalyzing && (
            <div className="pt-2 flex justify-center">
              <PillButton
                variant="primary"
                size="md"
                icon="bolt"
                iconPosition="right"
                onClick={onStartAnalysis}
                className="w-full sm:w-auto"
              >
                Mulai Analisis Bentuk Wajah
              </PillButton>
            </div>
          )}
        </div>
      )}

      {/* Error Alert */}
      {errorMessage && (
        <div className="p-4 rounded-card bg-error-container/40 border border-error/30 text-error text-xs flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px]">error</span>
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
}
