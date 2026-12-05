import React, { useState } from 'react';
import { 
  Lock, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowLeft, 
  ArrowRight,
  Database,
  AlertCircle,
  KeyRound,
  User,
  Globe,
  Mail
} from 'lucide-react';
import { BuyerInfo } from '../../types/checkout';

interface PasswordCreationFormProps {
  buyerInfo: BuyerInfo;
  onSubmit: (password: string, passwordConfirmation: string) => void;
  onPrevStep: () => void;
  isSubmitting?: boolean;
  serverError?: string | null;
}

export const PasswordCreationForm: React.FC<PasswordCreationFormProps> = ({
  buyerInfo,
  onSubmit,
  onPrevStep,
  isSubmitting = false,
  serverError = null,
}) => {
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const userId = buyerInfo.createdTenant?.user?.id || 
                 buyerInfo.registeredUser?.id || 
                 buyerInfo.registeredUser?.id_user || 
                 '12';

  const tenantDomain = buyerInfo.createdTenant?.tenant?.full_domain || 
                       (buyerInfo.subdomain ? `${buyerInfo.subdomain}.desadigital.id` : 'sukamaju.desadigital.id');

  const displayName = buyerInfo.fullName || 
                      `${buyerInfo.firstName || ''} ${buyerInfo.lastName || ''}`.trim() || 
                      'Aparatur Desa';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!password.trim()) {
      setValidationError('Kata sandi baru wajib diisi.');
      return;
    }

    if (password.length < 6) {
      setValidationError('Kata sandi minimal harus 6 karakter.');
      return;
    }

    if (passwordConfirmation && password !== passwordConfirmation) {
      setValidationError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    onSubmit(password, passwordConfirmation || password);
  };

  // Password strength calculation
  const getPasswordStrength = () => {
    if (!password) return null;
    if (password.length < 6) return { label: 'Terlalu Pendek (< 6)', color: 'bg-rose-500 text-rose-700', width: 'w-1/4' };
    if (password.length >= 8 && /[A-Z]/.test(password) && /[0-9]/.test(password)) {
      return { label: 'Sangat Kuat', color: 'bg-emerald-500 text-emerald-700', width: 'w-full' };
    }
    if (password.length >= 6 && (/[A-Z]/.test(password) || /[0-9]/.test(password))) {
      return { label: 'Cukup Baik', color: 'bg-amber-500 text-amber-700', width: 'w-3/4' };
    }
    return { label: 'Standar (Min. 6 Karakter)', color: 'bg-lime text-forest', width: 'w-1/2' };
  };

  const strength = getPasswordStrength();

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 lg:p-7 shadow-soft space-y-5 sm:space-y-6">
      {/* Header Tahap 4 */}
      <div className="pb-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base sm:text-lg font-extrabold text-forest">
              Buat Kata Sandi Akun SID
            </h3>
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 bg-lime/20 text-forest rounded-full">
              Tahap 4 dari 5
            </span>
          </div>
          <p className="text-xs text-textMuted mt-1 leading-relaxed">
            Tetapkan kata sandi akun administrator untuk login ke sistem informasi desa dan dashboard tenant cloud mandiri.
          </p>
        </div>

        {/* Database Endpoint Indicator Badge */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 text-[11px] font-medium w-fit">
          <Database className="w-3.5 h-3.5 text-forest" />
          <span className="font-mono text-[10px]">PUT /api/v1/users/{userId}/password</span>
        </div>
      </div>

      {/* Rincian Akun & Tenant Terdaftar */}
      <div className="p-3.5 sm:p-4 rounded-xl bg-softGreen/50 border border-emerald-200/80 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-forest text-lime flex items-center justify-center">
              <KeyRound className="w-3.5 h-3.5 stroke-[2.5]" />
            </div>
            <span className="text-xs font-extrabold text-forest uppercase tracking-wider">
              Akun Target Penerbitan Password
            </span>
          </div>
          <span className="text-[10px] font-mono bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold border border-emerald-200">
            User ID #{userId}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="bg-white/90 p-2.5 rounded-lg border border-slate-100 flex items-start gap-2">
            <User className="w-3.5 h-3.5 text-forest mt-0.5 shrink-0" />
            <div className="truncate">
              <span className="text-[10px] text-textMuted uppercase font-bold block">Nama Akun</span>
              <span className="font-bold text-forest truncate block">{displayName}</span>
            </div>
          </div>

          <div className="bg-white/90 p-2.5 rounded-lg border border-slate-100 flex items-start gap-2">
            <Mail className="w-3.5 h-3.5 text-forest mt-0.5 shrink-0" />
            <div className="truncate">
              <span className="text-[10px] text-textMuted uppercase font-bold block">Email Login</span>
              <span className="font-bold text-forest truncate block">{buyerInfo.email || '-'}</span>
            </div>
          </div>

          <div className="bg-white/90 p-2.5 rounded-lg border border-slate-100 flex items-start gap-2">
            <Globe className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
            <div className="truncate">
              <span className="text-[10px] text-textMuted uppercase font-bold block">Portal Tenant</span>
              <span className="font-mono text-emerald-700 font-bold truncate block">{tenantDomain}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Error Alert jika validasi gagal */}
      {(validationError || serverError) && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-700 animate-fadeIn">
          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold">Gagal Menyimpan Kata Sandi:</p>
            <p className="text-rose-600 leading-relaxed">{validationError || serverError}</p>
          </div>
        </div>
      )}

      {/* Form Input Password */}
      <form onSubmit={handleSubmit} className="space-y-4 pt-1">
        {/* Field 1: Kata Sandi Baru */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-forest flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-textMuted" />
              <span>Kata Sandi Baru <span className="text-rose-500">*</span></span>
            </span>
            <span className="text-[10px] font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded">Min. 6 Karakter</span>
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              disabled={isSubmitting}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="Masukkan kata sandi baru (minimal 6 karakter)"
              className="w-full px-3.5 py-2.5 pr-11 rounded-xl border border-slate-200 focus:border-forest focus:ring-2 focus:ring-lime/30 bg-slate-50/50 focus:bg-white text-xs sm:text-sm font-medium text-forest outline-none transition-all disabled:opacity-60"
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

          {/* Password Strength Meter */}
          {strength && (
            <div className="space-y-1 pt-1">
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className={`h-full ${strength.color.split(' ')[0]} ${strength.width} transition-all duration-300`} />
              </div>
              <p className={`text-[10px] font-bold ${strength.color.split(' ')[1]}`}>
                Kekuatan: {strength.label}
              </p>
            </div>
          )}
        </div>

        {/* Field 2: Konfirmasi Kata Sandi */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-forest flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-textMuted" />
              <span>Konfirmasi Kata Sandi <span className="text-rose-500">*</span></span>
            </span>
            <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">Wajib Cocok</span>
          </label>
          <div className="relative">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              disabled={isSubmitting}
              value={passwordConfirmation}
              onChange={(e) => {
                setPasswordConfirmation(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="Ketik ulang kata sandi di atas"
              className={`w-full px-3.5 py-2.5 pr-11 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 transition-all ${
                passwordConfirmation && password !== passwordConfirmation
                  ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-forest focus:ring-lime/30 bg-slate-50/50 focus:bg-white text-forest font-medium'
              } disabled:opacity-60`}
            />
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-forest transition-colors cursor-pointer"
              title={showConfirmPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {passwordConfirmation && password === passwordConfirmation && (
            <p className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 stroke-[3]" /> Konfirmasi kata sandi cocok!
            </p>
          )}
        </div>

        {/* Info Keamanan */}
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3 text-xs text-textMuted">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed text-[11px]">
            Kata sandi dienkripsi dengan algoritma hash aman Bcrypt di backend Laravel. Simpan kata sandi ini dengan baik untuk login administrator tenant SID.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onPrevStep}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Data Instansi</span>
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-forest hover:bg-forest/90 text-lime font-black text-xs sm:text-sm shadow-md shadow-forest/20 flex items-center justify-center gap-2 transition-all cursor-pointer group disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-lime border-t-transparent rounded-full animate-spin" />
                <span>Menyimpan Password & Selesai...</span>
              </div>
            ) : (
              <>
                <span>Simpan Password & Selesaikan Pesanan</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

