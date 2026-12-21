import React, { useState, createContext, useContext } from 'react';
import { cn } from '@/lib/utils';
const TabsContext=createContext<{activeTab:string;setActiveTab:(v:string)=>void}>({activeTab:'',setActiveTab:()=>{}});
export function Tabs({defaultValue,children,className}:{defaultValue:string;children:React.ReactNode;className?:string}){
  const [activeTab,setActiveTab]=useState(defaultValue);
  return <TabsContext.Provider value={{activeTab,setActiveTab}}><div className={className}>{children}</div></TabsContext.Provider>;
}
export function TabList({children,className}:{children:React.ReactNode;className?:string}){
  return <div role="tablist" className={cn('scrollbar-hide flex gap-1 overflow-x-auto rounded-lg border border-stone-200 bg-sand-100 p-1',className)}>{children}</div>;
}
export function TabTrigger({value,children,className}:{value:string;children:React.ReactNode;className?:string}){
  const {activeTab,setActiveTab}=useContext(TabsContext); const active=activeTab===value;
  return <button role="tab" aria-selected={active} onClick={()=>setActiveTab(value)}
    className={cn('min-h-[44px] flex-1 whitespace-nowrap rounded-md px-4 py-2 text-sm font-semibold transition',active?'bg-white text-petrol-800 shadow-card':'text-stone-600 hover:text-ink',className)}>{children}</button>;
}
export function TabContent({value,children,className}:{value:string;children:React.ReactNode;className?:string}){
  const {activeTab}=useContext(TabsContext);
  if(activeTab!==value) return null;
  return <div role="tabpanel" className={cn('animate-fade-in',className)}>{children}</div>;
}
