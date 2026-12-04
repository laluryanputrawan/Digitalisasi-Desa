import { PlanItem } from '../types/admin';
import { PackagePricingConfig, PackageFeature } from '../types/pricing';

// Kamus nama modul standar untuk sinkronisasi teks modul ke fitur kartu
const MODULE_NAMES: Record<string, string> = {
  resident_management: 'Manajemen Penduduk',
  family_management: 'Manajemen Keluarga (KK)',
  letter_management: 'Surat Menyurat Digital',
  asset_management: 'Manajemen Aset Desa',
  budget_management: 'Tata Kelola APBDes',
  demography_analytics: 'Statistik & Analisis Demografi'
};

/**
 * Membangun daftar fitur untuk kartu paket website publik berdasarkan modul & konfigurasi kuota Admin.
 */
export function buildPackageFeaturesFromPlan(plan: PlanItem): PackageFeature[] {
  const result: PackageFeature[] = [];

  // 1. Quota & Limits (Akun, Kuota Penduduk, Surat, Penyimpanan)
  const quotaFeatures = (plan.features || []).filter(f => f.type === 'quota');
  quotaFeatures.forEach(qf => {
    const val = qf.value;
    const isUnlimited = String(val).toLowerCase() === 'unlimited' || Number(val) >= 999999;
    const valText = isUnlimited 
      ? 'Tanpa Batas (Unlimited)' 
      : (typeof val === 'number' ? val.toLocaleString('id-ID') : String(val));
    const unitText = isUnlimited ? '' : ` ${qf.quotaUnit || ''}`.trim();
    
    result.push({
      text: `${qf.featureName}: ${valText}${unitText ? ' ' + unitText : ''}`.trim(),
      included: true,
      highlight: isUnlimited || Boolean(qf.isHighlight) || Number(val) >= 10000
    });
  });

  // 2. Modul Aplikasi SID (Manajemen Penduduk, Surat, Aset, dll)
  const includedModules = plan.modules || [];
  Object.entries(MODULE_NAMES).forEach(([modCode, modName]) => {
    const isIncluded = includedModules.includes(modCode);
    if (isIncluded) {
      result.push({
        text: `Modul ${modName}`,
        included: true,
        highlight: modCode === 'letter_management' || modCode === 'demography_analytics'
      });
    } else if (plan.code === 'basic' || plan.code === 'premium') {
      // Modul tidak tersedia ditampilkan coret / tanda silang sesuai desain website
      result.push({
        text: `${modName} (✕)`,
        included: false
      });
    }
  });

  // 3. Boolean Features (TTE, QR Code, Template Otomatis, Subdomain, dll)
  const booleanFeatures = (plan.features || []).filter(f => f.type === 'boolean');
  booleanFeatures.forEach(bf => {
    if (bf.value) {
      result.push({
        text: bf.featureName,
        included: true,
        highlight: Boolean(bf.isHighlight) || bf.featureCode.includes('signature') || bf.featureCode.includes('template')
      });
    } else if (plan.code === 'basic') {
      result.push({
        text: `${bf.featureName} (✕)`,
        included: false
      });
    }
  });

  return result;
}

/**
 * Mengonversi 1 PlanItem (Admin Model) menjadi PackagePricingConfig (Website Public Model).
 * Memastikan kebenaran harga 3 Bulan, 6 Bulan, 12 Bulan, diskon, dan status Enterprise.
 */
export function planToPackagePricingConfig(plan: PlanItem): PackagePricingConfig {
  const isCustomPrice = Boolean(
    plan.isCustomPrice || 
    (plan.code === 'enterprise' && (!plan.priceMonthly || plan.priceMonthly === 0))
  );

  // Jika paket konsultasi khusus (misal Paket Enterprise / Custom)
  if (isCustomPrice) {
    return {
      id: plan.code || plan.id,
      name: plan.name,
      tierTag: plan.tierTag || 'Kustom & Khusus',
      popular: Boolean(plan.isPopular),
      description: plan.description,
      pricing: {
        '12': null,
        '6': null,
        '3': null,
      },
      features: buildPackageFeaturesFromPlan(plan),
      ctaText: plan.customCtaText || 'Konsultasi Sekarang',
      ctaType: 'consultation',
    };
  }

  // Harga bulanan dan tahunan dasar
  const monthly = Number(plan.priceMonthly) || 0;
  const annual = Number(plan.priceAnnual) || (monthly * 12 * 0.8);
  const discount12 = Number(plan.discountPercent) || (monthly > 0 ? Math.round(((monthly * 12 - annual) / (monthly * 12)) * 100) : 20);

  // Pricing 12 Bulan
  const p12Original = plan.pricing?.['12']?.originalPrice ?? (monthly * 12);
  const p12Discount = plan.pricing?.['12']?.discountPrice ?? annual;

  // Pricing 6 Bulan
  const p6Original = plan.pricing?.['6']?.originalPrice ?? (monthly * 6);
  const p6Discount = plan.pricing?.['6']?.discountPrice ?? Math.round(p6Original * (1 - Math.max(0, discount12 - 4) / 100));

  // Pricing 3 Bulan
  const p3Original = plan.pricing?.['3']?.originalPrice ?? (monthly * 3);
  const p3Discount = plan.pricing?.['3']?.discountPrice ?? Math.round(p3Original * (1 - Math.max(0, discount12 - 8) / 100));

  return {
    id: plan.code || plan.id,
    name: plan.name,
    tierTag: plan.tierTag || (plan.isPopular ? 'Paling Populer' : 'Reguler'),
    popular: Boolean(plan.isPopular),
    description: plan.description,
    pricing: {
      '12': { originalPrice: p12Original, discountPrice: p12Discount },
      '6': { originalPrice: p6Original, discountPrice: p6Discount },
      '3': { originalPrice: p3Original, discountPrice: p3Discount },
    },
    features: buildPackageFeaturesFromPlan(plan),
    ctaText: plan.customCtaText || `Pilih ${plan.name}`,
    ctaType: 'register',
  };
}

/**
 * Mengonversi daftar PlanItem menjadi PackagePricingConfig[] yang siap ditampilkan di website publik.
 * Memfilter paket yang aktif (is_active = true) dan mengurutkan sesuai urutan (order).
 */
export function convertPlansToPackageConfigs(plans: PlanItem[]): PackagePricingConfig[] {
  return plans
    .filter(p => p.isActive !== false)
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
    .map(planToPackagePricingConfig);
}

