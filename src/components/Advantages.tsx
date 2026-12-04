import React from 'react';
import { Zap, Database, MousePointerClick, GitMerge, Check } from 'lucide-react';

export const Advantages: React.FC = () => {
  const advantages = [
    {
      title: 'Efisien',
      desc: 'Mempermudah proses pengelolaan administrasi dan memangkas waktu tunggu layanan warga.',
      icon: Zap,
      highlight: 'Kecepatan Proses',
    },
    {
      title: 'Terstruktur',
      desc: 'Data tersimpan dalam sistem yang terorganisir rapi dengan pencarian instan berbasis NIK/Nama.',
      icon: Database,
      highlight: 'Standardisasi Data',
    },
    {
      title: 'Mudah Digunakan',
      desc: 'Antarmuka sederhana dan intuitif, dirancang ramah untuk seluruh perangkat dan staf desa.',
      icon: MousePointerClick,
      highlight: 'User Friendly',
    },
    {
      title: 'Terintegrasi',
      desc: 'Informasi kependudukan, mutasi, dan wilayah dapat dikelola dalam satu platform terpusat.',
      icon: GitMerge,
      highlight: 'Satu Pintu',
    },
  ];

  return (
    <section id="keunggulan" className="py-20 md:py-24 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-forest tracking-tight">
            Mengelola Administrasi Desa Lebih Mudah
          </h2>
          <p className="mt-3 text-textMuted text-sm sm:text-base leading-relaxed">
            Standarisasi tata kelola pemerintahan desa berbasis teknologi modern untuk hasil kerja yang optimal.
          </p>
        </div>

        {/* 4 Keunggulan Cards in Horizontal Layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {advantages.map((adv, idx) => {
            const Icon = adv.icon;
            return (
              <div
                key={idx}
                className="group p-6 rounded-2xl bg-bgMint border border-softGreen hover:border-lime hover:bg-white transition-all duration-300 hover:shadow-card-hover flex flex-col justify-between"
              >
                <div>
                  {/* Icon & Index Badge */}
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-xl bg-forest text-lime flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                      <Icon className="w-6 h-6 stroke-[2]" />
                    </div>
                    <span className="text-[11px] font-mono font-bold text-forest bg-white px-2.5 py-1 rounded-lg border border-softGreen">
                      0{idx + 1}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-bold text-forest mb-2">
                    {adv.title}
                  </h3>

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-textMuted leading-relaxed">
                    {adv.desc}
                  </p>
                </div>

                {/* Highlight Pill */}
                <div className="mt-6 pt-4 border-t border-emerald-100 flex items-center gap-2 text-xs font-semibold text-forest">
                  <div className="w-4 h-4 rounded-full bg-lime/30 text-forest flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                  <span>{adv.highlight}</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

