import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/i18n/LanguageContext';
interface ModalProps{isOpen:boolean;onClose:()=>void;title?:string;description?:string;children:React.ReactNode;size?:'sm'|'md'|'lg'|'xl';}
export function Modal({isOpen,onClose,title,description,children,size='md'}:ModalProps){
  const {t}=useLanguage();
  useEffect(()=>{
    if(!isOpen) return;
    document.body.style.overflow='hidden';
    const onKey=(e:KeyboardEvent)=>{ if(e.key==='Escape') onClose(); };
    window.addEventListener('keydown',onKey);
    return ()=>{ document.body.style.overflow=''; window.removeEventListener('keydown',onKey); };
  },[isOpen,onClose]);
  if(!isOpen) return null;
  const sizes={sm:'max-w-md',md:'max-w-lg',lg:'max-w-2xl',xl:'max-w-4xl'};
  return <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
    <div className="absolute inset-0 bg-petrol-950/60" onClick={onClose} aria-hidden/>
    <div role="dialog" aria-modal="true" aria-label={title} className={cn('relative max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-lift animate-slide-up sm:rounded-2xl',sizes[size])}>
      {(title||description) && <div className="sticky top-0 z-10 border-b border-stone-100 bg-white px-5 py-4 sm:px-6">
        <div className="flex items-start justify-between gap-4">
          <div>{title && <h3 className="text-lg font-bold text-ink">{title}</h3>}{description && <p className="mt-1 text-sm text-stone-600">{description}</p>}</div>
          <button onClick={onClose} aria-label={t('close')} className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-stone-500 transition hover:bg-sand-100 hover:text-ink"><X size={20}/></button>
        </div>
      </div>}
      <div className="p-5 sm:p-6">{children}</div>
    </div>
  </div>;
}
