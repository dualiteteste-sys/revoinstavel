import React from 'react';
import { useAuth } from '@/contexts/AuthProvider';
import { Navigate, useLocation } from 'react-router-dom';

const OnboardingGuard = ({ children }: { children: JSX.Element }) => {
  const { empresas, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="w-screen h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="w-16 h-16 border-4 border-blue-500 border-dashed rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!loading && empresas.length === 0 && !location.pathname.startsWith('/onboarding')) {
    return <Navigate to="/onboarding" replace />;
  }
  
  return children;
};

export default OnboardingGuard;
