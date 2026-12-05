import React, { useState, useRef, useEffect } from 'react';
import { 
  Users, 
  FileText, 
  QrCode, 
  Database, 
  BarChart3, 
  CheckCircle2, 
  ShieldCheck, 
  Layers, 
  Sparkles, 
  ArrowUpRight, 
  Stamp, 
  Fingerprint, 
  Zap, 
  TrendingUp 
} from 'lucide-react';

interface DocumentCard {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  icon: React.ReactNode;
  badge: string;
  colorScheme: 'forest' | 'emerald' | 'lime' | 'blue' | 'purple' | 'amber';
  explodedTransform: {
    x: number;
    y: number;
    z: number;
    rotateX: number;
    rotateY: number;
    rotateZ: number;
  };
  details: { label: string; value: string }[];
}

export const DigitalDocumentWallet: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // State interaksi
  const [isOpen, setIsOpen] = useState(false);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(false);

  // Refs untuk 9 ikon yang bergerak pada orbit terluar
  const orbitIconRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Sembilan Ikon 3D Bulat Sesuai Spesifikasi Prompt
  const orbitIconsData = [
    {
      id: 'shield',
      name: 'Shield Check',
      icon: <ShieldCheck className="w-5 h-5 text-emerald-800" />,
      bg: 'bg-gradient-to-tr from-white via-emerald-50 to-lime/40',
      border: 'border-2 border-lime/80',
      glow: 'shadow-[0_0_22px_rgba(165,206,88,0.7),0_10px_25px_rgba(0,0,0,0.45)]',
    },
    {
      id: 'stamp',
      name: 'Stempel',
      icon: <Stamp className="w-4 h-4 text-forest" />,
      bg: 'bg-gradient-to-tr from-[#A5CE58] to-emerald-400',
      border: 'border-2 border-white/90',
      glow: 'shadow-[0_0_22px_rgba(165,206,88,0.75),0_10px_25px_rgba(0,0,0,0.45)]',
    },
    {
      id: 'sparkles',
      name: 'Sparkles',
      icon: <Sparkles className="w-4 h-4 text-forest" />,
      bg: 'bg-gradient-to-tr from-[#A5CE58] to-yellow-300',
      border: 'border-2 border-white/90',
      glow: 'shadow-[0_0_22px_rgba(250,204,21,0.7),0_10px_25px_rgba(0,0,0,0.45)]',
    },
    {
      id: 'fingerprint',
      name: 'Fingerprint',
      icon: <Fingerprint className="w-4 h-4 text-forest" />,
      bg: 'bg-gradient-to-tr from-white to-emerald-200',
      border: 'border-2 border-lime/75',
      glow: 'shadow-[0_0_20px_rgba(165,206,88,0.65),0_10px_25px_rgba(0,0,0,0.45)]',
    },
    {
      id: 'database',
      name: 'Database',
      icon: <Database className="w-4 h-4 text-emerald-900" />,
      bg: 'bg-gradient-to-tr from-emerald-100 to-lime/50',
      border: 'border-2 border-lime/75',
      glow: 'shadow-[0_0_20px_rgba(16,185,129,0.65),0_10px_25px_rgba(0,0,0,0.45)]',
    },
    {
      id: 'trending',
      name: 'Grafik Statistik',
      icon: <TrendingUp className="w-4 h-4 text-emerald-950" />,
      bg: 'bg-gradient-to-tr from-yellow-200 via-lime to-emerald-200',
      border: 'border-2 border-white/90',
      glow: 'shadow-[0_0_22px_rgba(165,206,88,0.7),0_10px_25px_rgba(0,0,0,0.45)]',
    },
    {
      id: 'qrcode',
      name: 'QR Code',
      icon: <QrCode className="w-4 h-4 text-emerald-900" />,
      bg: 'bg-gradient-to-tr from-lime/50 via-white to-emerald-200',
      border: 'border-2 border-lime/75',
      glow: 'shadow-[0_0_20px_rgba(165,206,88,0.65),0_10px_25px_rgba(0,0,0,0.45)]',
    },
    {
      id: 'layers',
      name: 'Layers',
      icon: <Layers className="w-4 h-4 text-forest" />,
      bg: 'bg-gradient-to-tr from-[#A5CE58] via-emerald-300 to-lime',
      border: 'border-2 border-white/90',
      glow: 'shadow-[0_0_24px_rgba(165,206,88,0.8),0_10px_25px_rgba(0,0,0,0.45)]',
    },
    {
      id: 'zap',
      name: 'Lightning',
      icon: <Zap className="w-4 h-4 text-forest" />,
      bg: 'bg-gradient-to-tr from-[#A5CE58] to-yellow-300',
      border: 'border-2 border-white/90',
      glow: 'shadow-[0_0_22px_rgba(250,204,21,0.7),0_10px_25px_rgba(0,0,0,0.45)]',
    },
  ];

  // Deteksi layar sentuh / mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024 || 'ontouchstart' in window);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Animasi Orbit: Muter Terus-Menerus Saat Tertutup, dan Berhenti Berputar Saat Terbuka
  useEffect(() => {
    let animId: number;
    let baseAngle = 0;
    let openFactor = isOpen ? 1 : 0;
    
    const animate = () => {
      // Lerp transisi status buka/tutup secara halus
      const targetFactor = isOpen ? 1 : 0;
      openFactor += (targetFactor - openFactor) * 0.08;

      // HANYA BERPUTAR SAAT TERTUTUP (openFactor mendekati 0)
      // Saat terbuka (openFactor = 1), kecepatan = 0 (berhenti total, tidak muter)
      const currentSpeed = (1 - openFactor) * 0.0038;
      baseAngle = (baseAngle + currentSpeed) % (Math.PI * 2);

      // Radius elips adaptif:
      // Saat tertutup: rx: 335px, ry: 195px (melingkari wallet tertutup secara pas)
      // Saat terbuka: rx: 385px, ry: 265px (mengembang ke luar kartu fitur)
      const rx = 335 + openFactor * 50;
      const ry = 195 + openFactor * 70;

      orbitIconsData.forEach((_, idx) => {
        const el = orbitIconRefs.current[idx];
        if (!el) return;

        // Distribusi 9 ikon merata 360 derajat (2π / 9)
        const angle = baseAngle + (idx * ((Math.PI * 2) / orbitIconsData.length));
        
        // Koordinat parametrik elips
        const x = Math.cos(angle) * rx;
        const y = Math.sin(angle) * ry + (openFactor * 10);
        
        // Efek kedalaman 3D: z bervariasi sesuai posisi orbital
        const z = Math.sin(angle) * 45 + 50;
        
        // Orientasi tetap tegak dengan kemiringan 3D halus menghadap sudut kamera
        const rotY = Math.cos(angle) * 12;
        const rotX = -Math.sin(angle) * 8;
        
        // Ukuran sedikit membesar di foreground (+z) dan mengecil di background (-z)
        const scale = 0.94 + ((Math.sin(angle) + 1) * 0.12);

        el.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateY(${rotY}deg) rotateX(${rotX}deg) scale(${scale})`;
        el.style.opacity = `${0.95 - openFactor * 0.15}`;
        el.style.zIndex = z > 35 ? '48' : '18';
        el.style.pointerEvents = 'auto';
      });

      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [isOpen]);

  // Parallax tilt mengikuti kursor mouse saat bergerak
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateY = ((x - centerX) / centerX) * 10;
    const rotateX = -((y - centerY) / centerY) * 10;
    
    setTilt({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    if (!isMobile) {
      setIsOpen(false);
      setActiveCardId(null);
    }
    setTilt({ x: 0, y: 0 });
  };

  const handleMouseEnter = () => {
    if (!isMobile) {
      setIsOpen(true);
    }
  };

  const handleWalletClick = () => {
    setIsOpen(prev => !prev);
  };

  // 7 Kartu Dokumen Administrasi Desa
  // KOORDINAT DIATUR SECARA PRESISI (EXPANDED FAN FORMATION)
  // AGAR SELURUH 7 KARTU TERLIHAT JELAS 100% TANPA SALING MENUTUPI
  const documentCards: DocumentCard[] = [
    // 1. Baris Atas Kiri: Master Data Penduduk
    {
      id: 'ktp',
      title: 'Master Data Penduduk',
      subtitle: 'Integrasi NIK & Rekap Warga',
      category: 'Database Warga',
      icon: <Fingerprint className="w-4 h-4 text-emerald-400" />,
      badge: 'SIAK READY',
      colorScheme: 'forest',
      explodedTransform: {
        x: -215,
        y: -190,
        z: 110,
        rotateX: 6,
        rotateY: 10,
        rotateZ: -6,
      },
      details: [
        { label: 'Pencarian NIK', value: 'Instan & Akurat' },
        { label: 'Filter Wilayah', value: 'Otomatis RT/RW' },
      ],
    },
    // 2. Baris Tengah Kiri: Manajemen KK & Mutasi
    {
      id: 'kk',
      title: 'Manajemen KK & Mutasi',
      subtitle: 'Pencatatan Struktur Keluarga',
      category: 'Buku Induk KK',
      icon: <Users className="w-4 h-4 text-lime" />,
      badge: 'TERSTANDAR',
      colorScheme: 'emerald',
      explodedTransform: {
        x: -230,
        y: -55,
        z: 100,
        rotateX: 4,
        rotateY: 12,
        rotateZ: -8,
      },
      details: [
        { label: 'Mutasi Warga', value: 'Lahir, Mati & Pindah' },
        { label: 'Cek Duplikasi', value: 'Validasi Otomatis' },
      ],
    },
    // 3. Puncak Atas Tengah: 15+ Template Surat Resmi
    {
      id: 'surat',
      title: '15+ Template Surat Resmi',
      subtitle: 'Otomatisasi Kop & Format Kedinasan',
      category: 'Pembuatan Surat',
      icon: <FileText className="w-4 h-4 text-emerald-300" />,
      badge: 'KOP OTOMATIS',
      colorScheme: 'blue',
      explodedTransform: {
        x: 0,
        y: -225,
        z: 150,
        rotateX: 4,
        rotateY: 0,
        rotateZ: 0,
      },
      details: [
        { label: 'Waktu Cetak', value: '< 2 Menit Siap' },
        { label: 'Format Dokumen', value: 'PDF Ber-Barcode' },
      ],
    },
    // 4. Baris Tengah Kanan: Portal Pengajuan Mandiri
    {
      id: 'pengajuan',
      title: 'Portal Pengajuan Mandiri',
      subtitle: 'Layanan Online Warga 24 Jam',
      category: 'Layanan Mandiri',
      icon: <CheckCircle2 className="w-4 h-4 text-lime" />,
      badge: 'AKSES 24/7',
      colorScheme: 'lime',
      explodedTransform: {
        x: 230,
        y: -55,
        z: 100,
        rotateX: 4,
        rotateY: -12,
        rotateZ: 8,
      },
      details: [
        { label: 'Disposisi Surat', value: 'Verifikasi Kades' },
        { label: 'Notifikasi', value: 'WhatsApp Real-Time' },
      ],
    },
    // 5. Baris Atas Kanan: Dashboard Analitik Desa
    {
      id: 'laporan',
      title: 'Dashboard Analitik Desa',
      subtitle: 'Grafik Demografi & SPJ Otomatis',
      category: 'Statistik & SPJ',
      icon: <BarChart3 className="w-4 h-4 text-emerald-400" />,
      badge: 'SPJ OTOMATIS',
      colorScheme: 'purple',
      explodedTransform: {
        x: 215,
        y: -190,
        z: 110,
        rotateX: 6,
        rotateY: -10,
        rotateZ: 6,
      },
      details: [
        { label: 'Laporan Desa', value: 'Rekap Bulanan SPJ' },
        { label: 'Standar Format', value: 'Kompatibel Perbup' },
      ],
    },
    // 6. Sayap Bawah Kiri: Cloud Database Multi-Tenant
    {
      id: 'database',
      title: 'Cloud Database SIAK',
      subtitle: 'Multi-Tenant Khusus per Desa',
      category: 'Infrastruktur',
      icon: <Database className="w-4 h-4 text-lime" />,
      badge: 'TERENKRIPSI',
      colorScheme: 'amber',
      explodedTransform: {
        x: -185,
        y: 80,
        z: 90,
        rotateX: 2,
        rotateY: 14,
        rotateZ: -5,
      },
      details: [
        { label: 'Keamanan Data', value: 'AES-256 Bit' },
        { label: 'Jaminan Server', value: 'SLA Uptime 99.9%' },
      ],
    },
    // 7. Sayap Bawah Kanan: Tanda Tangan Digital & QR
    {
      id: 'tte',
      title: 'Tanda Tangan Digital & QR',
      subtitle: 'TTE Kades Sah Anti-Pemalsuan',
      category: 'Legalitas Dokumen',
      icon: <QrCode className="w-4 h-4 text-emerald-300" />,
      badge: 'BSrE RESMI',
      colorScheme: 'forest',
      explodedTransform: {
        x: 185,
        y: 80,
        z: 90,
        rotateX: 2,
        rotateY: -14,
        rotateZ: 5,
      },
      details: [
        { label: 'Verifikasi Cepat', value: 'Scan QR Seketika' },
        { label: 'Kekuatan Hukum', value: 'Sah UU ITE Resmi' },
      ],
    },
  ];

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleWalletClick}
      className="relative w-full min-h-[300px] xs:min-h-[360px] sm:min-h-[460px] md:min-h-[520px] lg:min-h-[580px] flex items-center justify-center select-none py-2 mt-0 lg:-mt-6 overflow-visible cursor-pointer group"
      style={{ perspective: '1400px' }}
    >
      {/* 
        AMBIENT ATMOSPHERE & GLOWING BACKDROP
        Cahaya volumetrik lembut di belakang panggung
      */}
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] sm:w-[520px] sm:h-[520px] bg-gradient-to-tr from-lime/25 via-emerald-500/20 to-transparent rounded-full blur-3xl pointer-events-none transition-all duration-700 ease-out"
        style={{
          transform: `translate(-50%, -50%) scale(${isOpen ? 1.3 : 0.95})`,
          opacity: isOpen ? 0.9 : 0.6,
        }}
      />
      <div className="absolute top-1/3 left-1/3 w-64 h-64 bg-emerald-400/10 rounded-full blur-2xl pointer-events-none" />

      {/* 
        NEON ORBITAL RINGS & ENERGY LINES BACKGROUND
        Garis orbit melingkar elips dengan aksen Lime Green (#A5CE58).
        Garis terluar (rx: 380, ry: 260) adalah lintasan tepat yang dilalui oleh 9 ikon!
      */}
      <svg 
        className="absolute inset-0 w-full h-full pointer-events-none overflow-visible z-0" 
        viewBox="0 0 900 660" 
        fill="none"
      >
        <defs>
          <linearGradient id="walletNeonLime" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#A5CE58" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#10B981" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#A5CE58" stopOpacity="0.2" />
          </linearGradient>
          <filter id="neonBlur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Orbit Terluar: Lintasan 9 Ikon 3D Berputar (rx: 380, ry: 260) */}
        <ellipse 
          cx="450" 
          cy="330" 
          rx="380" 
          ry="260" 
          stroke="url(#walletNeonLime)" 
          strokeWidth="2.5" 
          strokeDasharray="14 10"
          filter="url(#neonBlur)"
          className={`transition-opacity duration-700 ${isOpen ? 'opacity-85' : 'opacity-40'}`} 
        />

        {/* Orbit Tengah Pendukung (rx: 300, ry: 195) */}
        <ellipse 
          cx="450" 
          cy="330" 
          rx="300" 
          ry="195" 
          stroke="#A5CE58" 
          strokeWidth="1.2" 
          strokeDasharray="6 6" 
          opacity={isOpen ? 0.45 : 0.25} 
        />

        {/* Orbit Dalam Pendukung (rx: 220, ry: 130) */}
        <ellipse 
          cx="450" 
          cy="330" 
          rx="220" 
          ry="130" 
          stroke="#10B981" 
          strokeWidth="1" 
          opacity={isOpen ? 0.35 : 0.18} 
        />
      </svg>

      {/* 
        PANGGUNG UTAMA 3D (3D SCENE STAGE)
        - Outer container: mengatur responsive scaling & floating idle animation
        - Inner stage: mengatur rotasi 3D tilt mengikuti kursor mouse
      */}
      <div className={`relative z-10 w-full max-w-[500px] sm:max-w-[560px] h-[400px] sm:h-[440px] flex items-center justify-center transform scale-[0.52] xs:scale-[0.62] sm:scale-[0.78] md:scale-[0.88] lg:scale-100 ${!isOpen ? 'animate-wallet-idle' : ''}`}>
        <div 
          className="relative w-full h-full flex items-center justify-center transition-transform duration-300 ease-out"
          style={{
            transformStyle: 'preserve-3d',
            transform: `rotateX(${tilt.x + (isOpen ? -6 : -2)}deg) rotateY(${tilt.y + (isOpen ? 0 : 4)}deg) translateZ(0px)`,
          }}
        >

          {/* ============================================================ */}
          {/* 9 IKON 3D BULAT YANG MENGORBIT DI LINTASAN TERLUAR SECARA KONTINU */}
          {/* ============================================================ */}
          {orbitIconsData.map((item, idx) => (
            <div
              key={item.id}
              ref={el => { orbitIconRefs.current[idx] = el; }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 select-none will-change-transform pointer-events-none"
              style={{
                transformStyle: 'preserve-3d',
              }}
              title={item.name}
            >
              <div 
                className={`relative w-11 h-11 sm:w-12 sm:h-12 rounded-full ${item.bg} ${item.border} ${item.glow} flex items-center justify-center text-forest font-black backdrop-blur-xs transition-shadow duration-300 hover:scale-115 cursor-pointer`}
              >
                {item.icon}
                
                {/* Refleksi Glossy Halus */}
                <div className="absolute top-0.5 left-1.5 right-1.5 h-3 bg-gradient-to-b from-white/70 to-transparent rounded-t-full pointer-events-none" />
              </div>
            </div>
          ))}

          {/* ============================================================ */}
          {/* KELOMPOK 7 KARTU DOKUMEN DIGITAL (TERSEBAR LEGA & 100% TERBACA) */}
          {/* ============================================================ */}
          {documentCards.map((card, idx) => {
            const isCardActive = activeCardId === card.id;
            
            const transformStyle = isOpen
              ? `translate3d(${card.explodedTransform.x}px, ${card.explodedTransform.y}px, ${card.explodedTransform.z + (isCardActive ? 45 : 0)}px) 
                 rotateX(${card.explodedTransform.rotateX}deg) 
                 rotateY(${card.explodedTransform.rotateY}deg) 
                 rotateZ(${card.explodedTransform.rotateZ}deg) 
                 scale(${isCardActive ? 1.06 : 1})`
              : `translate3d(0px, ${-idx * 6 - 8}px, ${-idx * 5 + 10}px) 
                 rotateX(-10deg) 
                 rotateY(0deg) 
                 rotateZ(${(idx - 3) * 1.5}deg) 
                 scale(${1 - idx * 0.025})`;

            return (
              <div
                key={card.id}
                onMouseEnter={(e) => {
                  e.stopPropagation();
                  if (isOpen) setActiveCardId(card.id);
                }}
                onMouseLeave={(e) => {
                  e.stopPropagation();
                  setActiveCardId(null);
                }}
                className="absolute w-[200px] sm:w-[215px] h-[116px] sm:h-[122px] rounded-xl p-3 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] cursor-pointer select-none"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: transformStyle,
                  transitionDelay: isOpen ? `${idx * 40}ms` : `${(documentCards.length - idx) * 25}ms`,
                  zIndex: isCardActive ? 50 : 25 + idx,
                  background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(240, 248, 245, 0.94) 100%)',
                  boxShadow: isCardActive
                    ? '0 25px 50px -10px rgba(0, 0, 0, 0.5), 0 0 25px rgba(165, 206, 88, 0.6)'
                    : isOpen
                      ? '0 15px 35px -8px rgba(0, 0, 0, 0.4), 0 2px 8px rgba(7, 53, 45, 0.15)'
                      : '0 6px 16px -4px rgba(0, 0, 0, 0.3)',
                  border: isCardActive 
                    ? '2px solid #A5CE58' 
                    : isOpen 
                      ? '1.5px solid rgba(165, 206, 88, 0.4)' 
                      : '1px solid rgba(255, 255, 255, 0.6)',
                }}
              >
                {/* Header Kartu: Kategori & Badge */}
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-md bg-forest text-lime flex items-center justify-center shrink-0 shadow-sm">
                      {card.icon}
                    </div>
                    <span className="text-[9px] font-bold text-forest tracking-tight uppercase truncate max-w-[95px]">
                      {card.category}
                    </span>
                  </div>
                  <span className="text-[8px] font-extrabold px-1.5 py-0.5 rounded bg-lime/25 text-forest border border-lime/40">
                    {card.badge}
                  </span>
                </div>

                {/* Judul & Subtitle Dokumen */}
                <div className="mt-0.5">
                  <h4 className="text-[11px] font-black text-forest tracking-tight truncate leading-tight">
                    {card.title}
                  </h4>
                  <p className="text-[9px] text-textMuted truncate mt-0.5 font-medium">
                    {card.subtitle}
                  </p>
                </div>

                {/* Garis Aksen & Detail Grid */}
                <div className="mt-2 pt-1.5 border-t border-slate-200/80 grid grid-cols-2 gap-1 text-[8.5px]">
                  {card.details.map((det, dIdx) => (
                    <div key={dIdx} className="truncate">
                      <span className="text-slate-600 block leading-none">{det.label}</span>
                      <span className="font-bold text-forest mt-0.5 block truncate leading-tight">
                        {det.value}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Sudut Hologram */}
                <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-lime/80 shadow-[0_0_6px_#A5CE58]" />
              </div>
            );
          })}

          {/* ============================================================ */}
          {/* OBJEK UTAMA: DIGITAL DOCUMENT WALLET (FOLDER PEMBUNGKUS 3D)  */}
          {/* DITURUNKAN KE BAWAH SAAT TERBUKA AGAR KARTU TIDAK TERTUTUPI  */}
          {/* ============================================================ */}
          <div 
            className="relative w-[270px] sm:w-[300px] h-[165px] sm:h-[180px] transition-transform duration-600 ease-out z-25"
            style={{
              transformStyle: 'preserve-3d',
              transform: `translate3d(0px, ${isOpen ? 175 : 15}px, 0px) rotateX(${isOpen ? 36 : 12}deg)`,
            }}
          >
            {/* PELAT BELAKANG (Back Plate of the Wallet) */}
            <div 
              className="absolute inset-0 rounded-2xl border-2 border-white/20 transition-all duration-600 ease-out overflow-hidden"
              style={{
                transform: `translate3d(0px, 0px, ${isOpen ? -35 : -15}px) rotateX(${isOpen ? -20 : 0}deg)`,
                background: 'linear-gradient(145deg, #052620 0%, #07352D 50%, #031713 100%)',
                boxShadow: '0 30px 60px rgba(0, 0, 0, 0.7), inset 0 2px 4px rgba(255, 255, 255, 0.2)',
              }}
            >
              {/* Interior Saku Belakang */}
              <div className="absolute inset-x-0 bottom-0 h-12 bg-white/5 border-t border-white/10" />
              <div className="absolute top-3 left-4 text-[9px] font-mono text-lime/50 tracking-widest uppercase">
                SID STORAGE SYSTEM • SECURE VAULT
              </div>
            </div>

            {/* ELASTIC STRAP / TENSION BAND (Pita Penjepit Kartu di Tengah) */}
            <div 
              className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-7 sm:h-8 transition-all duration-600 ease-out z-30 pointer-events-none"
              style={{
                transform: `translate3d(0px, 0px, ${isOpen ? 15 : 8}px) scaleX(${isOpen ? 1.05 : 1})`,
              }}
            >
              <div 
                className="w-full h-full rounded-md flex items-center justify-between px-3 border transition-all duration-500"
                style={{
                  background: isOpen 
                    ? 'linear-gradient(90deg, rgba(165,206,88,0.95), rgba(16,185,129,0.95))' 
                    : 'linear-gradient(90deg, rgba(7,53,45,0.9), rgba(24,61,53,0.95))',
                  borderColor: isOpen ? '#A5CE58' : 'rgba(165,206,88,0.5)',
                  boxShadow: isOpen 
                    ? '0 0 25px rgba(165, 206, 88, 0.7), 0 8px 20px rgba(0,0,0,0.5)' 
                    : '0 4px 12px rgba(0, 0, 0, 0.4)',
                }}
              >
                <div className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${isOpen ? 'bg-forest animate-ping' : 'bg-lime'}`} />
                  <span className={`text-[10px] font-extrabold tracking-wider uppercase ${isOpen ? 'text-forest' : 'text-lime'}`}>
                    {isOpen ? 'DOKUMEN TERBUKA' : 'KANTOR DESA DIGITAL'}
                  </span>
                </div>
                <div className={`text-[10px] font-black ${isOpen ? 'text-forest' : 'text-white'}`}>
                  7 FITUR
                </div>
              </div>
            </div>

            {/* PELAT DEPAN / PENUTUP FOLDER (Glossy Front Plate) */}
            <div 
              className="absolute inset-0 rounded-2xl border-2 border-white/30 transition-all duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] overflow-hidden z-20 cursor-pointer"
              style={{
                transformOrigin: 'bottom center',
                transform: isOpen 
                  ? 'translate3d(0px, 45px, 35px) rotateX(-50deg)' 
                  : 'translate3d(0px, 0px, 15px) rotateX(0deg)',
                background: 'linear-gradient(135deg, #0e5c4e 0%, #07352D 45%, #052620 100%)',
                boxShadow: isOpen
                  ? '0 35px 70px rgba(0,0,0,0.8), 0 0 30px rgba(165, 206, 88, 0.3)'
                  : '0 20px 45px rgba(0,0,0,0.6), inset 0 2px 6px rgba(255, 255, 255, 0.3)',
              }}
            >
              {/* Glossy Specular Reflection Sheen */}
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent pointer-events-none" />
              <div className="absolute -top-12 -left-12 w-40 h-40 bg-lime/20 rounded-full blur-xl pointer-events-none" />

              {/* Konten Pelat Depan: Logo & Emblem Resmi */}
              <div className="relative h-full flex flex-col justify-between p-4 sm:p-5">
                
                {/* Header Pelat Depan */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-lime text-forest flex items-center justify-center font-black shadow-glow-lime">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[11px] font-black tracking-tight text-white block leading-none">
                        SID WALLET
                      </span>
                      <span className="text-[8px] font-mono text-emerald-300 font-bold tracking-wider">
                        VILLAGE E-GOV
                      </span>
                    </div>
                  </div>

                  <div className="w-7 h-7 rounded-full bg-forest-surface/80 border border-lime/40 flex items-center justify-center text-lime shadow-inner">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                </div>

                {/* Badan Pelat Depan: Chip Emas & Teks Status */}
                <div className="flex items-end justify-between">
                  <div>
                    {/* Smart Chip 3D Emboss */}
                    <div className="w-9 h-7 rounded bg-gradient-to-tr from-amber-300 via-yellow-400 to-amber-200 border border-yellow-200 shadow-md flex items-center justify-center mb-2">
                      <div className="w-6 h-4 border border-amber-600/50 rounded-xs grid grid-cols-2 gap-0.5">
                        <div className="border-r border-amber-600/40" />
                        <div />
                      </div>
                    </div>
                    <div className="text-[10px] font-mono font-bold text-white/90 tracking-widest">
                      DESA SUKAMAJU 2026
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[9px] font-semibold text-emerald-200 block">
                      {isOpen ? 'Klik untuk Menutup' : 'Arahkan untuk Buka'}
                    </span>
                    <div className="flex items-center justify-end gap-1 mt-0.5 text-lime font-bold text-[10px]">
                      <span>{isOpen ? 'TERBUKA' : 'TERKUNCI'}</span>
                      <ArrowUpRight className={`w-3 h-3 transition-transform duration-300 ${isOpen ? 'rotate-90' : ''}`} />
                    </div>
                  </div>
                </div>

              </div>

              {/* Garis Aksen Bawah (Lime Green Glow) */}
              <div className="absolute inset-x-0 bottom-0 h-1.5 bg-gradient-to-r from-transparent via-lime to-transparent" />
            </div>

          </div>

        </div>
      </div>

    </div>
  );
};
