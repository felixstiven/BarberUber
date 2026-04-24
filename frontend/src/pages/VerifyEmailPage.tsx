import { useEffect, useState, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';

type VerifyStatus = 'loading' | 'success' | 'error';

export function VerifyEmailPage() {
  const [status, setStatus] = useState<VerifyStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const { token } = useParams<{ token: string }>();
  const verified = useRef(false);

  useEffect(() => {
    if (verified.current) return;
    verified.current = true;

    const verifyEmail = async () => {
      console.log('[VerifyEmail] Token from params:', token);

      if (!token) {
        setStatus('error');
        setErrorMessage('Token no proporcionado');
        return;
      }

      try {
        const response = await fetch('/api/auth/verify-email/' + token, {
          method: 'GET',
        });
        
        console.log('[VerifyEmail] Response status:', response.status);
        const data = await response.json();
        console.log('[VerifyEmail] Response data:', data);
        
        if (!response.ok || response.status !== 200) {
          setStatus('error');
          setErrorMessage(data.detail || 'Error al verificar email');
          return;
        }
        
        setStatus('success');
      } catch (error) {
        console.log('[VerifyEmail] Catch error:', error);
        setStatus('error');
        setErrorMessage(error instanceof Error ? error.message : 'Error al verificar email');
      }
    };

    verifyEmail();
  }, [token]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 text-center">
          <div className="animate-pulse">
            <div className="h-8 w-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-4 text-gray-600">Verificando tu email...</p>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 text-center">
          <div className="mx-auto h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
            <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="mt-6 text-2xl font-bold text-gray-900">Error al verificar email</h2>
          <p className="text-sm text-gray-600">{errorMessage}</p>
          <Link
            to="/login"
            className="mt-4 inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
          >
            Volver al inicio de sesión
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 text-center">
        <div className="mx-auto h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
          <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="mt-6 text-2xl font-bold text-gray-900">¡Email verificado!</h2>
        <p className="text-sm text-gray-600">
          Tu cuenta ha sido verificada exitosamente. Ahora puedes iniciar sesión.
        </p>
        <Link
          to="/login"
          className="mt-4 inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
        >
          Iniciar sesión
        </Link>
      </div>
    </div>
  );
}