import React from 'react';
import Modal from '../ui/Modal';
import PillButton from '../ui/PillButton';
import Badge from '../ui/Badge';

/**
 * CategorySelectorModal: Modal pemilihan kategori rekomendasi gaya rambut ('male' | 'female')
 * Sesuai ketentuan User Requirement #6:
 * - Wajib dipilih sebelum memulai sesi AI Hair Assistant.
 * - Mengatur fokus kurasi gaya rambut (Pria vs Wanita).
 * - Tidak mewakili verifikasi identitas personal.
 */
export default function CategorySelectorModal({ isOpen, onSelectCategory, onClose }) {
  const isDismissible = Boolean(onClose);
  return (
    <Modal
      isOpen={isOpen}
      onClose={isDismissible ? onClose : undefined}
      title="Pilih Kategori Rekomendasi"
      maxWidth="max-w-xl"
      showCloseButton={isDismissible}
    >
      <div className="flex flex-col gap-6 py-2">
        <div className="text-center flex flex-col gap-1.5">
          <Badge variant="mint" className="self-center">
            Preferensi Sesi Chat
          </Badge>
          <h3 className="text-xl font-bold text-text-primary">
            Kategori Gaya Rambut Mana yang Ingin Anda Eksplorasi?
          </h3>
          <p className="text-sm text-text-secondary leading-relaxed">
            AI Assistant akan memusatkan rekomendasi potongan, teknik fade, dan panduan clipper sesuai kategori yang Anda pilih. Anda dapat memulai sesi baru kapan saja untuk mengganti kategori.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Male Category Option */}
          <div 
            onClick={() => onSelectCategory('male')}
            className="group cursor-pointer rounded-2xl p-5 bg-surface border-2 border-border hover:border-primary transition-all duration-200 shadow-neumorph-sm hover:shadow-neumorph flex flex-col items-center text-center gap-3 active:scale-95"
          >
            <div className="w-14 h-14 rounded-full bg-surface-mint flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-on-primary transition-colors">
              <span className="material-symbols-outlined text-2xl">male</span>
            </div>
            <div>
              <h4 className="font-bold text-text-primary group-hover:text-primary transition-colors">
                Kategori Pria (Male)
              </h4>
              <p className="text-xs text-text-secondary mt-1">
                Two-Block, Textured Crop, Fade, Pompadour, Comma Hair, dan spesifikasi clipper.
              </p>
            </div>
            <PillButton variant="primary" size="sm" className="w-full mt-2 pointer-events-none">
              Pilih Gaya Pria
            </PillButton>
          </div>

          {/* Female Category Option */}
          <div 
            onClick={() => onSelectCategory('female')}
            className="group cursor-pointer rounded-2xl p-5 bg-surface border-2 border-border hover:border-primary transition-all duration-200 shadow-neumorph-sm hover:shadow-neumorph flex flex-col items-center text-center gap-3 active:scale-95"
          >
            <div className="w-14 h-14 rounded-full bg-surface-mint flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-on-primary transition-colors">
              <span className="material-symbols-outlined text-2xl">female</span>
            </div>
            <div>
              <h4 className="font-bold text-text-primary group-hover:text-primary transition-colors">
                Kategori Wanita (Female)
              </h4>
              <p className="text-xs text-text-secondary mt-1">
                Butterfly Cut, Curtain Bangs Bob, Shag, Pixie Cut, dan teknik layering.
              </p>
            </div>
            <PillButton variant="outline" size="sm" className="w-full mt-2 pointer-events-none">
              Pilih Gaya Wanita
            </PillButton>
          </div>
        </div>

        <p className="text-xs text-text-muted text-center flex items-center justify-center gap-1">
          <span className="material-symbols-outlined text-xs">info</span>
          Pilihan kategori hanya berlaku untuk rekomendasi model rambut pada sesi percakapan aktif.
        </p>
      </div>
    </Modal>
  );
}
