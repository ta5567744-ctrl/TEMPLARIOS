import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  size?: number;
  className?: string;
  text?: string;
}

export function LoadingSpinner({ size = 24, className = '', text }: LoadingSpinnerProps) {
  return (
    <div className={`flex flex-col items-center justify-center p-4 ${className}`}>
      <Loader2 
        size={size} 
        className="animate-spin text-[var(--color-templario-gold)]" 
      />
      {text && (
        <p className="mt-2 text-sm text-gray-500 font-medium animate-pulse">
          {text}
        </p>
      )}
    </div>
  );
}
