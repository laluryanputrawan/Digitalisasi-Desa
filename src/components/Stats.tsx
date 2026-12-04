import React, { useState, useEffect, useRef } from 'react';
import { 
  Landmark, 
  Server, 
  Layers, 
  Clock, 
  CheckCircle2, 
  Cloud, 
  Activity,
  ArrowUpRight
} from 'lucide-react';

export interface PlatformMetricsData {
  registeredVillages: number | null; // null jika data backend belum tersambung
  activeTenants: number | null;      // null jika data backend belum tersambung
  modulesCount: number | null;       // jumlah modul administrasi yang tersedia
  availability: string;              // ketersediaan akses, default "24/7"
}

interface StatsProps {
  /**
   * Data statistik platform dinamis dari backend.
   * Jika nilai bertipe null atau undefined, komponen menampilkan placeholder "—"
   * secara jujur tanpa memalsukan data.
   */
  data?: Partial<PlatformMetricsData>;
}

export const Stats: React.FC<StatsProps> = ({ data }) => {
  const [hasAnimated, setHasAnimated] = useState(false);
  const [animatedModules, setAnimatedModules] = useState(0);
  const [animatedVillages, setAnimatedVillages] = useState(0);
  const [animatedTenants, setAnimatedTenants] = useState(0);

  const sectionRef = useRef<HTMLElement>(null);

  // Nilai metrik platform (mengutamakan data dinamis dari backend / props)
  // Default desa dan tenant bernilai null sehingga menampilkan placeholder "—"
  const metrics: PlatformMetricsData = {
    registeredVillages: data?.registeredVillages ?? null,
    activeTenants: data?.activeTenants ?? null,
    modulesCount: data?.modulesCount !== undefined ? data.modulesCount : 6, // 6 modul inti bawaan sistem
    availability: data?.availability || '24/7',
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasAnimated) {
          setHasAnimated(true);

          const duration = 1200;
          const startTime = performance.now();

          const animate = (currentTime: number) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeProgress = 1 - Math.pow(1 - progress, 3);

            if (metrics.modulesCount !== null) {
              setAnimatedModules(Math.floor(metrics.modulesCount * easeProgress));
            }
            if (metrics.registeredVillages !== null) {
              setAnimatedVillages(Math.floor(metrics.registeredVillages * easeProgress));
            }
            if (metrics.activeTenants !== null) {
              setAnimatedTenants(Math.floor(metrics.activeTenants * easeProgress));
            }

            if (progress < 1) {
              requestAnimationFrame(animate);
            }
          };

          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, [hasAnimated, metrics.modulesCount, metrics.registeredVillages, metrics.activeTenants]);

  // Konfigurasi 4 kartu statistik platform
  const cards = [
    {
      id: 'desa',
      title: 'Desa Terdaftar',
      subtitle: 'Kantor desa yang telah bergabung',
      icon: Landmark,
      value: metrics.registeredVillages !== null 
        ? (hasAnimated ? animatedVillages.toLocaleString('id-ID') : '0')
        : '—',
      badge: metrics.registeredVillages !== null ? 'Terverifikasi' : 'Sinkronisasi API',
      note: 'Registrasi multi-tenant instansi desa',
      isPlaceholder: metrics.registeredVillages === null,
    },
    {
      id: 'tenant',
      title: 'Tenant Aktif',
      subtitle: 'Instance aktif terisolasi & operasional',
      icon: Server,
      value: metrics.activeTenants !== null 
        ? (hasAnimated ? animatedTenants.toLocaleString('id-ID') : '0')
        : '—',
      badge: metrics.activeTenants !== null ? 'Online' : 'Database Multi-Tenant',
      note: 'Database mandiri per entitas desa',
      isPlaceholder: metrics.activeTenants === null,
    },
    {
      id: 'modul',
      title: 'Modul Aplikasi',
      subtitle: 'Fitur administrasi siap pakai',
      icon: Layers,
      value: metrics.modulesCount !== null 
        ? (hasAnimated ? `${animatedModules}` : '0')
        : '—',
      unit: metrics.modulesCount !== null ? 'Modul' : undefined,
      badge: 'Full Suite',
      note: 'Kependudukan, mutasi, surat & wilayah',
      isPlaceholder: metrics.modulesCount === null,
    },
    {
      id: 'akses',
      title: 'Akses 24/7',
      subtitle: 'Ketersediaan sistem kapan saja',
      icon: Clock,
      value: metrics.availability,
      unit: '',
      badge: 'High Availability',
      note: 'Cloud uptime & redundancy terjamin',
      isPlaceholder: false,
    },
  ];

  return (
    <section
      id="statistik"
      ref={sectionRef}
      className="py-16 md:py-24 bg-bgMint relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-forest tracking-tight">
            Platform dalam Angka
          </h2>

          <p className="mt-3.5 text-textMuted text-sm sm:text-base md:text-lg leading-relaxed">
            Satu platform digital untuk mendukung pengelolaan administrasi desa yang lebih modern, terintegrasi, dan efisien.
          </p>

          {/* Indikator Status Integrasi Real-Time */}
          <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white border border-emerald-100/90 text-xs text-textMuted shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-forest"></span>
            </span>
            <span className="font-semibold text-forest">Multi-Tenant Engine:</span>
            <span>Data live terhubung ke arsitektur cloud terdistribusi</span>
          </div>
        </div>

        {/* 4 Statistik Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                className="group bg-white rounded-2xl p-6 border border-emerald-100 shadow-soft hover:shadow-card-hover hover:-translate-y-1.5 transition-all duration-300 relative overflow-hidden flex flex-col justify-between"
              >
                {/* Accent Top Border Line */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-forest via-lime to-forest opacity-80 group-hover:opacity-100 transition-opacity" />

                <div>
                  {/* Card Header: Icon & Badge */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-bgMint border border-softGreen flex items-center justify-center text-forest group-hover:bg-forest group-hover:text-lime transition-all duration-300 shadow-sm">
                      <Icon className="w-6 h-6 stroke-[2]" />
                    </div>
                    <span className="text-[11px] font-semibold text-forest bg-bgMint border border-softGreen/80 px-2.5 py-1 rounded-full">
                      {card.badge}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-xs sm:text-sm font-bold text-textMuted uppercase tracking-wider mb-2">
                    {card.title}
                  </h3>

                  {/* Value / Main Number */}
                  <div className="flex items-baseline gap-2 my-1">
                    <span 
                      className={`font-extrabold font-sans tracking-tight text-forest ${
                        card.isPlaceholder 
                          ? 'text-3xl text-emerald-900/40 select-none' 
                          : 'text-3xl sm:text-4xl'
                      }`}
                    >
                      {card.value}
                    </span>
                    {card.unit && (
                      <span className="text-sm font-bold text-lime-hover">
                        {card.unit}
                      </span>
                    )}
                  </div>

                  {/* Subtitle */}
                  <p className="text-xs text-textMuted mt-1 leading-snug">
                    {card.subtitle}
                  </p>
                </div>

                {/* Card Footer: Detail note & status */}
                <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-textMuted group-hover:text-forest transition-colors">
                  <span className="truncate pr-2">{card.note}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-lime shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Infrastructure & Multi-Tenant Highlights Banner */}
        <div className="mt-8 bg-white rounded-2xl p-5 sm:p-6 border border-emerald-100 shadow-soft max-w-4xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-forest text-lime flex items-center justify-center shrink-0">
                <Cloud className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-forest">
                  Arsitektur Multi-Tenant Berbasis Standar Pemerintahan
                </h4>
                <p className="text-[11px] text-textMuted">
                  Isolasi skema database penuh antar desa untuk menjamin kerahasiaan dan privasi data kependudukan.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-bgMint border border-softGreen text-[11px] font-semibold text-forest">
                <Activity className="w-3.5 h-3.5 text-lime" />
                <span>Uptime SLA 99.9%</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-bgMint border border-softGreen text-[11px] font-semibold text-forest">
                <CheckCircle2 className="w-3.5 h-3.5 text-forest" />
                <span>Auto-Backup Harian</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
