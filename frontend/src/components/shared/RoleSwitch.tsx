import { cn } from '../../lib/utils';
import { User, Shield } from 'lucide-react';

export interface RoleSwitchProps {
  value: 'cliente' | 'dueño';
  onChange: (value: 'cliente' | 'dueño') => void;
  className?: string;
}

export function RoleSwitch({ value, onChange, className }: RoleSwitchProps) {
  return (
    <div className={cn('flex items-center bg-background-card border border-border rounded-xl p-1', className)}>
      <button
        onClick={() => onChange('cliente')}
        className={cn(
          'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
          value === 'cliente'
            ? 'bg-gold text-black shadow-sm'
            : 'text-gray-400 hover:text-white'
        )}
      >
        <User className="w-4 h-4" />
        <span className="hidden sm:inline">Cliente</span>
      </button>
      <button
        onClick={() => onChange('dueño')}
        className={cn(
          'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
          value === 'dueño'
            ? 'bg-gold text-black shadow-sm'
            : 'text-gray-400 hover:text-white'
        )}
      >
        <Shield className="w-4 h-4" />
        <span className="hidden sm:inline">Dueño</span>
      </button>
    </div>
  );
}
