import { Star } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface RatingStarsProps {
  rating: number;
  reviewCount?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function RatingStars({ rating, reviewCount, size = 'md', className }: RatingStarsProps) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;
  
  const sizeClasses = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  const textClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  const iconClass = sizeClasses[size];
  const textSizeClass = textClasses[size];

  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <div className="flex items-center">
        {[...Array(5)].map((_, i) => {
          if (i < fullStars) {
            return <Star key={i} className={cn(iconClass, 'fill-gold text-gold')} />;
          }
          if (i === fullStars && hasHalfStar) {
            return (
              <div key={i} className="relative">
                <Star className={cn(iconClass, 'text-gray-600')} />
                <div className="absolute inset-0 overflow-hidden w-1/2">
                  <Star className={cn(iconClass, 'fill-gold text-gold')} />
                </div>
              </div>
            );
          }
          return <Star key={i} className={cn(iconClass, 'text-gray-600')} />;
        })}
      </div>
      
      <div className={cn('flex items-center gap-1 font-medium', textSizeClass)}>
        <span className="text-white">{rating.toFixed(1)}</span>
        {reviewCount !== undefined && (
          <span className="text-gray-400 font-normal">({reviewCount})</span>
        )}
      </div>
    </div>
  );
}
