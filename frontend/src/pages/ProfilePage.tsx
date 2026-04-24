import { useNavigate, Link } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout';
import { Button } from '../components/ui/Button';
import { useAuth, useUpgradeToBarber } from '../hooks/use-auth';

export function ProfilePage() {
  const { user } = useAuth();
  const upgradeToBarber = useUpgradeToBarber();
  const navigate = useNavigate();

  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <MainLayout>
      <div className="max-w-lg mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Mi Perfil</h1>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold text-gray-500">
                {user.full_name?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h2 className="text-xl font-semibold">{user.full_name}</h2>
              <p className="text-gray-500">{user.email}</p>
            </div>
          </div>

          <div className="border-t pt-4">
            <p className="text-sm text-gray-500">Tipo de cuenta</p>
            <p className="font-medium capitalize">{user.role}</p>
          </div>

          {user.phone && (
            <div className="mt-3">
              <p className="text-sm text-gray-500">Teléfono</p>
              <p className="font-medium">{user.phone}</p>
            </div>
          )}
        </div>

        {user.role === 'client' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-2">¿Eres barbero?</h2>
            <p className="text-gray-600 text-sm mb-4">
              Convierte tu cuenta en Barbero y empieza a recibir clientes.
            </p>
            <Button
              onClick={async () => {
                try {
                  await upgradeToBarber.mutateAsync();
                  navigate('/barber-profile');
                } catch (err: any) {
                  console.error('Upgrade error:', err);
                  alert(err?.message || 'Error al convertir cuenta');
                }
              }}
              isLoading={upgradeToBarber.isPending}
            >
              Convertirme en Barbero
            </Button>
          </div>
        )}

        {user.role === 'barber' && (
          <div className="space-y-4">
            <Link to="/barber-profile">
              <Button className="w-full">
                Gestionar Mi Barbería
              </Button>
            </Link>
          </div>
        )}
      </div>
    </MainLayout>
  );
}