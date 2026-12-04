import React, { useState } from 'react';
import { 
  Building2, 
  Wallet, 
  CreditCard, 
  Store, 
  CheckCircle2, 
  ShieldCheck, 
  ChevronRight,
  Sparkles,
  Lock
} from 'lucide-react';
import { PaymentMethodOption, PaymentChannelType } from '../../types/checkout';
import { PAYMENT_METHODS } from './paymentMethodsData';

interface PaymentMethodsSelectorProps {
  selectedMethod: PaymentMethodOption;
  onSelectMethod: (method: PaymentMethodOption) => void;
}

export const PaymentMethodsSelector: React.FC<PaymentMethodsSelectorProps> = ({
  selectedMethod,
  onSelectMethod,
}) => {
  const [activeTab, setActiveTab] = useState<PaymentChannelType>('va');

  const categories: { type: PaymentChannelType; label: string; icon: React.ReactNode; count: number }[] = [
    { 
      type: 'va', 
      label: 'Virtual Account', 
      icon: <Building2 className="w-4 h-4" />,
      count: PAYMENT_METHODS.filter(m => m.type === 'va').length
    },
    { 
      type: 'ewallet', 
      label: 'E-Wallet & QRIS', 
      icon: <Wallet className="w-4 h-4" />,
      count: PAYMENT_METHODS.filter(m => m.type === 'ewallet').length
    },
    { 
      type: 'card', 
      label: 'Kartu Kredit / Debit', 
      icon: <CreditCard className="w-4 h-4" />,
      count: PAYMENT_METHODS.filter(m => m.type === 'card').length
    },
    { 
      type: 'cstore', 
      label: 'Gerai Retail', 
      icon: <Store className="w-4 h-4" />,
      count: PAYMENT_METHODS.filter(m => m.type === 'cstore').length
    },
  ];

  const currentMethods = PAYMENT_METHODS.filter(m => m.type === activeTab);

  return (
    <div className="relative overflow-hidden bg-white rounded-2xl border border-slate-200 p-6 shadow-soft">
      
      {/* ============================================================== */}
      {/* WATERMARK & OVERLAY "Upsss Manual Dulu🤪"                      */}
      {/* ============================================================== */}
      <div className="absolute inset-0 z-30 flex flex-col items-center justify-center p-6 bg-slate-900/15 backdrop-blur-[2px] rounded-2xl select-none cursor-not-allowed">
        {/* Background diagonal subtle watermark lines */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-10 flex flex-col justify-around rotate-12 scale-150">
          <div className="text-2xl sm:text-4xl font-black text-forest whitespace-nowrap">
            UPSSS MANUAL DULU 🤪 UPSSS MANUAL DULU 🤪 UPSSS MANUAL DULU 🤪
          </div>
          <div className="text-2xl sm:text-4xl font-black text-forest whitespace-nowrap">
            UPSSS MANUAL DULU 🤪 UPSSS MANUAL DULU 🤪 UPSSS MANUAL DULU 🤪
          </div>
          <div className="text-2xl sm:text-4xl font-black text-forest whitespace-nowrap">
            UPSSS MANUAL DULU 🤪 UPSSS MANUAL DULU 🤪 UPSSS MANUAL DULU 🤪
          </div>
        </div>

        {/* Main Central Watermark Badge */}
        <div className="relative z-10 transform -rotate-3 sm:-rotate-6 px-6 sm:px-10 py-4 sm:py-5 rounded-3xl bg-white/95 border-3 border-dashed border-amber-500 shadow-2xl flex flex-col items-center gap-1.5 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-extrabold uppercase tracking-wider">
            <Lock className="w-3.5 h-3.5" />
            <span>Fitur Otomatis Dinonaktifkan</span>
          </div>

          <h3 className="text-2xl sm:text-3xl md:text-4xl font-black text-forest tracking-tight mt-1 drop-shadow-xs">
            Upsss Manual Dulu🤪
          </h3>

          <p className="text-xs text-textMuted font-semibold max-w-xs mt-0.5 leading-relaxed">
            Sistem pembayaran gateway dinonaktifkan sementara. Konfirmasi pesanan diproses secara manual.
          </p>
        </div>
      </div>

      {/* ============================================================== */}
      {/* DISABLED CONTENT (Dimmed & Non-interactive)                    */}
      {/* ============================================================== */}
      <div className="opacity-40 grayscale-[35%] pointer-events-none select-none filter">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
          <div>
            <h3 className="text-lg font-extrabold text-forest flex items-center gap-2">
              <span>Metode Pembayaran</span>
              <span className="text-[11px] font-semibold text-textMuted bg-slate-100 px-2 py-0.5 rounded-full">
                Midtrans Gateway
              </span>
            </h3>
            <p className="text-xs text-textMuted mt-0.5">
              Pilih metode pembayaran terverifikasi otomatis 24 jam dengan enkripsi resmi
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200/60 w-fit">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span className="font-bold text-[11px]">Enkripsi SSL 256-Bit</span>
          </div>
        </div>

        {/* Tabs Kategori Saluran Pembayaran */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 my-4 p-1.5 bg-slate-100/80 rounded-xl">
          {categories.map((cat) => {
            const isActive = activeTab === cat.type;
            return (
              <button
                key={cat.type}
                type="button"
                disabled
                onClick={() => setActiveTab(cat.type)}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold transition-all duration-200 ${
                  isActive
                    ? 'bg-white text-forest shadow-sm border border-slate-200/80'
                    : 'text-textMuted hover:text-forest hover:bg-white/50'
                }`}
              >
                <span className={isActive ? 'text-forest' : 'text-textMuted'}>{cat.icon}</span>
                <span className="truncate">{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Daftar Pilihan Metode Pembayaran pada Tab Aktif */}
        <div className="space-y-2.5 pt-1">
          {currentMethods.map((method) => {
            const isSelected = selectedMethod.id === method.id;
            return (
              <div
                key={method.id}
                onClick={() => onSelectMethod(method)}
                className={`flex items-center justify-between p-3.5 sm:p-4 rounded-xl border-2 transition-all duration-200 ${
                  isSelected
                    ? 'border-forest bg-[#F0FDF4] shadow-sm ring-2 ring-lime/30'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  {/* Radio Circle Indicator */}
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      isSelected ? 'border-forest bg-forest text-lime' : 'border-slate-300 bg-white'
                    }`}
                  >
                    {isSelected && <div className="w-2 h-2 rounded-full bg-lime" />}
                  </div>

                  {/* Logo Badge */}
                  <div
                    className={`w-14 sm:w-16 h-9 rounded-lg flex items-center justify-center font-black text-[11px] sm:text-xs tracking-tight border shadow-2xs shrink-0 ${method.iconBg}`}
                  >
                    {method.logoText}
                  </div>

                  {/* Info Text */}
                  <div className="text-left">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs sm:text-sm font-extrabold text-forest">
                        {method.name}
                      </span>
                      {method.badge && (
                        <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-softGreen text-forest border border-lime/40">
                          {method.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-textMuted mt-0.5 line-clamp-1">
                      {method.description}
                    </p>
                  </div>
                </div>

                {/* Checked Indicator */}
                <div className="shrink-0 pl-2">
                  {isSelected ? (
                    <CheckCircle2 className="w-5 h-5 text-forest fill-lime" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-300" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Petunjuk Tambahan */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-textMuted">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-lime" />
            <span>Nomor Virtual Account & QR Code akan otomatis digenerate setelah menekan tombol bayar</span>
          </span>
        </div>
      </div>
    </div>
  );
};
