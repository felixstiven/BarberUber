import { cn } from '../../lib/utils';
import { Clock, CheckCircle2, Truck, Scissors, XCircle } from 'lucide-react';

export type AppointmentStatus = 
  | 'pending' 
  | 'accepted' 
  | 'en_camino' 
  | 'llegando' 
  | 'en_servicio' 
  | 'completed' 
  | 'cancelled' 
  | 'rejected';

export interface StatusBadgeProps {
  status: AppointmentStatus;
  className?: string;
}

const statusConfig: Record<AppointmentStatus, { label: string; className: string; icon: React.ElementType }> = {
  pending: { label: 'Pendiente', className: 'bg-status-pending/10 text-status-pending border-status-pending/20', icon: Clock },
  accepted: { label: 'Aceptada', className: 'bg-status-accepted/10 text-status-accepted border-status-accepted/20', icon: CheckCircle2 },
  en_camino: { label: 'En Camino', className: 'bg-status-en_camino/10 text-status-en_camino border-status-en_camino/20', icon: Truck },
  llegando: { label: 'Llegando', className: 'bg-status-arriving/10 text-status-arriving border-status-arriving/20', icon: Truck },
  en_servicio: { label: 'En Servicio', className: 'bg-status-en_servicio/10 text-status-en_servicio border-status-en_servicio/20', icon: Scissors },
  completed: { label: 'Completada', className: 'bg-status-completed/10 text-status-completed border-status-completed/20', icon: CheckCircle2 },
  cancelled: { label: 'Cancelada', className: 'bg-status-cancelled/10 text-status-cancelled border-status-cancelled/20', icon: XCircle },
  rejected: { label: 'Rechazada', className: 'bg-status-rejected/10 text-status-rejected border-status-rejected/20', icon: XCircle },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.pending;
  const Icon = config.icon;

  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border',
      config.className,
      className
    )}>
      <Icon className="w-3.5 h-3.5" />
      {config.label}
    </span>
  );
}
