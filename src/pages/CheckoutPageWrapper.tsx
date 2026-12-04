import React from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckoutPage } from '../components/checkout/CheckoutPage';
import { PackagePricingConfig, BillingDuration } from '../types/pricing';
import { defaultPackagesConfig } from '../data/mockData';

export const CheckoutPageWrapper: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  // Try to read state from navigation or query params, fallback to default package
  const state = location.state as { 
    selectedPackage?: PackagePricingConfig; 
    selectedDuration?: BillingDuration; 
  } | null;

  const pkgId = searchParams.get('pkg');
  const durParam = searchParams.get('dur') as BillingDuration | null;

  let initialPackage: PackagePricingConfig = defaultPackagesConfig[1]; // default Paket Premium
  if (state?.selectedPackage) {
    initialPackage = state.selectedPackage;
  } else if (pkgId) {
    const found = defaultPackagesConfig.find(p => p.id === pkgId);
    if (found) initialPackage = found;
  }

  const initialDuration: BillingDuration = 
    state?.selectedDuration || 
    (durParam === '3' || durParam === '6' || durParam === '12' ? durParam : '12');

  const handleBackToHome = () => {
    navigate('/#paket');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <CheckoutPage
      initialPackage={initialPackage}
      initialDuration={initialDuration}
      onBackToHome={handleBackToHome}
    />
  );
};

