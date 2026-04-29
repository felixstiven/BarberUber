import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { 
  User, 
  Mail, 
  Phone, 
  Lock, 
  Shield, 
  Scissors, 
  AlertCircle, 
  Loader2,
  ChevronLeft
} from 'lucide-react';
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
    <div className="min-h-screen bg-background-primary px-4 py-8 flex flex-col justify-center">
      <div className="max-w-md mx-auto w-full space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center text-gray-400 hover:text-gold transition-colors mb-4 group">
            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm font-medium">Volver</span>
          </Link>
          <h1 className="text-3xl font-bold text-white tracking-tight">Crea tu cuenta</h1>
          <p className="text-gray-400">Únete a la comunidad de BarberUber</p>
        </div>

        {/* Form */}
        <div className="bg-background-card rounded-3xl p-8 border border-border shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-gold/50 to-transparent"></div>

          <p className="text-gray-400 text-sm text-center">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-gold hover:text-gold-light font-medium transition-colors">
              Inicia sesión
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
              <label className="block text-gray-400 text-sm font-medium ml-1">Nombre Completo</label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-gold transition-colors" />
                <input
                  type="text"
                  placeholder="Juan Pérez"
                  {...register('full_name')}
                  className="w-full bg-background-primary border border-border group-focus-within:border-gold rounded-2xl pl-12 pr-4 py-4 text-white placeholder-gray-500 transition-all outline-none"
                />
              </div>
              {errors.full_name && (
                <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{errors.full_name.message}</p>
              )}
            </div>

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
              <label className="block text-gray-400 text-sm font-medium ml-1">Teléfono</label>
              <div className="relative group">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-gold transition-colors" />
                <input
                  type="tel"
                  placeholder="300 123 4567"
                  {...register('phone')}
                  className="w-full bg-background-primary border border-border group-focus-within:border-gold rounded-2xl pl-12 pr-4 py-4 text-white placeholder-gray-500 transition-all outline-none"
                />
              </div>
              {errors.phone && (
                <p className="text-red-400 text-xs mt-1 ml-1 font-medium">{errors.phone.message}</p>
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

            <div className="space-y-3">
              <label className="block text-gray-400 text-sm font-medium ml-1">Tipo de Cuenta</label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setValue('role', 'client')}
                  className={`flex-1 py-4 rounded-2xl border flex flex-col items-center gap-2 transition-all ${
                    selectedRole === 'client'
                      ? 'bg-gold border-gold text-black shadow-lg shadow-gold/10'
                      : 'bg-background-primary border-border text-gray-400 hover:border-gold/50'
                  }`}
                >
                  <Shield className={`w-5 h-5 ${selectedRole === 'client' ? 'text-black' : 'text-gray-500'}`} />
                  <span className="text-sm font-bold">Cliente</span>
                </button>
                <button
                  type="button"
                  onClick={() => setValue('role', 'barber')}
                  className={`flex-1 py-4 rounded-2xl border flex flex-col items-center gap-2 transition-all ${
                    selectedRole === 'barber'
                      ? 'bg-gold border-gold text-black shadow-lg shadow-gold/10'
                      : 'bg-background-primary border-border text-gray-400 hover:border-gold/50'
                  }`}
                >
                  <Scissors className={`w-5 h-5 ${selectedRole === 'barber' ? 'text-black' : 'text-gray-500'}`} />
                  <span className="text-sm font-bold">Barbero</span>
                </button>
              </div>
              <input type="hidden" {...register('role')} />
            </div>

            <button
              type="submit"
              disabled={registerMutation.isPending}
              className="w-full bg-gold hover:bg-gold-dark disabled:bg-gray-700 disabled:text-gray-400 text-black font-bold py-4 rounded-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg shadow-gold/20 mt-2"
            >
              {registerMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Creando cuenta...</span>
                </>
              ) : (
                'Crear Cuenta'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}