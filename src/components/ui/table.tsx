import React from 'react';
import { cn } from '@/lib/utils';
export function Table({children,className}:{children:React.ReactNode;className?:string}){
  return <div className="overflow-x-auto"><table className={cn('w-full min-w-[640px] text-sm',className)}>{children}</table></div>;
}
export function TableHead({children,className}:{children:React.ReactNode;className?:string}){return <thead className={cn('border-b border-stone-200 bg-sand-100',className)}>{children}</thead>;}
export function TableBody({children,className}:{children:React.ReactNode;className?:string}){return <tbody className={cn('divide-y divide-stone-100',className)}>{children}</tbody>;}
export function TableRow({children,className}:{children:React.ReactNode;className?:string}){return <tr className={cn('transition-colors hover:bg-sand-50',className)}>{children}</tr>;}
export function TableCell({children,className,align='left'}:{children:React.ReactNode;className?:string;align?:'left'|'center'|'right'}){
  return <td className={cn('whitespace-nowrap px-4 py-3.5 text-start sm:px-5',align==='center'&&'text-center',align==='right'&&'text-end',className)}>{children}</td>;
}
export function TableHeader({children,className,align='left'}:{children:React.ReactNode;className?:string;align?:'left'|'center'|'right'}){
  return <th scope="col" className={cn('whitespace-nowrap px-4 py-3 text-start text-xs font-bold uppercase tracking-wide text-stone-600 sm:px-5',align==='center'&&'text-center',align==='right'&&'text-end',className)}>{children}</th>;
}
