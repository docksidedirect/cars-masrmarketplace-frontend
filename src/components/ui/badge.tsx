import React from 'react';
import { cn } from '@/lib/utils';
interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>{variant?:'default'|'success'|'warning'|'error'|'info'|'outline';size?:'sm'|'md';}
export function Badge({children,variant='default',size='sm',className,...props}:BadgeProps){
  const variants={default:'border-stone-200 bg-stone-100 text-stone-700',success:'border-emerald-200 bg-emerald-50 text-emerald-800',warning:'border-amber-200 bg-amber-50 text-amber-800',error:'border-red-200 bg-red-50 text-red-700',info:'border-petrol-100 bg-petrol-50 text-petrol-800',outline:'border-stone-300 bg-white/90 text-stone-700'};
  const sizes={sm:'px-2.5 py-0.5 text-xs',md:'px-3 py-1 text-sm'};
  return <span className={cn('inline-flex items-center gap-1 rounded-full border font-semibold',variants[variant],sizes[size],className)} {...props}>{children}</span>;
}
