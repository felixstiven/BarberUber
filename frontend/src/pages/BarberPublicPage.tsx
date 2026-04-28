import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, MapPin, ShieldCheck, Share2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { RatingStars } from '../components/ui/RatingStars';
import { Button } from '../components/ui/Button';
import { ServiceChip } from '../components/booking/BookingComponents';

// Mock function
const fetchBarberDetail = async (id: string) => {
  return {
    id,
    name: 'Carlos Barbero',
    photo: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    rating: 4.5,
    reviewCount: 128,
    distance: '1.5 km',
    isKycVerified: true,
    services: [
      { id: 's1', name: 'Corte clásico', price: 45000, duration: 45 },
      { id: 's2', name: 'Barba', price: 25000, duration: 30 },
      { id: 's3', name: 'Completo', price: 70000, duration: 75 },
    ],
    schedules: [
      { day: 'Lun-Vie', hours: '9:00 AM - 7:00 PM' },
      { day: 'Sab', hours: '9:00 AM - 5:00 PM' },
      { day: 'Dom', hours: 'Cerrado' },
    ]
  };
};

export function BarberPublicPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  const { data: barber, isLoading } = useQuery({
    queryKey: ['barber', id],
    queryFn: () => fetchBarberDetail(id || ''),
  });

  if (isLoading || !barber) {
    return (
      <div className="min-h-screen bg-background-primary flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div>
      </div>
    );
  }

  const toggleService = (serviceId: string) => {
    setSelectedServices(prev =>
      prev.includes(serviceId)
        ? prev.filter(s => s !== serviceId)
        : [...prev, serviceId]
    );
  };

  const handleBook = () => {
    // Navigate to booking flow passing selected services (could use context/state management in a real app)
    navigate(`/booking/${id}`);
  };

  return (
    <div className="min-h-screen bg-background-primary pb-32">
      {/* Header actions over image */}
      <div className="absolute top-0 left-0 right-0 z-10 flex justify-between items-center p-4">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 bg-black/40 backdrop-blur-md flex items-center justify-center rounded-full text-white hover:bg-black/60 transition"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button className="w-10 h-10 bg-black/40 backdrop-blur-md flex items-center justify-center rounded-full text-white hover:bg-black/60 transition">
          <Share2 className="w-5 h-5" />
        </button>
      </div>

      {/* Big Cover Image */}
      <div className="h-72 md:h-96 w-full relative">
        <div className="absolute inset-0 bg-gradient-to-t from-background-primary via-background-primary/20 to-transparent z-0"></div>
        <img
          src={barber.photo}
          alt={barber.name}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="px-4 max-w-3xl mx-auto relative -mt-8 z-10">
        {/* Info Header */}
        <div className="mb-6">
          <div className="flex justify-between items-end mb-2">
            <h1 className="text-3xl font-bold text-white">{barber.name}</h1>
          </div>

          <div className="flex flex-col gap-2 mb-4">
            <RatingStars rating={barber.rating} reviewCount={barber.reviewCount} size="lg" />

            <div className="flex items-center gap-3">
              {barber.isKycVerified && (
                <span className="inline-flex items-center gap-1 bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded text-xs font-medium border border-emerald-500/30">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verificado
                </span>
              )}
              <span className="flex items-center text-sm text-gray-300">
                <MapPin className="w-4 h-4 mr-1 text-gray-400" />
                {barber.distance}
              </span>
            </div>
          </div>
        </div>

        {/* Services Section */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-white mb-4">Servicios</h3>
          <div className="space-y-3">
            {barber.services.map(service => (
              <ServiceChip
                key={service.id}
                name={service.name}
                price={service.price}
                duration={service.duration}
                isSelected={selectedServices.includes(service.id)}
                onSelect={() => toggleService(service.id)}
              />
            ))}
          </div>
        </div>

        {/* Schedule Section */}
        <div className="mb-8 bg-background-card rounded-2xl p-5 border border-border">
          <h3 className="text-lg font-semibold text-white mb-4">Horarios</h3>
          <div className="space-y-3">
            {barber.schedules.map((schedule, i) => (
              <div key={i} className="flex justify-between items-center text-sm">
                <span className="text-gray-400">{schedule.day}</span>
                <span className="text-white font-medium">{schedule.hours}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Floating Book Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-background-primary via-background-primary/90 to-transparent pt-12 z-40">
        <div className="max-w-3xl mx-auto">
          <Button
            fullWidth
            size="lg"
            onClick={handleBook}
          >
            Reservar Cita
          </Button>
        </div>
      </div>
    </div>
  );
}