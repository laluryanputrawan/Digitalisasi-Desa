import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Hero } from '../components/Hero';
import { Stats } from '../components/Stats';
import { About } from '../components/About';
import { Features } from '../components/Features';
import { Advantages } from '../components/Advantages';
import { Workflow } from '../components/Workflow';
import { Pricing } from '../components/Pricing';
import { PackagePricingConfig, BillingDuration } from '../types/pricing';
import { CTA } from '../components/CTA';
import { Footer } from '../components/Footer';
import { LoginModal } from '../components/LoginModal';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const handleOpenLogin = () => {
    setIsLoginModalOpen(true);
  };

  const handleCloseLogin = () => {
    setIsLoginModalOpen(false);
  };

  const handleSelectPackage = (pkg: PackagePricingConfig, duration: BillingDuration) => {
    navigate('/checkout', { state: { selectedPackage: pkg, selectedDuration: duration } });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-bgMint flex flex-col font-sans selection:bg-lime selection:text-forest">
      {/* Sticky Modern Navbar */}
      <Navbar 
        onOpenLogin={handleOpenLogin} 
      />

      {/* Main Landing Page Content */}
      <main className="flex-grow">
        {/* 1. Hero Section */}
        <Hero onOpenLogin={handleOpenLogin} />

        {/* 2. Platform dalam Angka */}
        <Stats />

        {/* 3. Tentang Sistem */}
        <About />

        {/* 4. Fitur Unggulan */}
        <Features />

        {/* 5. Keunggulan */}
        <Advantages />

        {/* 6. Alur Sistem */}
        <Workflow />

        {/* 7. Paket Berlangganan (SaaS Multi-Tenant Pricing) */}
        <Pricing onSelectPackage={handleSelectPackage} />

        {/* 8. Call To Action */}
        <CTA onOpenLogin={handleOpenLogin} />
      </main>

      {/* 9. Footer */}
      <Footer />

      {/* Access Portal / Login Gateway Modal */}
      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={handleCloseLogin} 
      />
    </div>
  );
};

