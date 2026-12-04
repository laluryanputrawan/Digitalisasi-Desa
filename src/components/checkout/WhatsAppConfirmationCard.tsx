import React from 'react';
import { 
  MessageCircle, 
  CheckCircle2, 
  ShieldCheck
} from 'lucide-react';

interface WhatsAppConfirmationCardProps {
  onWhatsAppClick?: () => void;
}

export const WhatsAppConfirmationCard: React.FC<WhatsAppConfirmationCardProps> = ({
  onWhatsAppClick,
}) => {
  const steps = [
    {
      num: '1',
      title: 'Isi Data Desa & Penanggung Jawab',
      desc: 'Lengkapi formulir identitas desa dan kontak operator di atas.',
    },
    {
      num: '2',
      title: 'Klik "Konfirmasi via WhatsApp"',
      desc: 'Format pesan pemesanan resmi akan langsung disiapkan secara otomatis.',
    },
    {
      num: '3',
      title: 'Terima Invoice Resmi & Rekening Bank',
      desc: 'Tim pendamping mengirimkan invoice berkop resmi, kuitansi bermeterai, dan dokumen SPJ APBDes.',
    },
    {
      num: '4',
      title: 'Aktivasi Tenant & Pendampingan',
      desc: 'Tenant SID dan subdomain desa Anda langsung diaktifkan dengan asistensi tim teknis.',
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#25D366]/15 text-[#128C7E] flex items-center justify-center shrink-0 shadow-xs">
            <MessageCircle className="w-6 h-6 fill-[#25D366] text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-extrabold text-forest">
                Alur Pemesanan & Pembayaran via WhatsApp
              </h3>
              <span className="text-[10px] font-extrabold px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full">
                Resmi & Cepat
              </span>
            </div>
            <p className="text-xs text-textMuted mt-0.5">
              Proses pemesanan langsung didampingi oleh Tim Layanan Pelanggan & Administrasi Desa
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200/80 w-fit">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span className="font-bold text-[11px]">SPJ APBDes Terjamin</span>
        </div>
      </div>

      {/* 4 Langkah Pemesanan */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {steps.map((st, idx) => (
          <div 
            key={idx}
            className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80 flex items-start gap-3 hover:bg-slate-50 transition-colors"
          >
            <span className="w-6 h-6 rounded-lg bg-forest text-lime font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
              {st.num}
            </span>
            <div className="text-xs">
              <h4 className="font-extrabold text-forest">{st.title}</h4>
              <p className="text-[11px] text-textMuted mt-0.5 leading-relaxed">{st.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* WhatsApp Official Support Box */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#25D366] animate-pulse"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Hotline Layanan Pelanggan Desa (Online 24/7)
            </span>
          </div>
          <p className="text-base sm:text-lg font-black text-forest font-mono">
            +62 811-2345-6789
          </p>
          <p className="text-[11px] text-slate-600">
            Didukung konsultasi teknis, penetapan MoU instansi, dan rekening koran resmi bendahara.
          </p>
        </div>

        {onWhatsAppClick && (
          <button
            type="button"
            onClick={onWhatsAppClick}
            className="px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat Admin WhatsApp</span>
          </button>
        )}
      </div>

      {/* Jaminan Dokumen */}
      <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-[11px] text-textMuted">
        <span className="flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>Faktur Pajak Elektronik (e-Faktur)</span>
        </span>
        <span className="flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>Kuitansi Resmi Bermeterai</span>
        </span>
        <span className="flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>Kelengkapan SPJ / LPJ APBDes</span>
        </span>
      </div>
    </div>
  );
};
