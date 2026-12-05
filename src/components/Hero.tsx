import React from 'react';
import { 
  ArrowRight, 
  ShieldCheck, 
  Database, 
  Clock,
  LogIn 
} from 'lucide-react';
import { DigitalDocumentWallet } from './DigitalDocumentWallet';

interface HeroProps {
  onOpenLogin?: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenLogin }) => {
  return (
    <section 
      id="beranda" 
      className="relative bg-forest text-white pt-24 pb-12 sm:pt-28 md:pb-16 lg:pt-28 lg:pb-16 overflow-hidden hero-pattern"
    >
      {/* Decorative Glow Elements */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-lime/15 rounded-full blur-3xl pointer-events-none animate-pulse-slow"></div>
      <div className="absolute bottom-10 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center lg:-mt-2">
          
          {/* Kolom Kiri: Teks & Aksi */}
          <div className="lg:col-span-5 space-y-5 text-center lg:text-left">
            {/* Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[3.15rem] font-extrabold leading-[1.18] tracking-tight text-balance">
              Digitalisasi Administrasi Desa dalam{' '}
              <span className="text-lime inline-block sm:whitespace-nowrap">
                Satu Sistem.
              </span>
            </h1>

            {/* Deskripsi */}
            <p className="text-emerald-100/90 text-sm sm:text-base md:text-lg leading-relaxed max-w-xl mx-auto lg:mx-0 font-normal">
              Solusi digital untuk membantu pengelolaan data kependudukan dan administrasi desa menjadi lebih mudah, cepat, terstruktur, dan efisien.
            </p>

            {/* Tombol CTA: Mulai Sekarang & Masuk ke Aplikasi */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4 pt-1">
              <a
                href="#paket"
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-lime text-forest font-extrabold text-sm sm:text-base hover:bg-lime-hover transition-all duration-200 shadow-glow-lime flex items-center justify-center gap-2.5 group cursor-pointer"
              >
                <span>Mulai Sekarang</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>

              <button
                type="button"
                onClick={onOpenLogin}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-forest-surface hover:bg-forest-light text-white font-bold text-sm sm:text-base border border-white/20 hover:border-lime/60 transition-all duration-200 flex items-center justify-center gap-2 shadow-sm cursor-pointer group"
                title="Masuk ke Portal Aplikasi SID"
              >
                <LogIn className="w-4 h-4 text-lime group-hover:scale-110 transition-transform" />
                <span>Masuk ke Aplikasi</span>
              </button>
            </div>

            {/* Supporting Information Badges */}
            <div className="pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left max-w-md mx-auto sm:max-w-none">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-lime/15 text-lime flex items-center justify-center shrink-0">
                  <Database className="w-4 h-4" />
                </div>
                <span className="text-xs sm:text-[13px] font-medium text-emerald-100 leading-snug">
                  Pengelolaan Data Terpusat
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-lime/15 text-lime flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span className="text-xs sm:text-[13px] font-medium text-emerald-100 leading-snug">
                  Akses Mudah & Aman
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-lime/15 text-lime flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <span className="text-xs sm:text-[13px] font-medium text-emerald-100 leading-snug">
                  Administrasi Lebih Efisien
                </span>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: 3D Interactive Digital Document Wallet (Hover & Tap Animation) */}
          <div className="lg:col-span-7 relative flex items-center justify-center overflow-visible">
            <DigitalDocumentWallet />
          </div>

        </div>
      </div>
    </section>
  );
};
