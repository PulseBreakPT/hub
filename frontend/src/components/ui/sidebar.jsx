// Hub-compatible JSX adaptation of shadcn/ui (MIT), upstream 4057453399be6b9737a1645da46a78acc415c93a.
import { cn } from "@/lib/utils";
import { createContext,useContext,useState } from 'react';
import { Button } from './button';
const Context=createContext(null);
export function SidebarProvider({children,defaultOpen=true}) { const [open,setOpen]=useState(defaultOpen);return <Context.Provider value={{open,setOpen}}>{children}</Context.Provider>; }
export function useSidebar(){return useContext(Context);}
export function Sidebar({className,children,...props}){const state=useSidebar();return <aside data-slot="sidebar" hidden={state?.open===false} className={cn('min-w-0 border-r border-border bg-background',className)} {...props}>{children}</aside>;}
export function SidebarTrigger({children='Toggle sidebar',...props}){const state=useSidebar();return <Button variant="ghost" aria-expanded={state?.open} onClick={()=>state?.setOpen(!state.open)} {...props}>{children}</Button>;}
