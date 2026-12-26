import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import NeumorphicCard from '../ui/NeumorphicCard';

const GUIDE_STEPS = [
  {
    id: 'frontal',
    icon: 'face',
    badge: 'Langkah 1',
    title: 'Hadap Lurus ke Kamera',
    description: 'Posisikan wajah tepat di tengah bingkai sejajar dengan mata (0°), tanpa menoleh ke samping.',
    tip: 'Simetri kiri & kanan terbaca akurat',
  },
  {
    id: 'lighting',
    icon: 'light_mode',
    badge: 'Langkah 2',
    title: 'Pencahayaan Merata',
    description: 'Gunakan cahaya alami dari depan agar tidak ada bayangan gelap di salah satu sisi pipi.',
    tip: 'Kontur wajah terlihat tajam',
  },
  {
    id: 'clear',
    icon: 'visibility',
    badge: 'Langkah 3',
    title: 'Dahi & Rahang Terbuka',
    description: 'Sisihkan poni tebal, topi, atau kacamata agar batas dahi dan garis rahang terlihat jelas.',
    tip: 'Keyakinan AI meningkat signifikan',
  },
];

function AnimatedFaceStage({ stepId }) {
  return (
    <div className="relative h-44 rounded-2xl bg-gradient-to-b from-surface-mint/60 to-surface border border-border/60 overflow-hidden flex items-center justify-center">
      {/* Subtle viewfinder corner brackets */}
      <div className="absolute inset-3 pointer-events-none">
        <span className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-primary/60 rounded-tl-md" />
        <span className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-primary/60 rounded-tr-md" />
        <span className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-primary/60 rounded-bl-md" />
        <span className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-primary/60 rounded-br-md" />
      </div>

      <AnimatePresence mode="wait">
        {stepId === 'frontal' && (
          <motion.div
            key="frontal"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col items-center justify-center"
          >
            <svg viewBox="0 0 140 130" className="w-32 h-28">
              {/* Target symmetry axis */}
              <line x1="70" y1="10" x2="70" y2="120" stroke="#174739" strokeWidth="1" strokeDasharray="3 3" opacity="0.35" />
              <line x1="25" y1="62" x2="115" y2="62" stroke="#174739" strokeWidth="1" strokeDasharray="3 3" opacity="0.35" />

              {/* Head aligning smoothly from tilted to centered */}
              <motion.g
                animate={{ rotate: [-6, 0, 0, 6, 0], x: [-3, 0, 0, 3, 0] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                style={{ originX: '70px', originY: '65px' }}
              >
                <ellipse cx="70" cy="64" rx="28" ry="38" fill="#DDEDE6" stroke="#174739" strokeWidth="2.2" />
                {/* Eyes */}
                <circle cx="58" cy="58" r="2.6" fill="#174739" />
                <circle cx="82" cy="58" r="2.6" fill="#174739" />
                {/* Nose & neutral mouth */}
                <path d="M70 60 L70 72" stroke="#174739" strokeWidth="1.6" strokeLinecap="round" />
                <path d="M62 82 Q70 84 78 82" stroke="#174739" strokeWidth="1.8" strokeLinecap="round" fill="none" />
              </motion.g>

              {/* Lock pulse ring */}
              <motion.ellipse
                cx="70"
                cy="64"
                rx="34"
                ry="44"
                fill="none"
                stroke="#174739"
                strokeWidth="1.4"
                animate={{ opacity: [0.15, 0.7, 0.15], scale: [0.97, 1.03, 0.97] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                style={{ originX: '70px', originY: '64px' }}
              />
            </svg>
          </motion.div>
        )}

        {stepId === 'lighting' && (
          <motion.div
            key="lighting"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.35 }}
            className="relative flex flex-col items-center justify-center"
          >
            <svg viewBox="0 0 140 130" className="w-32 h-28">
              {/* Balanced light rays from top/sides */}
              <motion.g
                animate={{ opacity: [0.35, 0.95, 0.35] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <line x1="20" y1="30" x2="40" y2="42" stroke="#256b56" strokeWidth="2" strokeLinecap="round" />
                <line x1="16" y1="62" x2="36" y2="62" stroke="#256b56" strokeWidth="2" strokeLinecap="round" />
                <line x1="120" y1="30" x2="100" y2="42" stroke="#256b56" strokeWidth="2" strokeLinecap="round" />
                <line x1="124" y1="62" x2="104" y2="62" stroke="#256b56" strokeWidth="2" strokeLinecap="round" />
                <line x1="70" y1="6" x2="70" y2="20" stroke="#256b56" strokeWidth="2" strokeLinecap="round" />
              </motion.g>

              <ellipse cx="70" cy="66" rx="28" ry="38" fill="#DDEDE6" stroke="#174739" strokeWidth="2.2" />
              <circle cx="58" cy="60" r="2.5" fill="#174739" />
              <circle cx="82" cy="60" r="2.5" fill="#174739" />
              <path d="M62 84 Q70 86 78 84" stroke="#174739" strokeWidth="1.8" strokeLinecap="round" fill="none" />

              {/* Sweeping scan line */}
              <motion.line
                x1="36"
                x2="104"
                stroke="#174739"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.7"
                animate={{ y1: [28, 102, 28], y2: [28, 102, 28] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              />
            </svg>
          </motion.div>
        )}

        {stepId === 'clear' && (
          <motion.div
            key="clear"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col items-center justify-center"
          >
            <svg viewBox="0 0 140 130" className="w-32 h-28">
              <ellipse cx="70" cy="64" rx="28" ry="38" fill="#DDEDE6" stroke="#174739" strokeWidth="2.2" />
              {/* Clear forehead & jawline contour points */}
              {[
                [70, 28],
                [50, 38],
                [90, 38],
                [44, 68],
                [96, 68],
                [52, 88],
                [88, 88],
                [70, 101],
              ].map(([cx, cy], i) => (
                <motion.circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r="3.2"
                  fill="#174739"
                  animate={{ scale: [0.85, 1.35, 0.85], opacity: [0.5, 1, 0.5] }}
                  transition={{
                    duration: 1.8,
                    repeat: Infinity,
                    delay: i * 0.12,
                    ease: 'easeInOut',
                  }}
                  style={{ originX: `${cx}px`, originY: `${cy}px` }}
                />
              ))}

              {/* Jawline & forehead highlight arcs */}
              <motion.path
                d="M46 72 Q54 98 70 101 Q86 98 94 72"
                fill="none"
                stroke="#174739"
                strokeWidth="2.4"
                strokeLinecap="round"
                animate={{ pathLength: [0.2, 1, 0.2] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              />
              <circle cx="58" cy="58" r="2.4" fill="#174739" />
              <circle cx="82" cy="58" r="2.4" fill="#174739" />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom status pill inside stage */}
      <div className="absolute bottom-2.5 px-3 py-1 rounded-full bg-surface/90 backdrop-blur-sm border border-border/60 text-[11px] font-semibold text-primary flex items-center gap-1.5 shadow-sm">
        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
        <span>{GUIDE_STEPS.find((s) => s.id === stepId)?.tip}</span>
      </div>
    </div>
  );
}

export default function CameraGuide() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % GUIDE_STEPS.length);
    }, 3800);
    return () => clearInterval(timer);
  }, []);

  const currentStep = GUIDE_STEPS[activeIndex];

  return (
    <NeumorphicCard elevation="flat" className="p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-[20px]">tips_and_updates</span>
          <h3 className="font-heading font-semibold text-base text-text-primary">
            Panduan Foto Akurat
          </h3>
        </div>
        <span className="text-[11px] font-semibold text-primary bg-surface-mint px-2.5 py-0.5 rounded-full">
          {currentStep.badge}
        </span>
      </div>

      {/* Animated Visual Demo Stage */}
      <AnimatedFaceStage stepId={currentStep.id} />

      {/* Interactive Step Selector */}
      <div className="space-y-2.5">
        {GUIDE_STEPS.map((pt, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={pt.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`w-full text-left flex items-start gap-3 p-3 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                isActive
                  ? 'bg-surface-mint/60 border-primary/40 shadow-sm'
                  : 'bg-surface-container-low border-border/40 hover:border-primary/25'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm transition-colors ${
                  isActive ? 'bg-primary text-on-primary' : 'bg-surface-mint text-primary'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">{pt.icon}</span>
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-heading font-semibold text-xs text-text-primary">
                  {idx + 1}. {pt.title}
                </h4>
                <p className="text-xs text-text-secondary leading-snug mt-0.5">
                  {pt.description}
                </p>
              </div>
              {isActive && (
                <motion.div
                  layoutId="guide-active-bar"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                />
              )}
            </button>
          );
        })}
      </div>
    </NeumorphicCard>
  );
}
