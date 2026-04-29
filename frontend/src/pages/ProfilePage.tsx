import { LogOut, Settings, User as UserIcon, MapPin, CreditCard, Bell, Users, Calendar, Tag, BarChart2, Scissors, ChevronRight, Loader2 } from 'lucide-react';
import { RoleSwitch } from '../components/shared/RoleSwitch';
import { BottomNav } from '../components/layout/BottomNav';
import { Button } from '../components/ui/Button';
import { useAuth, useLogout } from '../hooks/use-auth';
import { useNavigate } from 'react-router-dom';

export function ProfilePage() {
  const { user, token } = useAuth();
  const logoutMutation = useLogout();
  const navigate = useNavigate();

  const handleLogout = async () => {
    if (token) {
      await logoutMutation.mutateAsync(token);
      navigate('/login');
    }
  };

  if (!user) return null;

  const role = user.role as 'client' | 'barber';

  return (
    <div className="min-h-screen bg-background-primary pb-20">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background-primary/95 backdrop-blur-md border-b border-border px-4 py-4">
        <div className="flex justify-between items-center max-w-3xl mx-auto">
          <h1 className="text-xl font-bold text-white">Mi Perfil</h1>
          <RoleSwitch value={role} />
        </div>
      </div>

      <div className="p-4 max-w-3xl mx-auto mt-2">
        {role === 'client' ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col items-center py-6">
              <div className="relative group">
                <div className="w-24 h-24 rounded-full bg-background-card border-2 border-gold overflow-hidden mb-4 shadow-xl shadow-gold/10">
                  <img 
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.full_name}`} 
                    alt={user.full_name} 
                    className="w-full h-full object-cover" 
                  />
                </div>
                <div className="absolute bottom-4 right-0 w-6 h-6 bg-gold rounded-full border-2 border-background-primary flex items-center justify-center">
                  <div className="w-2 h-2 bg-black rounded-full animate-pulse"></div>
                </div>
              </div>
              <h2 className="text-2xl font-bold text-white">{user.full_name}</h2>
              <p className="text-gray-400 font-medium">{user.email}</p>
              <p className="text-gray-500 text-sm mt-1">{user.phone || 'Sin teléfono registrado'}</p>
            </div>

            <div className="mt-6 space-y-6">
              <div>
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-[0.2em] mb-4 px-2">Mi Cuenta</h3>
                <div className="bg-background-card rounded-3xl border border-border overflow-hidden shadow-lg">
                  <ProfileMenuItem icon={<UserIcon className="w-5 h-5" />} label="Información personal" />
                  <ProfileMenuItem icon={<MapPin className="w-5 h-5" />} label="Mis ubicaciones" />
                  <ProfileMenuItem icon={<CreditCard className="w-5 h-5" />} label="Métodos de pago" />
                  <ProfileMenuItem icon={<Bell className="w-5 h-5" />} label="Notificaciones" isLast />
                </div>
              </div>

              <div className="pt-4 space-y-4">
                <Button fullWidth variant="primary" size="lg" className="shadow-lg shadow-gold/20">
                  Convertirme en Barbero
                </Button>

                <button 
                  onClick={handleLogout}
                  disabled={logoutMutation.isPending}
                  className="w-full flex justify-center items-center gap-3 py-5 text-red-500 font-bold hover:bg-red-500/10 rounded-2xl transition-all active:scale-[0.98]"
                >
                  {logoutMutation.isPending ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <LogOut className="w-5 h-5" />
                  )}
                  <span>Cerrar Sesión</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Barber View */}
            <div className="flex flex-col items-center py-6">
              <div className="w-24 h-24 rounded-full bg-background-card border-2 border-gold overflow-hidden mb-4 p-2 shadow-xl shadow-gold/10">
                <div className="w-full h-full bg-gold/10 rounded-full flex items-center justify-center">
                  <Scissors className="w-10 h-10 text-gold" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-white">{user.full_name}</h2>
              <p className="text-gold font-medium">Barbero Verificado</p>
            </div>

            <div className="mt-4">
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-[0.2em] mb-4 px-2">Panel de Control</h3>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="col-span-2 bg-gradient-to-br from-gold/20 to-background-card border border-gold/30 rounded-3xl p-6 shadow-lg">
                  <p className="text-sm text-gold mb-1 font-bold">Ganancias del mes</p>
                  <p className="text-3xl font-black text-white">$0</p>
                </div>
                <div className="bg-background-card border border-border rounded-3xl p-5 shadow-sm">
                  <p className="text-xs text-gray-500 mb-1 font-bold uppercase tracking-wider">Citas hoy</p>
                  <p className="text-2xl font-bold text-white">0</p>
                </div>
                <div className="bg-background-card border border-border rounded-3xl p-5 shadow-sm">
                  <p className="text-xs text-gray-500 mb-1 font-bold uppercase tracking-wider">Rating</p>
                  <p className="text-2xl font-bold text-white">5.0</p>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-[0.2em] mb-4 px-2">Gestión</h3>
              <div className="bg-background-card rounded-3xl border border-border overflow-hidden shadow-lg">
                <ProfileMenuItem icon={<Calendar className="w-5 h-5" />} label="Mi Agenda" />
                <ProfileMenuItem icon={<Scissors className="w-5 h-5" />} label="Mis Servicios" />
                <ProfileMenuItem icon={<Users className="w-5 h-5" />} label="Mis Clientes" />
                <ProfileMenuItem icon={<Tag className="w-5 h-5" />} label="Promociones" />
                <ProfileMenuItem icon={<BarChart2 className="w-5 h-5" />} label="Estadísticas" isLast />
              </div>
            </div>

            <div className="mt-8 flex gap-4">
              <Button variant="secondary" className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl font-bold">
                <Settings className="w-5 h-5" /> Ajustes
              </Button>
              <Button 
                variant="danger" 
                className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl font-bold" 
                onClick={handleLogout}
                disabled={logoutMutation.isPending}
              >
                {logoutMutation.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <LogOut className="w-5 h-5" />
                )}
                <span>Salir</span>
              </Button>
            </div>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

interface ProfileMenuItemProps {
  icon: React.ReactNode;
  label: string;
  isLast?: boolean;
}

function ProfileMenuItem({ icon, label, isLast }: ProfileMenuItemProps) {
  return (
    <button className={cn(
      "w-full flex items-center justify-between p-5 hover:bg-background-hover transition-all active:bg-background-primary group",
      !isLast && "border-b border-border/50"
    )}>
      <div className="flex items-center gap-4">
        <div className="text-gray-500 group-hover:text-gold transition-colors">{icon}</div>
        <span className="text-white font-medium group-hover:translate-x-1 transition-transform">{label}</span>
      </div>
      <ChevronRight className="w-5 h-5 text-gray-700 group-hover:text-gold transition-colors" />
    </button>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}