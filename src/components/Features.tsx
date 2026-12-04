import React from 'react';
import { 
  Users, 
  Contact, 
  MapPin, 
  UserCheck, 
  BarChart3, 
  ShieldCheck, 
  ArrowRight
} from 'lucide-react';

export const Features: React.FC = () => {
  const features = [
    {
      id: 1,
      title: 'Manajemen Data Penduduk',
      desc: 'Pengelolaan informasi penduduk mulai dari penambahan, perubahan, pencarian, hingga penghapusan data secara terstruktur dan cepat.',
      icon: Users,
      tag: 'Kependudukan',
    },
    {
      id: 2,
      title: 'Data Kartu Keluarga',
      desc: 'Pengelolaan informasi kartu keluarga dan anggota keluarga secara terhubung, memudahkan identifikasi kepala keluarga dan status hubungan.',
      icon: Contact,
      tag: 'Kartu Keluarga',
    },
    {
      id: 3,
      title: 'Data Wilayah',
      desc: 'Pengelolaan hierarki informasi dusun, Rukun Tetangga (RT), dan Rukun Warga (RW) untuk pemetaan persebaran penduduk yang akurat.',
      icon: MapPin,
      tag: 'Kewilayahan',
    },
    {
      id: 4,
      title: 'Mutasi Penduduk',
      desc: 'Pencatatan riwayat penduduk masuk, keluar, peristiwa kelahiran, dan kematian dengan verifikasi berkas pendukung terintegrasi.',
      icon: UserCheck,
      tag: 'Mutasi & Dinamika',
    },
    {
      id: 5,
      title: 'Laporan Kependudukan',
      desc: 'Penyajian informasi statistik, piramida usia, dan rekapitulasi data kependudukan secara visual yang siap diunduh dan dicetak.',
      icon: BarChart3,
      tag: 'Analitik & Arsip',
    },
    {
      id: 6,
      title: 'Keamanan Data',
      desc: 'Mendukung perlindungan data kependudukan dengan sistem autentikasi bertingkat, enkripsi, dan pembatasan akses hak pengguna.',
      icon: ShieldCheck,
      tag: 'Keamanan & Hak Akses',
    },
  ];

  return (
    <section id="fitur" className="py-20 md:py-28 bg-bgMint relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-forest tracking-tight">
            Semua Kebutuhan Administrasi Desa dalam Satu Platform
          </h2>
          <p className="mt-3.5 text-textMuted text-base sm:text-lg leading-relaxed">
            Fitur yang dirancang untuk mempermudah pengelolaan administrasi dan informasi kependudukan.
          </p>
        </div>

        {/* Feature Cards Grid: 3 columns desktop, 2 columns tablet, 1 column mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.id}
                className="group bg-white rounded-2xl p-7 border border-emerald-100/90 shadow-soft hover:shadow-card-hover hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between relative overflow-hidden"
              >
                {/* Subtle top indicator hover line */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-forest opacity-0 group-hover:opacity-100 transition-opacity"></div>
                
                <div>
                  {/* Top: Icon & Badge */}
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-13 h-13 w-12 h-12 rounded-xl bg-bgMint border border-softGreen flex items-center justify-center text-forest group-hover:bg-forest group-hover:text-lime transition-all duration-300 shadow-sm">
                      <Icon className="w-6 h-6 stroke-[2]" />
                    </div>
                    <span className="text-[11px] font-semibold tracking-wide text-forest bg-softGreen/70 px-2.5 py-1 rounded-full">
                      {feature.tag}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-bold text-forest mb-2.5 group-hover:text-forest transition-colors">
                    {feature.title}
                  </h3>

                  {/* Description */}
                  <p className="text-sm text-textMuted leading-relaxed">
                    {feature.desc}
                  </p>
                </div>

                {/* Bottom link preview */}
                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-forest group-hover:text-lime-hover transition-colors">
                  <span>Modul Administrasi</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

