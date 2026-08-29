import React from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helper?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helper, className, ...props }, ref) => {
    return (
      <div className="space-y-1.5">
        {label && (
          <label className="block text-sm font-medium text-gray-700">
            {label}
            {props.required && <span className="text-red-500 ml-0.5">*</span>}
          </label>
        )}
        <input
          ref={ref}
          className={cn(
            'w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-900 placeholder-gray-400',
            'focus:outline-none focus:ring-2 focus:ring-[var(--tenant-color)]/20 focus:border-[var(--tenant-color)]',
            'transition-all duration-200',
            error && 'border-red-300 focus:border-red-500 focus:ring-red-500/20',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-red-500">{error}</p>}
        {helper && !error && <p className="text-xs text-gray-400">{helper}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';
