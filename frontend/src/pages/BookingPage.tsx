import { useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout';
import { Button } from '../components/ui/Button';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { useBarber, useCreateAppointment } from '../hooks/use-barber';
import { useAuth } from '../hooks/use-auth';

interface BookingState {
  service_id?: string;
  scheduled_at?: string;
  timezone?: string;
}

export function BookingPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { data: barber } = useBarber(id || '');
  const createAppointment = useCreateAppointment();

  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  const serviceId = (location.state as BookingState | null)?.service_id;
  const scheduledAt = (location.state as BookingState | null)?.scheduled_at;
  const timezone = (location.state as BookingState | null)?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;

  if (!user) {
    navigate('/login', { state: { from: location } });
    return null;
  }

  if (!barber) {
    return (
      <MainLayout>
        <div className="text-center py-12">
          <p className="text-gray-500">Cargando...</p>
        </div>
      </MainLayout>
    );
  }

  const selectedService = barber.services?.find(s => s.id === serviceId);

  if (!selectedService) {
    return (
      <MainLayout>
        <div className="text-center py-12">
          <p className="text-gray-500">Selecciona un servicio primero</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate(`/barber/${id}`)}>
            Volver
          </Button>
        </div>
      </MainLayout>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await createAppointment.mutateAsync({
        barber_id: barber.user_id,
        barber_profile_id: barber.id,
        scheduled_at: scheduledAt || new Date().toISOString(),
        timezone,
        notes,
        services: [{
          name: selectedService.name,
          price: Number(selectedService.price),
          duration_minutes: selectedService.duration_minutes,
        }],
      });
      setShowConfirm(false);
      navigate('/appointments');
    } catch (err: any) {
      setError(err.message || 'Error al crear la cita');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-CO', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: timezone,
    });
  };

  return (
    <MainLayout>
      <div className="max-w-md mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Confirmar Reserva</h1>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="font-semibold text-gray-900">{barber.name}</h2>
          <p className="text-gray-500 text-sm">{barber.city}</p>

          <div className="mt-4 pt-4 border-t">
            <div className="flex justify-between">
              <span className="text-gray-600">Servicio</span>
              <span className="font-medium">{selectedService.name}</span>
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-gray-600">Duración</span>
              <span>{selectedService.duration_minutes} min</span>
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-gray-600">Fecha</span>
              <span className="font-medium">
                {scheduledAt ? formatDate(scheduledAt) : 'Seleccionar fecha'}
              </span>
            </div>
            <div className="flex justify-between mt-4 pt-4 border-t text-lg">
              <span className="font-semibold">Total</span>
              <span className="font-semibold text-primary-600">
                ${Number(selectedService.price).toLocaleString('es-CO')}
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Notas (opcional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              rows={3}
              placeholder="Comentarios adicionales..."
            />
          </div>

          {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

          <Button
            type="button"
            className="w-full"
            onClick={() => setShowConfirm(true)}
          >
            Confirmar Reserva
          </Button>

          <Button
            type="button"
            variant="outline"
            className="w-full mt-2"
            onClick={() => navigate(-1)}
          >
            Cancelar
          </Button>
        </form>
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        title="Confirmar Reserva"
        message={`¿Estás seguro de que deseas reservar "${selectedService.name}" con ${barber.name}?`}
        confirmText="Sí, Reservar"
        cancelText="Volver"
        variant="info"
        isLoading={isLoading}
        onConfirm={handleSubmit}
        onCancel={() => setShowConfirm(false)}
      />
    </MainLayout>
  );
}