import React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-templario-gold disabled:pointer-events-none disabled:opacity-50',
          {
            'bg-[var(--color-templario-gold)] text-black hover:bg-[var(--color-templario-gold-dark)]': variant === 'primary',
            'bg-[var(--color-templario-black)] text-white hover:bg-gray-800': variant === 'secondary',
            'border border-[var(--color-templario-gray)] bg-transparent hover:bg-[var(--color-templario-gray-light)] text-[var(--color-templario-black)]': variant === 'outline',
            'hover:bg-[var(--color-templario-gray-light)] text-[var(--color-templario-black)]': variant === 'ghost',
            'bg-red-600 text-white hover:bg-red-700': variant === 'danger',
            'h-9 px-3 text-sm': size === 'sm',
            'h-10 px-4 py-2': size === 'md',
            'h-11 px-8 text-lg': size === 'lg',
          },
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
