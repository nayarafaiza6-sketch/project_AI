import React, { useState } from 'react';

export default function MultiAngleView({ 
  angles: propAngles, 
  mainImage, 
  galleryAngles, 
  defaultAngleIndex = 0 
}) {
  const [activeIndex, setActiveIndex] = useState(defaultAngleIndex);

  // Compute angles array from galleryAngles or propAngles or fallback with mainImage
  const computedAngles = propAngles || galleryAngles || (mainImage ? [
    { angle: 'Tampak Depan', image: mainImage },
    { angle: 'Samping 45°', image: mainImage },
    { angle: 'Tampak Belakang', image: mainImage },
  ] : []);

  if (computedAngles.length === 0) {
    return (
      <div className="p-8 text-center text-text-muted text-sm bg-surface-mint/30 rounded-2xl border border-border">
        Tampilan multi-sudut belum tersedia untuk gaya ini.
      </div>
    );
  }

  const currentAngle = computedAngles[activeIndex] || computedAngles[0];

  return (
    <div className="space-y-4">
      {/* Main Image Viewer */}
      <div className="relative aspect-[4/3] sm:aspect-[16/10] rounded-2xl overflow-hidden bg-surface-mint/20 shadow-neumorph-sm border border-border/50">
        <img
          src={currentAngle.image}
          alt={currentAngle.angle}
          className="w-full h-full object-cover transition-opacity duration-300"
        />
        <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-[#101714]/80 backdrop-blur-md text-white text-xs font-semibold shadow-sm flex items-center gap-1.5">
          <span className="material-symbols-outlined text-xs text-surface-mint">360</span>
          <span>{currentAngle.angle}</span>
        </div>
      </div>

      {/* Thumbnail Angle Selectors */}
      <div className="grid grid-cols-3 gap-3">
        {computedAngles.map((ang, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`p-2 rounded-2xl bg-surface border text-left transition-all cursor-pointer ${
                isActive
                  ? 'border-primary ring-2 ring-primary/20 shadow-neumorph-sm scale-[1.01]'
                  : 'border-border/60 hover:border-primary/40'
              }`}
            >
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-surface-mint/30 mb-1.5">
                <img src={ang.image} alt={ang.angle} className="w-full h-full object-cover" />
              </div>
              <span className={`block text-xs text-center font-semibold truncate ${isActive ? 'text-primary' : 'text-text-secondary'}`}>
                {ang.angle}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
