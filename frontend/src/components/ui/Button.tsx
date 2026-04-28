import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  fullWidth?: boolean;
  children: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, disabled, fullWidth, children, ...props }, ref) => {
    const baseStyles =
      'inline-flex items-center justify-center font-semibold rounded-2xl transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background-primary disabled:opacity-50 disabled:cursor-not-allowed';

    const variants = {
      primary: 'bg-gold hover:bg-gold-dark text-black focus:ring-gold',
      secondary: 'bg-background-card border border-border text-white hover:bg-background-hover focus:ring-gray-500',
      outline: 'border border-border text-white hover:bg-background-card focus:ring-gray-500',
      ghost: 'text-gray-400 hover:text-white hover:bg-background-card focus:ring-gray-500',
      danger: 'bg-red-500/10 text-red-500 hover:bg-red-500/20 focus:ring-red-500',
    };

    const sizes = {
      sm: 'px-4 py-2 text-sm',
      md: 'px-6 py-3 text-sm md:text-base',
      lg: 'px-8 py-4 text-base md:text-lg',
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], fullWidth ? 'w-full' : '', className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5" />
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';