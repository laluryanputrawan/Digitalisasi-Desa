import React, { useState, useEffect, useRef } from 'react';
import { 
  Check, 
  ArrowRight, 
  MessageSquare, 
  Building, 
  ShieldAlert, 
  Send, 
  X, 
  Star,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

import { PackagePricingConfig, BillingDuration } from '../types/pricing';
import { defaultPackagesConfig } from '../data/mockData';
import { getPublicPlans } from '../services/saasSidService';
import { convertPlansToPackageConfigs } from '../utils/planConverter';

export type { BillingDuration, PackageFeature, PackagePricingConfig } from '../types/pricing';
export { defaultPackagesConfig };

interface PricingProps {
  customConfig?: PackagePricingConfig[];
  onSelectPackage?: (pkg: PackagePricingConfig, duration: BillingDuration) => void;
}

// Batas jumlah fitur standar yang ditampilkan pada tinggi awal
const INITIAL_VISIBLE_FEATURES = 6;

export const Pricing: React.FC<PricingProps> = ({ customConfig, onSelectPackage }) => {
  const [selectedDuration, setSelectedDuration] = useState<BillingDuration>('12');
  
  // State untuk paket yang dipilih (klik permanen)
  const [activePackageId, setActivePackageId] = useState<string | null>(null);

  // State untuk kursor yang sedang mengarah (hover aktif real-time)
  const [hoveredPackageId, setHoveredPackageId] = useState<string | null>(null);
  
  // State independen expand/collapse per-card
  const [expandedCards, setExpandedCards] = useState<{ [pkgId: string]: boolean }>({});

  // State modal formulir pendaftaran
  const [modalPackage, setModalPackage] = useState<PackagePricingConfig | null>(null);

  // State paket tersinkronisasi langsung dari Manajemen Paket Admin
  const [livePackages, setLivePackages] = useState<PackagePricingConfig[]>(
    customConfig || defaultPackagesConfig
  );

  useEffect(() => {
    if (customConfig) {
      setLivePackages(customConfig);
      return;
    }

    let isMounted = true;
    const fetchLatestPlans = () => {
      getPublicPlans().then(res => {
        if (isMounted && res.data && res.data.length > 0) {
          const converted = convertPlansToPackageConfigs(res.data);
          if (converted.length > 0) {
            setLivePackages(converted);
          }
        }
      }).catch(err => {
        console.warn('[Pricing] Gagal memuat paket dari service:', err);
      });
    };

    fetchLatestPlans();

    // Dengarkan perubahan real-time dari Dashboard Super Admin
    const handlePlansUpdated = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail?.plans) {
        const converted = convertPlansToPackageConfigs(customEvent.detail.plans);
        if (converted.length > 0) {
          setLivePackages(converted);
        }
      } else {
        fetchLatestPlans();
      }
    };

    window.addEventListener('saas_sid_plans_updated', handlePlansUpdated);
    return () => {
      isMounted = false;
      window.removeEventListener('saas_sid_plans_updated', handlePlansUpdated);
    };
  }, [customConfig]);

  const packages = customConfig || livePackages;

  // Scroll carousel ref & states
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScrollState = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    const timer = setTimeout(checkScrollState, 100);
    const el = scrollContainerRef.current;
    if (el) {
      el.addEventListener('scroll', checkScrollState, { passive: true });
      window.addEventListener('resize', checkScrollState);
      return () => {
        clearTimeout(timer);
        el.removeEventListener('scroll', checkScrollState);
        window.removeEventListener('resize', checkScrollState);
      };
    }
    return () => clearTimeout(timer);
  }, [packages]);

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const cardWidth = container.firstElementChild?.clientWidth || 280;
      const scrollDistance = cardWidth + 24;
      container.scrollBy({
        left: direction === 'left' ? -scrollDistance : scrollDistance,
        behavior: 'smooth'
      });
    }
  };

  const formatRupiah = (num: number) => {
    return 'Rp' + num.toLocaleString('id-ID');
  };

  const handleCardClick = (pkg: PackagePricingConfig) => {
    setActivePackageId(pkg.id);
  };

  const handleCtaClick = (e: React.MouseEvent, pkg: PackagePricingConfig) => {
    e.stopPropagation();
    setActivePackageId(pkg.id);
    if (onSelectPackage) {
      onSelectPackage(pkg, selectedDuration);
    } else {
      setModalPackage(pkg);
    }
  };

  const toggleExpand = (pkgId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedCards(prev => ({
      ...prev,
      [pkgId]: !prev[pkgId]
    }));
  };

  // Konfigurasi tema warna aktif tiap paket
  const getPackageActiveStyles = (id: string) => {
    switch (id) {
      case 'basic':
        return {
          bg: 'bg-[#EFF6FF]',
          border: 'border-[#3B82F6]',
          ring: 'ring-4 ring-[#3B82F6]/15',
          topStripe: 'bg-[#3B82F6]',
          button: 'bg-[#3B82F6] hover:bg-blue-600 text-white shadow-md shadow-blue-500/25',
          badge: 'bg-[#3B82F6] text-white border-[#3B82F6]',
          checkIcon: 'bg-blue-100 text-[#3B82F6]',
          indicator: 'bg-[#3B82F6] text-white',
          toggleBtn: 'text-blue-700 hover:text-blue-900 hover:bg-blue-100/60',
          shadow: 'shadow-xl shadow-blue-500/10',
        };
      case 'premium':
        return {
          bg: 'bg-[#F0FDF4]',
          border: 'border-[#16A34A]',
          ring: 'ring-4 ring-[#16A34A]/15',
          topStripe: 'bg-[#16A34A]',
          button: 'bg-[#16A34A] hover:bg-green-700 text-white shadow-md shadow-green-600/25',
          badge: 'bg-[#16A34A] text-white border-[#16A34A]',
          checkIcon: 'bg-green-100 text-[#16A34A]',
          indicator: 'bg-[#16A34A] text-white',
          toggleBtn: 'text-green-700 hover:text-green-900 hover:bg-green-100/60',
          shadow: 'shadow-xl shadow-green-600/10',
        };
      case 'pro':
        return {
          bg: 'bg-[#E8F5E9]',
          border: 'border-[#07352D]',
          ring: 'ring-4 ring-[#A5CE58]/35',
          topStripe: 'bg-gradient-to-r from-[#07352D] via-[#A5CE58] to-[#07352D]',
          button: 'bg-[#07352D] hover:bg-forest-light text-[#A5CE58] font-bold shadow-lg shadow-forest/20 shadow-glow-lime/25',
          badge: 'bg-[#07352D] text-[#A5CE58] border-[#07352D]',
          checkIcon: 'bg-[#07352D] text-[#A5CE58]',
          indicator: 'bg-[#07352D] text-[#A5CE58]',
          toggleBtn: 'text-forest hover:text-forest-dark hover:bg-forest/10 font-bold',
          shadow: 'shadow-2xl shadow-forest/15',
        };
      case 'enterprise':
        return {
          bg: 'bg-[#FAF5FF]',
          border: 'border-[#7E22CE]',
          ring: 'ring-4 ring-[#7E22CE]/15',
          topStripe: 'bg-[#7E22CE]',
          button: 'bg-[#7E22CE] hover:bg-purple-800 text-white shadow-md shadow-purple-600/25',
          badge: 'bg-[#7E22CE] text-white border-[#7E22CE]',
          checkIcon: 'bg-purple-100 text-[#7E22CE]',
          indicator: 'bg-[#7E22CE] text-white',
          toggleBtn: 'text-purple-700 hover:text-purple-900 hover:bg-purple-100/60',
          shadow: 'shadow-xl shadow-purple-600/10',
        };
      default:
        return {
          bg: 'bg-emerald-50/70',
          border: 'border-forest',
          ring: 'ring-4 ring-forest/15',
          topStripe: 'bg-forest',
          button: 'bg-forest hover:bg-forest-dark text-white font-bold shadow-md shadow-forest/20',
          badge: 'bg-forest text-white border-forest',
          checkIcon: 'bg-emerald-100 text-forest',
          indicator: 'bg-forest text-white',
          toggleBtn: 'text-forest hover:text-forest-dark hover:bg-forest/10 font-bold',
          shadow: 'shadow-xl shadow-forest/10',
        };
    }
  };

  return (
    <section id="paket" className="py-20 md:py-28 bg-bgMint/60 relative overflow-hidden">
      {/* Background Ambient Glow */}
      <div className="absolute top-1/4 -right-24 w-96 h-96 bg-lime/15 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-10 -left-24 w-96 h-96 bg-forest/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-forest tracking-tight">
            Paket Berlangganan Sistem Informasi Desa
          </h2>
          
          <p className="mt-3 text-textMuted text-sm sm:text-base leading-relaxed">
            Pilih paket yang paling tepat untuk kebutuhan tata kelola administrasi kantor desa Anda.
          </p>
        </div>

        {/* 1. Pilihan Durasi Langganan */}
        <div className="flex flex-col items-center justify-center mb-10 sm:mb-12">
          <div className="flex flex-wrap sm:inline-flex items-center justify-center gap-1 p-1.5 bg-white rounded-2xl border border-softGreen shadow-soft max-w-full">
            <button
              onClick={() => setSelectedDuration('12')}
              className={`relative px-3.5 xs:px-4 sm:px-7 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer flex items-center gap-1.5 sm:gap-2 ${
                selectedDuration === '12'
                  ? 'bg-forest text-lime shadow-md'
                  : 'text-textPrimary hover:text-forest hover:bg-bgMint'
              }`}
            >
              <span>12 Bulan</span>
              <span className={`text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full font-extrabold whitespace-nowrap ${
                selectedDuration === '12' 
                  ? 'bg-lime text-forest' 
                  : 'bg-softGreen text-forest'
              }`}>
                <span className="sm:hidden">Hemat 25%</span>
                <span className="hidden sm:inline">Paling Hemat s/d 25%</span>
              </span>
            </button>

            <button
              onClick={() => setSelectedDuration('6')}
              className={`px-3.5 xs:px-4 sm:px-7 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                selectedDuration === '6'
                  ? 'bg-forest text-lime shadow-md'
                  : 'text-textPrimary hover:text-forest hover:bg-bgMint'
              }`}
            >
              6 Bulan
            </button>

            <button
              onClick={() => setSelectedDuration('3')}
              className={`px-3.5 xs:px-4 sm:px-7 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                selectedDuration === '3'
                  ? 'bg-forest text-lime shadow-md'
                  : 'text-textPrimary hover:text-forest hover:bg-bgMint'
              }`}
            >
              3 Bulan
            </button>
          </div>
        </div>

        {/* 
          2. Kartu Paket Berlangganan: Susunan Horizontal Carousel
        */}
        <div className="relative group/carousel">
          {/* Tombol Geser Kiri */}
          {canScrollLeft && (
            <button
              type="button"
              onClick={() => handleScroll('left')}
              aria-label="Geser ke kiri"
              className="absolute left-1 sm:-left-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/95 backdrop-blur-md border border-slate-200 text-forest hover:bg-forest hover:text-lime shadow-xl flex items-center justify-center cursor-pointer transition-all hover:scale-105 active:scale-95 animate-in fade-in duration-200"
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
            </button>
          )}

          {/* Tombol Geser Kanan */}
          {canScrollRight && (
            <button
              type="button"
              onClick={() => handleScroll('right')}
              aria-label="Geser ke kanan"
              className="absolute right-1 sm:-right-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/95 backdrop-blur-md border border-slate-200 text-forest hover:bg-forest hover:text-lime shadow-xl flex items-center justify-center cursor-pointer transition-all hover:scale-105 active:scale-95 animate-in fade-in duration-200"
            >
              <ChevronRight className="w-5 h-5 stroke-[2.5]" />
            </button>
          )}

          {/* Track Horizontal Carousel */}
          <div 
            ref={scrollContainerRef}
            className="pricing-carousel flex gap-6 overflow-x-auto pb-6 pt-2 px-1 scroll-smooth snap-x snap-mandatory items-stretch"
          >
            {packages.map((pkg) => {
              const isSelected = activePackageId === pkg.id;
              const isHovered = hoveredPackageId === pkg.id;
              const isColored = isSelected || isHovered;
              
              const isPro = pkg.popular;
              const currentPricing = pkg.pricing[selectedDuration];
              const hasConfiguredPrice = currentPricing && currentPricing.discountPrice !== undefined;
              const activeStyles = getPackageActiveStyles(pkg.id);

              const hasMoreFeatures = pkg.features.length > INITIAL_VISIBLE_FEATURES;
              const isExpanded = !!expandedCards[pkg.id];
              
              // Fitur yang ditampilkan:
              // Jika belum di-expand, tampilkan HANYA 6 fitur pertama
              // Jika di-expand, tampilkan SELURUH fitur (dengan scroll internal pada batas tinggi 188px)
              const displayedFeatures = isExpanded 
                ? pkg.features 
                : pkg.features.slice(0, INITIAL_VISIBLE_FEATURES);

              return (
                <div
                  key={pkg.id}
                  onClick={() => handleCardClick(pkg)}
                  onMouseEnter={() => setHoveredPackageId(pkg.id)}
                  onMouseLeave={() => setHoveredPackageId(null)}
                  className={`w-[84vw] max-w-[340px] sm:max-w-none sm:w-[320px] md:w-[calc((100%-24px)/2)] lg:w-[calc((100%-48px)/3)] xl:w-[calc((100%-72px)/4)] min-w-[260px] shrink-0 snap-start rounded-2xl transition-all duration-300 ease-out flex flex-col justify-between relative overflow-hidden cursor-pointer select-none border-2 min-h-[560px] sm:h-[610px] sm:min-h-[610px] sm:max-h-[610px] ${
                    isColored
                      ? `${activeStyles.bg} ${activeStyles.border} ${activeStyles.ring} ${activeStyles.shadow} -translate-y-1`
                      : 'bg-white border-slate-200 hover:border-slate-300 shadow-soft'
                  }`}
                >
                  {/* Garis Aksen Bagian Atas */}
                  <div 
                    className={`h-2 w-full transition-all duration-300 ${
                      isColored 
                        ? activeStyles.topStripe 
                        : 'bg-transparent'
                    }`} 
                  />

                  {/* Bagian Konten Atas: Header, Nama, Deskripsi */}
                  <div className="p-6 pb-2">
                    
                    {/* Baris Badge & Indikator Pilihan (Tinggi Presisi h-7) */}
                    <div className="mb-2.5 flex items-center justify-between h-7">
                      <span 
                        className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border transition-all duration-300 ${
                          isColored
                            ? activeStyles.badge
                            : isPro
                              ? 'bg-lime/30 text-forest border-lime/50 font-extrabold'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {isPro && <Star className={`w-3 h-3 ${isColored ? 'fill-[#A5CE58] text-[#A5CE58]' : 'fill-forest text-forest'}`} />}
                        <span>{pkg.tierTag}</span>
                      </span>

                      {/* Indikator Terpilih Saat Card Aktif */}
                      {isSelected && (
                        <span className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full shadow-sm animate-in fade-in zoom-in-75 duration-200 ${activeStyles.indicator}`}>
                          <CheckCircle2 className="w-3 h-3 stroke-[2.5]" />
                          <span>Terpilih</span>
                        </span>
                      )}
                    </div>

                    {/* Nama Paket (Tinggi Presisi h-14: Mendukung 1 & 2 Baris Tanpa Geser Elemen Bawah) */}
                    <div className="h-14 flex items-center">
                      <h3 className="text-xl font-extrabold text-forest tracking-tight line-clamp-2 leading-snug">
                        {pkg.name}
                      </h3>
                    </div>

                    {/* Deskripsi Singkat (Tinggi Presisi h-11) */}
                    <p className="text-xs text-textMuted leading-relaxed mt-1 h-11 flex items-start overflow-hidden line-clamp-2">
                      {pkg.description}
                    </p>

                    {/* Garis Pembatas Halus */}
                    <hr className={`my-3 transition-colors ${isColored ? 'border-black/10' : 'border-slate-100'}`} />

                    {/* Tampilan Harga (Tinggi Presisi h-[68px]) */}
                    <div className="h-[68px] flex flex-col justify-end">
                      {hasConfiguredPrice ? (
                        <>
                          <div className="h-4 flex items-center gap-2 mb-1">
                            {currentPricing.originalPrice && currentPricing.originalPrice > (currentPricing.discountPrice || 0) ? (
                              <>
                                <span className="text-xs text-textMuted/60 line-through">
                                  {formatRupiah(currentPricing.originalPrice)}
                                </span>
                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded transition-colors ${
                                  isColored ? 'bg-white text-forest shadow-xs' : 'bg-softGreen text-forest'
                                }`}>
                                  Hemat {Math.round(((currentPricing.originalPrice - (currentPricing.discountPrice || 0)) / currentPricing.originalPrice) * 100)}%
                                </span>
                              </>
                            ) : null}
                          </div>

                          <div className="text-2xl sm:text-[1.7rem] font-extrabold text-forest tracking-tight leading-none">
                            {formatRupiah(currentPricing.discountPrice || 0)}
                          </div>

                          <span className="text-[11px] text-textMuted font-medium mt-1">
                            per kantor desa / {selectedDuration} bulan
                          </span>
                        </>
                      ) : (
                        <>
                          <div className="h-4 mb-1"></div>
                          <div className="text-2xl sm:text-[1.7rem] font-extrabold text-forest tracking-tight leading-none">
                            Hubungi Kami
                          </div>
                          <span className="text-[11px] text-textMuted font-medium mt-1">
                            Penyesuaian kebutuhan khusus instansi
                          </span>
                        </>
                      )}
                    </div>

                    {/* Tombol CTA (Tinggi Presisi h-11) */}
                    <div className="mt-3.5">
                      <button
                        onClick={(e) => handleCtaClick(e, pkg)}
                        className={`w-full h-11 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
                          isColored
                            ? activeStyles.button
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                        }`}
                      >
                        <span>{pkg.ctaText}</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </div>

                  {/* Garis Pemisah Fitur (Tinggi Presisi h-7) */}
                  <div className="px-6">
                    <div className={`border-t pt-2 pb-1 h-7 flex items-center justify-between transition-colors ${isColored ? 'border-black/10' : 'border-slate-100'}`}>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-textMuted block">
                        Fitur yang didapatkan:
                      </span>
                    </div>
                  </div>

                  {/* 
                    Daftar Fitur:
                    Tinggi area fitur terkunci seragam persis 188px (setara 6 baris fitur).
                    Jika kurang dari 6 fitur, sisa ruang tetap ada agar tinggi card tidak berubah.
                    Jika lebih dari 6 fitur dan di-expand, scroll internal aktif tanpa mengubah ukuran card!
                  */}
                  <div className="px-6 pb-4 pt-0.5 flex-grow flex flex-col justify-between">
                    <div className="h-[188px] min-h-[188px] max-h-[188px]">
                      <ul className={`h-full space-y-1 ${isExpanded ? 'overflow-y-auto pr-1.5 custom-scrollbar' : 'overflow-hidden'}`}>
                        {displayedFeatures.map((feat, idx) => (
                          <li 
                            key={idx} 
                            className={`h-7 min-h-[28px] flex items-center gap-2.5 text-xs leading-none shrink-0 ${
                              idx >= INITIAL_VISIBLE_FEATURES ? 'animate-in fade-in slide-in-from-top-1 duration-200' : ''
                            }`}
                          >
                            {feat.included ? (
                              <>
                                <div 
                                  className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 transition-colors duration-300 ${
                                    isColored
                                      ? activeStyles.checkIcon
                                      : 'bg-slate-100 text-slate-500'
                                  }`}
                                >
                                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                                </div>
                                <span className={`truncate ${feat.highlight ? 'font-bold text-forest' : 'font-medium text-textPrimary/90'}`}>
                                  {feat.text}
                                </span>
                              </>
                            ) : (
                              <>
                                <div className="w-4 h-4 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center shrink-0">
                                  <X className="w-2.5 h-2.5 stroke-[2.5]" />
                                </div>
                                <span className="text-slate-400 line-through decoration-slate-300 truncate">
                                  {feat.text}
                                </span>
                              </>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* 
                      Slot Bawah Kartu: Tinggi seragam h-10 (40px) di semua kartu.
                      Jika fitur <= 6, tombol tidak muncul dan slot tetap menjaga tinggi card rata!
                    */}
                    <div className="h-10 mt-1.5 pt-1.5 border-t border-slate-100/70 flex items-center">
                      {hasMoreFeatures ? (
                        <button
                          type="button"
                          onClick={(e) => toggleExpand(pkg.id, e)}
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold py-1 px-2.5 rounded-lg transition-all duration-200 cursor-pointer ${
                            isColored 
                              ? activeStyles.toggleBtn 
                              : 'text-textMuted hover:text-forest hover:bg-slate-100'
                          }`}
                        >
                          <span>{isExpanded ? 'Lihat Lebih Sedikit' : 'Lihat Lebih Banyak'}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5 transition-transform duration-200" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 transition-transform duration-200" />
                          )}
                        </button>
                      ) : (
                        <div className="h-full w-full" />
                      )}
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        </div>

        {/* Jaminan & Layanan Dukungan Bawah */}
        <div className="mt-12 p-5 rounded-2xl bg-white border border-emerald-100 shadow-soft flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-forest text-lime flex items-center justify-center shrink-0">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-forest">
                Butuh Surat Penawaran Resmi & SPJ Pengadaan Desa?
              </h4>
              <p className="text-[11px] text-textMuted">
                Tersedia dokumen legalitas lengkap, proposal pengadaan, faktur pajak resmi, dan panduan APBDes.
              </p>
            </div>
          </div>

          <a
            href="https://wa.me/6281234567890?text=Halo%2C%20saya%20tertarik%20dengan%20Sistem%20Informasi%20Administrasi%20Desa"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-bgMint border border-softGreen text-forest font-bold text-xs hover:bg-forest hover:text-lime transition-all duration-200 shrink-0 shadow-sm"
          >
            <MessageSquare className="w-4 h-4 text-forest" />
            <span>Hubungi Tim Konsultasi Pengadaan</span>
          </a>
        </div>

      </div>

      {/* Modal Pendaftaran */}
      {modalPackage && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div 
            className="fixed inset-0 bg-forest-dark/70 backdrop-blur-sm"
            onClick={() => setModalPackage(null)}
          />
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-y-auto max-h-[92dvh] my-auto border border-emerald-100 z-10 animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-forest px-6 py-5 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base sm:text-lg text-white">
                  {modalPackage.ctaType === 'consultation' 
                    ? 'Konsultasi Paket Enterprise' 
                    : `Pendaftaran ${modalPackage.name}`}
                </h3>
                <p className="text-xs text-emerald-200">
                  Durasi Langganan: {selectedDuration} Bulan
                </p>
              </div>
              <button 
                onClick={() => setModalPackage(null)}
                className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-bgMint p-4 rounded-xl border border-softGreen">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-semibold text-textMuted">Paket Terpilih:</span>
                  <span className="text-xs font-bold text-forest">{modalPackage.name}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-textMuted">Investasi:</span>
                  <span className="text-base font-extrabold text-forest">
                    {modalPackage.pricing[selectedDuration]?.discountPrice
                      ? formatRupiah(modalPackage.pricing[selectedDuration]?.discountPrice || 0)
                      : 'Kustom / Hubungi Tim'}
                  </span>
                </div>
              </div>

              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  alert(`Permintaan pendaftaran ${modalPackage.name} (${selectedDuration} Bulan) berhasil dikirim. Tim kami akan segera menghubungi kontak kantor desa Anda.`);
                  setModalPackage(null);
                }}
                className="space-y-3"
              >
                <div>
                  <label className="block text-xs font-semibold text-textPrimary mb-1">
                    Nama Kantor Desa
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Desa Sukamaju, Kec. Cilaku"
                    className="w-full px-3.5 py-2.5 bg-bgMint/40 border border-emerald-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest text-textPrimary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-textPrimary mb-1">
                    Nama Penanggung Jawab / Operator
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Nama lengkap perangkat desa"
                    className="w-full px-3.5 py-2.5 bg-bgMint/40 border border-emerald-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest text-textPrimary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-textPrimary mb-1">
                    Nomor WhatsApp Aktif
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="0812-xxxx-xxxx"
                    className="w-full px-3.5 py-2.5 bg-bgMint/40 border border-emerald-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest text-textPrimary"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-3 bg-forest hover:bg-forest-light text-lime font-bold rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>Kirim Pengajuan Pendaftaran</span>
                  </button>
                </div>
              </form>

              <div className="flex items-center gap-2 text-[11px] text-textMuted justify-center pt-1">
                <ShieldAlert className="w-3.5 h-3.5 text-forest" />
                <span>Data kantor desa aman dan terenkripsi sesuai regulasi privasi.</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
