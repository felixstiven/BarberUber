import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Loader2, Calendar as CalendarIcon, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { ServiceChip, TimeSlot } from '../components/booking/BookingComponents';
import { useBarber, useCreateAppointment } from '../hooks/use-barber';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export function BookingPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: barber, isLoading: isLoadingBarber, error: barberError } = useBarber(id || '');
  const createAppointment = useCreateAppointment();

  const [step, setStep] = useState<1 | 2>(1);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTime, setSelectedTime] = useState<string>('');

  if (isLoadingBarber) {
    return (
      <div className="min-h-screen bg-background-primary flex flex-col items-center justify-center p-4">
        <Loader2 className="w-12 h-12 text-gold animate-spin mb-4" />
        <p className="text-gray-400 font-medium animate-pulse">Cargando servicios del barbero...</p>
      </div>
    );
  }

  if (barberError || !barber) {
    return (
      <div className="min-h-screen bg-background-primary flex flex-col items-center justify-center p-6 text-center">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-white font-bold text-xl mb-2">Error al cargar el barbero</h2>
        <p className="text-gray-400 mb-6">No pudimos obtener la información necesaria para la reserva.</p>
        <Button onClick={() => navigate(-1)}>Volver</Button>
      </div>
    );
  }

  const barberServices = barber.services || [];
  
  const availableDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });

  const availableTimes = [
    '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'
  ];

  const toggleService = (serviceId: string) => {
    setSelectedServices(prev =>
      prev.includes(serviceId)
        ? prev.filter(s => s !== serviceId)
        : [...prev, serviceId]
    );
  };

  const calculateTotal = () => {
    const selected = barberServices.filter(s => selectedServices.includes(s.id));
    const totalPrice = selected.reduce((acc, curr) => acc + Number(curr.price), 0);
    const totalDuration = selected.reduce((acc, curr) => acc + curr.duration_minutes, 0);

    return {
      price: new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0
      }).format(totalPrice),
      totalPrice,
      duration: totalDuration
    };
  };

  const { price, duration } = calculateTotal();

  const handleNext = async () => {
    if (step === 1) {
      if (selectedServices.length === 0) return;
      setStep(2);
    } else {
      if (!selectedTime) return;
      
      try {
        const scheduledAt = new Date(selectedDate);
        const [hours, minutes] = selectedTime.split(':');
        scheduledAt.setHours(parseInt(hours), parseInt(minutes), 0, 0);

        await createAppointment.mutateAsync({
          barber_id: barber.user_id,
          barber_profile_id: barber.id,
          scheduled_at: scheduledAt.toISOString(),
          services: selectedServices.map(id => {
            const s = barberServices.find(s => s.id === id)!;
            return {
              service_id: s.id,
              name: s.name,
              price: Number(s.price),
              duration_minutes: s.duration_minutes
            };
          })
        });

        navigate('/appointments');
      } catch (err) {
        console.error(err);
      }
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
      <div className="sticky top-0 z-40 bg-background-primary/95 backdrop-blur-md border-b border-border">
        <div className="flex items-center justify-between p-4 max-w-3xl mx-auto">
          <button onClick={handleBack} className="p-2 -ml-2 text-white hover:bg-background-hover rounded-full transition-colors">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="flex flex-col items-center">
            <span className="text-white font-bold">{barber.name}</span>
            <span className="text-gray-500 text-xs font-medium">Paso {step} de 2</span>
          </div>
          <div className="w-10"></div>
        </div>
      </div>

      <div className="p-4 max-w-3xl mx-auto mt-2">
        {step === 1 ? (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="mb-6">
              <h2 className="text-2xl font-black text-white mb-1">Selecciona servicios</h2>
              <p className="text-gray-400">Elige uno o más servicios para tu cita.</p>
            </div>
            
            <div className="space-y-4 mb-8">
              {barberServices.length > 0 ? (
                barberServices.map(service => (
                  <ServiceChip
                    key={service.id}
                    name={service.name}
                    price={Number(service.price)}
                    duration={service.duration_minutes}
                    isSelected={selectedServices.includes(service.id)}
                    onSelect={() => toggleService(service.id)}
                  />
                ))
              ) : (
                <div className="bg-background-card border border-border rounded-3xl p-8 text-center">
                  <p className="text-gray-400">Este barbero no tiene servicios registrados.</p>
                </div>
              )}
            </div>

            {selectedServices.length > 0 && (
              <div className="bg-gradient-to-r from-gold/20 to-background-card rounded-3xl p-6 border border-gold/30 shadow-lg shadow-gold/5">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xs font-bold text-gold uppercase tracking-widest mb-1">Resumen parcial</p>
                    <p className="text-gray-300 text-sm">{selectedServices.length} servicios • {duration} min</p>
                  </div>
                  <span className="text-2xl font-black text-white">{price}</span>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <div className="mb-6">
              <h2 className="text-2xl font-black text-white mb-1">Fecha y hora</h2>
              <p className="text-gray-400">¿Cuándo quieres tu corte?</p>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-4 hide-scrollbar mb-8">
              {availableDates.map(date => {
                const isSelected = format(selectedDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd');
                return (
                  <button
                    key={date.toISOString()}
                    onClick={() => setSelectedDate(date)}
                    className={`flex-shrink-0 flex flex-col items-center justify-center w-20 h-24 rounded-2xl border transition-all duration-300 ${isSelected
                      ? 'bg-gold border-gold text-black shadow-lg shadow-gold/20 scale-105'
                      : 'bg-background-card border-border text-white hover:border-gold/50'
                      }`}
                  >
                    <span className={`text-[10px] font-black uppercase tracking-tighter mb-1 ${isSelected ? 'text-black/60' : 'text-gray-500'}`}>
                      {format(date, 'EEE', { locale: es })}
                    </span>
                    <span className="text-2xl font-black">{format(date, 'dd')}</span>
                  </button>
                );
              })}
            </div>

            <div className="bg-background-card border border-border rounded-3xl p-6 mb-8">
              <h3 className="text-white font-bold mb-6 flex items-center gap-3">
                <div className="p-2 bg-gold/10 rounded-lg">
                  <CalendarIcon className="w-5 h-5 text-gold" />
                </div>
                {format(selectedDate, "EEEE, d 'de' MMMM", { locale: es })}
              </h3>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {availableTimes.map(time => (
                  <TimeSlot
                    key={time}
                    time={time}
                    isAvailable={true}
                    isSelected={selectedTime === time}
                    onSelect={() => setSelectedTime(time)}
                  />
                ))}
              </div>
            </div>

            <div className="bg-background-card border border-border rounded-3xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-gold/10 rounded-lg">
                  <CheckCircle2 className="w-5 h-5 text-gold" />
                </div>
                <h4 className="text-white font-bold">Detalles de la reserva</h4>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Servicios:</span>
                  <span className="text-white font-medium">{selectedServices.length} seleccionados</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Duración estimada:</span>
                  <span className="text-white font-medium">{duration} minutos</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-border/50 mt-2">
                  <span className="text-white font-bold">Total a pagar:</span>
                  <span className="text-gold font-black text-lg">{price}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background-primary via-background-primary/90 to-transparent pt-12 z-40">
        <div className="max-w-3xl mx-auto">
          <Button
            fullWidth
            size="lg"
            onClick={handleNext}
            disabled={
              (step === 1 && selectedServices.length === 0) || 
              (step === 2 && !selectedTime) ||
              createAppointment.isPending
            }
            className="shadow-xl shadow-gold/20 py-6 text-lg"
          >
            {createAppointment.isPending ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : step === 1 ? (
              'Continuar a fecha y hora'
            ) : (
              'Confirmar Reserva'
            )}
          </Button>
          
          {createAppointment.error && (
            <p className="text-red-500 text-xs text-center mt-3 font-medium">
              {(createAppointment.error as any).message || 'Error al crear la reserva. Intenta de nuevo.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}