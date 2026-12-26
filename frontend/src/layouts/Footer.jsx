import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="w-full bg-surface-raised shadow-[0_-4px_20px_rgba(34,58,48,0.03)] border-t border-border/40 mt-20">
      <div className="max-w-[1200px] mx-auto px-4 md:px-8 lg:px-12 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Col 1: Brand */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-surface-mint flex items-center justify-center text-primary shadow-sm">
                <span className="material-symbols-outlined text-[18px]">content_cut</span>
              </div>
              <span className="font-heading font-bold text-lg text-primary tracking-tight">HairAI</span>
            </div>
            <p className="text-sm text-text-secondary max-w-md leading-relaxed">
              Asisten gaya rambut pria berbasis AI Computer Vision dan konsultasi grooming interaktif.
            </p>
          </div>

          {/* Col 2: Navigasi */}
          <div className="space-y-2">
            <h4 className="font-heading font-semibold text-sm text-text-primary tracking-tight">Navigasi</h4>
            <ul className="space-y-1.5 text-sm text-text-secondary">
              <li>
                <Link to="/" className="hover:text-primary transition-colors">Beranda</Link>
              </li>
              <li>
                <Link to="/deteksi" className="hover:text-primary transition-colors">Deteksi Wajah</Link>
              </li>
              <li>
                <Link to="/chat" className="hover:text-primary transition-colors">AI Assistant</Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Bantuan */}
          <div className="space-y-2">
            <h4 className="font-heading font-semibold text-sm text-text-primary tracking-tight">Bantuan</h4>
            <ul className="space-y-1.5 text-sm text-text-secondary">
              <li>
                <Link to="/faq" className="hover:text-primary transition-colors">FAQ & Bantuan</Link>
              </li>
              <li>
                <Link to="/deteksi" className="hover:text-primary transition-colors">Panduan Foto</Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: 1 baris disclaimer & copyright */}
        <div className="pt-6 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-text-muted">
          <p>Disclaimer: Estimasi bentuk wajah dan rekomendasi gaya rambut merupakan panduan estetika, bukan diagnosa medis.</p>
          <p>© 2026 HairAI. Hak cipta dilindungi.</p>
        </div>
      </div>
    </footer>
  );
}
