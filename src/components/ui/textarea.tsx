import React, { useId } from 'react';
import { cn } from '@/lib/utils';
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement>{label?:string;error?:string;}
export const Textarea=React.forwardRef<HTMLTextAreaElement,TextareaProps>(({label,error,className,id,...props},ref)=>{
  const autoId=useId(); const inputId=id||autoId;
  return <div className="space-y-1.5">
    {label && <label htmlFor={inputId} className="block text-sm font-semibold text-stone-800">{label}{props.required && <span className="ms-0.5 text-red-600" aria-hidden>*</span>}</label>}
    <textarea ref={ref} id={inputId} aria-invalid={!!error||undefined}
      className={cn('min-h-[100px] w-full resize-y rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-ink placeholder:text-stone-400 transition focus:border-petrol-700 focus:outline-none focus:ring-2 focus:ring-petrol-700/20',error&&'border-red-400 focus:border-red-500 focus:ring-red-500/20',className)} {...props}/>
    {error && <p className="text-xs text-red-600">{error}</p>}
  </div>;
});
Textarea.displayName='Textarea';
