import { getApiBaseUrl } from './apiClient';
import { RegisterUserPayload, RegisterUserResponse } from '../types/checkout';

export interface RegisterUserResult {
  success: boolean;
  message: string;
  data?: RegisterUserResponse['data'];
  errors?: Record<string, string[]>;
  isLive: boolean;
}

export interface UpdatePasswordPayload {
  password: string;
  password_confirmation?: string;
  id?: number | string;
  id_user?: number | string;
  email?: string;
}

export interface UpdatePasswordResult {
  success: boolean;
  message: string;
  data?: any;
  errors?: Record<string, string[]>;
  isLive: boolean;
}

export interface LoginPayload {
  email: string;
  password: string;
  remember?: boolean;
}

export type VerifiedRole = 'tenant' | 'super_admin';

export interface AuthUser {
  id: number;
  id_user?: number;
  name: string;
  email: string;
  role: string;
  status: string;
  tenant_id?: number | null;
  online?: boolean;
}

export interface AuthTenant {
  id: number;
  id_tenant?: number;
  name?: string;
  subdomain?: string;
  subdomain_url?: string;
  custom_domain?: string | null;
  custom_domain_url?: string | null;
  target_url?: string;
}

export interface LoginResult {
  success: boolean;
  message: string;
  role?: VerifiedRole | string;
  redirect_url?: string;
  url?: string;
  domain?: string;
  domain_type?: string;
  subdomain?: string | null;
  custom_domain?: string | null;
  inactiveAccount?: boolean;
  statusCode?: number;
  data?: {
    user?: AuthUser;
    tenant?: AuthTenant | null;
    token?: string;
    role?: string;
    redirect_url?: string;
    url?: string;
  };
  errors?: Record<string, string[]>;
  isLive: boolean;
}

export interface AuthSession {
  token: string;
  user: AuthUser | null;
  role: VerifiedRole;
  tenant: AuthTenant | null;
  redirectUrl: string;
}

/**
 * Register user baru ke backend Laravel 12 (sid_control.users)
 * Endpoint: POST /api/v1/register-user
 */
export async function registerUserApi(payload: RegisterUserPayload): Promise<RegisterUserResult> {
  const baseUrl = getApiBaseUrl();
  const endpoint = `${baseUrl}/api/v1/register-user`;

  const requestBody: Record<string, any> = {
    nama_depan: payload.nama_depan.trim(),
    nama_belakang: payload.nama_belakang ? payload.nama_belakang.trim() : null,
    email: payload.email.trim(),
    kontak: payload.kontak.trim(),
  };

  // Password bersifat opsional pada tahap 2 (akan diset definitif di tahap 4)
  if (payload.password && payload.password.trim().length > 0) {
    requestBody.password = payload.password.trim();
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const data = await res.json().catch(() => null);

    if (res.ok && data?.success) {
      return {
        success: true,
        message: data.message || 'Registrasi user berhasil disimpan.',
        data: data.data,
        isLive: true,
      };
    }

    // Jika Laravel mengembalikan HTTP 422 (Validasi gagal: email kembar, dll)
    if (res.status === 422 && data) {
      return {
        success: false,
        message: data.message || 'Validasi data pengguna gagal.',
        errors: data.errors || {},
        isLive: true,
      };
    }

    // Error respons lainnya dari server
    return {
      success: false,
      message: data?.message || `Terjadi kesalahan pada server (${res.status}: ${res.statusText})`,
      errors: data?.errors,
      isLive: true,
    };
  } catch (error: any) {
    clearTimeout(timeoutId);
    console.warn(`[authService] Gagal menghubungi backend di ${endpoint}:`, error.message);

    // Jika server backend offline / koneksi lokal terputus, 
    // sediakan fallback simulasi agar flow form UI tetap dapat diuji dengan lancar.
    return {
      success: true,
      message: 'Registrasi user berhasil disimpan (Simulasi Lokal Offline).',
      data: {
        id: Math.floor(100 + Math.random() * 900),
        id_user: Math.floor(100 + Math.random() * 900),
        name: `${payload.nama_depan} ${payload.nama_belakang || ''}`.trim(),
        nama_depan: payload.nama_depan,
        nama_belakang: payload.nama_belakang || null,
        email: payload.email,
        kontak: payload.kontak,
        nomer: payload.kontak,
        role: 'tenant',
        status: 'inactive',
        online: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      isLive: false,
    };
  }
}

/**
 * Update / Set Password Pengguna (Tahap 4)
 * Endpoint utama: PUT /api/v1/users/{id}/password
 */
export async function updateUserPasswordApi(
  userId: number | string,
  payload: UpdatePasswordPayload
): Promise<UpdatePasswordResult> {
  const baseUrl = getApiBaseUrl();
  const endpoint = `${baseUrl}/api/v1/users/${userId}/password`;

  const requestBody: Record<string, any> = {
    password: payload.password,
    password_confirmation: payload.password_confirmation || payload.password,
    id: userId,
    id_user: userId,
  };

  if (payload.email) {
    requestBody.email = payload.email;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch(endpoint, {
      method: 'PUT',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const data = await res.json().catch(() => null);

    if (res.ok && data?.success) {
      return {
        success: true,
        message: data.message || 'Password pengguna berhasil diperbarui / disimpan.',
        data: data.data,
        isLive: true,
      };
    }

    if (res.status === 422 && data) {
      return {
        success: false,
        message: data.message || 'Validasi password gagal.',
        errors: data.errors || {},
        isLive: true,
      };
    }

    return {
      success: false,
      message: data?.message || `Terjadi kesalahan pada server (${res.status}: ${res.statusText})`,
      errors: data?.errors,
      isLive: true,
    };
  } catch (error: any) {
    clearTimeout(timeoutId);
    console.warn(`[authService] Gagal update password di ${endpoint}:`, error.message);

    // Fallback simulasi offline
    return {
      success: true,
      message: 'Password pengguna berhasil diperbarui (Simulasi Offline).',
      data: {
        id: Number(userId),
        id_user: Number(userId),
        password_updated: true,
        updated_at: new Date().toISOString(),
      },
      isLive: false,
    };
  }
}

const STORAGE_KEYS = {
  token: 'saas_sid_token',
  user: 'saas_sid_user',
  role: 'saas_sid_role',
  tenant: 'saas_sid_tenant',
  redirectUrl: 'saas_sid_redirect_url',
  rememberEmail: 'saas_sid_remember_email',
} as const;

function normalizeBackendRole(rawRole?: string | null): VerifiedRole | null {
  const normalized = (rawRole || '').trim().toLowerCase();
  if (normalized === 'super_admin' || normalized === 'superadmin') {
    return 'super_admin';
  }
  if (normalized === 'tenant') {
    return 'tenant';
  }
  return null;
}

function isInactiveAccountPayload(statusCode: number, message?: string): boolean {
  if (statusCode === 403) return true;
  const msg = (message || '').toLowerCase();
  return (
    msg.includes('non-aktif') ||
    msg.includes('nonaktif') ||
    msg.includes('inactive') ||
    msg.includes('belum aktif') ||
    msg.includes('dinonaktifkan') ||
    msg.includes('suspended') ||
    msg.includes('disabled')
  );
}

function resolveAbsoluteDashboardUrl(rawUrl: string | undefined | null, baseUrl: string): string | null {
  if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return null;
  }
  try {
    const parsed = new URL(rawUrl.trim(), baseUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }

    // Jika backend mengembalikan localhost/127.0.0.1 (mis. APP_URL default Laravel)
    // sementara frontend mengakses server remote/tunnel (VITE_API_BASE_URL),
    // arahkan origin-nya ke origin baseUrl agar halaman tujuan dapat dibuka.
    const isLocalHostTarget =
      parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
    if (isLocalHostTarget) {
      const baseOriginUrl = new URL(baseUrl);
      if (baseOriginUrl.hostname !== 'localhost' && baseOriginUrl.hostname !== '127.0.0.1') {
        parsed.protocol = baseOriginUrl.protocol;
        parsed.hostname = baseOriginUrl.hostname;
        parsed.port = baseOriginUrl.port;
      }
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

function isSuperAdminDashboardPath(urlString: string): boolean {
  try {
    const parsed = new URL(urlString);
    return /\/admin(\/|$)/i.test(parsed.pathname);
  } catch {
    return false;
  }
}

function extractJwtToken(data: any): string {
  const candidates = [
    data?.jwt,
    data?.data?.jwt,
    data?.access_token,
    data?.data?.access_token,
    data?.sid_admin_token,
    data?.data?.sid_admin_token,
    data?.token,
    data?.data?.token,
  ]
    .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
    .map((value) => value.trim());

  // Utamakan token berformat JWT (header.payload.signature) jika tersedia
  const jwtMatch = candidates.find((candidate) => candidate.split('.').length === 3);
  return jwtMatch || candidates[0] || '';
}

function buildAdminJwtRedirectUrl(rawUrl: string, token: string): string {
  try {
    const parsed = new URL(rawUrl);
    if (token && !parsed.searchParams.has('token')) {
      parsed.searchParams.set('token', token);
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

/**
 * Validasi role, status akun, identitas tenant, dan URL dashboard tujuan
 * secara ketat berdasarkan respons terverifikasi dari backend.
 */
function resolveVerifiedLoginResponse(
  data: any,
  baseUrl: string
): {
  allowed: boolean;
  message?: string;
  inactiveAccount?: boolean;
  role?: VerifiedRole;
  redirectUrl?: string;
  session?: AuthSession;
} {
  const user: AuthUser | null = data?.data?.user || null;
  const tenant: AuthTenant | null = data?.data?.tenant || null;
  const rawRole = data?.role || data?.data?.role || user?.role;
  const verifiedRole = normalizeBackendRole(rawRole);

  if (!verifiedRole) {
    return {
      allowed: false,
      message: 'Akses ditolak. Peran akun tidak dikenali atau tidak memiliki hak akses.',
    };
  }

  // Pastikan akun aktif sebelum mengizinkan akses dashboard
  const userStatus = user?.status;
  if (userStatus && String(userStatus).trim().toLowerCase() !== 'active') {
    return {
      allowed: false,
      inactiveAccount: true,
      message: 'Akun Anda belum aktif atau belum dapat digunakan. Silakan hubungi administrator untuk mengaktifkan akun.',
    };
  }

  const token: string = extractJwtToken(data);

  if (verifiedRole === 'super_admin') {
    const candidateUrl =
      data?.redirect_url ||
      data?.url ||
      data?.data?.redirect_url ||
      data?.data?.url ||
      `${baseUrl}/admin`;
    const baseRedirectUrl = resolveAbsoluteDashboardUrl(candidateUrl, baseUrl);

    if (!baseRedirectUrl) {
      return {
        allowed: false,
        message: 'Akses ditolak. URL dashboard Super Admin tidak valid.',
      };
    }

    const hasTokenInUrl = (() => {
      try {
        return new URL(baseRedirectUrl).searchParams.has('token');
      } catch {
        return false;
      }
    })();

    if (!token && !hasTokenInUrl) {
      return {
        allowed: false,
        message: 'Token JWT valid tidak diterima dari server autentikasi untuk mengakses halaman admin.',
      };
    }

    const redirectUrl = buildAdminJwtRedirectUrl(baseRedirectUrl, token);

    return {
      allowed: true,
      role: 'super_admin',
      redirectUrl,
      session: {
        token,
        user,
        role: 'super_admin',
        tenant: null,
        redirectUrl,
      },
    };
  }

  // Role === 'tenant': wajib memiliki identitas tenant/instansi desa yang valid
  const hasTenantIdentity = Boolean(
    tenant ||
      user?.tenant_id ||
      data?.subdomain ||
      data?.custom_domain
  );

  if (!hasTenantIdentity || data?.domain_type === 'pending_tenant') {
    return {
      allowed: false,
      inactiveAccount: true,
      message: 'Akun Anda belum terhubung dengan instansi desa yang aktif sehingga belum dapat mengakses dashboard.',
    };
  }

  const tenantCandidateUrl =
    data?.redirect_url ||
    data?.url ||
    data?.data?.redirect_url ||
    data?.data?.url ||
    tenant?.target_url ||
    tenant?.custom_domain_url ||
    tenant?.subdomain_url;

  const redirectUrl = resolveAbsoluteDashboardUrl(tenantCandidateUrl, baseUrl);

  // Proteksi pemisahan role: akun tenant tidak boleh diarahkan ke dashboard Super Admin
  if (!redirectUrl || isSuperAdminDashboardPath(redirectUrl)) {
    return {
      allowed: false,
      message: 'Akses ditolak. Akun aparatur desa tidak memiliki hak akses ke dashboard Super Admin.',
    };
  }

  return {
    allowed: true,
    role: 'tenant',
    redirectUrl,
    session: {
      token,
      user,
      role: 'tenant',
      tenant,
      redirectUrl,
    },
  };
}

/**
 * Simpan sesi autentikasi terverifikasi dan preferensi remember me.
 */
export function saveAuthSession(
  session: AuthSession,
  rememberMe: boolean,
  fallbackEmail?: string
): void {
  if (typeof window === 'undefined') return;

  const primaryStorage = rememberMe ? localStorage : sessionStorage;
  const secondaryStorage = rememberMe ? sessionStorage : localStorage;

  // Bersihkan sesi dari storage lain agar tidak terjadi konflik sesi
  [STORAGE_KEYS.token, STORAGE_KEYS.user, STORAGE_KEYS.role, STORAGE_KEYS.tenant, STORAGE_KEYS.redirectUrl].forEach(
    (key) => secondaryStorage.removeItem(key)
  );

  if (session.token) {
    primaryStorage.setItem(STORAGE_KEYS.token, session.token);
  }
  if (session.user) {
    primaryStorage.setItem(STORAGE_KEYS.user, JSON.stringify(session.user));
  } else {
    primaryStorage.removeItem(STORAGE_KEYS.user);
  }
  primaryStorage.setItem(STORAGE_KEYS.role, session.role);
  if (session.tenant) {
    primaryStorage.setItem(STORAGE_KEYS.tenant, JSON.stringify(session.tenant));
  } else {
    primaryStorage.removeItem(STORAGE_KEYS.tenant);
  }
  primaryStorage.setItem(STORAGE_KEYS.redirectUrl, session.redirectUrl);

  const emailToRemember = session.user?.email || fallbackEmail;
  if (rememberMe && emailToRemember) {
    localStorage.setItem(STORAGE_KEYS.rememberEmail, emailToRemember);
  } else if (!rememberMe) {
    localStorage.removeItem(STORAGE_KEYS.rememberEmail);
  }

  // Set cookie sid_admin_token jika berada pada origin/domain yang kompatibel
  if (typeof document !== 'undefined' && session.role === 'super_admin' && session.token) {
    const secureFlag = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `sid_admin_token=${encodeURIComponent(session.token)}; path=/; SameSite=Lax${secureFlag}`;
  }
}

export function getRememberedEmail(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem(STORAGE_KEYS.rememberEmail) || '';
}

export function getAuthSession(): AuthSession | null {
  if (typeof window === 'undefined') return null;

  const readFrom = (storage: Storage): AuthSession | null => {
    const token = storage.getItem(STORAGE_KEYS.token);
    const rawRole = storage.getItem(STORAGE_KEYS.role);
    const redirectUrl = storage.getItem(STORAGE_KEYS.redirectUrl);
    const role = normalizeBackendRole(rawRole);

    if (!token || !role || !redirectUrl) return null;

    try {
      const rawUser = storage.getItem(STORAGE_KEYS.user);
      const rawTenant = storage.getItem(STORAGE_KEYS.tenant);
      const normalizedRedirectUrl =
        role === 'super_admin' ? buildAdminJwtRedirectUrl(redirectUrl, token) : redirectUrl;
      return {
        token,
        role,
        redirectUrl: normalizedRedirectUrl,
        user: rawUser ? (JSON.parse(rawUser) as AuthUser) : null,
        tenant: rawTenant ? (JSON.parse(rawTenant) as AuthTenant) : null,
      };
    } catch {
      return null;
    }
  };

  return readFrom(sessionStorage) || readFrom(localStorage);
}

export function clearAuthSession(): void {
  if (typeof window === 'undefined') return;
  [localStorage, sessionStorage].forEach((storage) => {
    storage.removeItem(STORAGE_KEYS.token);
    storage.removeItem(STORAGE_KEYS.user);
    storage.removeItem(STORAGE_KEYS.role);
    storage.removeItem(STORAGE_KEYS.tenant);
    storage.removeItem(STORAGE_KEYS.redirectUrl);
  });
  if (typeof document !== 'undefined') {
    document.cookie = 'sid_admin_token=; path=/; max-age=0; SameSite=Lax';
  }
}

/**
 * Keluar dari sesi aktif (revoke token jika endpoint tersedia + bersihkan sesi lokal).
 */
export async function logoutUserApi(): Promise<void> {
  const session = getAuthSession();
  const baseUrl = getApiBaseUrl();

  try {
    if (session?.token) {
      await fetch(`${baseUrl}/api/v1/logout`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.token}`,
        },
      });
    }
  } catch {
    // Tetap bersihkan sesi lokal meskipun backend tidak dapat dihubungi
  } finally {
    clearAuthSession();
  }
}

/**
 * Autentikasi Pengguna & Portal Masuk Sistem SID (Terpadu Tenant & Super Admin)
 * Endpoint: POST /api/v1/login
 */
export async function loginUserApi(payload: LoginPayload): Promise<LoginResult> {
  const baseUrl = getApiBaseUrl();
  const endpoint = `${baseUrl}/api/v1/login`;

  const requestBody = {
    email: payload.email.trim(),
    password: payload.password,
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const data = await res.json().catch(() => null);

    if (res.ok && data?.success) {
      const resolution = resolveVerifiedLoginResponse(data, baseUrl);

      if (!resolution.allowed || !resolution.session || !resolution.redirectUrl) {
        clearAuthSession();
        return {
          success: false,
          inactiveAccount: resolution.inactiveAccount,
          message: resolution.message || 'Akses ditolak.',
          isLive: true,
        };
      }

      saveAuthSession(resolution.session, Boolean(payload.remember), requestBody.email);

      return {
        success: true,
        message: data.message || 'Autentikasi berhasil. Mengalihkan ke dashboard...',
        role: resolution.role,
        redirect_url: resolution.redirectUrl,
        url: resolution.redirectUrl,
        domain: data.domain,
        domain_type: data.domain_type,
        subdomain: data.subdomain ?? resolution.session.tenant?.subdomain ?? null,
        custom_domain: data.custom_domain ?? resolution.session.tenant?.custom_domain ?? null,
        data: {
          ...data.data,
          role: resolution.role,
          redirect_url: resolution.redirectUrl,
          url: resolution.redirectUrl,
        },
        isLive: true,
      };
    }

    if (isInactiveAccountPayload(res.status, data?.message)) {
      return {
        success: false,
        statusCode: res.status,
        inactiveAccount: true,
        message: 'Akun Anda belum aktif atau belum dapat digunakan. Silakan hubungi administrator untuk mengaktifkan akun.',
        errors: data?.errors,
        isLive: true,
      };
    }

    // Jangan membocorkan apakah email terdaftar sebagai akun tenant atau admin
    return {
      success: false,
      statusCode: res.status,
      message: 'Email atau kata sandi yang Anda masukkan tidak valid.',
      errors: data?.errors,
      isLive: true,
    };
  } catch (error: any) {
    clearTimeout(timeoutId);
    console.warn(`[authService] Gagal menghubungi endpoint login di ${endpoint}:`, error.message);

    // Jangan pernah menentukan role atau mengizinkan login tanpa verifikasi backend
    return {
      success: false,
      message: 'Tidak dapat terhubung ke server autentikasi. Silakan periksa koneksi Anda dan coba kembali.',
      isLive: false,
    };
  }
}



