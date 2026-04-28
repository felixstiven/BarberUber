import { useState } from 'react';
import { LogOut, Settings, User as UserIcon, MapPin, CreditCard, Bell, Users, Calendar, Tag, BarChart2 } from 'lucide-react';
import { RoleSwitch } from '../components/shared/RoleSwitch';
import { BottomNav } from '../components/layout/BottomNav';
import { Button } from '../components/ui/Button';

// Mock data
const ownerStats = {
  earnings: '$1.250.000',
  completedAppointments: 156,
  activeBarbers: 45
};

export function ProfilePage() {
  const [role, setRole] = useState<'cliente' | 'dueño'>('cliente');

  const handleLogout = () => {
    alert('Saliendo...');
  };

  return (
    <div className="min-h-screen bg-background-primary pb-20">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background-primary/95 backdrop-blur-md border-b border-border px-4 py-4">
        <div className="flex justify-between items-center max-w-3xl mx-auto">
          <h1 className="text-xl font-bold text-white">Mi Perfil</h1>
          <RoleSwitch value={role} onChange={setRole} />
        </div>
      </div>

      <div className="p-4 max-w-3xl mx-auto mt-2">
        {role === 'cliente' ? (
          <div className="animate-in fade-in">
            <div className="flex flex-col items-center py-6">
              <div className="w-24 h-24 rounded-full bg-background-card border-2 border-gold overflow-hidden mb-4">
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Juan" alt="Juan" className="w-full h-full" />
              </div>
              <h2 className="text-2xl font-bold text-white">Juan Pérez</h2>
              <p className="text-gray-400">juan@email.com</p>
              <p className="text-gray-400 mt-1">+57 300 123 4567</p>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">MI CUENTA</h3>
              <div className="bg-background-card rounded-2xl border border-border overflow-hidden">
                <button className="w-full flex items-center justify-between p-4 border-b border-border hover:bg-background-hover transition-colors">
                  <div className="flex items-center gap-3 text-white">
                    <UserIcon className="w-5 h-5 text-gray-400" /> Información de cuenta
                  </div>
                  <ChevronRightIcon />
                </button>
                <button className="w-full flex items-center justify-between p-4 border-b border-border hover:bg-background-hover transition-colors">
                  <div className="flex items-center gap-3 text-white">
                    <MapPin className="w-5 h-5 text-gray-400" /> Mi ubicación
                  </div>
                  <ChevronRightIcon />
                </button>
                <button className="w-full flex items-center justify-between p-4 border-b border-border hover:bg-background-hover transition-colors">
                  <div className="flex items-center gap-3 text-white">
                    <CreditCard className="w-5 h-5 text-gray-400" /> Métodos de pago
                  </div>
                  <ChevronRightIcon />
                </button>
                <button className="w-full flex items-center justify-between p-4 hover:bg-background-hover transition-colors">
                  <div className="flex items-center gap-3 text-white">
                    <Bell className="w-5 h-5 text-gray-400" /> Notificaciones
                  </div>
                  <ChevronRightIcon />
                </button>
              </div>
            </div>

            <div className="mt-8">
              <Button fullWidth variant="primary" className="mb-6">
                Quiero ser Barbero
              </Button>

              <button 
                onClick={handleLogout}
                className="w-full flex justify-center items-center gap-2 py-4 text-red-500 font-medium hover:bg-red-500/10 rounded-xl transition-colors"
              >
                <LogOut className="w-5 h-5" /> Cerrar Sesión
              </button>
            </div>
          </div>
        ) : (
          <div className="animate-in fade-in">
            <div className="flex flex-col items-center py-6">
              <div className="w-24 h-24 rounded-full bg-background-card border-2 border-gold overflow-hidden mb-4 p-2">
                <div className="w-full h-full bg-gold/20 rounded-full flex items-center justify-center">
                  <Shield className="w-10 h-10 text-gold" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-white">Admin BarberUber</h2>
              <p className="text-gray-400">admin@barberuber.com</p>
            </div>

            <div className="mt-4">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">ESTADÍSTICAS</h3>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="col-span-2 bg-gradient-to-br from-gold/20 to-background-card border border-gold/30 rounded-2xl p-5">
                  <p className="text-sm text-gold mb-1 font-medium">Ganancias totales</p>
                  <p className="text-3xl font-bold text-white">{ownerStats.earnings}</p>
                </div>
                <div className="bg-background-card border border-border rounded-2xl p-4">
                  <p className="text-sm text-gray-400 mb-1">Citas completadas</p>
                  <p className="text-2xl font-bold text-white">{ownerStats.completedAppointments}</p>
                </div>
                <div className="bg-background-card border border-border rounded-2xl p-4">
                  <p className="text-sm text-gray-400 mb-1">Barberos activos</p>
                  <p className="text-2xl font-bold text-white">{ownerStats.activeBarbers}</p>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">MENÚ</h3>
              <div className="bg-background-card rounded-2xl border border-border overflow-hidden">
                <button className="w-full flex items-center justify-between p-4 border-b border-border hover:bg-background-hover transition-colors">
                  <div className="flex items-center gap-3 text-white">
                    <Scissors className="w-5 h-5 text-gray-400" /> Gestionar barberos
                  </div>
                  <ChevronRightIcon />
                </button>
                <button className="w-full flex items-center justify-between p-4 border-b border-border hover:bg-background-hover transition-colors">
                  <div className="flex items-center gap-3 text-white">
                    <Users className="w-5 h-5 text-gray-400" /> Todos los usuarios
                  </div>
                  <ChevronRightIcon />
                </button>
                <button className="w-full flex items-center justify-between p-4 border-b border-border hover:bg-background-hover transition-colors">
                  <div className="flex items-center gap-3 text-white">
                    <Calendar className="w-5 h-5 text-gray-400" /> Citas
                  </div>
                  <ChevronRightIcon />
                </button>
                <button className="w-full flex items-center justify-between p-4 border-b border-border hover:bg-background-hover transition-colors">
                  <div className="flex items-center gap-3 text-white">
                    <Tag className="w-5 h-5 text-gray-400" /> Promociones
                  </div>
                  <ChevronRightIcon />
                </button>
                <button className="w-full flex items-center justify-between p-4 hover:bg-background-hover transition-colors">
                  <div className="flex items-center gap-3 text-white">
                    <BarChart2 className="w-5 h-5 text-gray-400" /> Reportes
                  </div>
                  <ChevronRightIcon />
                </button>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <Button variant="secondary" className="flex-1 flex items-center justify-center gap-2">
                <Settings className="w-4 h-4" /> Ajustes
              </Button>
              <Button variant="danger" className="flex-1 flex items-center justify-center gap-2" onClick={handleLogout}>
                <LogOut className="w-4 h-4" /> Salir
              </Button>
            </div>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

function ChevronRightIcon() {
  return (
    <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
  );
}

// Minimal missing icons
function Shield(props: any) {
  return <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>;
}

function Scissors(props: any) {
  return <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243 4.243 3 3 0 004.243-4.243zm0-5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243z" /></svg>;
}