import React from 'react';
import { cn } from '@/lib/utils';
interface CardProps extends React.HTMLAttributes<HTMLDivElement>{}
export function Card({children,className,...props}:CardProps){return <div className={cn('rounded-xl border border-stone-200/80 bg-white shadow-card',className)} {...props}>{children}</div>;}
export function CardContent({children,className,...props}:CardProps){return <div className={cn('p-5 sm:p-6',className)} {...props}>{children}</div>;}
export function CardHeader({children,className,...props}:CardProps){return <div className={cn('px-5 pt-5 pb-2 sm:px-6 sm:pt-6',className)} {...props}>{children}</div>;}
export function CardTitle({children,className,...props}:CardProps){return <h3 className={cn('text-lg font-bold text-ink',className)} {...props}>{children}</h3>;}
export function CardDescription({children,className,...props}:CardProps){return <p className={cn('mt-1 text-sm text-stone-600',className)} {...props}>{children}</p>;}
