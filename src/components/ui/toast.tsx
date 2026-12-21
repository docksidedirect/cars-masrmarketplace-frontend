import React, { useState, createContext, useContext, useCallback } from 'react';
import { CheckCircle, AlertCircle, X, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';
interface Toast{id:string;message:string;type:'success'|'error'|'info';}
const ToastContext=createContext<{toast:(message:string,type?:'success'|'error'|'info')=>void}>({toast:()=>{}});
export function ToastProvider({children}:{children:React.ReactNode}){
  const {t}=useLanguage();
  const [toasts,setToasts]=useState<Toast[]>([]);
  const toast=useCallback((message:string,type:'success'|'error'|'info'='info')=>{
    const id=Math.random().toString(36).slice(2);
    setToasts(prev=>[...prev,{id,message,type}]);
    setTimeout(()=>setToasts(prev=>prev.filter(x=>x.id!==id)),4000);
  },[]);
  return <ToastContext.Provider value={{toast}}>{children}
    <div className="fixed bottom-4 end-4 start-4 z-[60] space-y-2 sm:start-auto sm:max-w-sm" aria-live="polite">
      {toasts.map(x=><div key={x.id} role="status" className={cn('flex items-center gap-3 rounded-lg border px-4 py-3 shadow-lift animate-slide-up',
        x.type==='success'&&'border-emerald-200 bg-emerald-50 text-emerald-900',
        x.type==='error'&&'border-red-200 bg-red-50 text-red-900',
        x.type==='info'&&'border-petrol-100 bg-petrol-50 text-petrol-900')}>
        {x.type==='success'&&<CheckCircle size={18} aria-hidden/>}
        {x.type==='error'&&<AlertCircle size={18} aria-hidden/>}
        {x.type==='info'&&<Info size={18} aria-hidden/>}
        <span className="flex-1 text-sm font-medium">{x.message}</span>
        <button onClick={()=>setToasts(prev=>prev.filter(y=>y.id!==x.id))} aria-label={t('dismiss')} className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md hover:bg-black/5"><X size={15}/></button>
      </div>)}
    </div>
  </ToastContext.Provider>;
}
export function useToast(){return useContext(ToastContext);}
