import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  MessageCircle, 
  Check, 
  Copy, 
  ArrowLeft, 
  ArrowRight,
  Home, 
  ShieldCheck, 
  Building2, 
  ExternalLink,
  Clock,
  Sparkles,
  LogIn
} from 'lucide-react';
import { PackagePricingConfig, BillingDuration } from '../Pricing';
import { BuyerInfo } from '../../types/checkout';

interface WhatsAppOrderSuccessScreenProps {
  orderRef: string;
  pkg: PackagePricingConfig;
  duration: BillingDuration;
  totalAmount: number;
  buyerInfo: BuyerInfo;
  whatsappMessage: string;
  whatsappUrl: string;
  onBackToCheckout: () => void;
  onBackToHome: () => void;
}

export const WhatsAppOrderSuccessScreen: React.FC<WhatsAppOrderSuccessScreenProps> = ({
  orderRef,
  pkg,
  duration,
  totalAmount,
  buyerInfo,
  whatsappMessage,
  whatsappUrl,
  onBackToCheckout,
  onBackToHome,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(whatsappMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleOpenWhatsApp = () => {
    window.open(whatsappUrl, '_blank');
  };

  const formatRupiah = (num: number) => {
    return 'Rp' + num.toLocaleString('id-ID');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Banner Status */}
      <div className="bg-white rounded-3xl border border-emerald-200 p-6 sm:p-8 shadow-soft text-center relative overflow-hidden">
        {/* Glow Accent */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-[#25D366]/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center">
          {/* Animated WhatsApp Icon */}
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-[#25D366] text-white flex items-center justify-center shadow-lg shadow-emerald-500/25 mb-4 relative">
            <MessageCircle className="w-9 h-9 sm:w-11 sm:h-11 fill-white text-[#25D366]" />
            <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-forest text-lime text-xs font-black flex items-center justify-center border-2 border-white shadow-xs">
              <Check className="w-3.5 h-3.5 stroke-[3]" />
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            Pesanan Siap Dikirim ke WhatsApp
          </span>

          <h2 className="text-2xl sm:text-3xl font-black text-forest tracking-tight">
            Hubungkan Pemesanan Desa Anda
          </h2>
          <p className="text-xs sm:text-sm text-textMuted max-w-xl mt-2 leading-relaxed">
            Format pemesanan resmi untuk <strong className="text-forest">Desa {buyerInfo.villageName || 'Anda'}</strong> telah tersusun rapi. 
            Silakan kirim pesan ke Tim Layanan SID melalui WhatsApp untuk penerbitan Invoice Resmi & SPJ APBDes.
          </p>

          {/* Quick Action Buttons */}
          <div className="mt-6 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleOpenWhatsApp}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-black text-sm shadow-md shadow-emerald-500/25 flex items-center justify-center gap-2.5 transition-all transform hover:-translate-y-0.5 cursor-pointer"
            >
              <MessageCircle className="w-5 h-5 fill-white text-[#25D366]" />
              <span>Buka Chat WhatsApp Sekarang</span>
              <ExternalLink className="w-4 h-4 opacity-80" />
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="w-full sm:w-auto px-5 py-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-forest font-bold text-sm shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                  <span className="text-emerald-700 font-extrabold">Format Pesan Disalin!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-500" />
                  <span>Salin Pesan Pemesanan</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Grid: WhatsApp Chat Preview & Order Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: WhatsApp Chat Bubble Mockup (Span 7) */}
        <div className="lg:col-span-7 min-w-0 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#128C7E] text-white flex items-center justify-center font-bold text-xs">
                WA
              </div>
              <div>
                <h4 className="text-xs font-extrabold text-forest">Pratinjau Pesan Otomatis</h4>
                <p className="text-[10px] text-textMuted">Tujuan: Hotline Layanan SID (+62 811-2345-6789)</p>
              </div>
            </div>
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Auto-Generated
            </span>
          </div>

          {/* WhatsApp Chat Simulation Container */}
          <div className="mt-4 p-3 sm:p-4 rounded-xl bg-[#EFEAE2] border border-[#dad6ce] font-sans text-xs relative shadow-inner">
            <div className="max-w-full sm:max-w-[92%] ml-auto bg-[#D9FDD3] rounded-2xl rounded-tr-xs p-3 sm:p-3.5 shadow-xs text-slate-800 space-y-2 whitespace-pre-line break-words leading-relaxed overflow-x-auto">
              {whatsappMessage}
              <div className="text-[10px] text-slate-400 text-right font-medium flex items-center justify-end gap-1 mt-1">
                <span>Baru saja</span>
                <span className="text-[#53bdeb] font-bold">✓✓</span>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-textMuted">
            <span>Nomor Referensi: <strong className="font-mono text-forest">{orderRef}</strong></span>
            <button
              onClick={handleCopy}
              className="text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copied ? 'Tersalin' : 'Salin Pesan'}</span>
            </button>
          </div>
        </div>

        {/* Right Column: Ringkasan Instansi & Next Steps (Span 5) */}
        <div className="lg:col-span-5 min-w-0 space-y-4">
          {/* Card Summary */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-soft space-y-3.5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h4 className="text-xs font-extrabold text-forest flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-forest" />
                <span>Ringkasan Instansi Desa</span>
              </h4>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-lime/20 text-forest">
                {pkg.name} ({duration} Bulan)
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-textMuted">Desa:</span>
                <span className="font-bold text-forest">{buyerInfo.villageName || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-textMuted">Kecamatan:</span>
                <span className="font-semibold text-slate-700">{buyerInfo.district || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-textMuted">Kab/Kota:</span>
                <span className="font-semibold text-slate-700">{buyerInfo.regency || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-textMuted">Provinsi:</span>
                <span className="font-semibold text-slate-700">{buyerInfo.province || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-textMuted">Subdomain Tenant:</span>
                <span className="font-mono text-emerald-700 font-bold">
                  {buyerInfo.createdTenant?.tenant?.full_domain || (buyerInfo.subdomain ? `${buyerInfo.subdomain}.desadigital.id` : '-')}
                </span>
              </div>
              {buyerInfo.customDomain && (
                <div className="flex justify-between">
                  <span className="text-textMuted">Custom Domain:</span>
                  <span className="font-mono text-emerald-700 font-bold">{buyerInfo.customDomain}</span>
                </div>
              )}
              {buyerInfo.createdTenant?.subscription?.invoice_number && (
                <div className="flex justify-between">
                  <span className="text-textMuted">No. Invoice Resmi:</span>
                  <span className="font-mono text-forest font-bold">{buyerInfo.createdTenant.subscription.invoice_number}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-textMuted">Pemesan / Operator:</span>
                <span className="font-semibold text-slate-700">{buyerInfo.fullName || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-textMuted">No. WhatsApp:</span>
                <span className="font-semibold text-slate-700">{buyerInfo.whatsapp || '-'}</span>
              </div>

              <div className="pt-2 border-t border-dashed border-slate-200 flex justify-between items-baseline">
                <span className="font-extrabold text-forest">Total Tagihan:</span>
                <span className="text-base font-black text-forest">{formatRupiah(totalAmount)}</span>
              </div>
            </div>
          </div>

          {/* 4 Langkah Selanjutnya */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-soft space-y-3">
            <h4 className="text-xs font-extrabold text-forest flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-emerald-600" />
              <span>Tahapan Selanjutnya:</span>
            </h4>

            <ul className="space-y-2.5 text-[11px] text-textMuted">
              <li className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0 mt-0.5 text-[10px]">1</span>
                <span>Kirim pesan WhatsApp yang sudah terbuka di tab baru.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0 mt-0.5 text-[10px]">2</span>
                <span>Admin mengirimkan <strong>Invoice Resmi, BAST, dan Kuitansi Bermeterai</strong> untuk SPJ APBDes.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0 mt-0.5 text-[10px]">3</span>
                <span>Bendahara desa melakukan transfer ke rekening bank resmi instansi SID.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0 mt-0.5 text-[10px]">4</span>
                <span>Tenant & subdomain desa diaktifkan serta dijadwalkan pendampingan operator.</span>
              </li>
            </ul>

            <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-[10px] text-emerald-800 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Didukung Faktur Pajak Resmi & Dokumen SPJ APBDes</span>
            </div>
          </div>

          {/* CTA: Masuk ke Portal Masuk Sistem SID */}
          <Link
            to="/login"
            className="w-full py-3 px-4 rounded-xl bg-forest hover:bg-forest-light text-lime text-xs sm:text-sm font-extrabold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md border border-lime/30 group"
          >
            <LogIn className="w-4 h-4 text-lime group-hover:scale-110 transition-transform" />
            <span>Masuk ke Portal Sistem SID</span>
            <ArrowRight className="w-3.5 h-3.5 text-lime" />
          </Link>

          {/* Bottom Nav Action Buttons */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={onBackToCheckout}
              className="py-2.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-forest text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Ubah Data</span>
            </button>

            <button
              type="button"
              onClick={onBackToHome}
              className="py-2.5 px-3 rounded-xl bg-forest hover:bg-forest-dark text-lime text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Ke Beranda</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
