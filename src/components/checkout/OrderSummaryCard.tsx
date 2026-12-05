import React from 'react';
import { 
  PackagePricingConfig, 
  BillingDuration 
} from '../Pricing';
import { 
  Check, 
  ArrowRight, 
  ArrowLeft, 
  X, 
  ShieldCheck, 
  MessageCircle, 
  FileText,
  BadgePercent
} from 'lucide-react';
import { PaymentMethodOption } from '../../types/checkout';

interface OrderSummaryCardProps {
  pkg: PackagePricingConfig;
  duration: BillingDuration;
  onDurationChange: (duration: BillingDuration) => void;
  selectedPayment?: PaymentMethodOption;
  onPayNow: () => void; // Triggers action or WhatsApp redirect
  onBackToPricing: () => void;
  onCancelOrder: () => void;
  isProcessing?: boolean;
  step?: 2 | 3 | 4;
  onNextStep?: () => void;
  onPrevStep?: () => void;
}

export const OrderSummaryCard: React.FC<OrderSummaryCardProps> = ({
  pkg,
  duration,
  onDurationChange,
  onPayNow,
  onBackToPricing,
  onCancelOrder,
  isProcessing = false,
  step = 2,
  onNextStep,
  onPrevStep,
}) => {
  const currentPricing = pkg.pricing[duration];
  const isEnterprise = !currentPricing || currentPricing.discountPrice === undefined;

  const originalPrice = currentPricing?.originalPrice || 0;
  const discountPrice = currentPricing?.discountPrice || 0;
  const savings = originalPrice > discountPrice ? originalPrice - discountPrice : 0;
  const discountPercent = originalPrice > 0 && savings > 0 
    ? Math.round((savings / originalPrice) * 100) 
    : 0;

  const formatRupiah = (num: number) => {
    return 'Rp' + num.toLocaleString('id-ID');
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-soft lg:sticky lg:top-24">
      {/* Header Ringkasan Pesanan */}
      <div className="pb-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-extrabold text-forest">Ringkasan Pesanan</h3>
          <p className="text-xs text-textMuted mt-0.5">Rincian paket & kalkulasi biaya resmi</p>
        </div>
        <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-softGreen text-forest border border-lime/50">
          {pkg.tierTag}
        </span>
      </div>

      {/* Detail Paket */}
      <div className="py-4 border-b border-slate-100">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className="text-base font-extrabold text-forest">{pkg.name}</h4>
            <p className="text-xs text-textMuted mt-1 leading-relaxed line-clamp-2">
              {pkg.description}
            </p>
          </div>
        </div>

        {/* Pilihan Durasi Berlangganan Interaktif (3, 6, 12 Bulan) */}
        {!isEnterprise && (
          <div className="mt-4">
            <label className="text-xs font-bold text-forest block mb-2">
              Pilihan Durasi Berlangganan:
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onDurationChange('3')}
                className={`py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer text-center ${
                  duration === '3'
                    ? 'bg-forest text-lime border-2 border-forest shadow-sm'
                    : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div>3 Bulan</div>
                <div className="text-[10px] font-normal opacity-80">Triwulan</div>
              </button>

              <button
                type="button"
                onClick={() => onDurationChange('6')}
                className={`py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer text-center ${
                  duration === '6'
                    ? 'bg-forest text-lime border-2 border-forest shadow-sm'
                    : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div>6 Bulan</div>
                <div className="text-[10px] font-normal opacity-80">Semester</div>
              </button>

              <button
                type="button"
                onClick={() => onDurationChange('12')}
                className={`py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer text-center relative ${
                  duration === '12'
                    ? 'bg-forest text-lime border-2 border-forest shadow-sm'
                    : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div>12 Bulan</div>
                <div className="text-[9px] text-lime font-extrabold">Hemat 25%</div>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Rincian Perhitungan Biaya */}
      <div className="py-4 border-b border-slate-100 space-y-2.5 text-xs">
        {!isEnterprise ? (
          <>
            {/* Harga Asli */}
            <div className="flex justify-between items-center text-textMuted">
              <span>Biaya Lisensi ({duration} Bulan)</span>
              <span className={originalPrice > discountPrice ? 'line-through text-slate-400' : 'font-semibold text-forest'}>
                {formatRupiah(originalPrice)}
              </span>
            </div>

            {/* Diskon Paket jika ada */}
            {savings > 0 && (
              <div className="flex justify-between items-center text-emerald-600 font-semibold">
                <span className="flex items-center gap-1">
                  <BadgePercent className="w-3.5 h-3.5" />
                  <span>Diskon Promo Hemat ({discountPercent}%)</span>
                </span>
                <span>-{formatRupiah(savings)}</span>
              </div>
            )}

            {/* Konsultasi & Setup Tim Ahli */}
            <div className="flex justify-between items-center text-textMuted">
              <span>Konsultasi & Setup Instansi SID</span>
              <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                GRATIS
              </span>
            </div>

            {/* Pajak / PPN */}
            <div className="flex justify-between items-center text-textMuted">
              <span>PPN & Administrasi Resmi</span>
              <span className="text-slate-500">Termasuk</span>
            </div>

            {/* Garis Pemisah Subtotal */}
            <div className="pt-2 border-t border-dashed border-slate-200 flex justify-between items-baseline">
              <span className="text-sm font-extrabold text-forest">Total Pembayaran</span>
              <span className="text-xl sm:text-2xl font-black text-forest">
                {formatRupiah(discountPrice)}
              </span>
            </div>
          </>
        ) : (
          <div className="py-3 text-center bg-purple-50 rounded-xl p-3 border border-purple-200">
            <span className="text-xs font-bold text-purple-900 block">Kustomisasi Paket Dinas / Multi-Desa</span>
            <span className="text-[11px] text-purple-700 mt-1 block">
              Biaya akan disesuaikan dengan MoU, Perbup, dan kebutuhan khusus instansi Anda.
            </span>
          </div>
        )}

        {/* Metode Saluran: WhatsApp Official */}
        <div className="mt-3 p-3 rounded-xl bg-emerald-50/80 border border-emerald-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#25D366] text-white flex items-center justify-center shrink-0 shadow-xs">
              <MessageCircle className="w-5 h-5 fill-white text-[#25D366]" />
            </div>
            <div>
              <span className="text-xs font-extrabold text-forest block leading-none">
                WhatsApp Official Desa
              </span>
              <span className="text-[10px] text-emerald-700 font-semibold mt-0.5 block">
                Konfirmasi & Invoice Manual
              </span>
            </div>
          </div>
          <span className="text-[10px] text-emerald-700 font-bold bg-white px-2 py-1 rounded-md border border-emerald-200 flex items-center gap-1 shrink-0">
            <Check className="w-3 h-3 stroke-[3]" /> Terpilih
          </span>
        </div>
      </div>

      {/* Tombol Aksi Utama Sesuai Tahap */}
      <div className="pt-5 space-y-2.5">
        {step === 2 ? (
          <button
            type="button"
            onClick={onNextStep || onPayNow}
            disabled={isProcessing}
            className="w-full py-4 px-4 rounded-xl bg-forest hover:bg-forest/90 text-lime font-black text-sm transition-all duration-200 shadow-md shadow-forest/20 flex items-center justify-center gap-2.5 cursor-pointer group disabled:opacity-60"
          >
            {isProcessing ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-lime border-t-transparent rounded-full animate-spin" />
                <span>Menyimpan Data User...</span>
              </div>
            ) : (
              <>
                <span>Lanjutkan ke Konfirmasi Desa</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        ) : step === 3 ? (
          <button
            type="button"
            onClick={onNextStep || onPayNow}
            disabled={isProcessing}
            className="w-full py-4 px-4 rounded-xl bg-forest hover:bg-forest/90 text-lime font-black text-sm transition-all duration-200 shadow-md shadow-forest/20 flex items-center justify-center gap-2.5 cursor-pointer group disabled:opacity-60"
          >
            {isProcessing ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-lime border-t-transparent rounded-full animate-spin" />
                <span>Mendaftarkan Instansi...</span>
              </div>
            ) : (
              <>
                <span>Lanjutkan ke Buat Password</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={onPayNow}
            disabled={isProcessing}
            className="w-full py-4 px-4 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-black text-sm transition-all duration-200 shadow-md shadow-emerald-500/20 flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            {isProcessing ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Menyimpan Password & Selesai...</span>
              </div>
            ) : (
              <>
                <MessageCircle className="w-5 h-5 fill-white text-[#25D366]" />
                <span>Simpan & Pesan ({formatRupiah(discountPrice)})</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        )}

        {/* Tombol Navigasi Sekunder */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          {step === 4 ? (
            <button
              type="button"
              onClick={onPrevStep}
              className="w-full py-2.5 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Data Instansi</span>
            </button>
          ) : step === 3 ? (
            <button
              type="button"
              onClick={onPrevStep}
              className="w-full py-2.5 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Data User</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onBackToPricing}
              className="w-full py-2.5 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Pilih Paket</span>
            </button>
          )}

          <button
            type="button"
            onClick={onCancelOrder}
            className="w-full py-2.5 px-3 rounded-lg border border-rose-200 bg-rose-50/50 hover:bg-rose-100/60 text-rose-700 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Batalkan</span>
          </button>
        </div>
      </div>

      {/* Keamanan & Legalitas SPJ */}
      <div className="mt-5 pt-4 border-t border-slate-100 space-y-2 text-[11px] text-textMuted">
        <div className="flex items-center gap-2 text-emerald-700 font-medium">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Terhubung langsung dengan Tim Layanan & Pendamping Desa Resmi</span>
        </div>
        <div className="flex items-center gap-2 text-slate-600 font-medium">
          <FileText className="w-4 h-4 text-slate-500 shrink-0" />
          <span>Faktur pajak resmi & dokumen SPJ APBDes langsung diterbitkan</span>
        </div>
      </div>
    </div>
  );
};
