import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Map, Filter, ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BarberCard } from '../components/barber/BarberCard';
import { BottomNav } from '../components/layout/BottomNav';

// Mock function until actual hook is ready
const fetchBarbers = async () => {
  return [
    { id: '1', name: 'Carlos Barbero', rating: 4.5, reviewCount: 32, address: 'Cra 10 #20-30', priceRange: '$45.000', distance: '1.5km', serviceType: 'local' as const, isKycVerified: true },
    { id: '2', name: 'Juan Estilo', rating: 4.8, reviewCount: 56, address: 'Calle 45 #10-15', priceRange: '$40.000', distance: '2.1km', serviceType: 'domicilio' as const, isKycVerified: false },
    { id: '3', name: 'Andrés Cortes', rating: 4.9, reviewCount: 112, address: 'Av 19 #100-20', priceRange: '$50.000', distance: '0.5km', serviceType: 'ambos' as const, isKycVerified: true },
  ];
};

export function BarberListPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  
  const { data: barbers, isLoading } = useQuery({
    queryKey: ['barbers', search],
    queryFn: fetchBarbers,
  });

  return (
    <div className="min-h-screen bg-background-primary pb-20">
      {/* Header Search */}
      <div className="sticky top-0 z-40 bg-background-primary/95 backdrop-blur-md border-b border-border px-4 py-3">
        <div className="flex items-center gap-3 max-w-6xl mx-auto">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-white hover:bg-background-hover rounded-full">
            <ChevronLeft className="w-6 h-6" />
          </button>
          
          <div className="flex-1 flex items-center bg-background-card border border-border rounded-xl px-3 py-2">
            <Search className="w-5 h-5 text-gray-400 mr-2" />
            <input 
              type="text" 
              placeholder="Buscar barberos, zonas..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent border-none text-white focus:outline-none w-full text-sm"
            />
          </div>
          
          <button className="p-2 text-white hover:bg-background-hover rounded-full border border-border">
            <Map className="w-5 h-5" />
          </button>
        </div>
        
        {/* Filters Row */}
        <div className="flex items-center gap-2 mt-3 overflow-x-auto pb-1 max-w-6xl mx-auto hide-scrollbar">
          <button className="flex items-center gap-1.5 px-3 py-1.5 bg-background-card border border-border rounded-full text-xs text-white whitespace-nowrap hover:bg-background-hover">
            <Filter className="w-3.5 h-3.5" /> Filtros
          </button>
          <button className="px-3 py-1.5 bg-background-card border border-border rounded-full text-xs text-white whitespace-nowrap hover:bg-background-hover">
            Cerca de mi (2km)
          </button>
          <button className="px-3 py-1.5 bg-background-card border border-border rounded-full text-xs text-white whitespace-nowrap hover:bg-background-hover">
            Más valorados
          </button>
          <button className="px-3 py-1.5 bg-background-card border border-border rounded-full text-xs text-white whitespace-nowrap hover:bg-background-hover">
            A domicilio
          </button>
        </div>
      </div>

      <div className="px-4 py-6 max-w-6xl mx-auto">
        <div className="mb-4 text-sm text-gray-400 font-medium">
          {barbers?.length || 0} barberos encontrados
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {barbers?.map((barber) => (
              <BarberCard key={barber.id} {...barber} />
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
