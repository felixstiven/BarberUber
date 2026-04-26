import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout';
import { Button } from '../components/ui/Button';
import { useBarber } from '../hooks/use-barber';

export function BarberPublicPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: barber, isLoading, error } = useBarber(id || '');
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </MainLayout>
    );
  }

  if (error || !barber) {
    return (
      <MainLayout>
        <div className="text-center py-12">
          <p className="text-red-600">Barbero no encontrado</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate('/')}>
            Volver
          </Button>
        </div>
      </MainLayout>
    );
  }

  const services = barber.services || [];
  const primaryPhoto = barber.photos?.find(p => p.is_primary)?.file_key || barber.photos?.[0]?.file_key;

const handleBook = () => {
    if (!selectedServiceId || !scheduledDate || !scheduledTime) {
      alert('Selecciona un servicio y fecha/hora');
      return;
    }
    const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const localDate = new Date(`${scheduledDate}T${scheduledTime}:00`);
    const offset = -localDate.getTimezoneOffset();
    const sign = offset >= 0 ? '+' : '-';
    const hours = String(Math.floor(Math.abs(offset) / 60)).padStart(2, '0');
    const minutes = String(Math.abs(offset) % 60).padStart(2, '0');
    const timezoneOffset = `${sign}${hours}:${minutes}`;
    const scheduledAt = `${scheduledDate}T${scheduledTime}:00${timezoneOffset}`;
    navigate(`/book/${barber.id}`, {
      state: { service_id: selectedServiceId, scheduled_at: scheduledAt, timezone: userTimezone },
    });
  };

  return (
    <MainLayout>
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="h-64 bg-gray-200">
            {primaryPhoto ? (
              <img src={primaryPhoto} alt={barber.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                </svg>
              </div>
            )}
          </div>
          <div className="p-6">
            <h1 className="text-2xl font-bold text-gray-900">{barber.name}</h1>
            <p className="text-gray-500">{barber.city || 'Ciudad no especificada'}</p>
            <div className="flex items-center mt-2">
              <span className="text-yellow-500 text-lg">★</span>
              <span className="ml-1 font-medium">{barber.avg_rating?.toFixed(1) || '0.0'}</span>
              <span className="ml-2 text-gray-400">({barber.review_count} reseñas)</span>
            </div>
            {barber.description && (
              <p className="mt-4 text-gray-600">{barber.description}</p>
            )}
            {barber.address && (
              <p className="mt-2 text-sm text-gray-500">{barber.address}</p>
            )}
          </div>
        </div>

        {services.length > 0 && (
          <div className="mt-6 bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Servicios</h2>
            <div className="space-y-3">
              {services.map((service) => (
                <div
                  key={service.id}
                  onClick={() => setSelectedServiceId(service.id)}
                  className={`p-4 border rounded-lg cursor-pointer ${
                    selectedServiceId === service.id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200'
                  }`}
                >
                  <div className="flex justify-between">
                    <div>
                      <p className="font-medium">{service.name}</p>
                      <p className="text-sm text-gray-500">{service.duration_minutes} min</p>
                    </div>
                    <p className="font-semibold text-primary-600">${Number(service.price).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Reservar Cita</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Fecha</label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg"
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Hora</label>
              <input
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
          </div>
          <Button className="w-full mt-4" onClick={handleBook}>
            Reservar
          </Button>
        </div>
      </div>
    </MainLayout>
  );
}