/**
 * SaaS SID API Client
 * Base URL: http://192.168.1.99:8000
 * Framework: Laravel 12 (Dual-Database: sid_control & sid_shared)
 */

export interface SaaSApiErrorPayload {
  success: boolean;
  error_code?: 'MODULE_INACTIVE' | 'FEATURE_DISABLED' | 'QUOTA_EXCEEDED' | 'TENANT_MISSING' | string;
  message: string;
  errors?: Record<string, string[]>;
}

export class SaaSApiError extends Error {
  errorCode?: string;
  statusCode: number;
  details?: any;

  constructor(message: string, statusCode: number, errorCode?: string, details?: any) {
    super(message);
    this.name = 'SaaSApiError';
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.details = details;
  }
}

// Storage keys
const STORAGE_KEY_BASE_URL = 'saas_sid_api_base_url';
const STORAGE_KEY_TENANT_CODE = 'saas_sid_tenant_code';

const envBaseUrl = import.meta.env.VITE_API_BASE_URL;
const envTenantCode = import.meta.env.VITE_DEFAULT_TENANT_CODE;

function ensureHttpProtocol(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith('//')) {
    const protocol =
      typeof window !== 'undefined' && window.location?.protocol === 'https:'
        ? 'https:'
        : 'http:';
    return `${protocol}${trimmed}`;
  }
  const hostWithoutPort = trimmed.split('/')[0].replace(/:\d+$/, '').toLowerCase();
  const isLocalOrIp =
    hostWithoutPort === 'localhost' ||
    hostWithoutPort === '127.0.0.1' ||
    hostWithoutPort === '0.0.0.0' ||
    hostWithoutPort.endsWith('.localhost') ||
    hostWithoutPort.endsWith('.local') ||
    hostWithoutPort.endsWith('.test') ||
    /^(\d{1,3}\.){3}\d{1,3}$/.test(hostWithoutPort);
  return `${isLocalOrIp ? 'http://' : 'https://'}${trimmed}`;
}

export const DEFAULT_BASE_URL =
  (typeof envBaseUrl === 'string' && ensureHttpProtocol(envBaseUrl)) ||
  'http://192.168.1.99:8000';
export const DEFAULT_TENANT_CODE =
  (typeof envTenantCode === 'string' && envTenantCode.trim()) ||
  'desa-sukamaju';

export function getApiBaseUrl(): string {
  // Selalu utamakan DEFAULT_BASE_URL dari .env (http://192.168.1.99:8000)
  return DEFAULT_BASE_URL;
}

export function setApiBaseUrl(url: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY_BASE_URL, ensureHttpProtocol(url));
  }
}

export function getActiveTenantCode(): string {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY_TENANT_CODE);
    if (saved) return saved;
  }
  return DEFAULT_TENANT_CODE;
}

export function setActiveTenantCode(code: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY_TENANT_CODE, code.trim());
  }
}

export interface RequestOptions extends RequestInit {
  tenantCode?: string;
  timeoutMs?: number;
  skipTenantHeader?: boolean;
}

/**
 * Execute HTTP Request to Laravel Backend
 */
export async function apiRequest<T = any>(
  endpoint: string, 
  options: RequestOptions = {}
): Promise<{ data: T; isLive: boolean; response?: Response }> {
  const baseUrl = getApiBaseUrl();
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${baseUrl}${cleanEndpoint}`;

  const tenantCode = options.tenantCode || getActiveTenantCode();
  const timeoutMs = options.timeoutMs || 4000;

  const headers: Record<string, string> = {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (typeof window !== 'undefined' && cleanEndpoint.includes('/admin') && !headers['Authorization']) {
    const token = sessionStorage.getItem('saas_sid_token') || localStorage.getItem('saas_sid_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  if (!options.skipTenantHeader && tenantCode) {
    headers['X-Tenant-Code'] = tenantCode;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      credentials: cleanEndpoint.includes('/admin') ? 'include' : options.credentials,
      ...options,
      headers,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const responseData = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      const errPayload = (typeof responseData === 'object' && responseData) ? responseData as SaaSApiErrorPayload : null;
      throw new SaaSApiError(
        errPayload?.message || `HTTP ${response.status}: ${response.statusText}`,
        response.status,
        errPayload?.error_code,
        errPayload?.errors || responseData
      );
    }

    return {
      data: responseData,
      isLive: true,
      response,
    };
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error instanceof SaaSApiError) {
      throw error;
    }
    // Network Error or Abort
    throw new SaaSApiError(
      error.name === 'AbortError' 
        ? `Request timeout (${timeoutMs}ms) ke ${baseUrl}` 
        : `Gagal terhubung ke backend Laravel (${baseUrl}): ${error.message}`,
      0,
      'NETWORK_ERROR',
      error
    );
  }
}

/**
 * Check whether the Laravel backend at http://172.20.10.2:8000 is reachable
 */
export async function checkBackendConnection(): Promise<{ 
  connected: boolean; 
  latencyMs: number; 
  url: string; 
  error?: string 
}> {
  const url = getApiBaseUrl();
  const start = Date.now();
  try {
    await apiRequest('/api/v1/plans', { timeoutMs: 2500, skipTenantHeader: true });
    return {
      connected: true,
      latencyMs: Date.now() - start,
      url,
    };
  } catch (err: any) {
    if (err.statusCode && err.statusCode !== 0) {
      // Server replied (even if 404 or 403), so host is alive!
      return {
        connected: true,
        latencyMs: Date.now() - start,
        url,
      };
    }
    return {
      connected: false,
      latencyMs: Date.now() - start,
      url,
      error: err.message,
    };
  }
}
