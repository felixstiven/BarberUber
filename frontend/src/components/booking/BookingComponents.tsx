import { cn } from '../../lib/utils';
import { Clock } from 'lucide-react';

export interface ServiceChipProps {
  name: string;
  price: number;
  duration: number; // minutos
  isSelected: boolean;
  onSelect: () => void;
  className?: string;
}

export function ServiceChip({ name, price, duration, isSelected, onSelect, className }: ServiceChipProps) {
  // Formato COP aproximado
  const formattedPrice = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  }).format(price);

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'w-full flex items-center justify-between p-4 rounded-2xl border transition-all text-left',
        isSelected
          ? 'bg-gold/10 border-gold'
          : 'bg-background-card border-border hover:border-gray-500',
        className
      )}
    >
      <div className="flex items-center gap-3">
        <div className={cn(
          'w-5 h-5 rounded flex items-center justify-center border',
          isSelected ? 'bg-gold border-gold text-black' : 'border-gray-500 bg-transparent'
        )}>
          {isSelected && (
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </div>
        <div>
          <h4 className="font-medium text-white">{name}</h4>
          <div className="flex items-center text-sm text-gray-400 mt-0.5">
            <Clock className="w-3.5 h-3.5 mr-1" />
            {duration} min
          </div>
        </div>
      </div>
      <div className="font-semibold text-white">
        {formattedPrice}
      </div>
    </button>
  );
}

export interface TimeSlotProps {
  time: string; // "10:00 AM"
  isAvailable: boolean;
  isSelected: boolean;
  onSelect: () => void;
}

export function TimeSlot({ time, isAvailable, isSelected, onSelect }: TimeSlotProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={!isAvailable}
      className={cn(
        'py-2.5 px-4 rounded-xl text-sm font-medium transition-all text-center border',
        isSelected
          ? 'bg-gold border-gold text-black shadow-sm'
          : isAvailable
            ? 'bg-background-card border-border text-white hover:border-gold hover:text-gold'
            : 'bg-background-card/50 border-border/50 text-gray-600 cursor-not-allowed'
      )}
    >
      {time}
    </button>
  );
}
