import { useState } from 'react';
import { Search, Map, Filter, ChevronLeft, Loader2, Scissors } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BarberCard } from '../components/barber/BarberCard';
import { BottomNav } from '../components/layout/BottomNav';
import { useBarbers } from '../hooks/use-barber';

export function BarberListPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  
  const { data, isLoading, error } = useBarbers({
    city: search || undefined
  });

  const barbers = data?.items || [];

  return (
    <div className="min-h-screen bg-background-primary pb-20">
      {/* Header Search */}
      <div className="sticky top-0 z-40 bg-background-primary/95 backdrop-blur-md border-b border-border px-4 py-3">
        <div className="flex items-center gap-3 max-w-6xl mx-auto">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-white hover:bg-background-hover rounded-full transition-colors">
            <ChevronLeft className="w-6 h-6" />
          </button>
          
          <div className="flex-1 flex items-center bg-background-card border border-border focus-within:border-gold/50 rounded-2xl px-4 py-2.5 transition-all">
            <Search className="w-5 h-5 text-gray-500 mr-2" />
            <input 
              type="text" 
              placeholder="Buscar por ciudad..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent border-none text-white focus:outline-none w-full text-sm font-medium"
            />
          </div>
          
          <button className="p-2.5 text-white bg-background-card hover:bg-background-hover rounded-2xl border border-border transition-colors">
            <Map className="w-5 h-5" />
          </button>
        </div>
        
        {/* Filters Row */}
        <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-1 max-w-6xl mx-auto hide-scrollbar">
          <button className="flex items-center gap-2 px-4 py-2 bg-gold text-black rounded-xl text-xs font-bold whitespace-nowrap shadow-lg shadow-gold/10">
            <Filter className="w-3.5 h-3.5" /> Todos
          </button>
          <button className="px-4 py-2 bg-background-card border border-border rounded-xl text-xs text-gray-400 font-medium whitespace-nowrap hover:border-gold/30 hover:text-white transition-all">
            Cerca de mí
          </button>
          <button className="px-4 py-2 bg-background-card border border-border rounded-xl text-xs text-gray-400 font-medium whitespace-nowrap hover:border-gold/30 hover:text-white transition-all">
            Más valorados
          </button>
          <button className="px-4 py-2 bg-background-card border border-border rounded-xl text-xs text-gray-400 font-medium whitespace-nowrap hover:border-gold/30 hover:text-white transition-all">
            A domicilio
          </button>
        </div>
      </div>

      <div className="px-4 py-6 max-w-6xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-white font-bold text-lg">
            {search ? `Barberos en "${search}"` : 'Barberos destacados'}
          </h2>
          <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">
            {barbers.length} Resultados
          </span>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <Loader2 className="w-10 h-10 text-gold animate-spin" />
            <p className="text-gray-500 font-medium animate-pulse">Buscando barberos...</p>
          </div>
        ) : error ? (
          <div className="bg-red-500/10 border border-red-500/20 rounded-3xl p-8 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-white font-bold text-lg mb-2">Error al cargar</h3>
            <p className="text-gray-400">No pudimos conectar con el servidor. Inténtalo de nuevo.</p>
          </div>
        ) : barbers.length === 0 ? (
          <div className="bg-background-card border border-border rounded-3xl p-12 text-center">
            <div className="w-20 h-20 bg-background-primary rounded-full flex items-center justify-center mx-auto mb-6">
              <Scissors className="w-10 h-10 text-gray-700" />
            </div>
            <h3 className="text-white font-bold text-xl mb-2">No se encontraron barberos</h3>
            <p className="text-gray-400 max-w-xs mx-auto">Prueba con otra ciudad o ajusta tus filtros de búsqueda.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {barbers.map((barber) => (
              <BarberCard 
                key={barber.id} 
                id={barber.id}
                name={barber.name}
                photo={barber.primary_photo}
                rating={barber.avg_rating || 5.0}
                reviewCount={barber.review_count}
                address={barber.city || 'Ciudad no especificada'}
                isKycVerified={barber.kyc_status === 'approved'}
                className="animate-in fade-in slide-in-from-bottom-4 duration-500"
              />
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

function AlertCircle(props: any) {
  return <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor"><circle cx="12" cy="12" r="10" strokeWidth="2" /><line x1="12" y1="8" x2="12" y2="12" strokeWidth="2" /><line x1="12" y1="16" x2="12.01" y2="16" strokeWidth="2" /></svg>;
}
