import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/landing/Header';
import Hero from '../../components/landing/Hero';
import Features from '../../components/landing/Features';
import Pricing from '../../components/landing/Pricing';
import FAQ from '../../components/landing/FAQ';
import Footer from '../../components/landing/Footer';
import { OnboardingIntent } from '@/types/onboarding';
import SignUpModal from '@/components/auth/SignUpModal';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [signUpModalOpen, setSignUpModalOpen] = useState(false);
  const [onboardingIntent, setOnboardingIntent] = useState<OnboardingIntent | null>(null);

  const handleSignUpClick = (intent: OnboardingIntent) => {
    // Store intent in session storage to be picked up after email confirmation
    sessionStorage.setItem('onboardingIntent', JSON.stringify(intent));
    setOnboardingIntent(intent);
    setSignUpModalOpen(true);
  };

  return (
    <div className="bg-white">
      <Header onLoginClick={() => navigate('/auth/login')} />
      <main>
        <Hero />
        <Pricing onSignUpClick={handleSignUpClick} />
        <Features />
        <FAQ />
      </main>
      <Footer />
      <SignUpModal
        isOpen={signUpModalOpen}
        onClose={() => setSignUpModalOpen(false)}
        intent={onboardingIntent}
      />
    </div>
  );
};

export default LandingPage;
