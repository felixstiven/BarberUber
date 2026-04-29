import { cn } from '../../lib/utils';

export type AppointmentStatus = 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled' | 'en_camino' | 'arriving' | 'en_servicio';

interface StatusBadgeProps {
  status: AppointmentStatus;
  className?: string;
}

const statusMap: Record<AppointmentStatus, { label: string; classes: string }> = {
  pending: {
    label: 'Pendiente',
    classes: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  },
  accepted: {
    label: 'Confirmada',
    classes: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  },
  rejected: {
    label: 'Rechazada',
    classes: 'bg-red-500/10 text-red-500 border-red-500/20',
  },
  completed: {
    label: 'Completada',
    classes: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  },
  cancelled: {
    label: 'Cancelada',
    classes: 'bg-gray-500/10 text-gray-500 border-gray-500/20',
  },
  en_camino: {
    label: 'En camino',
    classes: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
  },
  arriving: {
    label: 'Llegando',
    classes: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  },
  en_servicio: {
    label: 'En servicio',
    classes: 'bg-gold/10 text-gold border-gold/20',
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusMap[status] || statusMap.pending;


  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border',
      config.classes,
      className
    )}>
      {config.label}
    </span>
  );
}
