import React from 'react';
import { UserPlus, Sliders, Database, FileSpreadsheet, ArrowRight } from 'lucide-react';

export const Workflow: React.FC = () => {
  const steps = [
    {
      step: '01',
      title: 'Data Penduduk',
      desc: 'Data kependudukan dimasukkan ke dalam sistem melalui entri formulir terstandar atau impor berkas.',
      icon: UserPlus,
      tag: 'Input Data',
    },
    {
      step: '02',
      title: 'Pengelolaan Data',
      desc: 'Petugas melakukan pengelolaan, verifikasi berkas, dan pembaruan informasi status kependudukan secara real-time.',
      icon: Sliders,
      tag: 'Verifikasi & Validasi',
    },
    {
      step: '03',
      title: 'Penyimpanan Data',
      desc: 'Informasi tersimpan secara terpusat dalam database terenkripsi dengan backup berkala dan keamanan terjamin.',
      icon: Database,
      tag: 'Cloud & Database',
    },
    {
      step: '04',
      title: 'Laporan',
      desc: 'Data dapat disajikan menjadi informasi statistik kependudukan, laporan rekapitulasi, dan surat siap cetak.',
      icon: FileSpreadsheet,
      tag: 'Output & Arsip',
    },
  ];

  return (
    <section id="alur" className="py-20 md:py-28 bg-bgMint relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-forest tracking-tight">
            Proses Administrasi yang Lebih Terstruktur
          </h2>
          <p className="mt-3 text-textMuted text-sm sm:text-base leading-relaxed">
            Empat tahapan terpadu yang memastikan data penduduk terkelola dengan tertib, aman, dan dapat dipertanggungjawabkan.
          </p>
        </div>

        {/* Workflow Steps Container with Connecting Line */}
        <div className="relative">
          {/* Desktop Connecting Line */}
          <div className="hidden lg:block absolute top-1/2 left-12 right-12 h-1 bg-gradient-to-r from-forest via-lime to-forest -translate-y-12 z-0 opacity-40"></div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
            {steps.map((item, index) => {
              const Icon = item.icon;
              return (
                <div
                  key={index}
                  className="group bg-white rounded-2xl p-6 border border-emerald-100 shadow-soft hover:shadow-card-hover hover:-translate-y-2 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    {/* Step Number & Icon */}
                    <div className="flex items-center justify-between mb-5">
                      <span className="text-2xl sm:text-3xl font-extrabold font-mono text-lime-hover group-hover:text-forest transition-colors">
                        {item.step}
                      </span>
                      <div className="w-12 h-12 rounded-xl bg-forest text-lime flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                        <Icon className="w-5 h-5 stroke-[2.2]" />
                      </div>
                    </div>

                    {/* Step Badge */}
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-forest bg-bgMint px-2.5 py-1 rounded-md mb-2.5 border border-softGreen">
                      {item.tag}
                    </span>

                    {/* Title */}
                    <h3 className="text-base sm:text-lg font-bold text-forest mb-2">
                      {item.title}
                    </h3>

                    {/* Description */}
                    <p className="text-xs sm:text-sm text-textMuted leading-relaxed">
                      {item.desc}
                    </p>
                  </div>

                  {/* Flow Arrow (Mobile / Card indicator) */}
                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-textMuted group-hover:text-forest transition-colors">
                    <span>Langkah {item.step}</span>
                    <ArrowRight className="w-4 h-4 text-lime group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
};

