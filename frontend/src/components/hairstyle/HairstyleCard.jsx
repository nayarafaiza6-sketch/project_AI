import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Badge from '../ui/Badge';
import { resolveMediaUrl } from '../../services/api';

export default function HairstyleCard({ hairstyle, onSelect }) {
  if (!hairstyle) return null;

  const imgSrc = resolveMediaUrl(hairstyle.image || hairstyle.image_url) || "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=400&q=80";
  const rawGender = hairstyle.genderCategory || hairstyle.category;
  const genderLabel = rawGender === 'female' || rawGender === 'Wanita' ? 'Wanita' : (rawGender === 'male' || rawGender === 'Pria' ? 'Pria' : null);
  const faceShapes = hairstyle.face_shapes || hairstyle.faceShapeCompatibility || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      whileHover={{ y: -6, transition: { duration: 0.22, ease: 'easeOut' } }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="group bg-surface rounded-card p-3.5 shadow-neumorphic-flat border border-border/40 hover:shadow-neumorphic-raised transition-shadow duration-300 flex flex-col justify-between"
    >
      <div className="space-y-3">
        {/* Image Container (16:10 to showcase 3-angle reference sheets cleanly) */}
        <div className="relative aspect-[16/10] rounded-[20px] overflow-hidden bg-surface-container">
          <img
            src={imgSrc}
            alt={hairstyle.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          {(hairstyle.rating || hairstyle.match_score) && (
            <div className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-surface-raised/90 backdrop-blur-md text-primary font-heading font-semibold text-xs shadow-sm">
              {hairstyle.match_score 
                ? `${Math.round(hairstyle.match_score * 100)}% Cocok`
                : `★ ${hairstyle.rating}`}
            </div>
          )}
        </div>

        {/* Content & Chips */}
        <div className="px-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {genderLabel && (
              <Badge variant={genderLabel === 'Wanita' ? 'purple' : 'mint'} size="xs">
                {genderLabel}
              </Badge>
            )}
            {faceShapes.slice(0, 2).map((shape) => (
              <Badge key={shape} variant="neutral" size="xs">
                {shape}
              </Badge>
            ))}
            {(hairstyle.length_category || hairstyle.category) && !['male', 'female'].includes(hairstyle.length_category || hairstyle.category) && (
              <Badge variant="neutral" size="xs">
                {hairstyle.length_category || hairstyle.category}
              </Badge>
            )}
          </div>
          <h3 className="font-heading font-semibold text-base text-text-primary group-hover:text-primary transition-colors">
            {hairstyle.name}
          </h3>
          <p className="text-xs text-text-secondary leading-snug line-clamp-2">
            {hairstyle.reason || hairstyle.description || 'Pilihan gaya rambut yang melengkapi proporsi bentuk wajah Anda.'}
          </p>
        </div>
      </div>

      {/* Footer Info & Action */}
      <div className="pt-4 px-1 flex items-center justify-between text-text-muted text-xs border-t border-border/20 mt-3">
        <span className="flex items-center gap-1 text-text-secondary">
          <span className="material-symbols-outlined text-[15px]">straighten</span>
          <span>{hairstyle.lengthRange || 'Standar'}</span>
        </span>
        <Link
          to={`/styles/${hairstyle.slug}`}
          onClick={() => onSelect && onSelect(hairstyle)}
          className="w-8 h-8 rounded-full bg-surface-raised text-primary flex items-center justify-center hover:bg-primary hover:text-on-primary transition-colors shadow-sm"
          aria-label={`Lihat detail ${hairstyle.name}`}
        >
          <span className="material-symbols-outlined text-[16px]">chevron_right</span>
        </Link>
      </div>
    </motion.div>
  );
}
