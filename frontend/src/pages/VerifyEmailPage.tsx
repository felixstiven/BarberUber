import { useEffect, useState, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, XCircle, Mail, ChevronRight } from 'lucide-react';
import { apiClient } from '../lib/api';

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
      if (!token) {
        setStatus('error');
        setErrorMessage('Token de verificación no encontrado.');
        return;
      }

      try {
        await apiClient(`/auth/verify-email/${token}`);
        setStatus('success');
      } catch (error) {
        setStatus('error');
        setErrorMessage(error instanceof Error ? error.message : 'Error al verificar email');
      }
    };

    verifyEmail();
  }, [token]);

  return (
    <div className="min-h-screen bg-background-primary flex items-center justify-center p-6">
      <div className="max-w-md w-full">
        <div className="bg-background-card rounded-3xl p-8 border border-border shadow-2xl relative overflow-hidden text-center">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-gold/50 to-transparent"></div>

          {status === 'loading' && (
            <div className="space-y-6 py-8 animate-in fade-in duration-500">
              <div className="relative mx-auto w-20 h-20">
                <div className="absolute inset-0 border-4 border-gold/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-gold border-t-transparent rounded-full animate-spin"></div>
                <Mail className="absolute inset-0 m-auto w-8 h-8 text-gold" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">Verificando Email</h2>
                <p className="text-gray-400">Estamos validando tu dirección de correo electrónico...</p>
              </div>
            </div>
          )}

          {status === 'success' && (
            <div className="space-y-6 py-8 animate-in zoom-in duration-500">
              <div className="mx-auto w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-500" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">¡Todo listo!</h2>
                <p className="text-gray-400">Tu email ha sido verificado con éxito. Ya puedes disfrutar de BarberUber.</p>
              </div>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 w-full bg-gold hover:bg-gold-dark text-black font-bold py-4 rounded-2xl transition-all shadow-lg shadow-gold/20"
              >
                Ir al Inicio de Sesión <ChevronRight className="w-5 h-5" />
              </Link>
            </div>
          )}

          {status === 'error' && (
            <div className="space-y-6 py-8 animate-in slide-in-from-top-4 duration-500">
              <div className="mx-auto w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center">
                <XCircle className="w-10 h-10 text-red-500" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">Verificación fallida</h2>
                <p className="text-red-400 font-medium text-sm bg-red-500/5 p-3 rounded-xl border border-red-500/10">{errorMessage}</p>
                <p className="text-gray-500 text-sm mt-4">El enlace puede haber expirado o ser inválido.</p>
              </div>
              <div className="flex flex-col gap-3">
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center w-full bg-background-primary border border-border text-white hover:border-gold/50 font-bold py-4 rounded-2xl transition-all"
                >
                  Volver al Login
                </Link>
                <Link to="/" className="text-gold text-sm font-bold hover:underline">
                  Contactar soporte
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}