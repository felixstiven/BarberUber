import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/query-client';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';
import { BarberPublicPage } from './pages/BarberPublicPage';
import { BarberManagePage } from './pages/BarberManagePage';
import { BookingPage } from './pages/BookingPage';
import { AppointmentsPage } from './pages/AppointmentsPage';
import { ProfilePage } from './pages/ProfilePage';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/use-auth';
import { BarberListPage } from './pages/BarberListPage';

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-background-primary flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold"></div>
    </div>
  );
}

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <>
      <Routes>
        {/* Rutas públicas - accesibles sin auth */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
        <Route path="/barbers/:id" element={<BarberPublicPage />} />
        <Route path="/barbers" element={<BarberListPage />} />
        <Route path="/search" element={<BarberListPage />} />
        <Route path="/booking/:id" element={<BookingPage />} />
        
        {/* Rutas privadas - requieren auth */}
        <Route path="/appointments" element={<AppointmentsPage />} />
        <Route path="/barber-profile" element={isAuthenticated ? <BarberManagePage /> : <Navigate to="/login" state={{ from: location }} replace />} />
        <Route path="/profile" element={isAuthenticated ? <ProfilePage /> : <Navigate to="/login" state={{ from: location }} replace />} />
        
        {/* Redirección por defecto */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}