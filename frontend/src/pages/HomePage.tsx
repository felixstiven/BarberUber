import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Navigation } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { BarberCard } from '../components/barber/BarberCard';
import { ToggleSwitch } from '../components/ui/ToggleSwitch';
import { BottomNav } from '../components/layout/BottomNav';
import { useAuth } from '../hooks/use-auth';

// Mock function until hooks are ready
const fetchBarbers = async () => {
  return [
    { id: '1', name: 'Carlos Barbero', rating: 4.5, reviewCount: 32, address: 'Cra 10 #20-30', priceRange: '$45.000', distance: '1.5km', serviceType: 'local' as const, isKycVerified: true },
    { id: '2', name: 'Juan Estilo', rating: 4.8, reviewCount: 56, address: 'Calle 45 #10-15', priceRange: '$40.000', distance: '2.1km', serviceType: 'domicilio' as const, isKycVerified: false },
    { id: '3', name: 'Andrés Cortes', rating: 4.9, reviewCount: 112, address: 'Av 19 #100-20', priceRange: '$50.000', distance: '0.5km', serviceType: 'ambos' as const, isKycVerified: true },
    { id: '4', name: 'Barberia VIP', rating: 4.2, reviewCount: 15, address: 'Calle 100 #15-20', priceRange: '$35.000', distance: '3km', serviceType: 'local' as const, isKycVerified: true },
  ];
};

export function HomePage() {
  const [serviceType, setServiceType] = useState<'local' | 'domicilio'>('local');
  const [locationStr] = useState('Bogotá, Colombia');
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const { data: barbers, isLoading } = useQuery({
    queryKey: ['barbers', serviceType],
    queryFn: fetchBarbers,
  });

  return (
    <div className="min-h-screen bg-background-primary pb-20">
      {/* Header */}
      <div className="px-4 pt-6 pb-2 flex justify-between items-center max-w-6xl mx-auto">
        <h1 className="text-xl font-bold text-gold">BarberUber</h1>
        {!isAuthenticated ? (
          <div className="flex gap-2">
            <Link to="/login" className="text-gray-400 text-sm hover:text-white px-3 py-2 font-medium">
              Ingresar
            </Link>
          </div>
        ) : (
          <div className="w-8 h-8 rounded-full bg-background-card border border-border overflow-hidden">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="Avatar" />
          </div>
        )}
      </div>

      <div className="px-4 max-w-6xl mx-auto mt-6">
        {/* Hero */}
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white mb-6">
            Encuentra tu estilo
          </h2>

          <ToggleSwitch 
            leftLabel="En local" 
            rightLabel="A domicilio" 
            value={serviceType} 
            onChange={setServiceType}
            className="mb-6"
          />

          <div 
            className="flex items-center gap-2 bg-background-card border border-border rounded-xl px-4 py-3 max-w-md mx-auto cursor-text"
            onClick={() => navigate('/search')}
          >
            <MapPin className="w-5 h-5 text-gold flex-shrink-0" />
            <div className="flex-1 text-left">
              <p className="text-xs text-gray-400">¿Dónde estás?</p>
              <p className="text-sm text-white font-medium">{locationStr}</p>
            </div>
            <Navigation className="w-4 h-4 text-gray-500" />
          </div>
        </div>

        {/* Barberos Destacados */}
        <div className="mt-10">
          <div className="flex justify-between items-end mb-4">
            <h3 className="text-base font-semibold text-white tracking-wide">
              BARBEROS DESTACADOS
            </h3>
            <Link to="/barbers" className="text-sm text-gold hover:underline">
              Ver todos
            </Link>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
              {barbers?.map((barber) => (
                <BarberCard key={barber.id} {...barber} />
              ))}
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}