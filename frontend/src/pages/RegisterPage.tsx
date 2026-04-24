import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema, type RegisterInput } from '../schemas/auth';
import { useRegister, useAuth } from '../hooks/use-auth';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';

export function RegisterPage() {
  const [error, setError] = useState<string | null>(null);
  const [searchParams] = useSearchParams();
  const registerMutation = useRegister();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  const defaultRole = searchParams.get('role') || 'client';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: defaultRole as 'client' | 'barber',
    },
  });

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
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">Crear Cuenta</h2>
          <p className="mt-2 text-sm text-gray-600">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
              Inicia Sesión
            </Link>
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          {error && (
            <div className="rounded-md bg-red-50 p-4">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            <Input
              label="Nombre Completo"
              type="text"
              placeholder="Juan Pérez"
              error={errors.full_name?.message}
              {...register('full_name')}
            />
            <Input
              label="Email"
              type="email"
              placeholder="tu@email.com"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Teléfono"
              type="tel"
              placeholder="+57 300 123 4567"
              error={errors.phone?.message}
              {...register('phone')}
            />
            <Input
              label="Contraseña"
              type="password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password')}
            />
            <Select
              label="Tipo de Cuenta"
              options={[
                { value: 'client', label: 'Cliente' },
                { value: 'barber', label: 'Barbero' },
              ]}
              error={errors.role?.message}
              {...register('role')}
            />
          </div>

          <Button type="submit" className="w-full" isLoading={registerMutation.isPending}>
            Crear Cuenta
          </Button>
        </form>
      </div>
    </div>
  );
}