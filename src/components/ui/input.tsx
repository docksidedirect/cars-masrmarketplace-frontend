import React, { useId } from 'react';
import { cn } from '@/lib/utils';
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement>{label?:string;error?:string;helper?:string;}
export const Input=React.forwardRef<HTMLInputElement,InputProps>(({label,error,helper,className,id,...props},ref)=>{
  const autoId=useId(); const inputId=id||autoId; const msgId=`${inputId}-msg`;
  return <div className="space-y-1.5">
    {label && <label htmlFor={inputId} className="block text-sm font-semibold text-stone-800">{label}{props.required && <span className="ms-0.5 text-red-600" aria-hidden>*</span>}</label>}
    <input ref={ref} id={inputId} aria-invalid={!!error||undefined} aria-describedby={error||helper?msgId:undefined}
      className={cn('min-h-[44px] w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-ink placeholder:text-stone-400 transition focus:border-petrol-700 focus:outline-none focus:ring-2 focus:ring-petrol-700/20',error&&'border-red-400 focus:border-red-500 focus:ring-red-500/20',className)} {...props}/>
    {(error||helper) && <p id={msgId} className={cn('text-xs',error?'text-red-600':'text-stone-500')}>{error||helper}</p>}
  </div>;
});
Input.displayName='Input';
