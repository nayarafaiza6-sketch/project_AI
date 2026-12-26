import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { resolveMediaUrl } from '../../services/api';

export default function AssistantMessage({ message, attachedHairstyle }) {
  const [copied, setCopied] = useState(false);
  const [previewStyle, setPreviewStyle] = useState(null);

  useEffect(() => {
    if (!previewStyle) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setPreviewStyle(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewStyle]);

  const handleCopy = () => {
    if (message?.text) {
      navigator.clipboard.writeText(message.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Format simple markdown: **bold**, - list items, and line breaks
  const formatText = (text) => {
    if (!text) return null;

    const lines = text.split('\n');
    return lines.map((line, lIdx) => {
      // Check for bullet point
      const isBullet = line.trim().startsWith('- ') || line.trim().startsWith('* ');
      const cleanLine = isBullet ? line.trim().substring(2) : line;

      // Parse bold segments
      const parts = cleanLine.split(/(\*\*.*?\*\*)/g);
      const renderedParts = parts.map((part, pIdx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={pIdx} className="font-semibold text-text-primary">{part.slice(2, -2)}</strong>;
        }
        return part;
      });

      if (isBullet) {
        return (
          <li key={lIdx} className="ml-4 list-disc text-text-primary/90 leading-relaxed my-0.5">
            {renderedParts}
          </li>
        );
      }

      if (line.trim() === '') {
        return <div key={lIdx} className="h-2" />;
      }

      return (
        <p key={lIdx} className="leading-relaxed text-text-primary/90">
          {renderedParts}
        </p>
      );
    });
  };

  return (
    <div className="flex flex-col gap-2.5 my-6 max-w-3xl animate-fade-in">
      {/* Open Content Area */}
      <div className="space-y-3">
        <div className="text-[15px] sm:text-base leading-[1.7] text-text-primary selection:bg-surface-mint selection:text-primary">
          {formatText(message.text)}
        </div>

        {/* Recommended Hairstyle Photos from hairstyle_dataset */}
        {Array.isArray(message.recommendedStyles) && message.recommendedStyles.length > 0 && (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl">
            {message.recommendedStyles.map((style, idx) => (
              <button
                key={style.slug || idx}
                type="button"
                onClick={() => setPreviewStyle(style)}
                className="group text-left rounded-2xl bg-surface-raised border border-border/70 overflow-hidden shadow-sm hover:border-primary/50 hover:shadow-md transition-all flex flex-col cursor-pointer"
              >
                <div className="relative aspect-[16/10] bg-surface-container overflow-hidden w-full">
                  <img
                    src={resolveMediaUrl(style.image_url)}
                    alt={style.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
                <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 w-full">
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-text-primary group-hover:text-primary transition-colors block truncate">
                      {style.name}
                    </span>
                    <span className="text-[11px] text-text-muted block">
                      {style.category === 'female' ? 'Wanita' : 'Pria'}
                      {Array.isArray(style.face_shapes) && style.face_shapes.length > 0
                        ? ` • Wajah ${style.face_shapes.join(', ')}`
                        : ''}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-surface-mint text-primary shrink-0">
                    Detail
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Fullscreen Image Lightbox Preview */}
        {previewStyle && (
          <div
            onClick={() => setPreviewStyle(null)}
            className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setPreviewStyle(null)}
              aria-label="Tutup tampilan gambar"
              className="fixed top-5 right-5 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer z-[101]"
            >
              <span className="material-symbols-outlined text-[24px]">close</span>
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-5xl w-full flex flex-col items-center gap-3"
            >
              <img
                src={resolveMediaUrl(previewStyle.image_url)}
                alt={previewStyle.name}
                className="max-h-[80vh] w-auto max-w-full object-contain rounded-2xl shadow-2xl border border-white/15"
              />
              <div className="text-center text-white">
                <p className="text-base font-bold">{previewStyle.name}</p>
                <p className="text-xs text-white/75">
                  {previewStyle.category === 'female' ? 'Wanita' : 'Pria'}
                  {Array.isArray(previewStyle.face_shapes) && previewStyle.face_shapes.length > 0
                    ? ` • Wajah ${previewStyle.face_shapes.join(', ')}`
                    : ''}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Attached Hairstyle Card if present */}
        {attachedHairstyle && (
          <div className="mt-4 p-3.5 rounded-2xl bg-surface-raised border border-border/70 shadow-sm flex items-center justify-between gap-4 max-w-md hover:border-primary/40 transition-colors">
            <div className="flex items-center gap-3">
              <img
                src={attachedHairstyle.image}
                alt={attachedHairstyle.name}
                className="w-12 h-12 rounded-xl object-cover border border-border"
              />
              <div>
                <span className="text-sm font-bold text-primary block">{attachedHairstyle.name}</span>
                <span className="text-xs text-text-muted block">{attachedHairstyle.category} • {attachedHairstyle.lengthRange}</span>
              </div>
            </div>
            <Link
              to={`/styles/${attachedHairstyle.slug}`}
              className="text-xs font-semibold px-3 py-1.5 rounded-full bg-surface-mint text-primary hover:bg-primary hover:text-on-primary transition-all shadow-sm"
            >
              Lihat Detail
            </Link>
          </div>
        )}

        {/* Claude-style Action Toolbar (Copy, Feedback) */}
        <div className="flex items-center gap-2 pt-1 text-text-muted">
          <button
            type="button"
            onClick={handleCopy}
            className="p-1.5 rounded-lg hover:bg-surface-mint hover:text-primary transition-colors cursor-pointer flex items-center gap-1 text-xs"
            title="Salin teks"
          >
            <span className="material-symbols-outlined text-[16px]">
              {copied ? 'check' : 'content_copy'}
            </span>
            {copied && <span className="text-[11px] text-primary font-medium">Tersalin!</span>}
          </button>
        </div>
      </div>
    </div>
  );
}
