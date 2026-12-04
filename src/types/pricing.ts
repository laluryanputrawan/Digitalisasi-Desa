export type BillingDuration = '12' | '6' | '3';

export interface PackageFeature {
  text: string;
  included: boolean;
  highlight?: boolean;
}

export interface PackagePricingConfig {
  id: string;
  code?: string;
  name: string;
  tierTag: string;
  popular?: boolean;
  description: string;
  pricing: {
    [key in BillingDuration]?: {
      originalPrice?: number;
      discountPrice?: number;
    } | null;
  };
  features: PackageFeature[];
  ctaText: string;
  ctaType: 'register' | 'consultation';
}

