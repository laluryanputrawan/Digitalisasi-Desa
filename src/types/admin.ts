export type TenantStatus = 'aktif' | 'menunggu' | 'nonaktif' | 'ditolak';

export interface VillageTenant {
  id: string;
  name: string; // Nama Desa
  villageCode: string; // Kode Wilayah Desa
  district: string; // Kecamatan
  regency: string; // Kabupaten / Kota
  province: string; // Provinsi
  address: string; // Alamat Kantor Desa
  headOfVillage: string; // Nama Kepala Desa
  headOfVillagePhone: string;
  headOfVillageEmail: string;
  adminName: string; // Nama Pengelola / Administrator SID
  adminEmail: string;
  adminPhone: string;
  tenantId: string; // ID Tenant
  status: TenantStatus;
  registrationDate: string; // Tanggal Pendaftaran
  activationDate?: string; // Tanggal Aktivasi
  lastActiveDate: string; // Terakhir Aktif
  deactivationDate?: string; // Tanggal Dinonaktifkan
  deactivationReason?: string; // Alasan Penonaktifan
  rejectionReason?: string; // Alasan Penolakan
}

export type ActivityType = 
  | 'registration' 
  | 'approval' 
  | 'activation' 
  | 'deactivation' 
  | 'update' 
  | 'reactivation' 
  | 'admin';

export interface SystemActivity {
  id: string;
  activityName: string;
  villageName: string;
  type: ActivityType;
  timestamp: string; // ISO or date string
  date: string;
  time: string;
  status: 'sukses' | 'info' | 'peringatan' | 'ditolak';
  description: string;
}

export type AdminTab = 
  | 'dashboard' 
  // Core Architecture & SaaS SID Control
  | 'modules'             // 1. Module Management
  | 'api-contracts'       // 2. API Contract Management
  | 'features'            // 3. Feature Management
  | 'plans'               // 4. Plan Management
  | 'tenant-entitlements' // 5. Tenant Entitlement & Activation
  | 'developers'          // 6. Developer & Review Process
  // Manajemen Desa
  | 'desa-terdaftar' 
  | 'permohonan' 
  // Platform & Pengaturan
  | 'statistik' 
  | 'aktivitas' 
  | 'pengaturan' 
  | 'profil';

// ============================================================================
// ARSITEKTUR SAAS SID (LARAVEL + MARIADB 'sid_control')
// ============================================================================

// 1. Module Management Types
export type ModuleStatus = 'published' | 'development' | 'draft' | 'deprecated';

export interface ModuleCategory {
  id: string;
  code: string;
  name: string;
  description: string;
}

export interface ModuleVersion {
  id: string;
  moduleId: string;
  version: string; // e.g. "v1.2.0"
  status: 'stable' | 'beta' | 'deprecated';
  releasedAt: string;
  changelog: string;
  dependencies: string[]; // module codes
}

export interface ModuleRelease {
  id: string;
  moduleId: string;
  version: string;
  releaseNotes: string;
  releasedBy: string;
  releasedAt: string;
  downloadUrl?: string;
  checksum?: string;
}

export interface ModuleDependency {
  id: string;
  moduleId: string;
  dependsOnModuleId: string;
  dependsOnModuleName: string;
  minVersion: string;
  isOptional: boolean;
}

export interface ModuleItem {
  id: string;
  code: string; // e.g. "resident_management"
  name: string; // e.g. "Manajemen Penduduk"
  categoryId: string;
  categoryName: string;
  status: ModuleStatus;
  description: string;
  currentVersion: string;
  repositoryUrl: string;
  endpointsCount: number;
  featuresCount: number;
  author: string;
  createdAt: string;
  updatedAt: string;
  versions?: ModuleVersion[];
  releases?: ModuleRelease[];
  dependencies?: ModuleDependency[];
}

// 2. API Contract Management Types
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

export interface ApiParameter {
  id: string;
  name: string;
  in: 'path' | 'query' | 'header' | 'body';
  type: string;
  required: boolean;
  description: string;
  example?: string;
}

export interface ApiEndpoint {
  id: string;
  contractVersionId: string;
  moduleCode: string;
  method: HttpMethod;
  endpoint: string; // e.g. "/api/v1/residents/{id}"
  summary: string;
  description: string;
  authRequired: boolean;
  authType?: string; // "Bearer Token", "API Key"
  permissionName: string; // e.g. "resident.view"
  status: 'active' | 'deprecated';
  parameters: ApiParameter[];
  requestSchema?: string;
  responseSchemaSuccess?: string;
  responseSchemaError?: string;
  deprecatedReason?: string;
}

export interface ApiContract {
  id: string;
  moduleId: string;
  moduleCode: string;
  moduleName: string;
  title: string;
  basePath: string; // e.g. "/api/v1/residents"
  version: string;
  status: 'active' | 'draft' | 'deprecated';
  description: string;
  endpoints: ApiEndpoint[];
  lastUpdated: string;
}

// 3. Feature Management Types
export type FeatureType = 'boolean' | 'quota';

export interface FeatureItem {
  id: string;
  moduleCode: string;
  moduleName: string;
  code: string; // e.g. "resident_export", "max_residents"
  name: string; // e.g. "Export Penduduk"
  type: FeatureType;
  description: string;
  defaultValue: boolean | number;
  quotaUnit?: string; // "penduduk", "surat/bulan", "akun"
  resetPeriod?: 'monthly' | 'annual' | 'lifetime';
  status: 'active' | 'inactive';
}

// 4. Plan Management Types
export interface PlanFeatureConfig {
  featureCode: string;
  featureName: string;
  type: FeatureType;
  value: boolean | number;
  quotaUnit?: string;
  isHighlight?: boolean;
}

export interface PlanPricingPeriod {
  originalPrice?: number;
  discountPrice?: number;
  discountPercent?: number;
}

export interface PlanItem {
  id: string;
  code: string; // "basic" | "premium" | "pro" | "enterprise"
  name: string;
  tierTag: string;
  description: string;
  isActive: boolean;
  order?: number;
  isPopular?: boolean;
  isCustomPrice?: boolean; // True jika "Hubungi Kami" / tanpa harga tetap (misal Enterprise)
  customCtaText?: string;  // e.g. "Konsultasi Sekarang" atau "Mulai Sekarang"
  priceMonthly: number;
  priceAnnual: number;
  discountPercent: number;
  pricing?: {
    '12'?: PlanPricingPeriod | null;
    '6'?: PlanPricingPeriod | null;
    '3'?: PlanPricingPeriod | null;
  };
  modules: string[]; // module codes included
  features: PlanFeatureConfig[];
}

// 5. Tenant Entitlement Types
export interface TenantEntitlement {
  tenantId: string;
  villageName: string;
  planCode: string;
  planName: string;
  subscriptionStatus: 'active' | 'trial' | 'expired' | 'suspended';
  expiresAt: string;
  modules: Record<string, boolean>; // moduleCode -> boolean
  featureOverrides: Record<string, { value: boolean | number; reason?: string }>;
  lastUpdated: string;
}

// 6. Developer Management & Review Pipeline Types
export interface DeveloperItem {
  id: string;
  name: string;
  email: string;
  role: 'Senior Backend' | 'Fullstack' | 'DevOps & Security' | 'Frontend Engineer';
  github: string;
  assignedModules: string[];
  avatarUrl: string;
  activeTasks: number;
}

export interface ModuleSubmission {
  id: string;
  moduleId: string;
  moduleCode: string;
  moduleName: string;
  version: string;
  developerId: string;
  developerName: string;
  developerAvatar: string;
  submissionNotes: string;
  status: 'submitted' | 'in_review' | 'approved' | 'rejected';
  submittedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
  testResults: {
    passed: number;
    failed: number;
    coverage: string;
  };
}

export interface SuperAdminProfile {
  fullName: string;
  username: string;
  email: string;
  whatsapp: string;
  role: string;
  nip: string;
  avatarUrl?: string;
  lastLogin: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

