import React, { useState } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  Lock, 
  Eye, 
  EyeOff, 
  Sparkles, 
  ArrowRight, 
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  Database
} from 'lucide-react';
import { BuyerInfo } from '../../types/checkout';
import { MOCK_DEMO_PRESETS } from '../../data/mockData';

interface UserDataFormProps {
  buyerInfo: BuyerInfo;
  onChange: (field: keyof BuyerInfo, value: string) => void;
  errors?: Partial<Record<keyof BuyerInfo, string>>;
  onNext: () => void;
  onBackToPricing: () => void;
  onAutoFill?: (data: Partial<BuyerInfo>) => void;
  isSubmitting?: boolean;
  serverError?: string | null;
}

export const UserDataForm: React.FC<UserDataFormProps> = ({
  buyerInfo,
  onChange,
  errors = {},
  onNext,
  onBackToPricing,
  onAutoFill,
  isSubmitting = false,
  serverError = null,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const demoPresets = MOCK_DEMO_PRESETS;

  const handleSelectPreset = (presetData: Partial<BuyerInfo>) => {
    if (onAutoFill) {
      onAutoFill(presetData);
    } else {
      Object.entries(presetData).forEach(([k, v]) => {
        onChange(k as keyof BuyerInfo, v as string);
      });
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-soft space-y-6">
      {/* Header Tahap 2 */}
      <div className="pb-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base sm:text-lg font-extrabold text-forest">
              Data Pengguna & Pemesan
            </h3>
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 bg-lime/20 text-forest rounded-full">
              Tahap 2 dari 5
            </span>
          </div>
          <p className="text-xs text-textMuted mt-1 leading-relaxed">
            Lengkapi data identitas pemohon untuk registrasi akun pengguna SID (<code className="text-forest font-mono text-[11px] bg-slate-100 px-1 py-0.5 rounded">sid_control.users</code>).
          </p>
        </div>

        {/* Database Endpoint Indicator Badge */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 text-[11px] font-medium w-fit">
          <Database className="w-3.5 h-3.5 text-forest" />
          <span className="font-mono text-[10px]">POST /api/v1/register-user</span>
        </div>
      </div>

      {/* Server Error Alert (jika ada respons error dari backend) */}
      {serverError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-700 animate-fadeIn">
          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold">Gagal Mendaftarkan Pengguna:</p>
            <p className="text-rose-600 leading-relaxed">{serverError}</p>
          </div>
        </div>
      )}

      {/* Quick Autofill Buttons for Testing Demo */}
      <div className="p-3.5 rounded-xl bg-bgMint/70 border border-softGreen space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-forest">
          <Sparkles className="w-3.5 h-3.5 text-forest" />
          <span>Contoh Data Cepat (Simulasi Data Pengguna):</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {demoPresets.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              disabled={isSubmitting}
              onClick={() => handleSelectPreset(preset.data)}
              className="px-2.5 py-1 rounded-lg bg-white hover:bg-forest hover:text-lime border border-slate-200 text-forest text-[11px] font-semibold transition-all cursor-pointer shadow-xs disabled:opacity-50"
            >
              {preset.data.firstName} {preset.data.lastName || ''} ({preset.data.whatsapp})
            </button>
          ))}
        </div>
      </div>

      {/* Formulir Data User */}
      <div className="space-y-4 pt-1">
        {/* Row 1: Nama Depan (Wajib, maks 100 char) & Nama Belakang (Opsional, maks 100 char) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* 1. Nama Depan (Required) */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-forest flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-textMuted" />
                <span>Nama Depan <span className="text-rose-500">*</span></span>
              </span>
              <span className="text-[10px] font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded">Wajib</span>
            </label>
            <input
              type="text"
              maxLength={100}
              disabled={isSubmitting}
              value={buyerInfo.firstName}
              onChange={(e) => {
                const val = e.target.value;
                onChange('firstName', val);
                const full = `${val} ${buyerInfo.lastName || ''}`.trim();
                onChange('fullName', full);
              }}
              placeholder="Contoh: Budi"
              className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 transition-all ${
                errors.firstName
                  ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-forest focus:ring-lime/30 bg-slate-50/50 focus:bg-white text-forest font-medium'
              } disabled:opacity-60`}
            />
            {errors.firstName ? (
              <p className="text-[11px] text-rose-500 font-medium">{errors.firstName}</p>
            ) : (
              <p className="text-[10px] text-textMuted">Disimpan ke kolom <code className="font-mono">nama_depan</code> & bagian depan <code className="font-mono">name</code></p>
            )}
          </div>

          {/* 2. Nama Belakang (Opsional) */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-forest flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-textMuted" />
                <span>Nama Belakang</span>
              </span>
              <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">Opsional</span>
            </label>
            <input
              type="text"
              maxLength={100}
              disabled={isSubmitting}
              value={buyerInfo.lastName || ''}
              onChange={(e) => {
                const val = e.target.value;
                onChange('lastName', val);
                const full = `${buyerInfo.firstName || ''} ${val}`.trim();
                onChange('fullName', full);
              }}
              placeholder="Contoh: Santoso"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-forest focus:ring-2 focus:ring-lime/30 bg-slate-50/50 focus:bg-white text-xs sm:text-sm font-medium text-forest outline-none disabled:opacity-60"
            />
            <p className="text-[10px] text-textMuted">Disimpan ke kolom <code className="font-mono">nama_belakang</code> (bisa null)</p>
          </div>
        </div>

        {/* Row 2: Email (Wajib, format valid, unik) & Kontak (Wajib, maks 50 char) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          {/* 3. Email (Required) */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-forest flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-textMuted" />
                <span>Email Aktif <span className="text-rose-500">*</span></span>
              </span>
              <span className="text-[10px] font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded">Wajib</span>
            </label>
            <input
              type="email"
              disabled={isSubmitting}
              value={buyerInfo.email}
              onChange={(e) => onChange('email', e.target.value)}
              placeholder="Contoh: budi.santoso@desa.id"
              className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 transition-all ${
                errors.email
                  ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-forest focus:ring-lime/30 bg-slate-50/50 focus:bg-white text-forest font-medium'
              } disabled:opacity-60`}
            />
            {errors.email ? (
              <p className="text-[11px] text-rose-500 font-medium">{errors.email}</p>
            ) : (
              <p className="text-[10px] text-textMuted">Disimpan ke kolom <code className="font-mono">email</code> (harus unik di tabel users)</p>
            )}
          </div>

          {/* 4. Kontak / WhatsApp (Required, maks 50 char) */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-forest flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-textMuted" />
                <span>Kontak / WhatsApp <span className="text-rose-500">*</span></span>
              </span>
              <span className="text-[10px] font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded">Wajib</span>
            </label>
            <input
              type="tel"
              maxLength={50}
              disabled={isSubmitting}
              value={buyerInfo.whatsapp}
              onChange={(e) => onChange('whatsapp', e.target.value)}
              placeholder="Contoh: 081234567890"
              className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 transition-all ${
                errors.whatsapp
                  ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-forest focus:ring-lime/30 bg-slate-50/50 focus:bg-white text-forest font-medium'
              } disabled:opacity-60`}
            />
            {errors.whatsapp ? (
              <p className="text-[11px] text-rose-500 font-medium">{errors.whatsapp}</p>
            ) : (
              <p className="text-[10px] text-textMuted">Disimpan ke kolom <code className="font-mono">nomer</code> (maks. 50 karakter)</p>
            )}
          </div>
        </div>

        {/* Row 3: Kata Sandi Akun (Opsional, min 6 char) */}
        <div className="space-y-1.5 pt-1">
          <label className="text-xs font-bold text-forest flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-textMuted" />
              <span>Kata Sandi Akun</span>
            </span>
            <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">Opsional</span>
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              disabled={isSubmitting}
              value={buyerInfo.password || ''}
              onChange={(e) => onChange('password', e.target.value)}
              placeholder="Kosongkan untuk kata sandi acak otomatis"
              className={`w-full px-3.5 py-2.5 pr-11 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 transition-all ${
                errors.password
                  ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-forest focus:ring-lime/30 bg-slate-50/50 focus:bg-white text-forest font-medium'
              } disabled:opacity-60`}
            />
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-forest transition-colors cursor-pointer"
              title={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password ? (
            <p className="text-[11px] text-rose-500 font-medium">{errors.password}</p>
          ) : (
            <p className="text-[10px] text-textMuted">
              Min. 6 karakter. Jika dikosongkan, backend otomatis membuat kata sandi acak aman ter-hash.
            </p>
          )}
        </div>
      </div>

      {/* Security & Verification Banner */}
      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3 text-xs text-textMuted">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed text-[11px]">
          Akun user yang didaftarkan akan berstatus <strong>non-aktif (inactive)</strong> dengan peran <strong>tenant</strong> hingga proses aktivasi dan penerbitan faktur SID selesai diverifikasi.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={onBackToPricing}
          className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali Pilih Paket</span>
        </button>

        <button
          type="button"
          disabled={isSubmitting}
          onClick={onNext}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-forest hover:bg-forest/90 text-lime font-black text-xs sm:text-sm shadow-md shadow-forest/20 flex items-center justify-center gap-2 transition-all cursor-pointer group disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-lime border-t-transparent rounded-full animate-spin" />
              <span>Menyimpan ke Database...</span>
            </div>
          ) : (
            <>
              <span>Lanjutkan ke Konfirmasi Desa</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
