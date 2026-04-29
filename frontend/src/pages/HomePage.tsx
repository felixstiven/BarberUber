import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Navigation, Loader2 } from 'lucide-react';
import { BarberCard } from '../components/barber/BarberCard';
import { ToggleSwitch } from '../components/ui/ToggleSwitch';
import { BottomNav } from '../components/layout/BottomNav';
import { useAuth } from '../hooks/use-auth';
import { useBarbers } from '../hooks/use-barber';

export function HomePage() {
  const [serviceType, setServiceType] = useState<'local' | 'domicilio'>('local');
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const { data, isLoading } = useBarbers({
    limit: 4,
    is_active: true
  });

  const barbers = data?.items || [];

  return (
    <div className="min-h-screen bg-background-primary pb-24">
      {/* Header */}
      <div className="px-6 pt-8 pb-2 flex justify-between items-center max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gold rounded-lg flex items-center justify-center">
            <span className="text-black font-black text-xs">BU</span>
          </div>
          <h1 className="text-xl font-black text-white tracking-tighter">BarberUber</h1>
        </div>
        
        {!isAuthenticated ? (
          <Link 
            to="/login" 
            className="bg-background-card border border-border text-white text-sm hover:border-gold/50 px-5 py-2.5 rounded-2xl font-bold transition-all"
          >
            Ingresar
          </Link>
        ) : (
          <Link to="/profile" className="group flex items-center gap-3 bg-background-card border border-border p-1.5 pr-4 rounded-2xl hover:border-gold/30 transition-all">
            <div className="w-8 h-8 rounded-xl bg-gold/10 border border-gold/20 overflow-hidden flex items-center justify-center">
              <img 
                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.full_name}`} 
                alt="Avatar" 
                className="w-full h-full object-cover"
              />
            </div>
            <span className="text-xs font-bold text-white group-hover:text-gold transition-colors">{user?.full_name.split(' ')[0]}</span>
          </Link>
        )}
      </div>

      <div className="px-6 max-w-6xl mx-auto mt-10">
        {/* Hero */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-black text-white mb-8 tracking-tight">
            Tu estilo, <br />
            <span className="text-gold">donde quieras.</span>
          </h2>

          <ToggleSwitch 
            leftLabel="En local" 
            rightLabel="A domicilio" 
            value={serviceType} 
            onChange={setServiceType}
            className="mb-8 mx-auto"
          />

          <div 
            className="flex items-center gap-4 bg-background-card border border-border rounded-3xl px-6 py-4 max-w-md mx-auto cursor-pointer hover:border-gold/50 hover:shadow-xl hover:shadow-gold/5 transition-all group"
            onClick={() => navigate('/barbers')}
          >
            <div className="p-2 bg-gold/10 rounded-xl group-hover:bg-gold transition-colors">
              <MapPin className="w-5 h-5 text-gold group-hover:text-black transition-colors" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">¿Dónde estás?</p>
              <p className="text-sm text-white font-bold">Explorar barberos cerca</p>
            </div>
            <Navigation className="w-4 h-4 text-gray-600 group-hover:text-gold transition-colors" />
          </div>
        </div>

        {/* Barberos Destacados */}
        <div className="mt-16">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.3em]">
              RECOMENDADOS
            </h3>
            <Link to="/barbers" className="text-xs font-bold text-gold hover:text-gold-light flex items-center gap-1 transition-colors">
              VER TODOS <Navigation className="w-3 h-3 rotate-90" />
            </Link>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="w-8 h-8 text-gold animate-spin" />
              <p className="text-gray-500 text-sm font-medium">Buscando los mejores...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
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
                  className="animate-in fade-in slide-in-from-bottom-4 duration-700"
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}