import React, { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement>{label?:string;error?:string;options:{value:string;label:string}[];}
export const Select=React.forwardRef<HTMLSelectElement,SelectProps>(({label,error,options,className,id,...props},ref)=>{
  const autoId=useId(); const inputId=id||autoId;
  return <div className="space-y-1.5">
    {label && <label htmlFor={inputId} className="block text-sm font-semibold text-stone-800">{label}{props.required && <span className="ms-0.5 text-red-600" aria-hidden>*</span>}</label>}
    <div className="relative">
      <select ref={ref} id={inputId} aria-invalid={!!error||undefined}
        className={cn('min-h-[44px] w-full appearance-none rounded-lg border border-stone-300 bg-white py-2.5 pe-10 ps-3.5 text-ink transition focus:border-petrol-700 focus:outline-none focus:ring-2 focus:ring-petrol-700/20',error&&'border-red-400 focus:border-red-500 focus:ring-red-500/20',className)} {...props}>
        {options.map(opt=><option key={opt.value} value={opt.value}>{opt.label}</option>)}
      </select>
      <ChevronDown size={16} aria-hidden className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-stone-500"/>
    </div>
    {error && <p className="text-xs text-red-600">{error}</p>}
  </div>;
});
Select.displayName='Select';
