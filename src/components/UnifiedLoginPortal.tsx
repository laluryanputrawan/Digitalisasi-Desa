import React, { useState, useEffect } from 'react';
import {
  X,
  Mail,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  HelpCircle,
  AlertCircle,
  CheckCircle2,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import {
  loginUserApi,
  logoutUserApi,
  getAuthSession,
  getRememberedEmail,
  AuthSession,
} from '../services/authService';

interface UnifiedLoginPortalProps {
  onClose?: () => void;
  onNavigateSection?: (hash: string) => void;
  onAfterLogout?: () => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const UnifiedLoginPortal: React.FC<UnifiedLoginPortalProps> = ({
  onClose,
  onNavigateSection,
  onAfterLogout,
}) => {
  const [email, setEmail] = useState<string>(() => getRememberedEmail());
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginSuccess, setLoginSuccess] = useState<{ message: string; redirectUrl: string } | null>(null);
  const [showHelpAlert, setShowHelpAlert] = useState<boolean>(false);
  const [activeSession, setActiveSession] = useState<AuthSession | null>(() => getAuthSession());
  const [confirmingLogout, setConfirmingLogout] = useState<boolean>(false);
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);

  useEffect(() => {
    setActiveSession(getAuthSession());
  }, []);

  const handleSectionLink = (hash: string) => {
    if (onClose) onClose();
    if (onNavigateSection) {
      onNavigateSection(hash);
    } else {
      window.location.assign(`/${hash}`);
    }
  };

  const validateForm = (): boolean => {
    const errors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = 'Email wajib diisi.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Format email tidak valid. Masukkan alamat email yang benar.';
    }

    if (!password) {
      errors.password = 'Kata sandi wajib diisi.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginSuccess(null);

    if (!validateForm()) {
      return;
    }

    setActiveSession(null);
    setIsSubmitting(true);

    try {
      const result = await loginUserApi({
        email,
        password,
        remember: rememberMe,
      });

      if (result.success && (result.redirect_url || result.url)) {
        const targetUrl = result.redirect_url || result.url || '';
        setActiveSession(getAuthSession());
        setLoginSuccess({
          message: result.message || 'Autentikasi berhasil. Mengalihkan ke dashboard...',
          redirectUrl: targetUrl,
        });

        setTimeout(() => {
          window.location.replace(targetUrl);
        }, 550);
      } else {
        setLoginError(result.message || 'Email atau kata sandi yang Anda masukkan tidak valid.');
      }
    } catch {
      setLoginError('Terjadi kesalahan sistem saat memverifikasi akun. Silakan coba kembali.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logoutUserApi();
      setActiveSession(null);
      setConfirmingLogout(false);
      setLoginSuccess(null);
      setLoginError(null);
      if (onClose) onClose();
      if (onAfterLogout) {
        onAfterLogout();
      } else {
        window.location.assign('/');
      }
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="relative w-full max-w-4xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden border border-emerald-500/20">
      <div className="grid grid-cols-1 md:grid-cols-12 md:min-h-[540px]">
        {/* ========================================================
            LEFT PANEL: Identitas & Logo Sistem Informasi Desa
            ======================================================== */}
        <div className="md:col-span-5 bg-[#07352D] text-white px-5 py-6 sm:p-8 md:p-10 flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute inset-0 hero-pattern opacity-25 pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-[#A5CE58]/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center max-w-xs my-auto">
            <div className="relative mb-3.5 sm:mb-5 md:mb-6 group">
              <div className="absolute -inset-4 bg-lime/20 rounded-full blur-2xl group-hover:bg-lime/30 transition-all duration-300 pointer-events-none" />

              <div className="relative w-20 h-20 sm:w-32 sm:h-32 md:w-44 md:h-44 rounded-2xl sm:rounded-3xl bg-white/10 backdrop-blur-md p-2.5 sm:p-3.5 md:p-4 border border-lime/30 shadow-2xl shadow-forest-dark/60 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                <img
                  src="/images/logo.png"
                  alt="Logo Resmi Sistem Informasi Desa"
                  className="w-full h-full object-contain drop-shadow-xl"
                />
              </div>
            </div>

            <h2 className="font-extrabold text-xl sm:text-2xl md:text-[1.65rem] text-white tracking-tight leading-snug">
              Sistem Informasi Desa
            </h2>

            <p className="text-[11px] sm:text-xs font-bold text-lime uppercase tracking-widest mt-2">
              Pemerintahan &amp; Kependudukan
            </p>
          </div>
        </div>

        {/* ========================================================
            RIGHT PANEL: Formulir Login Terpadu
            ======================================================== */}
        <div className="md:col-span-7 bg-white p-5 sm:p-8 md:p-10 flex flex-col justify-between relative">
          <div>
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-100">
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-forest tracking-tight">
                  Portal Masuk Sistem SID
                </h1>
                <p className="text-xs sm:text-[13px] text-textMuted mt-1.5 leading-relaxed">
                  Masuk menggunakan email dan kata sandi akun Anda untuk mengakses dashboard Sistem Informasi Desa.
                </p>
              </div>
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-forest hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                  aria-label="Tutup modal login"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Active Session Bar (if user already signed in on this browser) */}
            {activeSession && !loginSuccess && (
              <div className="mt-5 p-3.5 rounded-2xl bg-bgMint border border-softGreen space-y-3 animate-in fade-in duration-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-forest uppercase tracking-wider">
                      Sesi Aktif Tersimpan
                    </p>
                    <p className="text-xs text-textPrimary font-semibold truncate mt-0.5">
                      {activeSession.user?.email || 'Pengguna Terautentikasi'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={activeSession.redirectUrl}
                      className="px-3 py-1.5 rounded-xl bg-forest hover:bg-forest-light text-lime text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>Ke Dashboard</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    {!confirmingLogout && (
                      <button
                        type="button"
                        onClick={() => setConfirmingLogout(true)}
                        disabled={isLoggingOut}
                        className="px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-60"
                        title="Keluar dari sesi aktif"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Keluar</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Konfirmasi Keluar Sesi -> langsung mengarah ke Beranda Web Publik */}
                {confirmingLogout && (
                  <div className="pt-2.5 border-t border-emerald-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 animate-in fade-in duration-150">
                    <p className="text-xs font-semibold text-forest">
                      Konfirmasi keluar sesi? Anda akan diarahkan ke beranda publik.
                    </p>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setConfirmingLogout(false)}
                        disabled={isLoggingOut}
                        className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-textPrimary border border-slate-200 text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmLogout}
                        disabled={isLoggingOut}
                        className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {isLoggingOut ? (
                          <span>Keluar...</span>
                        ) : (
                          <>
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Ya, Keluar Sesi</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Status Alerts */}
            {loginError && (
              <div
                role="alert"
                className="mt-5 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2.5 animate-in fade-in duration-200"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <span className="font-bold block">Autentikasi Gagal</span>
                  <span>{loginError}</span>
                </div>
              </div>
            )}

            {loginSuccess && (
              <div
                role="status"
                className="mt-5 p-3.5 bg-emerald-50 border border-emerald-300 rounded-xl text-xs text-emerald-900 flex items-start justify-between gap-3 animate-in fade-in duration-200"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Autentikasi Berhasil</span>
                    <span>{loginSuccess.message}</span>
                  </div>
                </div>
                <a
                  href={loginSuccess.redirectUrl}
                  className="shrink-0 font-bold text-forest hover:underline inline-flex items-center gap-1"
                >
                  <span>Buka</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            )}

            {/* Unified Login Form: ONLY Email & Kata Sandi */}
            <form onSubmit={handleFormSubmit} noValidate className="mt-6 space-y-5">
              {/* Input 1: Email */}
              <div>
                <label
                  htmlFor="sid-login-email"
                  className="block text-xs font-bold text-forest uppercase tracking-wider mb-1.5"
                >
                  Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-textMuted">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="sid-login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) {
                        setFieldErrors((prev) => ({ ...prev, email: undefined }));
                      }
                      if (loginError) setLoginError(null);
                    }}
                    placeholder="Masukkan email terdaftar"
                    aria-invalid={Boolean(fieldErrors.email)}
                    className={`w-full pl-10 pr-4 py-3 bg-bgMint/40 border rounded-xl text-sm text-forest placeholder:text-textMuted/70 focus:outline-none focus:ring-2 font-medium transition-all ${
                      fieldErrors.email
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-emerald-200 focus:border-forest focus:ring-forest/20'
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-1.5 text-xs text-rose-600 font-medium">{fieldErrors.email}</p>
                )}
              </div>

              {/* Input 2: Kata Sandi */}
              <div>
                <label
                  htmlFor="sid-login-password"
                  className="block text-xs font-bold text-forest uppercase tracking-wider mb-1.5"
                >
                  Kata Sandi
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-textMuted">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="sid-login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) {
                        setFieldErrors((prev) => ({ ...prev, password: undefined }));
                      }
                      if (loginError) setLoginError(null);
                    }}
                    placeholder="Masukkan kata sandi Anda"
                    aria-invalid={Boolean(fieldErrors.password)}
                    className={`w-full pl-10 pr-11 py-3 bg-bgMint/40 border rounded-xl text-sm text-forest placeholder:text-textMuted/70 focus:outline-none focus:ring-2 font-medium transition-all ${
                      fieldErrors.password
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-emerald-200 focus:border-forest focus:ring-forest/20'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-textMuted hover:text-forest transition-colors cursor-pointer"
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    title={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1.5 text-xs text-rose-600 font-medium">{fieldErrors.password}</p>
                )}
              </div>

              {/* Checkbox & Lupa Kata Sandi */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-0.5">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-emerald-300 text-forest focus:ring-forest h-4 w-4 cursor-pointer"
                  />
                  <span className="font-medium text-textPrimary">
                    Ingat sesi saya di perangkat ini
                  </span>
                </label>

                <button
                  type="button"
                  onClick={() => setShowHelpAlert((prev) => !prev)}
                  className="text-emerald-700 hover:text-forest font-semibold hover:underline cursor-pointer"
                >
                  Lupa Kata Sandi?
                </button>
              </div>

              {/* Panduan Lupa Kata Sandi */}
              {showHelpAlert && (
                <div className="p-3.5 bg-bgMint rounded-xl border border-softGreen text-xs text-textPrimary space-y-1.5 animate-in fade-in duration-150">
                  <div className="font-bold flex items-center gap-1.5 text-forest">
                    <HelpCircle className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>Pemulihan Kata Sandi Akun</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-textMuted">
                    Hubungi administrator instansi atau tim layanan dukungan Sistem Informasi Desa untuk mengatur ulang kata sandi akun Anda.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSectionLink('#kontak')}
                    className="text-[11px] font-bold text-forest hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Hubungi Dukungan SID</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-4 bg-forest hover:bg-forest-light text-lime font-extrabold rounded-xl text-sm transition-all duration-200 shadow-md hover:shadow-glow-forest flex items-center justify-center gap-2 cursor-pointer group disabled:opacity-75"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-lime border-t-transparent rounded-full animate-spin" />
                    <span>Memverifikasi Akun...</span>
                  </span>
                ) : (
                  <>
                    <span>Masuk ke Dashboard SID</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Bottom Registration Link */}
          <div className="pt-5 mt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-textMuted">
            <span className="text-center sm:text-left">
              Belum mendaftarkan instansi desa Anda?
            </span>
            <button
              type="button"
              onClick={() => handleSectionLink('#paket')}
              className="font-bold text-forest hover:text-emerald-700 underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <span>Pilih Paket Langganan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
