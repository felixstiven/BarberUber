import { Link } from 'react-router-dom';
import { MapPin, ShieldCheck, Clock } from 'lucide-react';
import { RatingStars } from '../ui/RatingStars';
import { cn } from '../../lib/utils';

export interface BarberCardProps {
  id: string;
  name: string;
  photo?: string;
  rating: number;
  reviewCount: number;
  priceRange?: string;
  distance?: string;
  address?: string;
  isKycVerified: boolean;
  serviceType?: 'local' | 'domicilio' | 'ambos';
  className?: string;
}

export function BarberCard({
  id,
  name,
  photo,
  rating,
  reviewCount,
  priceRange,
  distance,
  address,
  isKycVerified,
  serviceType,
  className
}: BarberCardProps) {
  return (
    <Link
      to={`/barbers/${id}`}
      className={cn(
        'group block bg-background-card rounded-2xl overflow-hidden border border-border hover:border-gold transition-all duration-300 hover:shadow-lg hover:shadow-gold/5',
        className
      )}
    >
      <div className="relative h-40 bg-background-hover overflow-hidden">
        {photo ? (
          <img 
            src={photo} 
            alt={name} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-500 bg-background-hover">
            <span className="text-4xl">✂️</span>
          </div>
        )}
        
        {/* Badges on image */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {serviceType && (
            <span className="bg-background-primary/80 backdrop-blur-md px-2 py-1 rounded-lg text-xs font-medium text-white border border-border/50">
              {serviceType === 'local' ? 'Local' : serviceType === 'domicilio' ? 'Domicilio' : 'Local y Domicilio'}
            </span>
          )}
        </div>
        
        {isKycVerified && (
          <div className="absolute top-2 right-2 bg-emerald-500/90 backdrop-blur-md p-1.5 rounded-full text-white shadow-sm" title="Identidad verificada">
            <ShieldCheck className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="flex justify-between items-start mb-1">
          <h4 className="text-white font-semibold text-lg truncate pr-2 group-hover:text-gold transition-colors">{name}</h4>
          {priceRange && (
            <span className="text-white font-medium whitespace-nowrap">{priceRange}</span>
          )}
        </div>

        <RatingStars rating={rating} reviewCount={reviewCount} size="sm" className="mb-3" />

        <div className="space-y-1.5">
          {(address || distance) && (
            <div className="flex items-center text-gray-400 text-xs">
              <MapPin className="w-3.5 h-3.5 mr-1.5 flex-shrink-0 text-gray-500" />
              <span className="truncate">{address || 'Ubicación no especificada'}</span>
              {distance && (
                <>
                  <span className="mx-1.5 text-gray-600">•</span>
                  <span className="font-medium text-gray-300">{distance}</span>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
