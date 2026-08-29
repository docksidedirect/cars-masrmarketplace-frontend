import React from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className,
  disabled,
  ...props
}: ButtonProps) {
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    outline: 'px-6 py-3 rounded-xl font-semibold border-2 border-gray-200 text-gray-700 hover:border-[var(--tenant-color)] hover:text-[var(--tenant-color)] transition-all duration-200 active:scale-[0.98]',
    ghost: 'px-4 py-2 rounded-xl font-medium text-gray-600 hover:bg-gray-100 transition-colors',
    danger: 'px-6 py-3 rounded-xl font-semibold bg-red-500 text-white hover:bg-red-600 transition-all duration-200 shadow-sm active:scale-[0.98]',
  };

  const sizes = {
    sm: 'text-sm px-4 py-2',
    md: 'text-base',
    lg: 'text-lg px-8 py-4',
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200',
        variants[variant],
        size !== 'md' && sizes[size],
        (isLoading || disabled) && 'opacity-50 cursor-not-allowed',
        className
      )}
      disabled={isLoading || disabled}
      {...props}
    >
      {isLoading && (
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {!isLoading && leftIcon}
      {children}
      {!isLoading && rightIcon}
    </button>
  );
}
