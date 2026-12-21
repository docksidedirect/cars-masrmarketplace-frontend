import React from 'react';
import { cn } from '@/lib/utils';
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary'|'secondary'|'outline'|'ghost'|'danger'; size?: 'sm'|'md'|'lg';
  isLoading?: boolean; leftIcon?: React.ReactNode; rightIcon?: React.ReactNode;
}
export function Button({children,variant='primary',size='md',isLoading=false,leftIcon,rightIcon,className,disabled,...props}:ButtonProps){
  const variants={
    primary:'btn-primary', secondary:'btn-secondary',
    outline:'min-h-[44px] rounded-lg border border-stone-300 bg-white px-5 py-2.5 font-semibold text-stone-800 transition hover:border-petrol-700 hover:text-petrol-700 active:scale-[0.99]',
    ghost:'min-h-[44px] rounded-lg px-4 py-2 font-medium text-stone-700 transition hover:bg-sand-100',
    danger:'min-h-[44px] rounded-lg bg-red-600 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-red-700 active:scale-[0.99]',
  };
  const sizes={sm:'min-h-[40px] px-4 py-2 text-sm',md:'',lg:'px-7 py-3.5 text-lg'};
  return <button className={cn('inline-flex items-center justify-center gap-2',variants[variant],sizes[size],(isLoading||disabled)&&'cursor-not-allowed opacity-50',className)} disabled={isLoading||disabled} aria-busy={isLoading||undefined} {...props}>
    {isLoading && <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" aria-hidden><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>}
    {!isLoading && leftIcon}{children}{!isLoading && rightIcon}
  </button>;
}
