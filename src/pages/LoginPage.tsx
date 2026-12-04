import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { UnifiedLoginPortal } from '../components/UnifiedLoginPortal';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();

  const handleNavigateSection = (hash: string) => {
    navigate(`/${hash}`);
  };

  const handleAfterLogout = () => {
    navigate('/', { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-bgMint flex flex-col font-sans selection:bg-lime selection:text-forest">
      {/* Top Bar */}
      <header className="bg-forest border-b border-white/10 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-100 hover:text-white transition-colors cursor-pointer group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Kembali ke Beranda</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-lime animate-pulse" />
            <span className="text-xs text-lime font-semibold">
              Sistem Informasi Desa
            </span>
          </div>
        </div>
      </header>

      {/* Main Login Card Section */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-lime/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-700/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 w-full max-w-4xl">
          <UnifiedLoginPortal
            onNavigateSection={handleNavigateSection}
            onAfterLogout={handleAfterLogout}
          />
        </div>
      </main>

      {/* Simple Footer */}
      <footer className="bg-forest-dark text-white/70 py-4 px-4 text-center text-xs border-t border-white/5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Copyright © 2026 Sistem Informasi Desa. Dilindungi Enkripsi SSL 256-bit.</span>
          <span className="text-lime text-[11px] font-medium">Standar Keamanan SIAK &amp; Tata Kelola Desa</span>
        </div>
      </footer>
    </div>
  );
};
