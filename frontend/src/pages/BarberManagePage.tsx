import { useState } from 'react';
import { MainLayout } from '../components/layout/MainLayout';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { useMyBarberProfile, useCreateBarberProfile, useUpdateBarberProfile, useAddBarberService, useDeleteBarberService, useAddSchedule, useDeleteSchedule } from '../hooks/use-barber';

const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export function BarberManagePage() {
  const { data: profile, isLoading } = useMyBarberProfile();
  const createProfile = useCreateBarberProfile();
  const updateProfile = useUpdateBarberProfile();
  const addService = useAddBarberService();
  const deleteService = useDeleteBarberService();
  const addSchedule = useAddSchedule();
  const deleteSchedule = useDeleteSchedule();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('');
  const [newServiceDuration, setNewServiceDuration] = useState('30');
  const [newDay, setNewDay] = useState('0');
  const [newStartTime, setNewStartTime] = useState('09:00');
  const [newEndTime, setNewEndTime] = useState('18:00');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'profile' | 'services' | 'schedule'>('profile');

  const [confirmDelete, setConfirmDelete] = useState<{
    type: 'service' | 'schedule';
    id: string;
    name: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </MainLayout>
    );
  }

  if (!profile) {
    return (
      <MainLayout>
        <div className="max-w-lg mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Crear Perfil de Barbero</h1>
          <p className="text-gray-600 mb-6">Crea tu perfil para empezar a recibir clients.</p>
          
          <div className="space-y-4">
            <Input
              label="Nombre del Negocio"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Barbería Juan"
            />
            <Input
              label="Ciudad"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Bogotá"
            />
            <Input
              label="Dirección"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Calle 123 #45-67"
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                rows={3}
                placeholder="Descripción de tu barbería..."
              />
            </div>
          </div>

          {error && <p className="text-red-600 text-sm mt-4">{error}</p>}

          <Button
            className="w-full mt-6"
            isLoading={createProfile.isPending}
            onClick={async () => {
              try {
                setError('');
                await createProfile.mutateAsync({
                  name: name || 'Mi Barbería',
                  description,
                  address,
                  city,
                });
              } catch (err: any) {
                console.error('Create profile error:', err);
                setError(err?.message || err?.detail || 'Error al crear perfil');
              }
            }}
          >
            Crear Perfil
          </Button>
        </div>
      </MainLayout>
    );
  }

  const handleSave = async () => {
    try {
      await updateProfile.mutateAsync({
        name: name || profile.name || undefined,
        description: description || profile.description || undefined,
        city: city || profile.city || undefined,
        address: address || profile.address || undefined,
      });
      alert('Perfil guardado');
    } catch (err: any) {
      console.error('Save error:', err);
      setError(err?.message || err?.detail || 'Error al guardar');
    }
  };

  const handleAddService = async () => {
    if (!newServiceName || !newServicePrice) {
      setError('Nombre y precio requeridos');
      return;
    }
    try {
      setError('');
      await addService.mutateAsync({
        name: newServiceName,
        price: parseFloat(newServicePrice),
        duration_minutes: parseInt(newServiceDuration),
      });
      setNewServiceName('');
      setNewServicePrice('');
      setNewServiceDuration('30');
} catch (err: any) {
                console.error('Add service error:', err);
                setError(err?.message || err?.detail || 'Error al agregar servicio');
              }
  };

  const handleAddSchedule = async () => {
    try {
      setError('');
      await addSchedule.mutateAsync({
        day_of_week: parseInt(newDay),
        start_time: newStartTime,
        end_time: newEndTime,
      });
      setNewStartTime('09:00');
      setNewEndTime('18:00');
    } catch (err: any) {
      setError(err.message || 'Error al agregar horario');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!confirmDelete) return;
    setIsDeleting(true);
    try {
      if (confirmDelete.type === 'service') {
        await deleteService.mutateAsync(confirmDelete.id);
      } else {
        await deleteSchedule.mutateAsync(confirmDelete.id);
      }
      setConfirmDelete(null);
    } catch (err: any) {
      setError(err.message || 'Error al eliminar');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <MainLayout>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Mi Perfil</h1>
            <div className="flex items-center gap-2 mt-1">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                profile.is_active ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
              }`}>
                {profile.is_active ? 'Activo' : 'Inactivo'}
              </span>
            </div>
          </div>
          {!profile.is_active && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={async () => {
                try {
                  await updateProfile.mutateAsync({ is_active: true });
                } catch (err: any) {
                  console.error(err);
                }
              }}
            >
              Activar Perfil
            </Button>
          )}
        </div>

        <div className="flex border-b mb-6">
          {(['profile', 'services', 'schedule'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 -mb-px capitalize ${
                activeTab === tab
                  ? 'border-b-2 border-primary-600 text-primary-600'
                  : 'text-gray-500'
              }`}
            >
              {tab === 'profile' ? 'Perfil' : tab === 'services' ? 'Servicios' : 'Horario'}
            </button>
          ))}
        </div>

        {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

        {activeTab === 'profile' && (
          <div className="space-y-4">
            <Input
              label="Nombre del Negocio"
              value={name || profile.name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Ciudad"
              value={city || profile.city || ''}
              onChange={(e) => setCity(e.target.value)}
            />
            <Input
              label="Dirección"
              value={address || profile.address || ''}
              onChange={(e) => setAddress(e.target.value)}
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
              <textarea
                value={description || profile.description || ''}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                rows={3}
              />
            </div>
            <Button onClick={handleSave} isLoading={updateProfile.isPending}>
              Guardar Cambios
            </Button>
          </div>
        )}

        {activeTab === 'services' && (
          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-medium mb-3">Agregar Servicio</h3>
              <div className="grid grid-cols-3 gap-3">
                <Input
                  label="Nombre"
                  value={newServiceName}
                  onChange={(e) => setNewServiceName(e.target.value)}
                  placeholder="Corte"
                />
                <Input
                  label="Precio"
                  type="number"
                  value={newServicePrice}
                  onChange={(e) => setNewServicePrice(e.target.value)}
                  placeholder="15000"
                />
                <Input
                  label="Duración (min)"
                  type="number"
                  value={newServiceDuration}
                  onChange={(e) => setNewServiceDuration(e.target.value)}
                  placeholder="30"
                />
              </div>
              <Button size="sm" className="mt-3" onClick={handleAddService}>
                Agregar
              </Button>
            </div>

            <div className="space-y-2">
              {profile.services?.map((service) => (
                <div key={service.id} className="flex justify-between items-center p-3 bg-white border rounded-lg">
                  <div>
                    <p className="font-medium">{service.name}</p>
                    <p className="text-sm text-gray-500">{service.duration_minutes} min</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold">${Number(service.price).toLocaleString()}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmDelete({ type: 'service', id: service.id, name: service.name })}
                    >
                      Eliminar
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'schedule' && (
          <div className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-medium mb-3">Agregar Horario</h3>
              <div className="grid grid-cols-3 gap-3">
                <select
                  value={newDay}
                  onChange={(e) => setNewDay(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg"
                >
                  {DAYS.map((day, idx) => (
                    <option key={idx} value={idx}>{day}</option>
                  ))}
                </select>
                <input
                  type="time"
                  value={newStartTime}
                  onChange={(e) => setNewStartTime(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg"
                />
                <input
                  type="time"
                  value={newEndTime}
                  onChange={(e) => setNewEndTime(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <Button size="sm" className="mt-3" onClick={handleAddSchedule}>
                Agregar
              </Button>
            </div>

            <div className="space-y-2">
              {profile.schedules?.map((schedule) => (
                <div key={schedule.id} className="flex justify-between items-center p-3 bg-white border rounded-lg">
                  <span className="font-medium">{DAYS[schedule.day_of_week]}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-gray-600">
                      {schedule.start_time} - {schedule.end_time}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmDelete({ type: 'schedule', id: schedule.id, name: DAYS[schedule.day_of_week] })}
                    >
                      Eliminar
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={!!confirmDelete}
        title={`Eliminar ${confirmDelete?.type === 'service' ? 'Servicio' : 'Horario'}`}
        message={`¿Estás seguro de que deseas eliminar ${confirmDelete?.type === 'service' ? 'el servicio' : 'el horario'} "${confirmDelete?.name}"?`}
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setConfirmDelete(null)}
      />
    </MainLayout>
  );
}