import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema, type RegisterInput } from '../schemas/auth';
import { useRegister, useAuth } from '../hooks/use-auth';

export function RegisterPage() {
  const [error, setError] = useState<string | null>(null);
  const [searchParams] = useSearchParams();
  const registerMutation = useRegister();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  const defaultRole = (searchParams.get('role') || 'client') as 'client' | 'barber';

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: defaultRole,
    },
  });

  const selectedRole = watch('role');

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = async (data: RegisterInput) => {
    try {
      setError(null);
      await registerMutation.mutateAsync(data);
      navigate('/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al registrar');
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
          <h2 className="text-xl font-bold text-white text-center">Crear Cuenta</h2>
          <p className="text-gray-400 text-sm text-center mt-2">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-gold hover:underline">
              Inicia Sesión
            </Link>
          </p>

          {error && (
            <div className="mt-4 p-3 bg-red-500/20 rounded-xl">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <label className="block text-gray-400 text-sm mb-2">Nombre Completo</label>
              <input
                type="text"
                placeholder="Juan Pérez"
                {...register('full_name')}
                className="w-full bg-background-primary border border-border rounded-xl px-4 py-3 text-white placeholder-gray-500"
              />
              {errors.full_name && (
                <p className="text-red-400 text-xs mt-1">{errors.full_name.message}</p>
              )}
            </div>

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
              <label className="block text-gray-400 text-sm mb-2">Teléfono</label>
              <input
                type="tel"
                placeholder="+57 300 123 4567"
                {...register('phone')}
                className="w-full bg-background-primary border border-border rounded-xl px-4 py-3 text-white placeholder-gray-500"
              />
              {errors.phone && (
                <p className="text-red-400 text-xs mt-1">{errors.phone.message}</p>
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

            <div>
              <label className="block text-gray-400 text-sm mb-2">Tipo de Cuenta</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setValue('role', 'client')}
                  className={`flex-1 py-3 rounded-xl border text-center font-medium transition-colors ${
                    selectedRole === 'client'
                      ? 'bg-gold text-black border-gold'
                      : 'text-white border-border hover:bg-background-hover'
                  }`}
                >
                  Cliente
                </button>
                <button
                  type="button"
                  onClick={() => setValue('role', 'barber')}
                  className={`flex-1 py-3 rounded-xl border text-center font-medium transition-colors ${
                    selectedRole === 'barber'
                      ? 'bg-gold text-black border-gold'
                      : 'text-white border-border hover:bg-background-hover'
                  }`}
                >
                  Barbero
                </button>
              </div>
              <input type="hidden" {...register('role')} />
            </div>

            <button
              type="submit"
              disabled={registerMutation.isPending}
              className="w-full bg-gold hover:bg-gold-dark disabled:bg-gray-600 text-black font-semibold py-4 rounded-2xl transition-colors"
            >
              {registerMutation.isPending ? 'Creando...' : 'Crear Cuenta'}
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