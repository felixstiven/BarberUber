import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Mail, Lock, Loader2 } from 'lucide-react';
import { loginSchema, type LoginInput } from '../schemas/auth';
import { useLogin, useAuth } from '../hooks/use-auth';

export function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const login = useLogin();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    try {
      setError(null);
      await login.mutateAsync(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión');
    }
  };

  return (
    <div className="min-h-screen bg-background-primary px-4 py-8 flex flex-col justify-center">
      <div className="max-w-md mx-auto w-full space-y-6">
        {/* Logo */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 bg-gold/10 rounded-2xl mb-2">
            <span className="text-3xl font-bold text-gold">BU</span>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">BarberUber</h1>
          <p className="text-gray-400">Tu barbero, a un click de distancia</p>
        </div>

        {/* Form */}
        <div className="bg-background-card rounded-3xl p-8 border border-border shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-gold/50 to-transparent"></div>
          
          <h2 className="text-2xl font-bold text-white text-center">Bienvenido</h2>
          <p className="text-gray-400 text-sm text-center mt-2">
            ¿No tienes cuenta?{' '}
            <Link to="/register" className="text-gold hover:text-gold-light font-medium transition-colors">
              Regístrate aquí
            </Link>
          </p>

          {error && (
            <div className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <p className="text-red-400 text-sm font-medium">{error}</p>
            </div>
          )}

          <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-2">
              <label className="block text-gray-400 text-sm font-medium ml-1">Email</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-gold transition-colors" />
                <input
                  type="email"
                  placeholder="tu@email.com"
                  {...register('email')}
                  className="w-full bg-background-primary border border-border group-focus-within:border-gold rounded-2xl pl-12 pr-4 py-4 text-white placeholder-gray-500 transition-all outline-none"
                />
              </div>
              {errors.email && (
                <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-gray-400 text-sm font-medium ml-1">Contraseña</label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-gold transition-colors" />
                <input
                  type="password"
                  placeholder="••••••••"
                  {...register('password')}
                  className="w-full bg-background-primary border border-border group-focus-within:border-gold rounded-2xl pl-12 pr-4 py-4 text-white placeholder-gray-500 transition-all outline-none"
                />
              </div>
              {errors.password && (
                <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={login.isPending}
              className="w-full bg-gold hover:bg-gold-dark disabled:bg-gray-700 disabled:text-gray-400 text-black font-bold py-4 rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg shadow-gold/20"
            >
              {login.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Ingresando...</span>
                </>
              ) : (
                'Iniciar Sesión'
              )}
            </button>
          </form>
        </div>

        {/* Back to Home */}
        <Link to="/" className="flex items-center justify-center gap-2 text-gray-400 hover:text-gold transition-colors font-medium">
          ← Volver al inicio
        </Link>
      </div>
    </div>
  );
}