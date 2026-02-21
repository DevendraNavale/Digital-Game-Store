import React, { useState } from 'react';
import { StoreProvider, useStore } from './lib/store';
import { OnboardingPage } from './components/OnboardingPage';
import { StoreDashboard } from './components/StoreDashboard';
import { CartCheckout } from './components/CartCheckout';
import { Toaster } from './components/ui/sonner';

type Page = 'onboarding' | 'store' | 'cart';

const AppContent: React.FC = () => {
  const { user } = useStore();
  const [currentPage, setCurrentPage] = useState<Page>(user ? 'store' : 'onboarding');

  const handleOnboardingComplete = () => {
    setCurrentPage('store');
  };

  const handleNavigateToCart = () => {
    setCurrentPage('cart');
  };

  const handleBackToStore = () => {
    setCurrentPage('store');
  };

  if (currentPage === 'onboarding') {
    return <OnboardingPage onComplete={handleOnboardingComplete} />;
  }

  if (currentPage === 'cart') {
    return <CartCheckout onBack={handleBackToStore} />;
  }

  return <StoreDashboard onNavigateToCart={handleNavigateToCart} />;
};

export default function App() {
  return (
    <StoreProvider>
      <AppContent />
      <Toaster position="top-right" richColors />
    </StoreProvider>
  );
}
