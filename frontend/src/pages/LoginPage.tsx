import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginInput } from '../schemas/auth';
import { useLogin, useAuth } from '../hooks/use-auth';

export function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const login = useLogin();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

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
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión');
    }
  };

  return (
    <div className="min-h-screen bg-background-primary px-4 py-8">
      <div className="max-w-md mx-auto space-y-6">
        {/* Logo */}
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gold">BarberUber</h1>
        </div>

        {/* Form */}
        <div className="bg-background-card rounded-2xl p-6 border border-border">
          <h2 className="text-xl font-bold text-white text-center">Iniciar Sesión</h2>
          <p className="text-gray-400 text-sm text-center mt-2">
            ¿No tienes cuenta?{' '}
            <Link to="/register" className="text-gold hover:underline">
              Regístrate
            </Link>
          </p>

          {error && (
            <div className="mt-4 p-3 bg-red-500/20 rounded-xl">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <label className="block text-gray-400 text-sm mb-2">Email</label>
              <input
                type="email"
                placeholder="tu@email.com"
                {...register('email')}
                className="w-full bg-background-primary border border-border rounded-xl px-4 py-3 text-white placeholder-gray-500"
              />
              {errors.email && (
                <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-gray-400 text-sm mb-2">Contraseña</label>
              <input
                type="password"
                placeholder="••••••••"
                {...register('password')}
                className="w-full bg-background-primary border border-border rounded-xl px-4 py-3 text-white placeholder-gray-500"
              />
              {errors.password && (
                <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={login.isPending}
              className="w-full bg-gold hover:bg-gold-dark disabled:bg-gray-600 text-black font-semibold py-4 rounded-2xl transition-colors"
            >
              {login.isPending ? 'Ingresando...' : 'Iniciar Sesión'}
            </button>
          </form>
        </div>

        {/* Back to Home */}
        <Link to="/" className="block text-center text-gray-400 hover:text-gold">
          ← Volver al inicio
        </Link>
      </div>
    </div>
  );
}