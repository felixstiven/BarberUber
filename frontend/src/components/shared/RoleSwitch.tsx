import { cn } from '../../lib/utils';
import { User, Scissors } from 'lucide-react';

export interface RoleSwitchProps {
  value: 'client' | 'barber';
  onChange?: (value: 'client' | 'barber') => void;
  className?: string;
}

export function RoleSwitch({ value, onChange, className }: RoleSwitchProps) {
  const isReadOnly = !onChange;

  return (
    <div className={cn('flex items-center bg-background-card border border-border rounded-xl p-1', className)}>
      <button
        type="button"
        onClick={() => onChange?.('client')}
        disabled={isReadOnly}
        className={cn(
          'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
          value === 'client'
            ? 'bg-gold text-black shadow-sm'
            : 'text-gray-400 hover:text-white',
          isReadOnly && value !== 'client' && 'hidden sm:flex opacity-50'
        )}
      >
        <User className="w-4 h-4" />
        <span className="hidden sm:inline">Cliente</span>
      </button>
      <button
        type="button"
        onClick={() => onChange?.('barber')}
        disabled={isReadOnly}
        className={cn(
          'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
          value === 'barber'
            ? 'bg-gold text-black shadow-sm'
            : 'text-gray-400 hover:text-white',
          isReadOnly && value !== 'barber' && 'hidden sm:flex opacity-50'
        )}
      >
        <Scissors className="w-4 h-4" />
        <span className="hidden sm:inline">Barbero</span>
      </button>
    </div>
  );
}
