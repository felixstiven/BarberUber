import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Button } from '../components/ui/Button';
import { useBarbers } from '../hooks/use-barber';

export function HomePage() {
  const [city, setCity] = useState('');
  const { data: barbersData, isLoading } = useBarbers({
    city: city || undefined,
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Hero Section */}
      <div className="py-12 sm:py-16 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
              <span className="block">Encuentra el mejor</span>
              <span className="block text-primary-600">barbero cerca de ti</span>
            </h1>
            <p className="mt-3 text-base text-gray-500 max-w-2xl mx-auto">
              Reserva tu cita con los mejores profesionales de barbería.
            </p>
          </div>

          {/* Search */}
          <div className="mt-8 max-w-lg mx-auto">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Buscar por ciudad..."
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="flex-1 px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
              <Button variant="primary">Buscar</Button>
            </div>
          </div>
        </div>
      </div>

      {/* Barbers List */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          {city ? `Barberos en ${city}` : 'Barberos disponibles'}
        </h2>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          </div>
        ) : barbersData?.items.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-500">No hay barberos disponibles</p>
            <Link to="/register?role=barber">
              <Button variant="outline" className="mt-4">
                ¡Regístrate como barbero!
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {barbersData?.items.map((barber) => (
              <Link
                key={barber.id}
                to={`/barber/${barber.id}`}
                className="block bg-white rounded-lg shadow hover:shadow-md transition-shadow"
              >
                <div className="h-48 bg-gray-200 rounded-t-lg overflow-hidden">
                  {barber.primary_photo ? (
                    <img
                      src={barber.primary_photo}
                      alt={barber.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                      </svg>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-lg text-gray-900">{barber.name}</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {barber.city || 'Ciudad no especificada'}
                  </p>
                  <div className="flex items-center mt-2">
                    <span className="text-yellow-500">★</span>
                    <span className="ml-1 text-sm font-medium">
                      {barber.avg_rating?.toFixed(1) || '0.0'}
                    </span>
                    <span className="ml-1 text-sm text-gray-400">
                      ({barber.review_count} reseñas)
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-600">
                {barbersData?.total || 0}
              </div>
              <div className="mt-2 text-sm text-gray-500">Barberos activos</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-600">1000+</div>
              <div className="mt-2 text-sm text-gray-500">Citas reservadas</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary-600">4.8</div>
              <div className="mt-2 text-sm text-gray-500">Calificación promedio</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
