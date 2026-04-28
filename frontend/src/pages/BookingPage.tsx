import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { ServiceChip, TimeSlot } from '../components/booking/BookingComponents';

// Mock data
const barberServices = [
  { id: 's1', name: 'Corte clásico', price: 45000, duration: 45 },
  { id: 's2', name: 'Barba', price: 25000, duration: 30 },
  { id: 's3', name: 'Completo', price: 70000, duration: 75 },
];

const availableDates = [
  { date: 'Vie 23', available: true },
  { date: 'Sab 24', available: true },
  { date: 'Dom 25', available: false },
  { date: 'Lun 26', available: true },
  { date: 'Martes 27', available: true },

];

const availableTimes = [
  { time: '9:00 AM', isAvailable: false },
  { time: '10:00 AM', isAvailable: true },
  { time: '11:00 AM', isAvailable: true },
  { time: '1:00 PM', isAvailable: true },
  { time: '2:00 PM', isAvailable: true },
  { time: '3:00 PM', isAvailable: false },
  { time: '4:00 PM', isAvailable: true },
];

export function BookingPage() {
  useParams(); // Para mantener el hook si luego se usa, o removerlo si prefieres
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2>(1);
  const [selectedServices, setSelectedServices] = useState<string[]>(['s1', 's2']); // Pre-selected for demo
  const [selectedDate, setSelectedDate] = useState<string>('Vie 23');
  const [selectedTime, setSelectedTime] = useState<string>('');

  const toggleService = (serviceId: string) => {
    setSelectedServices(prev =>
      prev.includes(serviceId)
        ? prev.filter(s => s !== serviceId)
        : [...prev, serviceId]
    );
  };

  const calculateTotal = () => {
    const selected = barberServices.filter(s => selectedServices.includes(s.id));
    const totalPrice = selected.reduce((acc, curr) => acc + curr.price, 0);
    const totalDuration = selected.reduce((acc, curr) => acc + curr.duration, 0);

    return {
      price: new Intl.NumberFormat('es-CO',
        {
          style: 'currency',
          currency: 'COP',
          minimumFractionDigits: 0
        }
      ).format(totalPrice),
      duration: totalDuration
    };
  };

  const { price, duration } = calculateTotal();

  const handleNext = () => {
    if (step === 1) {
      if (selectedServices.length === 0) return;
      setStep(2);
    } else {
      if (!selectedTime) return;
      // Navigate to success or payment
      alert('¡Cita confirmada! (Mockup)');
      navigate('/appointments');
    }
  };

  const handleBack = () => {
    if (step === 2) {
      setStep(1);
    } else {
      navigate(-1);
    }
  };

  return (
    <div className="min-h-screen bg-background-primary pb-32">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background-primary/95 backdrop-blur-md border-b border-border">
        <div className="flex items-center justify-between p-4 max-w-3xl mx-auto">
          <button onClick={handleBack} className="p-2 -ml-2 text-white hover:bg-background-hover rounded-full">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <span className="text-gray-400 text-sm font-medium">Paso {step} de 2</span>
          <div className="w-8"></div> {/* Spacer for centering */}
        </div>
      </div>

      <div className="p-4 max-w-3xl mx-auto mt-2">
        {step === 1 ? (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <h2 className="text-2xl font-bold text-white mb-6">Selecciona los servicios</h2>
            <div className="space-y-3 mb-8">
              {barberServices.map(service => (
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

            <div className="bg-background-card rounded-2xl p-5 border border-border mt-auto">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Total ({duration}min)</span>
                <span className="text-xl font-bold text-white">{price}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <h2 className="text-2xl font-bold text-white mb-6">Selecciona fecha y hora</h2>

            {/* Date Selector Horizontal Scroll */}
            <div className="flex gap-3 overflow-x-auto pb-4 hide-scrollbar mb-4">
              {availableDates.map(date => (
                <button
                  key={date.date}
                  disabled={!date.available}
                  onClick={() => setSelectedDate(date.date)}
                  className={`flex-shrink-0 flex flex-col items-center justify-center w-20 h-24 rounded-2xl border transition-all ${selectedDate === date.date
                    ? 'bg-gold border-gold text-black shadow-md'
                    : date.available
                      ? 'bg-background-card border-border text-white hover:border-gold/50'
                      : 'bg-background-card/30 border-border/30 text-gray-600 cursor-not-allowed'
                    }`}
                >
                  <span className={`text-xs font-medium mb-1 ${selectedDate === date.date ? 'text-black/70' : 'text-gray-400'}`}>
                    {date.date.split(' ')[0]}
                  </span>
                  <span className="text-2xl font-bold">{date.date.split(' ')[1]}</span>
                </button>
              ))}
            </div>

            <h3 className="text-white font-medium mb-4 flex items-center gap-2">
              <span className="text-xl">📅</span> {selectedDate}
            </h3>

            {/* Time Grid */}
            <div className="grid grid-cols-3 gap-3">
              {availableTimes.map(time => (
                <TimeSlot
                  key={time.time}
                  time={time.time}
                  isAvailable={time.isAvailable}
                  isSelected={selectedTime === time.time}
                  onSelect={() => setSelectedTime(time.time)}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Floating Continue Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-background-primary via-background-primary/90 to-transparent pt-12 z-40">
        <div className="max-w-3xl mx-auto">
          <Button
            fullWidth
            size="lg"
            onClick={handleNext}
            disabled={(step === 1 && selectedServices.length === 0) || (step === 2 && !selectedTime)}
          >
            {step === 1 ? 'Continuar' : 'Confirmar Reserva'}
          </Button>
        </div>
      </div>
    </div>
  );
}