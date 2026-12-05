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
  const normalized = (rawRole || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (normalized === 'super_admin' || normalized === 'superadmin') {
    return 'super_admin';
  }
  if (normalized === 'tenant') {
    return 'tenant';
  }
  return null;
}

function isPrivateOrLocalHostname(hostname: string): boolean {
  const host = hostname.trim().toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.localhost')
  ) {
    return true;
  }

  // Cek IPv4 privat (10.x.x.x, 192.168.x.x, 172.16.0.0 - 172.31.255.255)
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!ipv4Match) return false;
  const first = Number(ipv4Match[1]);
  const second = Number(ipv4Match[2]);
  return (
    first === 10 ||
    first === 127 ||
    (first === 192 && second === 168) ||
    (first === 172 && second >= 16 && second <= 31)
  );
}

function isLoopbackHostname(hostname: string): boolean {
  const host = hostname.trim().toLowerCase();
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.localhost')
  );
}

function normalizeRawUrlInput(rawUrl: string, baseOriginUrl: URL): string {
  const trimmed = rawUrl.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith('//')) {
    return `${baseOriginUrl.protocol}${trimmed}`;
  }
  if (trimmed.startsWith('/')) {
    return trimmed;
  }

  // Jika berbentuk host/domain tanpa skema (mis. desa.desadigital.id, desa.localhost:8000/dashboard, 192.168.1.78:8000)
  const hostPart = trimmed.split('/')[0].split('?')[0].split('#')[0];
  const hostWithoutPort = hostPart.replace(/:\d+$/, '');
  const looksLikeHostWithPort = /:\d+$/.test(hostPart);
  const looksLikeDomain =
    hostWithoutPort.includes('.') &&
    !/\.(html?|php|json|txt)$/i.test(hostWithoutPort);

  if (looksLikeHostWithPort || looksLikeDomain || isLoopbackHostname(hostWithoutPort)) {
    const isLocalDevHost =
      isPrivateOrLocalHostname(hostWithoutPort) ||
      hostWithoutPort.endsWith('.local') ||
      hostWithoutPort.endsWith('.test');
    const scheme = isLocalDevHost ? 'http://' : 'https://';
    return `${scheme}${trimmed}`;
  }

  // Path relatif tanpa diawali '/'
  return `/${trimmed}`;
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

function resolveExplicitRedirectUrl(rawUrl: string | undefined | null, baseUrl: string): string | null {
  if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return null;
  }
  try {
    const baseOriginUrl = new URL(baseUrl);
    const normalizedInput = normalizeRawUrlInput(rawUrl, baseOriginUrl);
    const parsed = new URL(normalizedInput, baseOriginUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }

    const targetHost = parsed.hostname.toLowerCase();
    const baseHost = baseOriginUrl.hostname.toLowerCase();
    const currentPageHost =
      typeof window !== 'undefined' && window.location?.hostname
        ? window.location.hostname.toLowerCase()
        : '';
    const runningOnRemotePage = Boolean(currentPageHost && !isPrivateOrLocalHostname(currentPageHost));

    // Jika halaman berjalan di domain publik (mis. Vercel) dan backend memakai tunnel/domain publik,
    // host loopback (127.0.0.1 / localhost) tidak bisa dijangkau di browser user -> arahkan ke origin baseUrl.
    if (
      runningOnRemotePage &&
      !isPrivateOrLocalHostname(baseHost) &&
      isLoopbackHostname(targetHost)
    ) {
      parsed.protocol = baseOriginUrl.protocol;
      parsed.hostname = baseOriginUrl.hostname;
      parsed.port = baseOriginUrl.port;
    } else if (isPrivateOrLocalHostname(targetHost)) {
      // Server lokal PHP/Laravel (mis. 127.0.0.1:8000 / localhost:8000 / IP LAN) hanya melayani HTTP;
      // memaksa HTTPS akan menyebabkan ERR_CONNECTION_CLOSED.
      parsed.protocol = 'http:';
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

function resolveAbsoluteDashboardUrl(
  rawUrl: string | undefined | null,
  baseUrl: string,
  options?: { tenantSubdomainHint?: string | null }
): string | null {
  if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return null;
  }
  try {
    const baseOriginUrl = new URL(baseUrl);
    const normalizedInput = normalizeRawUrlInput(rawUrl, baseOriginUrl);
    const parsed = new URL(normalizedInput, baseOriginUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }

    const targetHost = parsed.hostname.toLowerCase();
    const baseHost = baseOriginUrl.hostname.toLowerCase();
    const baseIsRemote = !isPrivateOrLocalHostname(baseHost);
    const targetIsLoopback = isLoopbackHostname(targetHost);
    const targetIsPrivate = isPrivateOrLocalHostname(targetHost);

    // Hanya berlaku untuk fallback URL (bukan explicit redirect_url dari backend):
    // jika fallback mengarah ke host lokal/privat saat memakai remote tunnel, arahkan ke origin baseUrl.
    const shouldRewriteOriginToBase =
      (baseIsRemote && targetIsPrivate) ||
      (!baseIsRemote && targetIsLoopback && targetHost !== baseHost);

    if (shouldRewriteOriginToBase) {
      const localSubdomain = targetHost.endsWith('.localhost')
        ? targetHost.slice(0, -'.localhost'.length)
        : '';

      parsed.protocol = baseOriginUrl.protocol;
      parsed.hostname = baseOriginUrl.hostname;
      parsed.port = baseOriginUrl.port;

      const tenantHint = localSubdomain || options?.tenantSubdomainHint || '';
      if (
        tenantHint &&
        !parsed.searchParams.has('tenant') &&
        !parsed.pathname.toLowerCase().includes(tenantHint.toLowerCase())
      ) {
        parsed.searchParams.set('tenant', tenantHint);
      }
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

function isSuperAdminDashboardPath(urlString: string, baseUrl: string): boolean {
  try {
    const parsed = new URL(urlString);
    const baseOrigin = new URL(baseUrl).origin;
    return parsed.origin === baseOrigin && /\/admin(\/|$)/i.test(parsed.pathname);
  } catch {
    return false;
  }
}

function extractJwtToken(data: any): string {
  const candidates = [
    data?.jwt,
    data?.data?.jwt,
    data?.jwt_token,
    data?.data?.jwt_token,
    data?.access_token,
    data?.data?.access_token,
    data?.sid_admin_token,
    data?.data?.sid_admin_token,
    data?.bearer_token,
    data?.data?.bearer_token,
    data?.token,
    data?.data?.token,
    data?.data?.user?.token,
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

function getTenantAppUrl(): string {
  const raw = (import.meta.env.VITE_TENANT_APP_URL || '').trim();
  if (!raw) return '';
  return raw.replace(/\/+$/, '');
}

function getTenantSsoSecret(): string {
  return (import.meta.env.VITE_TENANT_SSO_SECRET || 'sid-tenant-sso-bridge-2026').trim();
}

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function sha256Bytes(data: Uint8Array): Uint8Array {
  const bitLen = data.length * 8;
  const paddedLen = Math.ceil((data.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(data);
  padded[data.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const h = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const w = new Uint32Array(64);
  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));

  for (let i = 0; i < paddedLen; i += 64) {
    for (let t = 0; t < 16; t++) {
      w[t] = view.getUint32(i + t * 4, false);
    }
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(7, w[t - 15]) ^ rotr(18, w[t - 15]) ^ (w[t - 15] >>> 3);
      const s1 = rotr(17, w[t - 2]) ^ rotr(19, w[t - 2]) ^ (w[t - 2] >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, hh] = h;
    for (let t = 0; t < 64; t++) {
      const s1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (hh + s1 + ch + SHA256_K[t] + w[t]) >>> 0;
      const s0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (s0 + maj) >>> 0;
      hh = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }
    h[0] = (h[0] + a) >>> 0;
    h[1] = (h[1] + b) >>> 0;
    h[2] = (h[2] + c) >>> 0;
    h[3] = (h[3] + d) >>> 0;
    h[4] = (h[4] + e) >>> 0;
    h[5] = (h[5] + f) >>> 0;
    h[6] = (h[6] + g) >>> 0;
    h[7] = (h[7] + hh) >>> 0;
  }

  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  for (let i = 0; i < 8; i++) {
    outView.setUint32(i * 4, h[i], false);
  }
  return out;
}

function hmacSha256Hex(secret: string, message: string): string {
  const encoder = new TextEncoder();
  let keyBytes: Uint8Array = encoder.encode(secret);
  if (keyBytes.length > 64) {
    keyBytes = sha256Bytes(keyBytes);
  }
  const paddedKey = new Uint8Array(64);
  paddedKey.set(keyBytes);

  const oKeyPad = new Uint8Array(64);
  const iKeyPad = new Uint8Array(64);
  for (let i = 0; i < 64; i++) {
    oKeyPad[i] = paddedKey[i] ^ 0x5c;
    iKeyPad[i] = paddedKey[i] ^ 0x36;
  }

  const msgBytes = encoder.encode(message);
  const innerInput = new Uint8Array(64 + msgBytes.length);
  innerInput.set(iKeyPad, 0);
  innerInput.set(msgBytes, 64);
  const innerHash = sha256Bytes(innerInput);

  const outerInput = new Uint8Array(64 + 32);
  outerInput.set(oKeyPad, 0);
  outerInput.set(innerHash, 64);
  const finalHash = sha256Bytes(outerInput);

  return Array.from(finalHash)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function buildTenantSsoLoginUrl(params: {
  tenantAppUrl: string;
  token: string;
  email: string;
  name: string;
  tenantCode: string;
  remember: boolean;
}): string {
  const base = params.tenantAppUrl.replace(/\/+$/, '');
  const ts = Math.floor(Date.now() / 1000).toString();
  const payloadToSign = [
    params.token,
    params.email,
    params.name,
    params.tenantCode,
    ts,
  ].join('|');
  const sig = hmacSha256Hex(getTenantSsoSecret(), payloadToSign);

  const url = new URL(`${base}/sso-login`);
  url.searchParams.set('token', params.token);
  url.searchParams.set('email', params.email);
  url.searchParams.set('name', params.name);
  url.searchParams.set('tenant', params.tenantCode);
  url.searchParams.set('remember', params.remember ? '1' : '0');
  url.searchParams.set('ts', ts);
  url.searchParams.set('sig', sig);
  return url.toString();
}

/**
 * Validasi role, status akun, identitas tenant, dan URL dashboard tujuan
 * secara ketat berdasarkan respons terverifikasi dari backend.
 */
function resolveVerifiedLoginResponse(
  data: any,
  baseUrl: string,
  options?: { loginEmail?: string; remember?: boolean }
): {
  allowed: boolean;
  message?: string;
  inactiveAccount?: boolean;
  role?: VerifiedRole;
  redirectUrl?: string;
  session?: AuthSession;
} {
  const user: AuthUser | null = data?.data?.user || data?.user || null;
  const tenant: AuthTenant | null = data?.data?.tenant || data?.tenant || null;
  const rawRole = data?.role || data?.data?.role || user?.role;
  const normalizedRawRole = (rawRole || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  const hasAnyTenantHint = Boolean(
    tenant ||
      user?.tenant_id ||
      data?.subdomain ||
      data?.data?.subdomain ||
      data?.custom_domain ||
      data?.data?.custom_domain ||
      data?.domain ||
      data?.data?.domain
  );
  const verifiedRole: VerifiedRole | null =
    normalizeBackendRole(rawRole) ||
    (normalizedRawRole === 'admin'
      ? hasAnyTenantHint
        ? 'tenant'
        : 'super_admin'
      : null);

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
  const explicitRedirectUrl = data?.redirect_url || data?.data?.redirect_url;

  if (verifiedRole === 'super_admin') {
    let baseRedirectUrl = explicitRedirectUrl
      ? resolveExplicitRedirectUrl(explicitRedirectUrl, baseUrl)
      : resolveAbsoluteDashboardUrl(
          data?.url || data?.data?.url || `${baseUrl}/admin`,
          baseUrl
        );

    // Hanya lengkapi /admin jika backend tidak mengirim explicit redirect_url dan path masih root
    if (!explicitRedirectUrl && baseRedirectUrl) {
      try {
        const parsedAdmin = new URL(baseRedirectUrl);
        if (parsedAdmin.pathname === '/' || parsedAdmin.pathname === '') {
          parsedAdmin.pathname = '/admin';
          baseRedirectUrl = parsedAdmin.toString();
        }
      } catch {
        // biarkan apa adanya
      }
    }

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
  const tenantSubdomain = tenant?.subdomain || data?.subdomain || data?.data?.subdomain || null;
  const tenantCustomDomain = tenant?.custom_domain || data?.custom_domain || data?.data?.custom_domain || null;
  const tenantDomain = data?.domain || data?.data?.domain || null;

  const hasTenantIdentity = Boolean(
    tenant ||
      user?.tenant_id ||
      tenantSubdomain ||
      tenantCustomDomain ||
      tenantDomain ||
      explicitRedirectUrl
  );

  if (!hasTenantIdentity || data?.domain_type === 'pending_tenant') {
    return {
      allowed: false,
      inactiveAccount: true,
      message: 'Akun Anda belum terhubung dengan instansi desa yang aktif sehingga belum dapat mengakses dashboard.',
    };
  }

  const ssoEmail = (user?.email || options?.loginEmail || '').trim();
  const ssoName = (user?.name || tenant?.name || 'Administrator Desa').trim();
  const ssoTenantCode = String(tenantSubdomain || tenant?.id || user?.tenant_id || 'tenant');
  const ssoToken = token || `tenant_session_${user?.id || tenant?.id || Date.now()}`;

  const maybeWrapTenantSsoUrl = (targetUrl: string): string => {
    if (!ssoEmail) return targetUrl;
    try {
      const parsed = new URL(targetUrl);
      const apiOrigin = new URL(baseUrl).origin;
      const cleanPath = parsed.pathname.replace(/\/+$/, '') || '/';
      const isAlreadySso = cleanPath === '/sso-login' || parsed.searchParams.has('sig');
      const isExternalTenantEntry =
        parsed.origin !== apiOrigin &&
        (cleanPath === '/' || cleanPath === '/admin' || cleanPath === '/admin/dashboard');

      if (!isAlreadySso && isExternalTenantEntry) {
        return buildTenantSsoLoginUrl({
          tenantAppUrl: parsed.origin,
          token: ssoToken,
          email: ssoEmail,
          name: ssoName,
          tenantCode: ssoTenantCode,
          remember: Boolean(options?.remember),
        });
      }
    } catch {
      // ignore invalid URL
    }
    return targetUrl;
  };

  // Jika aplikasi tenant lokal/desa (sistem-desa-terpadu) dikonfigurasi via VITE_TENANT_APP_URL,
  // arahkan langsung ke endpoint /sso-login agar otomatis masuk ke Dashboard Admin dalam status sudah login.
  const tenantAppUrl = getTenantAppUrl();
  if (tenantAppUrl && ssoEmail) {
    const ssoUrl = buildTenantSsoLoginUrl({
      tenantAppUrl,
      token: ssoToken,
      email: ssoEmail,
      name: ssoName,
      tenantCode: ssoTenantCode,
      remember: Boolean(options?.remember),
    });

    return {
      allowed: true,
      role: 'tenant',
      redirectUrl: ssoUrl,
      session: {
        token: ssoToken,
        user,
        role: 'tenant',
        tenant,
        redirectUrl: ssoUrl,
      },
    };
  }

  // Prioritaskan nilai field "redirect_url" apa adanya jika tersedia dari backend
  if (explicitRedirectUrl) {
    const directRedirectUrl = resolveExplicitRedirectUrl(explicitRedirectUrl, baseUrl);
    if (!directRedirectUrl) {
      return {
        allowed: false,
        message: 'URL redirect untuk akun desa tidak valid.',
      };
    }

    const finalRedirectUrl = maybeWrapTenantSsoUrl(directRedirectUrl);

    return {
      allowed: true,
      role: 'tenant',
      redirectUrl: finalRedirectUrl,
      session: {
        token: ssoToken,
        user,
        role: 'tenant',
        tenant,
        redirectUrl: finalRedirectUrl,
      },
    };
  }

  const fallbackTenantDomain =
    tenantCustomDomain ||
    tenantDomain ||
    (tenantSubdomain ? `${tenantSubdomain}.desadigital.id` : null);

  const tenantCandidateUrl =
    data?.url ||
    data?.data?.url ||
    tenant?.target_url ||
    tenant?.custom_domain_url ||
    tenant?.subdomain_url ||
    fallbackTenantDomain;

  const resolvedFallbackUrl = resolveAbsoluteDashboardUrl(tenantCandidateUrl, baseUrl, {
    tenantSubdomainHint: tenantSubdomain,
  });

  if (!resolvedFallbackUrl) {
    return {
      allowed: false,
      message: 'URL dashboard tujuan untuk akun desa tidak ditemukan atau tidak valid.',
    };
  }

  // Proteksi pemisahan role hanya untuk fallback URL: akun tenant tidak boleh diarahkan ke /admin pusat
  if (isSuperAdminDashboardPath(resolvedFallbackUrl, baseUrl)) {
    return {
      allowed: false,
      message: 'Akses ditolak. Akun aparatur desa tidak memiliki hak akses ke dashboard Super Admin.',
    };
  }

  const redirectUrl = maybeWrapTenantSsoUrl(resolvedFallbackUrl);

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

  // Bersihkan seluruh cache sesi lama di kedua storage & cookie sebelum menyimpan sesi baru
  [localStorage, sessionStorage].forEach((storage) => {
    [STORAGE_KEYS.token, STORAGE_KEYS.user, STORAGE_KEYS.role, STORAGE_KEYS.tenant, STORAGE_KEYS.redirectUrl].forEach(
      (key) => storage.removeItem(key)
    );
  });
  if (typeof document !== 'undefined') {
    document.cookie = 'sid_admin_token=; path=/; max-age=0; SameSite=Lax';
  }

  if (session.token) {
    primaryStorage.setItem(STORAGE_KEYS.token, session.token);
  }
  if (session.user) {
    primaryStorage.setItem(STORAGE_KEYS.user, JSON.stringify(session.user));
  }
  primaryStorage.setItem(STORAGE_KEYS.role, session.role);
  if (session.tenant) {
    primaryStorage.setItem(STORAGE_KEYS.tenant, JSON.stringify(session.tenant));
  }
  primaryStorage.setItem(STORAGE_KEYS.redirectUrl, session.redirectUrl);

  const emailToRemember = session.user?.email || fallbackEmail;
  if (rememberMe && emailToRemember) {
    localStorage.setItem(STORAGE_KEYS.rememberEmail, emailToRemember);
  } else if (!rememberMe) {
    localStorage.removeItem(STORAGE_KEYS.rememberEmail);
  }

  // Set cookie sid_admin_token hanya untuk super_admin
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
    const token = storage.getItem(STORAGE_KEYS.token) || '';
    const rawRole = storage.getItem(STORAGE_KEYS.role);
    const redirectUrl = storage.getItem(STORAGE_KEYS.redirectUrl);
    const role = normalizeBackendRole(rawRole);

    if (!role || !redirectUrl) return null;
    if (role === 'super_admin' && !token) return null;

    try {
      const rawUser = storage.getItem(STORAGE_KEYS.user);
      const rawTenant = storage.getItem(STORAGE_KEYS.tenant);
      const parsedUser = rawUser ? (JSON.parse(rawUser) as AuthUser) : null;
      const parsedTenant = rawTenant ? (JSON.parse(rawTenant) as AuthTenant) : null;
      const tenantAppUrl = role === 'tenant' ? getTenantAppUrl() : '';
      let tenantSsoTarget = tenantAppUrl;
      if (!tenantSsoTarget && role === 'tenant' && redirectUrl) {
        try {
          const parsedRedirect = new URL(redirectUrl);
          if (parsedRedirect.pathname.replace(/\/+$/, '') === '/sso-login') {
            tenantSsoTarget = parsedRedirect.origin;
          }
        } catch {
          // ignore
        }
      }

      const normalizedRedirectUrl =
        role === 'super_admin'
          ? buildAdminJwtRedirectUrl(redirectUrl, token)
          : role === 'tenant' && tenantSsoTarget && parsedUser?.email
            ? buildTenantSsoLoginUrl({
                tenantAppUrl: tenantSsoTarget,
                token: token || `tenant_session_${parsedUser.id || 'session'}`,
                email: parsedUser.email,
                name: parsedUser.name || parsedTenant?.name || 'Administrator Desa',
                tenantCode: String(parsedTenant?.subdomain || parsedTenant?.id || parsedUser.tenant_id || 'tenant'),
                remember: storage === localStorage,
              })
            : redirectUrl;
      return {
        token,
        role,
        redirectUrl: normalizedRedirectUrl,
        user: parsedUser,
        tenant: parsedTenant,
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
        cache: 'no-store',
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
  // Bersihkan sesi/cookie lama sebelum login baru agar tidak terjadi redirect dari cache sebelumnya
  clearAuthSession();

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
      cache: 'no-store',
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
      const resolution = resolveVerifiedLoginResponse(data, baseUrl, {
        loginEmail: requestBody.email,
        remember: Boolean(payload.remember),
      });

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



