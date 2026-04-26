import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout';
import { Button } from '../components/ui/Button';
import { useAppointments, useAcceptAppointment, useRejectAppointment, useCompleteAppointment, useCancelAppointment } from '../hooks/use-barber';
import { useAuth } from '../hooks/use-auth';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  accepted: 'bg-blue-100 text-blue-800',
  rejected: 'bg-red-100 text-red-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-gray-100 text-gray-800',
};

export function AppointmentsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, isLoading, error } = useAppointments();
  const acceptMutation = useAcceptAppointment();
  const rejectMutation = useRejectAppointment();
  const completeMutation = useCompleteAppointment();
  const cancelMutation = useCancelAppointment();
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'accepted' | 'completed'>('all');
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const formatDateTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('es-CO', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: timezone,
    });
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  const filteredAppointments = data?.items.filter(app => {
    if (activeTab === 'all') return true;
    if (activeTab === 'pending') return app.status === 'pending';
    if (activeTab === 'accepted') return app.status === 'accepted';
    if (activeTab === 'completed') return app.status === 'completed';
    return true;
  }) || [];

  const handleAccept = async (id: string) => {
    try {
      await acceptMutation.mutateAsync(id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleReject = async (id: string) => {
    try {
      await rejectMutation.mutateAsync(id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleComplete = async (id: string) => {
    try {
      await completeMutation.mutateAsync(id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancel = async (id: string) => {
    if (!confirm('¿Estás seguro de cancelar esta cita?')) return;
    try {
      await cancelMutation.mutateAsync(id);
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <div className="text-center py-12">
          <p className="text-red-600">Error al cargar las citas</p>
        </div>
      </MainLayout>
    );
  }

  const isBarber = user?.role === 'barber';

  return (
    <MainLayout>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Mis Citas</h1>

        {/* Tabs */}
        <div className="flex border-b mb-6">
          {(['all', 'pending', 'accepted', 'completed'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 -mb-px capitalize ${
                activeTab === tab
                  ? 'border-b-2 border-primary-600 text-primary-600'
                  : 'text-gray-500'
              }`}
            >
              {tab === 'all' ? 'Todas' : tab}
            </button>
          ))}
        </div>

        {/* Appointments List */}
        {filteredAppointments.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-500">No hay citas</p>
            {!isBarber && (
              <Link to="/">
                <Button variant="outline" className="mt-4">
                  Buscar Barberos
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAppointments.map((appointment) => (
              <div key={appointment.id} className="bg-white rounded-lg shadow p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Barbero
                    </h3>
                    <p className="text-sm text-gray-500">
                      {formatDateTime(appointment.scheduled_at)}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[appointment.status]}`}>
                    {appointment.status}
                  </span>
                </div>

                {/* Services */}
                {appointment.services && appointment.services.length > 0 && (
                  <div className="mt-3 pt-3 border-t">
                    {appointment.services.map((service, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span>{service.name}</span>
                        <span>${Number(service.price).toFixed(2)}</span>
                      </div>
                    ))}
                    <div className="flex justify-between font-semibold mt-2">
                      <span>Total</span>
                      <span className="text-primary-600">${Number(appointment.total_price).toFixed(2)}</span>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="mt-4 flex gap-2">
                  {isBarber && appointment.status === 'pending' && (
                    <>
                      <Button size="sm" onClick={() => handleAccept(appointment.id)}>
                        Aceptar
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleReject(appointment.id)}>
                        Rechazar
                      </Button>
                    </>
                  )}
                  {isBarber && appointment.status === 'accepted' && (
                    <Button size="sm" onClick={() => handleComplete(appointment.id)}>
                      Completar
                    </Button>
                  )}
                  {(appointment.status === 'pending' || appointment.status === 'accepted') && (
                    <Button size="sm" variant="ghost" onClick={() => handleCancel(appointment.id)}>
                      Cancelar
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}