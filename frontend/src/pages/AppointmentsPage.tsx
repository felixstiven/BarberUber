import { useState } from 'react';
import { RoleSwitch } from '../components/shared/RoleSwitch';
import { StatusBadge, AppointmentStatus } from '../components/ui/StatusBadge';
import { BottomNav } from '../components/layout/BottomNav';
import { Button } from '../components/ui/Button';

// Mock data
const clientAppointments = [
  { id: '1', barberName: 'Carlos Barbero', barberPhoto: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=100&h=100&fit=crop', services: 'Corte + Barba', duration: 70, date: 'Vie 23, 10:00 AM', status: 'pending' as AppointmentStatus },
  { id: '2', barberName: 'Juan Estilo', barberPhoto: 'https://images.unsplash.com/photo-1520338661084-68034d1e227a?w=100&h=100&fit=crop', services: 'Completo', duration: 75, date: 'Jue 22, 2:00 PM', status: 'accepted' as AppointmentStatus },
];

const ownerAppointments = [
  { id: '1', clientName: 'Carlos B.', time: '10:00 AM', status: 'accepted' as AppointmentStatus },
  { id: '2', clientName: 'Juan P.', time: '11:00 AM', status: 'pending' as AppointmentStatus },
  { id: '3', clientName: 'María G.', time: '2:00 PM', status: 'accepted' as AppointmentStatus },
];

export function AppointmentsPage() {
  const [role, setRole] = useState<'cliente' | 'dueño'>('cliente');
  const [clientTab, setClientTab] = useState<'prox' | 'hist'>('prox');

  return (
    <div className="min-h-screen bg-background-primary pb-20">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background-primary/95 backdrop-blur-md border-b border-border px-4 py-4">
        <div className="flex justify-between items-center max-w-6xl mx-auto">
          <h1 className="text-xl font-bold text-white">
            {role === 'cliente' ? 'Mis Citas' : 'Panel Dueño'}
          </h1>
          <RoleSwitch value={role} onChange={setRole} />
        </div>
        
        {role === 'cliente' ? (
          <div className="flex gap-6 mt-4 max-w-6xl mx-auto border-b border-border px-1">
            <button 
              className={`pb-2 text-sm font-medium transition-colors ${clientTab === 'prox' ? 'text-gold border-b-2 border-gold' : 'text-gray-400 hover:text-white'}`}
              onClick={() => setClientTab('prox')}
            >
              Próximas
            </button>
            <button 
              className={`pb-2 text-sm font-medium transition-colors ${clientTab === 'hist' ? 'text-gold border-b-2 border-gold' : 'text-gray-400 hover:text-white'}`}
              onClick={() => setClientTab('hist')}
            >
              Historial
            </button>
          </div>
        ) : (
          <div className="flex gap-6 mt-4 max-w-6xl mx-auto border-b border-border px-1">
            <button className="pb-2 text-sm font-medium text-gold border-b-2 border-gold">
              Citas Hoy
            </button>
            <button className="pb-2 text-sm font-medium text-gray-400 hover:text-white">
              Gestión
            </button>
          </div>
        )}
      </div>

      <div className="p-4 max-w-3xl mx-auto mt-2">
        {role === 'cliente' ? (
          <div className="space-y-4 animate-in fade-in">
            {clientAppointments.map(apt => (
              <div key={apt.id} className="bg-background-card rounded-2xl p-4 border border-border">
                <div className="flex justify-between items-start mb-3">
                  <StatusBadge status={apt.status} />
                  <span className="text-gray-400 text-sm font-medium">{apt.date}</span>
                </div>
                
                <div className="flex items-center gap-4 mb-4">
                  <img src={apt.barberPhoto} alt="Barber" className="w-12 h-12 rounded-full object-cover" />
                  <div>
                    <h4 className="text-white font-medium">{apt.barberName}</h4>
                    <p className="text-sm text-gray-400">{apt.services} ({apt.duration}min)</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  {apt.status === 'pending' && (
                    <Button variant="danger" size="sm" fullWidth>Cancelar</Button>
                  )}
                  {apt.status === 'accepted' && (
                    <Button variant="primary" size="sm" fullWidth>Completar (Simulador)</Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in">
            <div className="bg-background-card rounded-2xl p-4 border border-border">
              <h3 className="text-white font-medium mb-4 flex items-center gap-2">
                <span className="text-xl">📅</span> Vie 23
              </h3>
              
              <div className="space-y-0 divide-y divide-border border-t border-border pt-2">
                {ownerAppointments.map(apt => (
                  <div key={apt.id} className="py-4">
                    <div className="flex justify-between items-center mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-white font-bold min-w-[70px]">{apt.time}</span>
                        <StatusBadge status={apt.status} />
                      </div>
                      <span className="text-gray-300 font-medium">{apt.clientName}</span>
                    </div>
                    
                    <div className="flex gap-2 justify-end">
                      {apt.status === 'pending' ? (
                        <>
                          <Button variant="outline" size="sm" className="px-6 text-red-400 hover:text-red-300 border-red-500/30">Rechazar</Button>
                          <Button variant="primary" size="sm" className="px-6">Aceptar</Button>
                        </>
                      ) : (
                        <Button variant="secondary" size="sm" className="px-6">Marcar Completada</Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}