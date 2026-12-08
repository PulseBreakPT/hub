import {useId,useSyncExternalStore} from 'react';
import {X} from 'lucide-react';
import {Popover,PopoverTrigger,PopoverContent} from './ui/popover';
import {Sheet,SheetTrigger,SheetContent,SheetHeader,SheetTitle,SheetDescription} from './ui/sheet';
const hasWide=()=>typeof window!=='undefined'&&window.matchMedia('(min-width:851px)').matches;
const watch=onChange=>{
 const mq=window.matchMedia('(min-width:851px)');
 mq.addEventListener('change',onChange);
 return ()=>mq.removeEventListener('change',onChange);
};
export const referenceCataloguePaths=new Set([
 '/weapons','/characters','/wildlife','/wildlife/study','/locations','/properties','/shops','/style/clothes','/style/stores','/secrets','/activities','/news',
 '/collectibles','/collectibles/cards','/collectibles/cards/sets','/collectibles/flamingos','/collectibles/waink','/collectibles/stunts','/collectibles/reading',
 '/collectibles/diving','/collectibles/meditation','/activities/minigames','/activities/racing','/challenges','/trophies',
]);
export function ReferenceFilters({open,onOpenChange,trigger,title,fields,countLabel,showId}) {
 const wide=useSyncExternalStore(watch,hasWide,()=>false),id=useId();
 const footer=<div className="reference-filter-foot"><button type="button" className="btn btn-peach" data-testid={showId} onClick={()=>onOpenChange(false)}>{countLabel}</button></div>;
 if(wide)return <Popover modal open={open} onOpenChange={onOpenChange}>
  <PopoverTrigger asChild>{trigger}</PopoverTrigger>
  <PopoverContent className="reference-filter-pop" aria-labelledby={id} align="end" side="bottom" sideOffset={10} collisionPadding={14}>
   <header><h2 id={id}>{title}</h2><button className="article-action" type="button" onClick={()=>onOpenChange(false)} aria-label="Close filters"><X size={18}/></button></header>
   <div className="reference-filter-fields">{fields}</div>{footer}
  </PopoverContent>
 </Popover>;
 return <Sheet open={open} onOpenChange={onOpenChange}>
  <SheetTrigger asChild>{trigger}</SheetTrigger>
  <SheetContent side="bottom" className="catalogue-filter-sheet reference-filter-sheet" overlayClassName="catalogue-filter-overlay">
   <SheetHeader className="catalogue-sheet-header"><SheetTitle>{title}</SheetTitle><SheetDescription>Choose what to show in the catalogue.</SheetDescription></SheetHeader>
   <div className="catalogue-sheet-scroll">{fields}</div>{footer}
  </SheetContent>
 </Sheet>;
}
