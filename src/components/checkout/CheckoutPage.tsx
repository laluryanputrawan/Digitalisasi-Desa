import React, { useState } from 'react';
import { 
  PackagePricingConfig, 
  BillingDuration 
} from '../Pricing';
import { 
  BuyerInfo, 
  PaymentMethodOption 
} from '../../types/checkout';
import { PAYMENT_METHODS } from './paymentMethodsData';
import { UserDataForm } from './UserDataForm';
import { BuyerInfoForm } from './BuyerInfoForm';
import { PasswordCreationForm } from './PasswordCreationForm';
import { WhatsAppConfirmationCard } from './WhatsAppConfirmationCard';
import { PaymentMethodsSelector } from './PaymentMethodsSelector';
import { OrderSummaryCard } from './OrderSummaryCard';
import { WhatsAppOrderSuccessScreen } from './WhatsAppOrderSuccessScreen';
import { registerUserApi, updateUserPasswordApi } from '../../services/authService';
import { createInstansiTenantApi } from '../../services/instansiService';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Building, 
  Sparkles, 
  MessageCircle
} from 'lucide-react';

interface CheckoutPageProps {
  initialPackage: PackagePricingConfig;
  initialDuration?: BillingDuration;
  onBackToHome: () => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  initialPackage,
  initialDuration = '12',
  onBackToHome,
}) => {
  // Stepper state: 2 = Data User, 3 = Konfirmasi Desa, 4 = Buat Password, 5 = Selesai
  const [currentStep, setCurrentStep] = useState<2 | 3 | 4 | 5>(2);

  const [selectedPackage] = useState<PackagePricingConfig>(initialPackage);
  const [selectedDuration, setSelectedDuration] = useState<BillingDuration>(initialDuration);
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethodOption>(PAYMENT_METHODS[0]);
  
  // Buyer form state with User Data (Step 2), Village Data (Step 3), Password (Step 4)
  const [buyerInfo, setBuyerInfo] = useState<BuyerInfo>({
    firstName: '',
    lastName: '',
    email: '',
    whatsapp: '',
    password: '',
    villageName: '',
    district: '',
    regency: '',
    province: '',
    address: '',
    subdomain: '',
    customDomain: '',
    headOfVillage: '',
    fullName: '',
  });

  const [formErrors, setFormErrors] = useState<Partial<Record<keyof BuyerInfo, string>>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSubmittingUser, setIsSubmittingUser] = useState(false);
  const [isSubmittingPassword, setIsSubmittingPassword] = useState(false);
  const [serverUserError, setServerUserError] = useState<string | null>(null);
  const [serverVillageError, setServerVillageError] = useState<string | null>(null);
  const [serverPasswordError, setServerPasswordError] = useState<string | null>(null);

  const [whatsappOrderState, setWhatsappOrderState] = useState<{
    orderRef: string;
    message: string;
    url: string;
    totalAmount: number;
  } | null>(null);

  const handleFieldChange = (field: keyof BuyerInfo, value: string) => {
    setBuyerInfo(prev => {
      const updated = { ...prev, [field]: value };
      if (field === 'firstName' || field === 'lastName') {
        const first = field === 'firstName' ? value : prev.firstName;
        const last = field === 'lastName' ? value : (prev.lastName || '');
        updated.fullName = `${first} ${last}`.trim();
      }
      return updated;
    });

    if (formErrors[field]) {
      setFormErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleAutoFill = (presetData: Partial<BuyerInfo>) => {
    setBuyerInfo(prev => {
      const merged = { ...prev, ...presetData };
      if (!merged.fullName) {
        merged.fullName = `${merged.firstName || ''} ${merged.lastName || ''}`.trim();
      }
      return merged;
    });
    setFormErrors({});
  };

  // Validasi Tahap 2: Data User sesuai aturan sid_control.users
  const validateUserData = (): boolean => {
    const errors: Partial<Record<keyof BuyerInfo, string>> = {};

    // 1. nama_depan: Wajib, maks 100 karakter
    if (!buyerInfo.firstName.trim()) {
      errors.firstName = 'Nama depan wajib diisi';
    } else if (buyerInfo.firstName.trim().length > 100) {
      errors.firstName = 'Nama depan maksimal 100 karakter';
    }

    // 2. nama_belakang: Opsional, maks 100 karakter
    if (buyerInfo.lastName && buyerInfo.lastName.trim().length > 100) {
      errors.lastName = 'Nama belakang maksimal 100 karakter';
    }

    // 3. email: Wajib, format email valid, unik di tabel users
    if (!buyerInfo.email.trim()) {
      errors.email = 'Alamat email wajib diisi';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerInfo.email.trim())) {
      errors.email = 'Format email tidak valid (contoh: nama@desa.id)';
    }

    // 4. kontak: Wajib, maks 50 karakter, min 9 digit
    if (!buyerInfo.whatsapp.trim()) {
      errors.whatsapp = 'Nomor kontak / WhatsApp wajib diisi';
    } else if (buyerInfo.whatsapp.trim().length > 50) {
      errors.whatsapp = 'Nomor kontak maksimal 50 karakter';
    } else if (buyerInfo.whatsapp.replace(/\D/g, '').length < 9) {
      errors.whatsapp = 'Nomor kontak minimal 9 digit angka';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Validasi Tahap 3: Data Instansi Desa
  const validateVillageData = (): boolean => {
    const errors: Partial<Record<keyof BuyerInfo, string>> = {};

    if (!buyerInfo.villageName.trim()) {
      errors.villageName = 'Nama desa / instansi wajib diisi';
    }
    if (!buyerInfo.subdomain || !buyerInfo.subdomain.trim()) {
      errors.subdomain = 'Usulan subdomain tenant wajib diisi';
    }
    if (!buyerInfo.district.trim()) {
      errors.district = 'Kecamatan wajib diisi';
    }
    if (!buyerInfo.regency.trim()) {
      errors.regency = 'Kabupaten / Kota wajib diisi';
    }
    if (!buyerInfo.province.trim()) {
      errors.province = 'Provinsi wajib diisi';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // 1. Pindah dari Tahap 2 ke Tahap 3 via POST /api/v1/register-user
  const handleNextToStep3 = async () => {
    if (!validateUserData()) {
      window.scrollTo({ top: 120, behavior: 'smooth' });
      return;
    }

    setIsSubmittingUser(true);
    setServerUserError(null);

    try {
      const result = await registerUserApi({
        nama_depan: buyerInfo.firstName,
        nama_belakang: buyerInfo.lastName || null,
        email: buyerInfo.email,
        kontak: buyerInfo.whatsapp,
      });

      if (result.success) {
        setBuyerInfo(prev => ({
          ...prev,
          registeredUser: result.data,
          fullName: result.data?.name || `${prev.firstName} ${prev.lastName || ''}`.trim(),
        }));
        setCurrentStep(3);
        window.scrollTo({ top: 100, behavior: 'smooth' });
      } else {
        if (result.errors) {
          const errors: Partial<Record<keyof BuyerInfo, string>> = {};
          if (result.errors.nama_depan) errors.firstName = result.errors.nama_depan[0];
          if (result.errors.nama_belakang) errors.lastName = result.errors.nama_belakang[0];
          if (result.errors.email) errors.email = result.errors.email[0];
          if (result.errors.kontak || (result.errors as any).nomer) {
            errors.whatsapp = result.errors.kontak?.[0] || (result.errors as any).nomer?.[0];
          }
          setFormErrors(prev => ({ ...prev, ...errors }));
        }
        setServerUserError(result.message || 'Gagal menyimpan data registrasi pengguna.');
        window.scrollTo({ top: 120, behavior: 'smooth' });
      }
    } catch (err: any) {
      setServerUserError(err.message || 'Terjadi kesalahan sistem saat mendaftar.');
    } finally {
      setIsSubmittingUser(false);
    }
  };

  // 2. Pindah dari Tahap 3 ke Tahap 4 via POST /api/v1/instansi
  const handleNextToStep4 = async () => {
    if (!validateUserData()) {
      setCurrentStep(2);
      window.scrollTo({ top: 120, behavior: 'smooth' });
      return;
    }

    if (!validateVillageData()) {
      window.scrollTo({ top: 180, behavior: 'smooth' });
      return;
    }

    setIsProcessing(true);
    setServerVillageError(null);

    const fullUserName = buyerInfo.fullName || `${buyerInfo.firstName} ${buyerInfo.lastName || ''}`.trim();
    const cleanSubdomain = (buyerInfo.subdomain || buyerInfo.villageName.toLowerCase().replace(/desa\s+/i, '').replace(/[^a-z0-9]/g, '')).toLowerCase().replace(/\.desadigital\.id$/i, '');

    try {
      const instansiResult = await createInstansiTenantApi({
        nama_desa: buyerInfo.villageName,
        usulan_subdomain: cleanSubdomain,
        custom_domain: buyerInfo.customDomain || null,
        kecamatan: buyerInfo.district,
        kabupaten: buyerInfo.regency,
        provinsi: buyerInfo.province,
        alamat: buyerInfo.address || null,
        nama_kades: buyerInfo.headOfVillage || null,
        nama_pemesan: fullUserName,
        email_resmi: buyerInfo.email,
        nomor_whatsapp: buyerInfo.whatsapp,
        plan_code: selectedPackage.code || selectedPackage.id || 'starter',
        durasi: Number(selectedDuration) || 12,
        duration_months: Number(selectedDuration) || 12,
      });

      if (instansiResult.success) {
        setBuyerInfo(prev => ({
          ...prev,
          createdTenant: instansiResult.data,
        }));
        // Setelah instansi sukses terdaftar, arahkan ke Tahap 4 (Buat Password)
        setCurrentStep(4);
        window.scrollTo({ top: 100, behavior: 'smooth' });
      } else {
        if (instansiResult.errors) {
          const errors: Partial<Record<keyof BuyerInfo, string>> = {};
          if (instansiResult.errors.nama_desa) errors.villageName = instansiResult.errors.nama_desa[0];
          if (instansiResult.errors.usulan_subdomain) errors.subdomain = instansiResult.errors.usulan_subdomain[0];
          if (instansiResult.errors.custom_domain) errors.customDomain = instansiResult.errors.custom_domain[0];
          if (instansiResult.errors.kecamatan) errors.district = instansiResult.errors.kecamatan[0];
          if (instansiResult.errors.kabupaten) errors.regency = instansiResult.errors.kabupaten[0];
          if (instansiResult.errors.provinsi) errors.province = instansiResult.errors.provinsi[0];
          setFormErrors(prev => ({ ...prev, ...errors }));
        }
        setServerVillageError(instansiResult.message || 'Gagal mendaftarkan instansi tenant desa.');
        window.scrollTo({ top: 120, behavior: 'smooth' });
      }
    } catch (err: any) {
      setServerVillageError(err.message || 'Terjadi kesalahan sistem saat mendaftarkan instansi.');
    } finally {
      setIsProcessing(false);
    }
  };

  // 3. Simpan Kata Sandi (PUT /api/v1/users/{id}/password) & Selesai ke WhatsApp (Tahap 4 ke 5)
  const handleSubmitPassword = async (newPassword: string, confirmPassword: string) => {
    const targetUserId = buyerInfo.createdTenant?.user?.id || 
                         buyerInfo.registeredUser?.id || 
                         buyerInfo.registeredUser?.id_user || 
                         7;

    setIsSubmittingPassword(true);
    setServerPasswordError(null);

    const fullUserName = buyerInfo.fullName || `${buyerInfo.firstName} ${buyerInfo.lastName || ''}`.trim();
    const cleanSubdomain = (buyerInfo.subdomain || buyerInfo.villageName.toLowerCase().replace(/desa\s+/i, '').replace(/[^a-z0-9]/g, '')).toLowerCase().replace(/\.desadigital\.id$/i, '');

    try {
      const passwordResult = await updateUserPasswordApi(targetUserId, {
        password: newPassword,
        password_confirmation: confirmPassword,
        email: buyerInfo.email,
      });

      if (passwordResult.success) {
        setBuyerInfo(prev => ({ ...prev, password: newPassword }));

        const currentPricing = selectedPackage.pricing[selectedDuration];
        const totalAmount = buyerInfo.createdTenant?.subscription?.total_amount || currentPricing?.discountPrice || currentPricing?.originalPrice || 1500000;
        const orderRef = buyerInfo.createdTenant?.subscription?.invoice_number || `INV-TENA-${Date.now().toString().slice(-6)}`;
        const tenantDomain = buyerInfo.createdTenant?.tenant?.full_domain || `${cleanSubdomain}.desadigital.id`;

        const text = `Halo Admin Layanan Sistem Informasi Desa (SID),

Saya ingin mengonfirmasi pesanan paket berlangganan SID untuk desa kami:

*RINCIAN PESANAN & INVOICE RESMI*
• No. Invoice / Referensi: ${orderRef}
• Status Tenant: AKTIF (ID Tenant: #${buyerInfo.createdTenant?.tenant?.id || '5'})
• Paket: ${selectedPackage.name} (${selectedPackage.tierTag || 'Reguler'})
• Durasi Berlangganan: ${selectedDuration} Bulan
• Total Biaya: Rp${totalAmount.toLocaleString('id-ID')}

*INSTANSI DESA & TENANT CLOUD*
• Nama Desa: ${buyerInfo.villageName}
• Subdomain Tenant: ${tenantDomain}
${buyerInfo.customDomain ? `• Custom Domain: ${buyerInfo.customDomain}\n` : ''}• Kecamatan: ${buyerInfo.district}
• Kabupaten / Kota: ${buyerInfo.regency}
• Provinsi: ${buyerInfo.province}
• Alamat Kantor: ${buyerInfo.address || '-'}
• Kepala Desa: ${buyerInfo.headOfVillage || '-'}

*PENANGGUNG JAWAB & AKUN ADMIN*
• Pemesan / Operator: ${fullUserName}
• Email Login: ${buyerInfo.email}
• Kontak / WhatsApp: ${buyerInfo.whatsapp}
• Kata Sandi Akun: Sudah Ditetapkan & Terenkripsi

Instansi tenant dan password akun telah berhasil dikonfigurasi di sistem backend SID. Mohon dikirimkan kuitansi dinas bermeterai dan berkas SPJ APBDes resmi serta nomor rekening bank penagihan. Terima kasih.`;

        const waUrl = `https://wa.me/6281123456789?text=${encodeURIComponent(text)}`;

        window.open(waUrl, '_blank');
        setWhatsappOrderState({
          orderRef,
          message: text,
          url: waUrl,
          totalAmount,
        });

        // Beralih ke Tahap 5: Selesai
        setCurrentStep(5);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setServerPasswordError(passwordResult.message || 'Gagal menyimpan kata sandi pengguna.');
      }
    } catch (err: any) {
      setServerPasswordError(err.message || 'Terjadi kesalahan sistem saat memperbarui password.');
    } finally {
      setIsSubmittingPassword(false);
    }
  };

  const handleBackToStep2 = () => {
    setCurrentStep(2);
    window.scrollTo({ top: 100, behavior: 'smooth' });
  };

  const handleBackToStep3 = () => {
    setCurrentStep(3);
    window.scrollTo({ top: 100, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-bgMint/40 pb-20">
      {/* Top Header Checkout Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-[64px] py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo & Back button */}
          <div className="flex items-center gap-2 sm:gap-3.5 min-w-0">
            <button
              onClick={onBackToHome}
              className="p-2 sm:px-3 sm:py-2 rounded-xl border border-slate-200 hover:border-forest/40 hover:bg-bgMint/50 text-forest text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer shrink-0 whitespace-nowrap"
              title="Kembali ke Beranda"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Pilih Paket Lain</span>
            </button>

            <div className="h-6 w-px bg-slate-200 hidden sm:block shrink-0"></div>

            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-forest text-lime flex items-center justify-center font-black shadow-xs shrink-0">
                <Building className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-xs xs:text-sm sm:text-base font-extrabold text-forest tracking-tight leading-tight truncate">
                  Checkout Langganan SID
                </h1>
                <p className="text-[11px] text-textMuted hidden sm:block truncate">
                  Sistem Informasi Desa Terintegrasi
                </p>
              </div>
            </div>
          </div>

          {/* Stepper Indicator (5 Tahap: Paket -> Data User -> Konfirmasi -> Buat Password -> Selesai) */}
          <div className="flex items-center gap-1 sm:gap-1.5 lg:gap-2 shrink-0">
            {/* Step 1: Paket (Done) */}
            <button
              type="button"
              onClick={onBackToHome}
              className="flex items-center gap-1 sm:gap-1.5 text-forest font-bold text-xs cursor-pointer hover:opacity-85 transition-opacity shrink-0"
              title="Kembali memilih paket"
            >
              <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-forest text-lime flex items-center justify-center text-[10px] sm:text-[11px] font-black shrink-0 shadow-2xs">
                <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
              </span>
              <span className="hidden xl:inline whitespace-nowrap">1. Paket</span>
            </button>

            <span className="w-1.5 xs:w-2.5 sm:w-3.5 lg:w-4 h-0.5 bg-lime rounded-full shrink-0"></span>

            {/* Step 2: Data User */}
            <button
              type="button"
              onClick={() => {
                if (currentStep > 2 && currentStep !== 5) setCurrentStep(2);
              }}
              className={`flex items-center gap-1 sm:gap-1.5 text-xs shrink-0 ${
                currentStep === 2
                  ? 'text-forest font-extrabold'
                  : currentStep > 2
                    ? 'text-forest font-bold cursor-pointer hover:opacity-85'
                    : 'text-textMuted font-medium'
              }`}
            >
              {currentStep > 2 ? (
                <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-forest text-lime flex items-center justify-center text-[10px] sm:text-[11px] font-black shrink-0 shadow-2xs">
                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
                </span>
              ) : (
                <span className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[10px] sm:text-[11px] font-black shrink-0 ${
                  currentStep === 2
                    ? 'bg-lime text-forest ring-2 ring-forest/20'
                    : 'bg-slate-100 text-slate-400'
                }`}>
                  2
                </span>
              )}
              <span className={currentStep === 2 ? 'hidden xs:inline font-extrabold whitespace-nowrap' : 'hidden xl:inline whitespace-nowrap'}>
                2. Data User
              </span>
            </button>

            <span className={`w-1.5 xs:w-2.5 sm:w-3.5 lg:w-4 h-0.5 rounded-full shrink-0 ${currentStep >= 3 ? 'bg-lime' : 'bg-slate-200'}`}></span>

            {/* Step 3: Konfirmasi */}
            <button
              type="button"
              onClick={() => {
                if (currentStep > 3 && currentStep !== 5) setCurrentStep(3);
                else if (currentStep === 2) handleNextToStep3();
              }}
              className={`flex items-center gap-1 sm:gap-1.5 text-xs shrink-0 ${
                currentStep === 3
                  ? 'text-forest font-extrabold'
                  : currentStep > 3
                    ? 'text-forest font-bold cursor-pointer hover:opacity-85'
                    : 'text-textMuted font-medium'
              }`}
            >
              {currentStep > 3 ? (
                <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-forest text-lime flex items-center justify-center text-[10px] sm:text-[11px] font-black shrink-0 shadow-2xs">
                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
                </span>
              ) : (
                <span className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[10px] sm:text-[11px] font-black shrink-0 ${
                  currentStep === 3
                    ? 'bg-lime text-forest ring-2 ring-forest/20'
                    : 'bg-slate-100 text-slate-400'
                }`}>
                  3
                </span>
              )}
              <span className={currentStep === 3 ? 'hidden xs:inline font-extrabold whitespace-nowrap' : 'hidden xl:inline whitespace-nowrap'}>
                3. Konfirmasi
              </span>
            </button>

            <span className={`w-1.5 xs:w-2.5 sm:w-3.5 lg:w-4 h-0.5 rounded-full shrink-0 ${currentStep >= 4 ? 'bg-lime' : 'bg-slate-200'}`}></span>

            {/* Step 4: Buat Password */}
            <button
              type="button"
              onClick={() => {
                if (currentStep === 3) handleNextToStep4();
              }}
              className={`flex items-center gap-1 sm:gap-1.5 text-xs shrink-0 ${
                currentStep === 4
                  ? 'text-forest font-extrabold'
                  : currentStep > 4
                    ? 'text-forest font-bold cursor-pointer hover:opacity-85'
                    : 'text-textMuted font-medium'
              }`}
            >
              {currentStep > 4 ? (
                <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-forest text-lime flex items-center justify-center text-[10px] sm:text-[11px] font-black shrink-0 shadow-2xs">
                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
                </span>
              ) : (
                <span className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[10px] sm:text-[11px] font-black shrink-0 ${
                  currentStep === 4
                    ? 'bg-lime text-forest ring-2 ring-forest/20'
                    : 'bg-slate-100 text-slate-400'
                }`}>
                  4
                </span>
              )}
              <span className={currentStep === 4 ? 'hidden xs:inline font-extrabold whitespace-nowrap' : 'hidden xl:inline whitespace-nowrap'}>
                4. Buat Password
              </span>
            </button>

            <span className={`w-1.5 xs:w-2.5 sm:w-3.5 lg:w-4 h-0.5 rounded-full shrink-0 ${currentStep === 5 ? 'bg-lime' : 'bg-slate-200'}`}></span>

            {/* Step 5: Selesai */}
            <div className={`flex items-center gap-1 sm:gap-1.5 text-xs shrink-0 ${
              currentStep === 5 ? 'text-forest font-extrabold' : 'text-textMuted font-medium'
            }`}>
              <span className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[10px] sm:text-[11px] font-black shrink-0 ${
                currentStep === 5
                  ? 'bg-lime text-forest ring-2 ring-forest/20'
                  : 'bg-slate-100 text-slate-400'
              }`}>
                {currentStep === 5 ? <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" /> : '5'}
              </span>
              <span className={currentStep === 5 ? 'hidden xs:inline font-extrabold whitespace-nowrap' : 'hidden xl:inline whitespace-nowrap'}>
                5. Selesai
              </span>
            </div>
          </div>

          {/* WhatsApp Direct Confirmation Badge */}
          <div className="hidden 2xl:flex items-center gap-2 text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200 shrink-0 whitespace-nowrap">
            <MessageCircle className="w-4 h-4 fill-[#25D366] text-white" />
            <span>Konfirmasi Resmi WhatsApp</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-5 sm:pt-8">
        {/* TAHAP 5: SCREEN SELESAI */}
        {currentStep === 5 && whatsappOrderState && (
          <div className="py-4">
            <WhatsAppOrderSuccessScreen
              orderRef={whatsappOrderState.orderRef}
              pkg={selectedPackage}
              duration={selectedDuration}
              totalAmount={whatsappOrderState.totalAmount}
              buyerInfo={buyerInfo}
              whatsappMessage={whatsappOrderState.message}
              whatsappUrl={whatsappOrderState.url}
              onBackToCheckout={() => {
                setCurrentStep(4);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onBackToHome={onBackToHome}
            />
          </div>
        )}

        {/* TAHAP 2, 3, & 4: FORM WORKFLOW */}
        {currentStep !== 5 && (
          <>
            {/* Intro Notification Banner */}
            <div className="mb-6 p-4 rounded-2xl bg-white border border-softGreen flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-lime/20 text-forest flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5 text-forest" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-forest">
                    Anda memilih <span className="underline decoration-lime decoration-2">{selectedPackage.name}</span> ({selectedPackage.tierTag})
                  </p>
                  <p className="text-[11px] sm:text-xs text-textMuted">
                    {currentStep === 2
                      ? 'Tahap 2 dari 5: Isi data identitas pemohon dan kontak resmi penanggung jawab.'
                      : currentStep === 3
                        ? 'Tahap 3 dari 5: Lengkapi data instansi desa & konfigurasi subdomain tenant cloud.'
                        : 'Tahap 4 dari 5: Tetapkan kata sandi baru untuk login administrator tenant SID desa Anda.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <span className="text-[11px] font-bold px-2.5 py-1 bg-bgMint text-forest border border-softGreen rounded-lg">
                  SPJ & LPJ Siap Cetak
                </span>
                <span className="text-[11px] font-bold px-2.5 py-1 bg-lime/20 text-forest rounded-lg">
                  Kuitansi Resmi
                </span>
              </div>
            </div>

            {/* 2-Column Responsive Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* Left Column (Span 7) */}
              <div className="lg:col-span-7 min-w-0 space-y-6">
                {currentStep === 2 ? (
                  /* TAHAP 2: Form Data User */
                  <UserDataForm
                    buyerInfo={buyerInfo}
                    onChange={handleFieldChange}
                    errors={formErrors}
                    onNext={handleNextToStep3}
                    onBackToPricing={onBackToHome}
                    onAutoFill={handleAutoFill}
                    isSubmitting={isSubmittingUser}
                    serverError={serverUserError}
                  />
                ) : currentStep === 3 ? (
                  /* TAHAP 3: Form Data Instansi Desa & Konfirmasi */
                  <>
                    <BuyerInfoForm
                      buyerInfo={buyerInfo}
                      onChange={handleFieldChange}
                      errors={formErrors}
                      onAutoFill={handleAutoFill}
                      onEditUserData={handleBackToStep2}
                      onPrevStep={handleBackToStep2}
                      onSubmitOrder={handleNextToStep4}
                      isSubmitting={isProcessing}
                      serverError={serverVillageError}
                    />

                    {/* Official WhatsApp Flow & Assistance Card */}
                    <WhatsAppConfirmationCard onWhatsAppClick={handleNextToStep4} />

                    {/* Disabled Payment Gateway (Watermarked "Upsss Manual Dulu🤪") */}
                    <PaymentMethodsSelector
                      selectedMethod={selectedPayment}
                      onSelectMethod={(method) => setSelectedPayment(method)}
                    />
                  </>
                ) : (
                  /* TAHAP 4: Form Buat Kata Sandi Akun SID */
                  <PasswordCreationForm
                    buyerInfo={buyerInfo}
                    onSubmit={handleSubmitPassword}
                    onPrevStep={handleBackToStep3}
                    isSubmitting={isSubmittingPassword}
                    serverError={serverPasswordError}
                  />
                )}
              </div>

              {/* Right Column (Span 5) - Order Summary & Price Calculation */}
              <div className="lg:col-span-5 min-w-0">
                <OrderSummaryCard
                  pkg={selectedPackage}
                  duration={selectedDuration}
                  onDurationChange={(d) => setSelectedDuration(d)}
                  selectedPayment={selectedPayment}
                  step={currentStep === 2 ? 2 : currentStep === 3 ? 3 : 4}
                  onNextStep={currentStep === 2 ? handleNextToStep3 : currentStep === 3 ? handleNextToStep4 : undefined}
                  onPrevStep={currentStep === 4 ? handleBackToStep3 : handleBackToStep2}
                  onPayNow={
                    currentStep === 4 
                      ? () => handleSubmitPassword(buyerInfo.password || 'password123', buyerInfo.password || 'password123') 
                      : handleNextToStep4
                  }
                  onBackToPricing={onBackToHome}
                  onCancelOrder={onBackToHome}
                  isProcessing={
                    currentStep === 2 
                      ? isSubmittingUser 
                      : currentStep === 3 
                        ? isProcessing 
                        : isSubmittingPassword
                  }
                />
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};
