import React from 'react';
import { ArrowRight, ShieldCheck, CheckCircle, LogIn } from 'lucide-react';

interface CTAProps {
  onOpenLogin?: () => void;
}

export const CTA: React.FC<CTAProps> = ({ onOpenLogin }) => {
  const handleLoginClick = () => {
    if (onOpenLogin) {
      onOpenLogin();
    } else {
      window.location.assign('/login');
    }
  };

  return (
    <section className="py-20 md:py-24 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main CTA Box with Forest Green & Lime Accents */}
        <div className="relative rounded-3xl bg-forest overflow-hidden px-6 py-14 sm:px-12 sm:py-20 text-center shadow-2xl">
          
          {/* Decorative Glowing Elements */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-lime/20 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-10 -left-10 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none"></div>

          {/* Subtle grid background */}
          <div className="absolute inset-0 hero-pattern opacity-60 pointer-events-none"></div>

          {/* Content */}
          <div className="relative z-10 max-w-3xl mx-auto space-y-6">
            
            {/* Headline */}
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
              Mulai Transformasi Digital Administrasi Desa
            </h2>

            {/* Description */}
            <p className="text-emerald-100/90 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
              Kelola informasi kependudukan secara lebih mudah, terstruktur, dan efisien melalui sistem informasi desa.
            </p>

            {/* CTA Buttons: Mulai Berlangganan & Masuk ke Aplikasi SID */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="#paket"
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-lime text-forest font-extrabold text-base hover:bg-lime-hover transition-all duration-200 shadow-glow-lime flex items-center justify-center gap-2.5 group cursor-pointer"
              >
                <span>Mulai Sekarang</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </a>

              <button
                type="button"
                onClick={handleLoginClick}
                className="w-full sm:w-auto px-7 py-4 rounded-xl bg-forest-surface hover:bg-forest-light text-lime font-bold text-base border border-lime/40 hover:border-lime transition-all duration-200 flex items-center justify-center gap-2.5 shadow-md cursor-pointer group"
                title="Masuk ke Portal Aplikasi Desa"
              >
                <LogIn className="w-5 h-5 text-lime group-hover:scale-110 transition-transform" />
                <span>Masuk ke Aplikasi SID</span>
              </button>

              <a
                href="#kontak"
                className="w-full sm:w-auto px-7 py-4 rounded-xl bg-forest-surface text-emerald-100 hover:text-white hover:bg-forest-light border border-white/20 font-semibold text-base transition-all duration-200 flex items-center justify-center gap-2"
              >
                <span>Hubungi Dukungan</span>
              </a>
            </div>

            {/* Trust Badges */}
            <div className="pt-8 border-t border-white/10 flex flex-wrap items-center justify-center gap-6 text-xs text-emerald-100">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-lime" />
                <span>Tanpa Biaya Instalasi Awal</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-lime" />
                <span>Keamanan Data Terstandarisasi</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-lime" />
                <span>Pelatihan Operator Disediakan</span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};

