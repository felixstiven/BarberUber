import { cn } from '../../lib/utils';

export interface ToggleSwitchProps {
  leftLabel: string;
  rightLabel: string;
  value: 'local' | 'domicilio';
  onChange: (value: 'local' | 'domicilio') => void;
  className?: string;
}

export function ToggleSwitch({ leftLabel, rightLabel, value, onChange, className }: ToggleSwitchProps) {
  return (
    <div className={cn('flex items-center gap-1 p-1 bg-background-card border border-border rounded-2xl max-w-md w-full mx-auto', className)}>
      <button
        type="button"
        onClick={() => onChange('local')}
        className={cn(
          'flex-1 py-3 px-6 rounded-xl font-medium transition-colors text-sm md:text-base',
          value === 'local'
            ? 'bg-gold text-black shadow-sm'
            : 'text-gray-400 hover:text-white hover:bg-background-hover'
        )}
      >
        {leftLabel}
      </button>
      <button
        type="button"
        onClick={() => onChange('domicilio')}
        className={cn(
          'flex-1 py-3 px-6 rounded-xl font-medium transition-colors text-sm md:text-base',
          value === 'domicilio'
            ? 'bg-gold text-black shadow-sm'
            : 'text-gray-400 hover:text-white hover:bg-background-hover'
        )}
      >
        {rightLabel}
      </button>
    </div>
  );
}
