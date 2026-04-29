import { useState } from 'react';
import { RoleSwitch } from '../components/shared/RoleSwitch';
import { StatusBadge } from '../components/ui/StatusBadge';
import { BottomNav } from '../components/layout/BottomNav';
import { Button } from '../components/ui/Button';
import { useAuth } from '../hooks/use-auth';
import { 
  useAppointments, 
  useAcceptAppointment, 
  useRejectAppointment, 
  useCompleteAppointment, 
  useCancelAppointment 
} from '../hooks/use-barber';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Loader2, Scissors, Calendar as CalendarIcon, User, AlertCircle, RefreshCw } from 'lucide-react';

export function AppointmentsPage() {
  const { user } = useAuth();
  const role = user?.role as 'client' | 'barber';
  const [activeTab, setActiveTab] = useState<'pending' | 'active' | 'history'>('pending');

  const { data, isLoading, error, refetch } = useAppointments({
    status: activeTab === 'pending' ? 'pending' : activeTab === 'active' ? 'accepted' : 'completed',
    limit: 50
  });

  const acceptMutation = useAcceptAppointment();
  const rejectMutation = useRejectAppointment();
  const completeMutation = useCompleteAppointment();
  const cancelMutation = useCancelAppointment();

  const appointments = data?.items || [];

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background-primary pb-20">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background-primary/95 backdrop-blur-md border-b border-border">
        <div className="px-4 py-4 max-w-3xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-black text-white tracking-tight">
            {role === 'client' ? 'Mis Reservas' : 'Mis Citas'}
          </h1>
          <RoleSwitch value={role} />
        </div>
        
        <div className="flex gap-6 max-w-3xl mx-auto px-4 overflow-x-auto hide-scrollbar">
          <TabButton 
            active={activeTab === 'pending'} 
            onClick={() => setActiveTab('pending')}
            label="Pendientes"
          />
          <TabButton 
            active={activeTab === 'active'} 
            onClick={() => setActiveTab('active')}
            label="En curso"
          />
          <TabButton 
            active={activeTab === 'history'} 
            onClick={() => setActiveTab('history')}
            label="Historial"
          />
        </div>
      </div>

      <div className="p-4 max-w-3xl mx-auto mt-4">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-10 h-10 text-gold animate-spin" />
            <p className="text-gray-500 font-medium">Cargando citas...</p>
          </div>
        ) : error ? (
          <div className="bg-red-500/10 border border-red-500/20 rounded-3xl p-8 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-white font-bold mb-2">Error al cargar</h3>
            <Button onClick={() => refetch()} variant="secondary" size="sm" className="mt-2">
              <RefreshCw className="w-4 h-4 mr-2" /> Reintentar
            </Button>
          </div>
        ) : appointments.length === 0 ? (
          <div className="bg-background-card border border-border rounded-3xl p-12 text-center">
            <div className="w-20 h-20 bg-background-primary rounded-full flex items-center justify-center mx-auto mb-6">
              <CalendarIcon className="w-10 h-10 text-gray-700" />
            </div>
            <h3 className="text-white font-bold text-xl mb-2">Sin citas</h3>
            <p className="text-gray-400 max-w-xs mx-auto">No tienes citas en esta categoría por ahora.</p>
          </div>
        ) : (
          <div className="space-y-4 animate-in fade-in duration-500">
            {appointments.map(apt => (
              <AppointmentItem 
                key={apt.id} 
                apt={apt} 
                role={role} 
                onAccept={() => acceptMutation.mutate(apt.id)}
                onReject={() => rejectMutation.mutate(apt.id)}
                onComplete={() => completeMutation.mutate(apt.id)}
                onCancel={() => cancelMutation.mutate(apt.id)}
                isPendingAction={
                  acceptMutation.isPending || 
                  rejectMutation.isPending || 
                  completeMutation.isPending || 
                  cancelMutation.isPending
                }
              />
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

function TabButton({ active, onClick, label }: { active: boolean, onClick: () => void, label: string }) {
  return (
    <button 
      className={`pb-3 text-sm font-bold transition-all border-b-2 px-1 whitespace-nowrap ${
        active 
          ? 'text-gold border-gold' 
          : 'text-gray-500 border-transparent hover:text-gray-300'
      }`}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

function AppointmentItem({ apt, role, onAccept, onReject, onComplete, onCancel, isPendingAction }: any) {
  const date = new Date(apt.scheduled_at);
  const formattedDate = format(date, "EEEE d 'de' MMMM", { locale: es });
  const formattedTime = format(date, "HH:mm");
  
  const servicesLabel = apt.services.map((s: any) => s.name).join(', ');

  return (
    <div className="bg-background-card rounded-3xl p-6 border border-border shadow-xl hover:border-gold/30 transition-all group">
      <div className="flex justify-between items-start mb-5">
        <StatusBadge status={apt.status} />
        <div className="text-right">
          <p className="text-white font-bold">{formattedTime}</p>
          <p className="text-xs text-gray-500 font-medium capitalize">{formattedDate}</p>
        </div>
      </div>
      
      <div className="flex items-center gap-4 mb-6">
        <div className="w-14 h-14 rounded-2xl bg-background-primary border border-border flex items-center justify-center overflow-hidden">
          {role === 'client' ? (
            apt.barber_profile?.primary_photo ? (
              <img src={apt.barber_profile.primary_photo} className="w-full h-full object-cover" />
            ) : (
              <Scissors className="w-6 h-6 text-gold/40" />
            )
          ) : (
            <User className="w-6 h-6 text-gold/40" />
          )}
        </div>
        <div>
          <h4 className="text-white font-bold text-lg group-hover:text-gold transition-colors">
            {role === 'client' ? apt.barber_profile?.name : 'Cliente'}
          </h4>
          <p className="text-sm text-gray-500 font-medium line-clamp-1">{servicesLabel}</p>
          <p className="text-gold text-xs font-black mt-1">$ {Number(apt.total_price).toLocaleString()}</p>
        </div>
      </div>

      <div className="flex gap-3">
        {role === 'barber' && apt.status === 'pending' && (
          <>
            <Button 
              variant="secondary" 
              size="sm" 
              className="flex-1 rounded-xl font-bold border-red-500/20 text-red-400 hover:bg-red-500/10"
              onClick={onReject}
              disabled={isPendingAction}
            >
              Rechazar
            </Button>
            <Button 
              variant="primary" 
              size="sm" 
              className="flex-1 rounded-xl font-bold shadow-lg shadow-gold/10"
              onClick={onAccept}
              disabled={isPendingAction}
            >
              Aceptar
            </Button>
          </>
        )}
        {role === 'barber' && apt.status === 'accepted' && (
          <Button 
            variant="primary" 
            size="sm" 
            fullWidth 
            className="rounded-xl font-bold"
            onClick={onComplete}
            disabled={isPendingAction}
          >
            Finalizar Servicio
          </Button>
        )}
        {role === 'client' && (apt.status === 'pending' || apt.status === 'accepted') && (
          <Button 
            variant="secondary" 
            size="sm" 
            fullWidth 
            className="rounded-xl font-bold border-red-500/20 text-red-400 hover:bg-red-500/10"
            onClick={onCancel}
            disabled={isPendingAction}
          >
            Cancelar Reserva
          </Button>
        )}
      </div>
    </div>
  );
}