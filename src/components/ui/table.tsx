import React from 'react';
import { cn } from '@/lib/utils';

export function Table({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-100">
      <table className={cn('w-full text-sm', className)}>{children}</table>
    </div>
  );
}

export function TableHead({ children, className }: { children: React.ReactNode; className?: string }) {
  return <thead className={cn('bg-gray-50 border-b border-gray-100', className)}>{children}</thead>;
}

export function TableBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <tbody className={cn('divide-y divide-gray-100', className)}>{children}</tbody>;
}

export function TableRow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <tr className={cn('hover:bg-gray-50/50 transition-colors', className)}>{children}</tr>;
}

export function TableCell({ children, className, align = 'left' }: { children: React.ReactNode; className?: string; align?: 'left' | 'center' | 'right' }) {
  return <td className={cn('px-6 py-4 whitespace-nowrap', align === 'center' && 'text-center', align === 'right' && 'text-right', className)}>{children}</td>;
}

export function TableHeader({ children, className, align = 'left' }: { children: React.ReactNode; className?: string; align?: 'left' | 'center' | 'right' }) {
  return <th className={cn('px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider', align === 'center' && 'text-center', align === 'right' && 'text-right', className)}>{children}</th>;
}
