import { PackagePricingConfig, BillingDuration } from '../components/Pricing';

export interface RegisteredUserData {
  id?: number;
  id_user?: number;
  name?: string;
  nama_depan?: string;
  nama_belakang?: string | null;
  email?: string;
  kontak?: string;
  nomer?: string;
  role?: string;
  status?: string;
  online?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface RegisterUserPayload {
  nama_depan: string;
  nama_belakang?: string | null;
  email: string;
  kontak: string;
  password?: string;
}

export interface RegisterUserResponse {
  success: boolean;
  message: string;
  data?: RegisteredUserData;
  errors?: Record<string, string[]>;
}

export interface TenantData {
  id?: number;
  id_tenant?: number;
  id_user?: number;
  id_desa?: number;
  name: string;
  code: string;
  subdomain: string;
  full_domain: string;
  custom_domain?: string | null;
  status: string;
  district: string;
  regency: string;
  province: string;
  address?: string;
  kades_name?: string;
  contact_person?: string;
  contact_email?: string;
  contact_phone?: string;
  created_at?: string;
}

export interface DesaData {
  id?: number;
  id_desa?: number;
  nama_desa: string;
  kode_desa: string;
  kecamatan: string;
  kabupaten: string;
  provinsi: string;
  alamat_kantor?: string;
  nama_kades?: string;
  telepon_desa?: string;
  email_desa?: string;
}

export interface SubscriptionData {
  id?: number;
  id_subscribe?: number;
  id_tenant?: number;
  id_plan?: number;
  plan_name: string;
  plan_code: string;
  durasi: number;
  duration_months: number;
  billing_cycle: string;
  invoice_number: string;
  total_amount: number;
  payment_status: string;
  status: string;
  starts_at?: string;
  ends_at?: string;
}

export interface InstansiCreationResponse {
  success: boolean;
  message: string;
  data?: {
    tenant: TenantData;
    desa: DesaData;
    user?: RegisteredUserData;
    subscription?: SubscriptionData | null;
  };
  errors?: Record<string, string[]>;
}

export interface BuyerInfo {
  // Data User Pemohon (Tahap 2: Data User)
  firstName: string; // Nama Depan (Wajib / Required, maks 100 char)
  lastName?: string; // Nama Belakang (Opsional / Nullable, maks 100 char)
  email: string; // Email Aktif (Wajib / Required, format valid, unik)
  whatsapp: string; // Nomor Kontak / WhatsApp Aktif (Wajib / Required, maks 50 char)
  password?: string; // Kata Sandi (Opsional, min 6 char)

  // Data User yang dikembalikan setelah sukses register dari API
  registeredUser?: RegisteredUserData;

  // Data Instansi Desa & Pengaturan Tenant Cloud (Tahap 3: Konfirmasi Desa)
  villageName: string; // Nama Desa (Wajib)
  villageCode?: string; // Kode Wilayah Kemendagri
  subdomain?: string; // Usulan Subdomain Tenant (Wajib, e.g. sukamaju)
  customDomain?: string; // Custom Domain Desa (Opsional, e.g. sukamaju.desa.id)
  district: string; // Kecamatan (Wajib)
  regency: string; // Kabupaten / Kota (Wajib)
  province: string; // Provinsi (Wajib)
  address?: string; // Alamat Kantor Desa (Opsional)

  // Data Penanggung Jawab & Pemesan
  headOfVillage?: string; // Nama Kepala Desa (Opsional)
  fullName?: string; // Nama Lengkap Pemesan / Operator SID (gabungan nama depan & belakang)

  // Hasil respon aktivasi tenant instansi dari POST /api/v1/instansi
  createdTenant?: InstansiCreationResponse['data'];
}

export type PaymentChannelType = 'va' | 'ewallet' | 'card' | 'cstore';

export interface PaymentMethodOption {
  id: string;
  name: string;
  type: PaymentChannelType;
  categoryLabel: string;
  logoText: string;
  badge?: string;
  description: string;
  color: string;
  iconBg: string;
}

export type PaymentStatus = 'pending' | 'settlement' | 'expire' | 'deny';

export interface MidtransOrderSession {
  orderId: string;
  selectedPackage: PackagePricingConfig;
  duration: BillingDuration;
  buyer: BuyerInfo;
  paymentMethod: PaymentMethodOption;
  amount: number;
  originalAmount?: number;
  discountAmount?: number;
  createdAt: string;
  expiresAt: string;
  status: PaymentStatus;
  // Placeholder untuk integrasi Midtrans Snap nantinya
  snapTokenPlaceholder?: string;
  snapRedirectUrlPlaceholder?: string;
  vaNumberDummy?: string;
  billKeyDummy?: string;
  paymentCodeDummy?: string;
}
