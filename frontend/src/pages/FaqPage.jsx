import React, { useState, useMemo } from 'react';
import Accordion from '../components/ui/Accordion';
import PillButton from '../components/ui/PillButton';
import Badge from '../components/ui/Badge';
import NeumorphicCard from '../components/ui/NeumorphicCard';
import { MOCK_FAQS } from '../assets/data/mockData';

export default function FaqPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Semua');

  const categories = ['Semua', 'Umum & Cara Kerja', 'Analisis Wajah & Kamera', 'Privasi & Keamanan Data', 'Rekomendasi & Barber'];

  const filteredFaqs = useMemo(() => {
    return MOCK_FAQS.filter((faq) => {
      const matchesSearch =
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        activeCategory === 'Semua' || faq.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, activeCategory]);

  return (
    <div className="flex flex-col gap-10 py-4 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center flex flex-col items-center gap-2 max-w-2xl mx-auto">
        <Badge variant="mint">Pusat Bantuan & FAQ</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
          Pertanyaan yang Sering Diajukan
        </h1>
        <p className="text-text-secondary text-sm sm:text-base">
          Temukan jawaban seputar teknologi analisis bentuk wajah, rekomendasi gaya rambut, dan panduan keamanan data Anda.
        </p>
      </div>

      {/* Search Input */}
      <div className="relative max-w-xl mx-auto w-full">
        <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-text-muted">
          search
        </span>
        <input 
          type="text"
          placeholder="Cari pertanyaan atau kata kunci (misal: kamera, privasi, akurasi)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-11 pr-4 py-3.5 rounded-full bg-surface border border-border focus:border-primary focus:outline-none text-sm text-text-primary placeholder:text-text-muted shadow-neumorph transition-all"
        />
        {searchQuery && (
          <button 
            onClick={() => setSearchQuery('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
          >
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        )}
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
              activeCategory === cat
                ? 'bg-primary text-on-primary shadow-sm'
                : 'bg-surface text-text-secondary hover:bg-surface-mint/60 border border-border'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* FAQ Accordion List */}
      <NeumorphicCard className="p-6">
        <Accordion items={filteredFaqs} />
      </NeumorphicCard>

      {/* Support / Helpdesk Banner */}
      <div className="rounded-3xl bg-surface-mint p-6 sm:p-8 border border-border flex flex-col sm:flex-row items-center justify-between gap-6 shadow-neumorph">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-sm">
            <span className="material-symbols-outlined text-2xl">support_agent</span>
          </div>
          <div>
            <h3 className="font-bold text-text-primary">Masih Butuh Bantuan?</h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Konsultasikan pertanyaan spesifik atau sampaikan masukan Anda langsung ke tim pengembang kami.
            </p>
          </div>
        </div>

        <PillButton 
          variant="primary" 
          size="md" 
          icon="mail"
          onClick={() => window.location.href = 'mailto:support@hairai.demo'}
        >
          Hubungi Dukungan
        </PillButton>
      </div>
    </div>
  );
}
