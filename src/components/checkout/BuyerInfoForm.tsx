import React from 'react';
import { 
  Building, 
  MapPin, 
  Landmark, 
  Globe, 
  UserCheck, 
  Sparkles,
  Edit3,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Database,
  AlertCircle,
  Link2
} from 'lucide-react';
import { BuyerInfo } from '../../types/checkout';
import { MOCK_DEMO_PRESETS } from '../../data/mockData';

interface BuyerInfoFormProps {
  buyerInfo: BuyerInfo;
  onChange: (field: keyof BuyerInfo, value: string) => void;
  errors?: Partial<Record<keyof BuyerInfo, string>>;
  onAutoFill?: (data: Partial<BuyerInfo>) => void;
  onEditUserData?: () => void;
  onPrevStep?: () => void;
  onSubmitOrder?: () => void;
  isSubmitting?: boolean;
  serverError?: string | null;
}

export const BuyerInfoForm: React.FC<BuyerInfoFormProps> = ({
  buyerInfo,
  onChange,
  errors = {},
  onAutoFill,
  onEditUserData,
  onPrevStep,
  onSubmitOrder,
  isSubmitting = false,
  serverError = null,
}) => {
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

  const displayName = buyerInfo.fullName || `${buyerInfo.firstName || ''} ${buyerInfo.lastName || ''}`.trim() || 'Belum diisi';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 lg:p-7 shadow-soft space-y-5 sm:space-y-6">
      {/* Header Tahap 3 */}
      <div className="pb-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base sm:text-lg font-extrabold text-forest">
              Data Instansi Desa & Konfirmasi
            </h3>
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 bg-lime/20 text-forest rounded-full">
              Tahap 3 dari 5
            </span>
          </div>
          <p className="text-xs text-textMuted mt-1 leading-relaxed">
            Lengkapi data desa untuk penerbitan instansi tenant baru, konfigurasi subdomain resmi, dan faktur penagihan APBDes.
          </p>
        </div>

        {/* Database Endpoint Indicator Badge */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 text-[11px] font-medium w-fit">
          <Database className="w-3.5 h-3.5 text-forest" />
          <span className="font-mono text-[10px]">POST /api/v1/instansi</span>
        </div>
      </div>

      {/* Server Error Alert (jika ada kesalahan dari backend Laravel) */}
      {serverError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-700 animate-fadeIn">
          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold">Gagal Mendaftarkan Instansi Desa:</p>
            <p className="text-rose-600 leading-relaxed">{serverError}</p>
          </div>
        </div>
      )}

      {/* Ringkasan Data User Terisi dari Tahap 2 */}
      <div className="p-4 rounded-xl bg-softGreen/50 border border-emerald-200/80 space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-forest text-lime flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
            </div>
            <span className="text-xs font-extrabold text-forest uppercase tracking-wider">
              Data Pemohon & Akun (Terdaftar)
            </span>
            {buyerInfo.registeredUser && (
              <span className="text-[10px] font-mono bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold border border-emerald-200">
                User #{buyerInfo.registeredUser.id || buyerInfo.registeredUser.id_user || '12'} ({buyerInfo.registeredUser.role || 'tenant'} • {buyerInfo.registeredUser.status || 'inactive'})
              </span>
            )}
          </div>
          {onEditUserData && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onEditUserData}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white hover:bg-forest hover:text-lime border border-slate-200 text-forest text-xs font-bold transition-all cursor-pointer shadow-xs w-fit disabled:opacity-50"
            >
              <Edit3 className="w-3 h-3" />
              <span>Ubah Data</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
          <div className="bg-white/80 p-2.5 rounded-lg border border-slate-100">
            <span className="text-[10px] text-textMuted uppercase font-bold block">Nama Lengkap</span>
            <span className="font-bold text-forest truncate block">{displayName}</span>
          </div>
          <div className="bg-white/80 p-2.5 rounded-lg border border-slate-100">
            <span className="text-[10px] text-textMuted uppercase font-bold block">Email Resmi</span>
            <span className="font-bold text-forest truncate block">{buyerInfo.email || '-'}</span>
          </div>
          <div className="bg-white/80 p-2.5 rounded-lg border border-slate-100">
            <span className="text-[10px] text-textMuted uppercase font-bold block">No. Kontak / WA</span>
            <span className="font-bold text-forest truncate block">{buyerInfo.whatsapp || '-'}</span>
          </div>
        </div>
      </div>

      {/* Quick Autofill Buttons for Testing Demo */}
      <div className="p-3.5 rounded-xl bg-bgMint/70 border border-softGreen space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-forest">
          <Sparkles className="w-3.5 h-3.5 text-forest" />
          <span>Contoh Data Cepat (Simulasi Data Desa):</span>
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
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* BAGIAN 1: DATA INSTANSI DESA & TENANT */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <Building className="w-4 h-4 text-forest" />
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-forest">
            Informasi Instansi Desa & Pengaturan Tenant Cloud
          </h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* 1.1 Nama Desa (nama_desa) */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-forest flex items-center justify-between">
              <span>Nama Desa / Instansi <span className="text-rose-500">*</span></span>
              <span className="text-[10px] font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded">Wajib</span>
            </label>
            <input
              type="text"
              disabled={isSubmitting}
              value={buyerInfo.villageName}
              onChange={(e) => {
                const val = e.target.value;
                onChange('villageName', val);
                // Auto-suggest subdomain jika belum dikustomisasi
                if (!buyerInfo.subdomain || buyerInfo.subdomain === buyerInfo.villageName.toLowerCase().replace(/desa\s+/i, '').replace(/[^a-z0-9]/g, '')) {
                  onChange('subdomain', val.toLowerCase().replace(/desa\s+/i, '').replace(/[^a-z0-9]/g, ''));
                }
              }}
              placeholder="Contoh: Desa Sukamaju"
              className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 transition-all ${
                errors.villageName
                  ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-forest focus:ring-lime/30 bg-slate-50/50 focus:bg-white text-forest font-medium'
              } disabled:opacity-60`}
            />
            {errors.villageName && (
              <p className="text-[11px] text-rose-500 font-medium">{errors.villageName}</p>
            )}
          </div>

          {/* 1.2 Usulan Subdomain Tenant (usulan_subdomain) */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-forest flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-textMuted" />
                <span>Usulan Subdomain Tenant <span className="text-rose-500">*</span></span>
              </span>
              <span className="text-[10px] font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded">Wajib</span>
            </label>
            <div className="flex items-center">
              <input
                type="text"
                disabled={isSubmitting}
                value={buyerInfo.subdomain || ''}
                onChange={(e) => onChange('subdomain', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                placeholder="sukamaju"
                className={`w-full px-3.5 py-2.5 rounded-l-xl border border-r-0 ${
                  errors.subdomain ? 'border-rose-400 bg-rose-50/30' : 'border-slate-200'
                } focus:border-forest focus:ring-2 focus:ring-lime/30 bg-slate-50/50 focus:bg-white text-xs sm:text-sm font-mono outline-none text-forest font-bold disabled:opacity-60`}
              />
              <span className="px-3 py-2.5 rounded-r-xl border border-l-0 border-slate-200 bg-slate-100 text-xs font-mono text-textMuted whitespace-nowrap">
                .desadigital.id
              </span>
            </div>
            {errors.subdomain ? (
              <p className="text-[11px] text-rose-500 font-medium">{errors.subdomain}</p>
            ) : (
              <p className="text-[10px] text-textMuted">Unik di sistem multi-tenant. Otomatis dibersihkan dari ekstensi domain.</p>
            )}
          </div>

          {/* 1.3 Custom Domain Desa (custom_domain - Opsional) */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-forest flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-textMuted" />
                <span>Custom Domain Desa</span>
              </span>
              <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">Opsional</span>
            </label>
            <input
              type="text"
              disabled={isSubmitting}
              value={buyerInfo.customDomain || ''}
              onChange={(e) => onChange('customDomain', e.target.value.toLowerCase().trim())}
              placeholder="Contoh: sukamaju.desa.id"
              className={`w-full px-3.5 py-2.5 rounded-xl border ${
                errors.customDomain ? 'border-rose-400 bg-rose-50/30' : 'border-slate-200'
              } focus:border-forest focus:ring-2 focus:ring-lime/30 bg-slate-50/50 focus:bg-white text-xs sm:text-sm font-mono text-forest font-medium outline-none disabled:opacity-60`}
            />
            {errors.customDomain ? (
              <p className="text-[11px] text-rose-500 font-medium">{errors.customDomain}</p>
            ) : (
              <p className="text-[10px] text-textMuted">Domain resmi instansi (.desa.id / .go.id) jika desa sudah memiliki domain sendiri</p>
            )}
          </div>

          {/* 1.4 Kecamatan (kecamatan) */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-forest flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-textMuted" />
                <span>Kecamatan <span className="text-rose-500">*</span></span>
              </span>
              <span className="text-[10px] font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded">Wajib</span>
            </label>
            <input
              type="text"
              disabled={isSubmitting}
              value={buyerInfo.district || ''}
              onChange={(e) => onChange('district', e.target.value)}
              placeholder="Contoh: Kec. Paseh"
              className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 transition-all ${
                errors.district
                  ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-forest focus:ring-lime/30 bg-slate-50/50 focus:bg-white text-forest font-medium'
              } disabled:opacity-60`}
            />
            {errors.district && (
              <p className="text-[11px] text-rose-500 font-medium">{errors.district}</p>
            )}
          </div>

          {/* 1.5 Kabupaten / Kota (kabupaten) */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-forest flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5 text-textMuted" />
                <span>Kabupaten / Kota <span className="text-rose-500">*</span></span>
              </span>
              <span className="text-[10px] font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded">Wajib</span>
            </label>
            <input
              type="text"
              disabled={isSubmitting}
              value={buyerInfo.regency}
              onChange={(e) => onChange('regency', e.target.value)}
              placeholder="Contoh: Kabupaten Bandung"
              className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 transition-all ${
                errors.regency
                  ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-forest focus:ring-lime/30 bg-slate-50/50 focus:bg-white text-forest font-medium'
              } disabled:opacity-60`}
            />
            {errors.regency && (
              <p className="text-[11px] text-rose-500 font-medium">{errors.regency}</p>
            )}
          </div>

          {/* 1.6 Provinsi (provinsi) */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-forest flex items-center justify-between">
              <span>Provinsi <span className="text-rose-500">*</span></span>
              <span className="text-[10px] font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded">Wajib</span>
            </label>
            <input
              type="text"
              disabled={isSubmitting}
              value={buyerInfo.province}
              onChange={(e) => onChange('province', e.target.value)}
              placeholder="Contoh: Jawa Barat"
              className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 transition-all ${
                errors.province
                  ? 'border-rose-400 bg-rose-50/30 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-forest focus:ring-lime/30 bg-slate-50/50 focus:bg-white text-forest font-medium'
              } disabled:opacity-60`}
            />
            {errors.province && (
              <p className="text-[11px] text-rose-500 font-medium">{errors.province}</p>
            )}
          </div>

          {/* 1.7 Nama Kepala Desa (nama_kades) */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-forest flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-textMuted" />
                <span>Nama Kepala Desa / Lurah</span>
              </span>
              <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">Opsional</span>
            </label>
            <input
              type="text"
              disabled={isSubmitting}
              value={buyerInfo.headOfVillage || ''}
              onChange={(e) => onChange('headOfVillage', e.target.value)}
              placeholder="Contoh: Drs. H. Mamat Rohimat"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-forest focus:ring-2 focus:ring-lime/30 bg-slate-50/50 focus:bg-white text-xs sm:text-sm outline-none text-forest font-medium disabled:opacity-60"
            />
            <p className="text-[10px] text-textMuted">Dicantumkan pada kuitansi resmi & surat penetapan aktivasi</p>
          </div>

          {/* 1.8 Alamat Lengkap Kantor Desa (alamat) */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-forest flex items-center justify-between">
              <span>Alamat Lengkap Kantor Desa</span>
              <span className="text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">Opsional</span>
            </label>
            <input
              type="text"
              disabled={isSubmitting}
              value={buyerInfo.address || ''}
              onChange={(e) => onChange('address', e.target.value)}
              placeholder="Contoh: Jl. Raya Cipaku No. 45, Desa Sukamaju, Kode Pos 40383"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-forest focus:ring-2 focus:ring-lime/30 bg-slate-50/50 focus:bg-white text-xs sm:text-sm outline-none text-forest font-medium disabled:opacity-60"
            />
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
        {onPrevStep && (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onPrevStep}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Data User</span>
          </button>
        )}

        {onSubmitOrder && (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onSubmitOrder}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-forest hover:bg-forest/90 text-lime font-black text-xs sm:text-sm shadow-md shadow-forest/20 flex items-center justify-center gap-2 transition-all cursor-pointer group disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-lime border-t-transparent rounded-full animate-spin" />
                <span>Mendaftarkan Instansi Desa...</span>
              </div>
            ) : (
              <>
                <span>Lanjutkan ke Buat Password</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};
