import React, { useState, useRef } from 'react';
import { 
  CheckCircle2, 
  QrCode, 
  Zap, 
  ShieldCheck,
  Activity
} from 'lucide-react';

interface HeroVisual3DProps {
  imageSrc?: string;
}

export const HeroVisual3D: React.FC<HeroVisual3DProps> = ({ 
  imageSrc = '/images/hero-3d-digital-artifacts.jpg' 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  // Efek interaktif 3D tilt mengikuti kursor mouse
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateY = ((x - centerX) / centerX) * 8;
    const rotateX = -((y - centerY) / centerY) * 8;
    
    setRotate({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotate({ x: 0, y: 0 });
  };

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      className="relative w-full min-h-[460px] sm:min-h-[520px] lg:min-h-[580px] flex items-center justify-center select-none py-4"
    >
      {/* 
        PENTING: TIDAK ADA KOTAK / CARD PEMBUNGKUS!
        Seluruh elemen, kartu 3D, dan garis-garis neon melayang bebas (borderless) 
        langsung di atas background hijau tua Hero section.
      */}

      {/* Ambient Volumetric Glow di Belakang */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] sm:w-[520px] sm:h-[520px] bg-gradient-to-tr from-lime/30 via-emerald-500/20 to-transparent rounded-full blur-3xl pointer-events-none animate-pulse-slow"></div>
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-emerald-400/15 rounded-full blur-2xl pointer-events-none"></div>

      {/* 
        GARIS-GARIS NEON ORBITAL 3D (Double Glowing Concentric Rings):
        Elemen garis neon hijau terang yang disukai pengguna, melayang dan mengorbit secara dinamis
      */}
      <svg 
        className="absolute inset-0 w-full h-full pointer-events-none overflow-visible z-0" 
        viewBox="0 0 600 450" 
        fill="none"
      >
        <defs>
          <linearGradient id="neonLimeGlow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#A5CE58" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#10B981" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#A5CE58" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="neonSubtle" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#A5CE58" stopOpacity="0.1" />
          </linearGradient>
          <filter id="glowFilter" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Orbit Ring Utama 1: Berpendar Terang & Berotasi Lembut */}
        <ellipse 
          cx="300" 
          cy="225" 
          rx="265" 
          ry="105" 
          stroke="url(#neonLimeGlow)" 
          strokeWidth="2.5" 
          strokeDasharray="16 8"
          filter="url(#glowFilter)"
          className="animate-spin-slow opacity-80" 
        />

        {/* Orbit Ring 2: Garis Halus Konsentris */}
        <ellipse 
          cx="300" 
          cy="225" 
          rx="240" 
          ry="90" 
          stroke="url(#neonSubtle)" 
          strokeWidth="1.5" 
          opacity="0.6" 
        />

        {/* Orbit Ring 3: Garis Luar Tipis Berpendar */}
        <ellipse 
          cx="300" 
          cy="225" 
          rx="285" 
          ry="120" 
          stroke="#A5CE58" 
          strokeWidth="1" 
          strokeDasharray="6 6" 
          opacity="0.35" 
        />

        {/* Luminous Data Packet Dots Berjalan pada Garis Orbit */}
        <circle cx="120" cy="180" r="4" fill="#A5CE58" className="animate-ping" style={{ animationDuration: '3s' }} />
        <circle cx="480" cy="270" r="3.5" fill="#10B981" className="animate-pulse" />
      </svg>

      {/* 3D Space Composition with Dynamic Parallax Tilt */}
      <div 
        style={{
          transform: `perspective(1000px) rotateX(${rotate.x}deg) rotateY(${rotate.y}deg)`,
          transition: isHovered ? 'transform 0.1s ease-out' : 'transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1)',
        }}
        className="relative z-10 w-full h-full flex items-center justify-center"
      >
        {/* 
          Aset 3D Utama: Kartu Identitas Digital, Dokumen QR Code, & Kubus Data
          Diberikan radial-gradient mask agar menyatu 100% mulus dengan latar hijau tua Hero section (tanpa batas kotak)
        */}
        <div className="relative w-full max-w-xl flex items-center justify-center">
          <img 
            src={imageSrc} 
            alt="3D Digital Village Administration Artifacts - Kartu & Garis Neon" 
            className="w-full h-auto object-contain filter drop-shadow-[0_20px_50px_rgba(0,0,0,0.85)] [mask-image:radial-gradient(ellipse_at_center,black_70%,transparent_98%)] hover:scale-105 transition-transform duration-700 pointer-events-auto"
          />
        </div>

        {/* 
          KARTU-KARTU TELEMETRI MELAYANG DI LUAR (BORDERLESS & LAYERED 3D)
        */}

        {/* Floating Badge 1 (Kiri Bawah): Tanda Tangan Elektronik Sah */}
        <div 
          style={{
            transform: `translateZ(50px) translateY(${isHovered ? '-6px' : '0px'})`,
            transition: 'transform 0.3s ease-out',
          }}
          className="absolute -bottom-4 left-0 sm:-bottom-5 sm:-left-3 bg-forest-surface/95 backdrop-blur-xl p-3.5 sm:p-4 rounded-2xl shadow-[0_20px_40px_rgba(0,0,0,0.6)] border border-lime/50 flex items-center gap-3.5 z-30"
        >
          <div className="w-11 h-11 rounded-xl bg-lime text-forest flex items-center justify-center shadow-glow-lime shrink-0">
            <QrCode className="w-6 h-6 stroke-[2.3]" />
          </div>
          <div>
            <div className="text-xs sm:text-sm font-extrabold text-white flex items-center gap-1.5">
              <span>Tanda Tangan Elektronik Sah</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-lime fill-lime/20" />
            </div>
            <div className="text-[10px] sm:text-[11px] text-emerald-200">
              Validasi QR Code Resmi Anti-Pemalsuan
            </div>
            <div className="mt-1 flex items-center gap-1 text-[9px] font-mono text-lime font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-lime animate-ping"></span>
              <span>TERVERIFIKASI BSrE & KEMENDAGRI</span>
            </div>
          </div>
        </div>

        {/* Floating Badge 2 (Kanan Atas): Kecepatan Pelayanan Kilat */}
        <div 
          style={{
            transform: `translateZ(60px) translateY(${isHovered ? '-8px' : '0px'})`,
            transition: 'transform 0.3s ease-out',
          }}
          className="absolute -top-3 right-0 sm:-top-5 sm:-right-2 bg-white/95 backdrop-blur-xl px-4 py-2.5 rounded-2xl shadow-[0_20px_40px_rgba(0,0,0,0.5)] border border-emerald-100 flex items-center gap-3 z-30"
        >
          <div className="w-9 h-9 rounded-xl bg-forest text-lime flex items-center justify-center shrink-0 shadow-md">
            <Zap className="w-5 h-5 fill-lime text-lime stroke-[2.2]" />
          </div>
          <div className="text-left">
            <div className="text-xs font-extrabold text-forest flex items-center gap-1 leading-none">
              <span>Otomatisasi &lt; 2 Menit</span>
              <span className="text-[9px] bg-lime text-forest px-1.5 py-0.2 rounded font-extrabold">KILAT</span>
            </div>
            <span className="text-[10px] text-textMuted font-medium block mt-1">
              Sinkronisasi SIAK Real-Time
            </span>
          </div>
        </div>

        {/* Floating Badge 3 (Kanan Bawah): Keamanan Cloud SIAK */}
        <div 
          style={{
            transform: `translateZ(35px)`,
          }}
          className="hidden sm:flex absolute bottom-5 -right-2 bg-forest-dark/95 backdrop-blur-md px-3.5 py-2 rounded-xl shadow-xl border border-white/10 items-center gap-2 z-20"
        >
          <ShieldCheck className="w-4 h-4 text-lime" />
          <span className="text-[10px] font-mono font-bold text-emerald-200">
            Cloud SIAK 100% Terenkripsi
          </span>
        </div>

        {/* Floating Badge 4 (Kiri Atas): Latensi Server */}
        <div 
          style={{
            transform: `translateZ(40px)`,
          }}
          className="hidden md:flex absolute top-4 -left-4 bg-forest-surface/90 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-lg border border-lime/30 items-center gap-2 z-20"
        >
          <Activity className="w-3.5 h-3.5 text-lime" />
          <span className="text-[10px] font-mono text-emerald-200 font-semibold">
            Latensi: &lt;15ms • Aktif 24/7
          </span>
        </div>

      </div>
    </div>
  );
};
