import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader } from './Loader';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading, isConfigured } = useAuth();

  if (loading) {
    return <Loader variant="page" label="Checking session..." />;
  }

  // If Supabase env vars aren't configured yet, redirect to /login where setup instructions are shown
  if (!isConfigured || !user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
