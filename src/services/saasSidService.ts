import { 
  apiRequest, 
  SaaSApiError,
  getActiveTenantCode 
} from './apiClient';
import { 
  PlanItem, 
  PlanFeatureConfig,
  FeatureType,
  ModuleItem, 
  ApiEndpoint, 
  FeatureItem, 
  TenantEntitlement, 
  ModuleSubmission,
  DeveloperItem
} from '../types/admin';
import { 
  MOCK_PLANS, 
  MOCK_MODULES, 
  MOCK_API_ENDPOINTS, 
  MOCK_FEATURES, 
  MOCK_TENANT_ENTITLEMENTS, 
  MOCK_MODULE_SUBMISSIONS,
  MOCK_DEVELOPERS,
  INITIAL_VILLAGES
} from '../data/mockData';

export interface ApiResponseWrapper<T> {
  data: T;
  isLive: boolean;
  message?: string;
  source: 'laravel_backend' | 'local_fallback';
}

// In-memory fallback stores to allow local modifications when offline
let localPlans = [...MOCK_PLANS];
let localModules = [...MOCK_MODULES];
let localEndpoints = [...MOCK_API_ENDPOINTS];
let localFeatures = [...MOCK_FEATURES];
let localEntitlements = [...MOCK_TENANT_ENTITLEMENTS];
let localSubmissions = [...MOCK_MODULE_SUBMISSIONS];
let localVillages = [...INITIAL_VILLAGES];

/**
 * Normalizer fungsi untuk memetakan respon paket dari backend Laravel (snake_case / Resource)
 * atau fallback mock menjadi objek PlanItem yang 100% aman dan lengkap.
 */
export function normalizePlan(raw: any): PlanItem {
  if (!raw || typeof raw !== 'object') {
    return {
      id: `plan-${Date.now()}`,
      code: 'custom',
      name: 'Paket Kustom',
      tierTag: 'Reguler',
      description: '',
      isActive: true,
      priceMonthly: 0,
      priceAnnual: 0,
      discountPercent: 0,
      modules: [],
      features: []
    };
  }

  // Id & Code
  const id = String(raw.id || raw.code || `plan-${Date.now()}`);
  const code = String(raw.code || raw.id || 'plan').toLowerCase().replace(/\s+/g, '_');
  const name = String(raw.name || 'Paket Layanan');

  // Harga & Diskon (mendukung camelCase & snake_case)
  const priceMonthly = Number(raw.priceMonthly ?? raw.price_monthly ?? 0) || 0;
  const priceAnnual = Number(raw.priceAnnual ?? raw.price_annual ?? (priceMonthly * 12 * 0.8)) || 0;
  const discountPercent = Number(
    raw.discountPercent ?? 
    raw.discount_percent ?? 
    (priceAnnual > 0 && priceMonthly > 0 ? Math.round(((priceMonthly * 12 - priceAnnual) / (priceMonthly * 12)) * 100) : 0)
  ) || 0;

  // Status & Tag
  const isActive = raw.isActive !== undefined ? Boolean(raw.isActive) : (raw.is_active !== undefined ? Boolean(raw.is_active) : true);
  const isPopular = raw.isPopular !== undefined ? Boolean(raw.isPopular) : Boolean(raw.is_popular);
  const tierTag = String(raw.tierTag || raw.tier_tag || (isPopular ? 'Paling Populer' : 'Reguler'));
  const description = String(raw.description || '');

  // Modul Termasuk (bisa berupa array string, array objek Laravel, atau JSON string)
  let modules: string[] = [];
  if (Array.isArray(raw.modules)) {
    modules = raw.modules.map((m: any) => {
      if (typeof m === 'string') return m;
      if (typeof m === 'object' && m !== null) return String(m.code || m.module_code || m.id || '');
      return String(m);
    }).filter(Boolean);
  } else if (typeof raw.modules === 'string') {
    try {
      const parsed = JSON.parse(raw.modules);
      if (Array.isArray(parsed)) {
        modules = parsed.map((m: any) => typeof m === 'string' ? m : String(m.code || ''));
      }
    } catch {
      modules = raw.modules.split(',').map((s: string) => s.trim()).filter(Boolean);
    }
  }

  // Fitur & Kuota (mendukung variasi kolom Laravel)
  let features: PlanFeatureConfig[] = [];
  let rawFeatures: any[] = [];
  if (Array.isArray(raw.features)) {
    rawFeatures = raw.features;
  } else if (typeof raw.features === 'string') {
    try {
      const parsed = JSON.parse(raw.features);
      if (Array.isArray(parsed)) rawFeatures = parsed;
    } catch {
      rawFeatures = [];
    }
  }

  if (rawFeatures.length > 0) {
    features = rawFeatures.map((f: any) => {
      const featureCode = String(f.featureCode || f.code || f.feature_code || '');
      const matched = MOCK_FEATURES.find(mf => mf.code === featureCode);
      const featureName = String(f.featureName || f.name || f.feature_name || matched?.name || featureCode);
      const type: FeatureType = (f.type === 'quota' || matched?.type === 'quota') ? 'quota' : 'boolean';
      
      let val = f.value !== undefined ? f.value : (matched?.defaultValue ?? (type === 'boolean' ? true : 1000));
      if (type === 'quota') {
        val = Number(val) || 0;
      } else {
        val = Boolean(val);
      }

      const quotaUnit = f.quotaUnit || f.unit || f.quota_unit || matched?.quotaUnit || '';
      const isHighlight = Boolean(f.isHighlight ?? f.highlight ?? false);

      return {
        featureCode,
        featureName,
        type,
        value: val,
        quotaUnit,
        isHighlight
      };
    });
  }

  // Jika daftar fitur kosong, buat preset otomatis berdasarkan master fitur dan modul aktif
  if (features.length === 0) {
    features = MOCK_FEATURES.map(mf => ({
      featureCode: mf.code,
      featureName: mf.name,
      type: mf.type,
      value: mf.type === 'boolean' ? modules.includes(mf.moduleCode) : Number(mf.defaultValue) || 1000,
      quotaUnit: mf.quotaUnit,
      isHighlight: false
    }));
  }

  // Order & Khusus Konsultasi (Hubungi Kami)
  const order = Number(raw.order ?? 99);
  const isCustomPrice = Boolean(
    raw.isCustomPrice || 
    raw.is_custom_price || 
    (code === 'enterprise' && priceMonthly === 0)
  );
  const customCtaText = String(
    raw.customCtaText || 
    raw.custom_cta_text || 
    (isCustomPrice ? 'Konsultasi Sekarang' : '')
  );

  // Periode Harga (12, 6, 3 Bulan)
  let pricing = raw.pricing || {};
  if (!isCustomPrice) {
    const p12Original = pricing['12']?.originalPrice ?? raw.price_12_original ?? (priceMonthly * 12);
    const p12Discount = pricing['12']?.discountPrice ?? raw.price_12_discount ?? priceAnnual;
    const p12Percent = pricing['12']?.discountPercent ?? discountPercent;

    const p6Original = pricing['6']?.originalPrice ?? raw.price_6_original ?? (priceMonthly * 6);
    const p6Discount = pricing['6']?.discountPrice ?? raw.price_6_discount ?? Math.round(p6Original * (1 - Math.max(0, discountPercent - 4) / 100));
    const p6Percent = pricing['6']?.discountPercent ?? (p6Original > 0 ? Math.round(((p6Original - p6Discount) / p6Original) * 100) : 0);

    const p3Original = pricing['3']?.originalPrice ?? raw.price_3_original ?? (priceMonthly * 3);
    const p3Discount = pricing['3']?.discountPrice ?? raw.price_3_discount ?? Math.round(p3Original * (1 - Math.max(0, discountPercent - 8) / 100));
    const p3Percent = pricing['3']?.discountPercent ?? (p3Original > 0 ? Math.round(((p3Original - p3Discount) / p3Original) * 100) : 0);

    pricing = {
      '12': { originalPrice: p12Original, discountPrice: p12Discount, discountPercent: p12Percent },
      '6': { originalPrice: p6Original, discountPrice: p6Discount, discountPercent: p6Percent },
      '3': { originalPrice: p3Original, discountPrice: p3Discount, discountPercent: p3Percent },
    };
  } else {
    pricing = { '12': null, '6': null, '3': null };
  }

  return {
    id,
    code,
    name,
    tierTag,
    description,
    isActive,
    order,
    isPopular,
    isCustomPrice,
    customCtaText,
    priceMonthly,
    priceAnnual,
    discountPercent,
    pricing,
    modules,
    features
  };
}

export function notifyPlansUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('saas_sid_plans_updated', {
      detail: { plans: localPlans.map(normalizePlan) }
    }));
  }
}

export function resetLocalPlansToMock(): PlanItem[] {
  localPlans = [...MOCK_PLANS];
  const normalized = localPlans.map(normalizePlan);
  notifyPlansUpdated();
  return normalized;
}

export function getLocalFallbackPlans(): PlanItem[] {
  return localPlans.map(normalizePlan);
}

// ============================================================================
// 1. PLAN ENDPOINTS (Sesuai Bab 9 Dokumentasi)
// ============================================================================

/**
 * A. Katalog Publik: GET /api/v1/plans
 */
export async function getPublicPlans(): Promise<ApiResponseWrapper<PlanItem[]>> {
  try {
    const res = await apiRequest<{ data: PlanItem[] } | PlanItem[]>('/api/v1/plans', { 
      skipTenantHeader: true 
    });
    
    let rawList: any[] = [];
    const payload = res.data as any;
    if (Array.isArray(payload)) {
      rawList = payload;
    } else if (payload && typeof payload === 'object') {
      if (Array.isArray(payload.data)) {
        rawList = payload.data;
      } else if (Array.isArray(payload.plans)) {
        rawList = payload.plans;
      }
    }

    if (rawList.length === 0) {
      return { 
        data: localPlans.filter(p => p.isActive).map(normalizePlan), 
        isLive: true, 
        source: 'local_fallback' 
      };
    }

    const plans = rawList.map(normalizePlan).filter(p => p.isActive);
    return { data: plans, isLive: true, source: 'laravel_backend' };
  } catch (err) {
    console.warn('[SaaS SID API] Fallback to local plans:', err);
    return { 
      data: localPlans.filter(p => p.isActive).map(normalizePlan), 
      isLive: false, 
      source: 'local_fallback' 
    };
  }
}

/**
 * A. Detail Paket: GET /api/v1/plans/{identifier}
 */
export async function getPublicPlanById(identifier: string): Promise<ApiResponseWrapper<PlanItem | null>> {
  try {
    const res = await apiRequest<{ data: PlanItem } | PlanItem>(`/api/v1/plans/${identifier}`, { 
      skipTenantHeader: true 
    });
    const raw = (res.data as any)?.data || res.data;
    if (raw && typeof raw === 'object' && (raw.id || raw.code)) {
      return { data: normalizePlan(raw), isLive: true, source: 'laravel_backend' };
    }
    throw new Error('Plan not found in backend');
  } catch {
    const plan = localPlans.find(p => p.id === identifier || p.code === identifier) || null;
    return { data: plan ? normalizePlan(plan) : null, isLive: false, source: 'local_fallback' };
  }
}

/**
 * B. Paket Aktif Tenant: GET /api/v1/tenant/plan
 * Wajib header X-Tenant-Code
 */
export async function getTenantPlan(tenantCode?: string): Promise<ApiResponseWrapper<any>> {
  const code = tenantCode || getActiveTenantCode();
  try {
    const res = await apiRequest('/api/v1/tenant/plan', { tenantCode: code });
    return { data: res.data, isLive: true, source: 'laravel_backend' };
  } catch {
    const entitlement = localEntitlements.find(e => e.tenantId === code) || localEntitlements[0];
    const plan = localPlans.find(p => p.code === entitlement?.planCode) || localPlans[0];
    return {
      data: {
        tenant_code: code,
        village_name: entitlement?.villageName || 'Desa Sukamaju',
        active_plan: plan,
        expires_at: entitlement?.expiresAt || '2026-12-31',
        modules: entitlement?.modules || {},
        overrides: entitlement?.featureOverrides || {}
      },
      isLive: false,
      source: 'local_fallback'
    };
  }
}

/**
 * B. Berlangganan Paket: POST /api/v1/tenant/plan/subscribe
 * Body: { plan_code, billing_cycle, duration_months }
 */
export async function subscribeTenantPlan(
  tenantCode: string, 
  payload: { plan_code: string; billing_cycle?: 'monthly' | 'yearly'; duration_months?: number }
): Promise<ApiResponseWrapper<any>> {
  try {
    const res = await apiRequest('/api/v1/tenant/plan/subscribe', {
      method: 'POST',
      tenantCode,
      body: JSON.stringify(payload)
    });
    return { data: res.data, isLive: true, source: 'laravel_backend' };
  } catch (err: any) {
    // Local simulation fallback
    const targetPlan = localPlans.find(p => p.code === payload.plan_code) || localPlans[0];
    localEntitlements = localEntitlements.map(e => {
      if (e.tenantId === tenantCode || e.villageName.toLowerCase().includes(tenantCode.toLowerCase())) {
        const nextMods: Record<string, boolean> = {};
        MOCK_MODULES.forEach(m => {
          nextMods[m.code] = targetPlan.modules.includes(m.code);
        });
        return {
          ...e,
          planCode: targetPlan.code,
          planName: targetPlan.name,
          subscriptionStatus: 'active',
          modules: nextMods,
          lastUpdated: new Date().toISOString()
        };
      }
      return e;
    });

    return {
      data: {
        success: true,
        message: `Berlangganan paket ${targetPlan.name} berhasil (simulasi lokal).`,
        plan: targetPlan
      },
      isLive: false,
      source: 'local_fallback'
    };
  }
}

/**
 * C. Admin Platform: GET /api/v1/admin/plans
 */
export async function adminGetPlans(): Promise<ApiResponseWrapper<PlanItem[]>> {
  try {
    const res = await apiRequest<{ data: PlanItem[] } | PlanItem[]>('/api/v1/admin/plans', {
      skipTenantHeader: true
    });
    
    // Ekstraksi data array dari berbagai format respon Laravel
    let rawList: any[] = [];
    const payload = res.data as any;
    if (Array.isArray(payload)) {
      rawList = payload;
    } else if (payload && typeof payload === 'object') {
      if (Array.isArray(payload.data)) {
        rawList = payload.data;
      } else if (Array.isArray(payload.plans)) {
        rawList = payload.plans;
      }
    }

    // Jika backend merespon tapi data masih kosong (misal database belum di-seed)
    if (rawList.length === 0) {
      console.info('[SaaS SID] Backend mengembalikan 0 paket, mengaktifkan data fallback lokal.');
      return { 
        data: localPlans.map(normalizePlan), 
        isLive: true, 
        source: 'local_fallback' 
      };
    }

    const plans = rawList.map(normalizePlan);
    localPlans = plans;
    return { data: plans, isLive: true, source: 'laravel_backend' };
  } catch (err) {
    console.warn('[SaaS SID API] Gagal memuat admin plans dari backend, beralih ke local fallback:', err);
    return { 
      data: localPlans.map(normalizePlan), 
      isLive: false, 
      source: 'local_fallback' 
    };
  }
}

/**
 * C. Admin Platform: POST /api/v1/admin/plans
 */
export async function adminCreatePlan(plan: PlanItem): Promise<ApiResponseWrapper<PlanItem>> {
  const normalized = normalizePlan(plan);
  const payload = {
    ...normalized,
    price_monthly: normalized.priceMonthly,
    price_annual: normalized.priceAnnual,
    discount_percent: normalized.discountPercent,
    is_active: normalized.isActive ? 1 : 0,
    is_popular: normalized.isPopular ? 1 : 0,
    tier_tag: normalized.tierTag,
    features: normalized.features.map(f => ({
      code: f.featureCode,
      name: f.featureName,
      type: f.type,
      value: f.value,
      unit: f.quotaUnit,
      feature_code: f.featureCode,
      feature_name: f.featureName,
      quota_unit: f.quotaUnit
    }))
  };

  try {
    const res = await apiRequest<{ data: PlanItem } | PlanItem>('/api/v1/admin/plans', {
      method: 'POST',
      skipTenantHeader: true,
      body: JSON.stringify(payload)
    });
    const raw = (res.data as any)?.data || res.data;
    const created = normalizePlan(raw || normalized);
    localPlans = [created, ...localPlans.filter(p => p.id !== created.id)];
    notifyPlansUpdated();
    return { data: created, isLive: true, source: 'laravel_backend' };
  } catch (err) {
    console.warn('[SaaS SID API] adminCreatePlan fallback ke lokal:', err);
    localPlans = [normalized, ...localPlans.filter(p => p.id !== normalized.id)];
    notifyPlansUpdated();
    return { data: normalized, isLive: false, source: 'local_fallback' };
  }
}

/**
 * C. Admin Platform: PUT /api/v1/admin/plans/{id}
 */
export async function adminUpdatePlan(id: string, plan: Partial<PlanItem>): Promise<ApiResponseWrapper<PlanItem>> {
  const payload: any = { ...plan };
  if (plan.priceMonthly !== undefined) payload.price_monthly = plan.priceMonthly;
  if (plan.priceAnnual !== undefined) payload.price_annual = plan.priceAnnual;
  if (plan.discountPercent !== undefined) payload.discount_percent = plan.discountPercent;
  if (plan.isActive !== undefined) payload.is_active = plan.isActive ? 1 : 0;
  if (plan.isPopular !== undefined) payload.is_popular = plan.isPopular ? 1 : 0;
  if (plan.tierTag !== undefined) payload.tier_tag = plan.tierTag;
  if (plan.order !== undefined) payload.order = plan.order;
  if (plan.isCustomPrice !== undefined) payload.is_custom_price = plan.isCustomPrice ? 1 : 0;
  if (plan.customCtaText !== undefined) payload.custom_cta_text = plan.customCtaText;
  if (plan.pricing !== undefined) payload.pricing = plan.pricing;
  if (plan.features) {
    payload.features = plan.features.map(f => ({
      code: f.featureCode,
      name: f.featureName,
      type: f.type,
      value: f.value,
      unit: f.quotaUnit,
      feature_code: f.featureCode,
      feature_name: f.featureName,
      quota_unit: f.quotaUnit
    }));
  }

  try {
    const res = await apiRequest<{ data: PlanItem } | PlanItem>(`/api/v1/admin/plans/${id}`, {
      method: 'PUT',
      skipTenantHeader: true,
      body: JSON.stringify(payload)
    });
    const raw = (res.data as any)?.data || res.data;
    const updated = normalizePlan(raw || { ...localPlans.find(p => p.id === id), ...plan });
    localPlans = localPlans.map(p => p.id === id ? updated : p);
    notifyPlansUpdated();
    return { data: updated, isLive: true, source: 'laravel_backend' };
  } catch (err) {
    console.warn('[SaaS SID API] adminUpdatePlan fallback ke lokal:', err);
    const existing = localPlans.find(p => p.id === id) || localPlans[0];
    const updated = normalizePlan({ ...existing, ...plan });
    localPlans = localPlans.map(p => p.id === id ? updated : p);
    notifyPlansUpdated();
    return { data: updated, isLive: false, source: 'local_fallback' };
  }
}

/**
 * C. Admin Platform: DELETE /api/v1/admin/plans/{id}
 */
export async function adminDeletePlan(id: string): Promise<ApiResponseWrapper<boolean>> {
  try {
    await apiRequest(`/api/v1/admin/plans/${id}`, {
      method: 'DELETE',
      skipTenantHeader: true
    });
    localPlans = localPlans.filter(p => p.id !== id);
    notifyPlansUpdated();
    return { data: true, isLive: true, source: 'laravel_backend' };
  } catch {
    localPlans = localPlans.filter(p => p.id !== id);
    notifyPlansUpdated();
    return { data: true, isLive: false, source: 'local_fallback' };
  }
}

// ============================================================================
// 2. TENANT CONTEXT & DATA OPERASIONAL DESA (Bab 4 & 7)
// ============================================================================

/**
 * GET /api/v1/tenant/info
 */
export async function getTenantInfo(tenantCode?: string): Promise<ApiResponseWrapper<any>> {
  const code = tenantCode || getActiveTenantCode();
  try {
    const res = await apiRequest('/api/v1/tenant/info', { tenantCode: code });
    return { data: res.data, isLive: true, source: 'laravel_backend' };
  } catch {
    const village = localVillages.find(v => v.tenantId === code || v.name.toLowerCase().includes(code.toLowerCase())) || localVillages[0];
    const entitlement = localEntitlements.find(e => e.tenantId === village.tenantId) || localEntitlements[0];
    return {
      data: {
        tenant: village,
        modules_active: entitlement.modules,
        plan: entitlement.planName,
        status: village.status
      },
      isLive: false,
      source: 'local_fallback'
    };
  }
}

/**
 * GET /api/v1/residents (Scoped per tenant)
 */
export async function getResidents(tenantCode?: string): Promise<ApiResponseWrapper<any[]>> {
  const code = tenantCode || getActiveTenantCode();
  try {
    const res = await apiRequest<{ data: any[] } | any[]>('/api/v1/residents', { tenantCode: code });
    const list = Array.isArray(res.data) ? res.data : (res.data.data || []);
    return { data: list, isLive: true, source: 'laravel_backend' };
  } catch {
    return {
      data: [
        { id: 1, nik: '3201010101900001', nama: 'Ahmad Dahlan', jenis_kelamin: 'L', alamat: 'Dusun Melati RT 01 RW 01', pekerjaan: 'Petani' },
        { id: 2, nik: '3201010101910002', nama: 'Siti Aminah', jenis_kelamin: 'P', alamat: 'Dusun Melati RT 02 RW 01', pekerjaan: 'Guru' },
        { id: 3, nik: '3201010101920003', nama: 'Budi Santoso', jenis_kelamin: 'L', alamat: 'Dusun Kenanga RT 01 RW 02', pekerjaan: 'Wiraswasta' },
      ],
      isLive: false,
      source: 'local_fallback'
    };
  }
}

/**
 * POST /api/v1/residents
 */
export async function createResident(residentData: any, tenantCode?: string): Promise<ApiResponseWrapper<any>> {
  const code = tenantCode || getActiveTenantCode();
  try {
    const res = await apiRequest('/api/v1/residents', {
      method: 'POST',
      tenantCode: code,
      body: JSON.stringify(residentData)
    });
    return { data: res.data, isLive: true, source: 'laravel_backend' };
  } catch (err: any) {
    if (err instanceof SaaSApiError && err.statusCode === 429) {
      throw err; // Quota exceeded!
    }
    const created = { id: Date.now(), ...residentData };
    return { data: created, isLive: false, source: 'local_fallback' };
  }
}

// ============================================================================
// 3. MASTER MODULE MANAGEMENT (sid_control)
// ============================================================================

export async function adminGetModules(): Promise<ApiResponseWrapper<ModuleItem[]>> {
  try {
    const res = await apiRequest<{ data: ModuleItem[] } | ModuleItem[]>('/api/v1/admin/modules', {
      skipTenantHeader: true
    });
    const list = Array.isArray(res.data) ? res.data : (res.data.data || []);
    return { data: list, isLive: true, source: 'laravel_backend' };
  } catch {
    return { data: localModules, isLive: false, source: 'local_fallback' };
  }
}

export async function adminCreateModule(moduleData: ModuleItem): Promise<ApiResponseWrapper<ModuleItem>> {
  try {
    const res = await apiRequest<{ data: ModuleItem } | ModuleItem>('/api/v1/admin/modules', {
      method: 'POST',
      skipTenantHeader: true,
      body: JSON.stringify(moduleData)
    });
    const created = (res.data as any).data || res.data;
    localModules = [created, ...localModules];
    return { data: created, isLive: true, source: 'laravel_backend' };
  } catch {
    localModules = [moduleData, ...localModules];
    return { data: moduleData, isLive: false, source: 'local_fallback' };
  }
}

export async function adminUpdateModule(id: string, moduleData: Partial<ModuleItem>): Promise<ApiResponseWrapper<ModuleItem>> {
  try {
    const res = await apiRequest<{ data: ModuleItem } | ModuleItem>(`/api/v1/admin/modules/${id}`, {
      method: 'PUT',
      skipTenantHeader: true,
      body: JSON.stringify(moduleData)
    });
    const updated = (res.data as any).data || res.data;
    localModules = localModules.map(m => m.id === id ? { ...m, ...updated } : m);
    return { data: updated, isLive: true, source: 'laravel_backend' };
  } catch {
    localModules = localModules.map(m => m.id === id ? { ...m, ...moduleData } : m);
    return { data: localModules.find(m => m.id === id)!, isLive: false, source: 'local_fallback' };
  }
}

export async function adminDeleteModule(id: string): Promise<ApiResponseWrapper<boolean>> {
  try {
    await apiRequest(`/api/v1/admin/modules/${id}`, { method: 'DELETE', skipTenantHeader: true });
    localModules = localModules.filter(m => m.id !== id);
    return { data: true, isLive: true, source: 'laravel_backend' };
  } catch {
    localModules = localModules.filter(m => m.id !== id);
    return { data: true, isLive: false, source: 'local_fallback' };
  }
}

// ============================================================================
// 4. API CONTRACTS & ENDPOINTS (sid_control)
// ============================================================================

export async function adminGetEndpoints(): Promise<ApiResponseWrapper<ApiEndpoint[]>> {
  try {
    const res = await apiRequest<{ data: ApiEndpoint[] } | ApiEndpoint[]>('/api/v1/admin/endpoints', {
      skipTenantHeader: true
    });
    const list = Array.isArray(res.data) ? res.data : (res.data.data || []);
    return { data: list, isLive: true, source: 'laravel_backend' };
  } catch {
    return { data: localEndpoints, isLive: false, source: 'local_fallback' };
  }
}

export async function adminCreateEndpoint(endpointData: ApiEndpoint): Promise<ApiResponseWrapper<ApiEndpoint>> {
  try {
    const res = await apiRequest<{ data: ApiEndpoint } | ApiEndpoint>('/api/v1/admin/endpoints', {
      method: 'POST',
      skipTenantHeader: true,
      body: JSON.stringify(endpointData)
    });
    const created = (res.data as any).data || res.data;
    localEndpoints = [created, ...localEndpoints];
    return { data: created, isLive: true, source: 'laravel_backend' };
  } catch {
    localEndpoints = [endpointData, ...localEndpoints];
    return { data: endpointData, isLive: false, source: 'local_fallback' };
  }
}

export async function adminUpdateEndpoint(id: string, endpointData: Partial<ApiEndpoint>): Promise<ApiResponseWrapper<ApiEndpoint>> {
  try {
    const res = await apiRequest<{ data: ApiEndpoint } | ApiEndpoint>(`/api/v1/admin/endpoints/${id}`, {
      method: 'PUT',
      skipTenantHeader: true,
      body: JSON.stringify(endpointData)
    });
    const updated = (res.data as any).data || res.data;
    localEndpoints = localEndpoints.map(e => e.id === id ? { ...e, ...updated } : e);
    return { data: updated, isLive: true, source: 'laravel_backend' };
  } catch {
    localEndpoints = localEndpoints.map(e => e.id === id ? { ...e, ...endpointData } : e);
    return { data: localEndpoints.find(e => e.id === id)!, isLive: false, source: 'local_fallback' };
  }
}

export async function adminDeleteEndpoint(id: string): Promise<ApiResponseWrapper<boolean>> {
  try {
    await apiRequest(`/api/v1/admin/endpoints/${id}`, { method: 'DELETE', skipTenantHeader: true });
    localEndpoints = localEndpoints.filter(e => e.id !== id);
    return { data: true, isLive: true, source: 'laravel_backend' };
  } catch {
    localEndpoints = localEndpoints.filter(e => e.id !== id);
    return { data: true, isLive: false, source: 'local_fallback' };
  }
}

// ============================================================================
// 5. FEATURES & QUOTA MANAGEMENT (sid_control)
// ============================================================================

export async function adminGetFeatures(): Promise<ApiResponseWrapper<FeatureItem[]>> {
  try {
    const res = await apiRequest<{ data: FeatureItem[] } | FeatureItem[]>('/api/v1/admin/features', {
      skipTenantHeader: true
    });
    const list = Array.isArray(res.data) ? res.data : (res.data.data || []);
    return { data: list, isLive: true, source: 'laravel_backend' };
  } catch {
    return { data: localFeatures, isLive: false, source: 'local_fallback' };
  }
}

export async function adminCreateFeature(feature: FeatureItem): Promise<ApiResponseWrapper<FeatureItem>> {
  try {
    const res = await apiRequest<{ data: FeatureItem } | FeatureItem>('/api/v1/admin/features', {
      method: 'POST',
      skipTenantHeader: true,
      body: JSON.stringify(feature)
    });
    const created = (res.data as any).data || res.data;
    localFeatures = [created, ...localFeatures];
    return { data: created, isLive: true, source: 'laravel_backend' };
  } catch {
    localFeatures = [feature, ...localFeatures];
    return { data: feature, isLive: false, source: 'local_fallback' };
  }
}

export async function adminUpdateFeature(id: string, feature: Partial<FeatureItem>): Promise<ApiResponseWrapper<FeatureItem>> {
  try {
    const res = await apiRequest<{ data: FeatureItem } | FeatureItem>(`/api/v1/admin/features/${id}`, {
      method: 'PUT',
      skipTenantHeader: true,
      body: JSON.stringify(feature)
    });
    const updated = (res.data as any).data || res.data;
    localFeatures = localFeatures.map(f => f.id === id ? { ...f, ...updated } : f);
    return { data: updated, isLive: true, source: 'laravel_backend' };
  } catch {
    localFeatures = localFeatures.map(f => f.id === id ? { ...f, ...feature } : f);
    return { data: localFeatures.find(f => f.id === id)!, isLive: false, source: 'local_fallback' };
  }
}

export async function adminDeleteFeature(id: string): Promise<ApiResponseWrapper<boolean>> {
  try {
    await apiRequest(`/api/v1/admin/features/${id}`, { method: 'DELETE', skipTenantHeader: true });
    localFeatures = localFeatures.filter(f => f.id !== id);
    return { data: true, isLive: true, source: 'laravel_backend' };
  } catch {
    localFeatures = localFeatures.filter(f => f.id !== id);
    return { data: true, isLive: false, source: 'local_fallback' };
  }
}

// ============================================================================
// 6. TENANT ENTITLEMENTS (sid_control)
// ============================================================================

export async function adminGetTenantEntitlements(): Promise<ApiResponseWrapper<TenantEntitlement[]>> {
  try {
    const res = await apiRequest<{ data: TenantEntitlement[] } | TenantEntitlement[]>('/api/v1/admin/tenant-entitlements', {
      skipTenantHeader: true
    });
    const list = Array.isArray(res.data) ? res.data : (res.data.data || []);
    return { data: list, isLive: true, source: 'laravel_backend' };
  } catch {
    return { data: localEntitlements, isLive: false, source: 'local_fallback' };
  }
}

export async function adminToggleTenantModule(tenantId: string, moduleCode: string, active: boolean): Promise<ApiResponseWrapper<TenantEntitlement>> {
  try {
    const res = await apiRequest(`/api/v1/admin/tenants/${tenantId}/modules/${moduleCode}`, {
      method: 'PATCH',
      skipTenantHeader: true,
      body: JSON.stringify({ active })
    });
    return { data: res.data, isLive: true, source: 'laravel_backend' };
  } catch {
    localEntitlements = localEntitlements.map(e => {
      if (e.tenantId === tenantId) {
        return {
          ...e,
          modules: { ...e.modules, [moduleCode]: active },
          lastUpdated: new Date().toISOString()
        };
      }
      return e;
    });
    const updated = localEntitlements.find(e => e.tenantId === tenantId)!;
    return { data: updated, isLive: false, source: 'local_fallback' };
  }
}

export async function adminSetTenantOverride(
  tenantId: string, 
  featureCode: string, 
  value: boolean | number, 
  reason: string
): Promise<ApiResponseWrapper<TenantEntitlement>> {
  try {
    const res = await apiRequest(`/api/v1/admin/tenants/${tenantId}/overrides/${featureCode}`, {
      method: 'POST',
      skipTenantHeader: true,
      body: JSON.stringify({ value, reason })
    });
    return { data: res.data, isLive: true, source: 'laravel_backend' };
  } catch {
    localEntitlements = localEntitlements.map(e => {
      if (e.tenantId === tenantId) {
        return {
          ...e,
          featureOverrides: {
            ...e.featureOverrides,
            [featureCode]: { value, reason }
          },
          lastUpdated: new Date().toISOString()
        };
      }
      return e;
    });
    const updated = localEntitlements.find(e => e.tenantId === tenantId)!;
    return { data: updated, isLive: false, source: 'local_fallback' };
  }
}

export async function adminRemoveTenantOverride(tenantId: string, featureCode: string): Promise<ApiResponseWrapper<TenantEntitlement>> {
  try {
    const res = await apiRequest(`/api/v1/admin/tenants/${tenantId}/overrides/${featureCode}`, {
      method: 'DELETE',
      skipTenantHeader: true
    });
    return { data: res.data, isLive: true, source: 'laravel_backend' };
  } catch {
    localEntitlements = localEntitlements.map(e => {
      if (e.tenantId === tenantId) {
        const next = { ...e.featureOverrides };
        delete next[featureCode];
        return {
          ...e,
          featureOverrides: next,
          lastUpdated: new Date().toISOString()
        };
      }
      return e;
    });
    const updated = localEntitlements.find(e => e.tenantId === tenantId)!;
    return { data: updated, isLive: false, source: 'local_fallback' };
  }
}

// ============================================================================
// 7. DEVELOPER & REVIEW PIPELINE
// ============================================================================

export async function adminGetSubmissions(): Promise<ApiResponseWrapper<ModuleSubmission[]>> {
  try {
    const res = await apiRequest<{ data: ModuleSubmission[] } | ModuleSubmission[]>('/api/v1/admin/submissions', {
      skipTenantHeader: true
    });
    const list = Array.isArray(res.data) ? res.data : (res.data.data || []);
    return { data: list, isLive: true, source: 'laravel_backend' };
  } catch {
    return { data: localSubmissions, isLive: false, source: 'local_fallback' };
  }
}

export async function adminReviewSubmission(id: string, decision: 'approved' | 'rejected', notes: string): Promise<ApiResponseWrapper<ModuleSubmission>> {
  try {
    const res = await apiRequest(`/api/v1/admin/submissions/${id}/review`, {
      method: 'POST',
      skipTenantHeader: true,
      body: JSON.stringify({ decision, notes })
    });
    return { data: res.data, isLive: true, source: 'laravel_backend' };
  } catch {
    localSubmissions = localSubmissions.map(s => {
      if (s.id === id) {
        return {
          ...s,
          status: decision,
          reviewedBy: 'Super Admin Pusat',
          reviewedAt: new Date().toISOString().split('T')[0],
          reviewNotes: notes
        };
      }
      return s;
    });
    return { data: localSubmissions.find(s => s.id === id)!, isLive: false, source: 'local_fallback' };
  }
}

export async function adminCreateSubmission(sub: ModuleSubmission): Promise<ApiResponseWrapper<ModuleSubmission>> {
  try {
    const res = await apiRequest('/api/v1/admin/submissions', {
      method: 'POST',
      skipTenantHeader: true,
      body: JSON.stringify(sub)
    });
    localSubmissions = [res.data, ...localSubmissions];
    return { data: res.data, isLive: true, source: 'laravel_backend' };
  } catch {
    localSubmissions = [sub, ...localSubmissions];
    return { data: sub, isLive: false, source: 'local_fallback' };
  }
}

export async function adminGetDevelopers(): Promise<ApiResponseWrapper<DeveloperItem[]>> {
  return { data: MOCK_DEVELOPERS, isLive: false, source: 'local_fallback' };
}
