import { useState } from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { MapArtwork } from './DossierArtwork';
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from './ui/sheet';
import { dossierMapPlan } from '../lib/dossierMapArt.mjs';

function Preview({ plan, title }) {
 const [failed,setFailed]=useState(false);
 if(failed)return <p className="catalogue-map-status" role="status">Map preview unavailable. You can still open the interactive map below.</p>;
 return <figure className="catalogue-map-figure">
  <MapArtwork plan={plan} title={title} linkToPin={false} onFail={()=>setFailed(true)}/>
 </figure>;
}

export function CatalogueMapAction({entry:e,href,placement='catalogue'}) {
 const candidate=dossierMapPlan(e.source_map);
 const plan=candidate?.map===href?candidate:null;
 const isDossier=placement==='dossier';
 const actionClass=isDossier?'btn btn-peach sg-dossier-map-action':'text-link-row';
 const testId=isDossier?'dossier-map-shortcut':`entry-map-${e.slug}`;
 if(!plan)return <a href={href} target="_blank" rel="noreferrer" className={actionClass} data-testid={testId}>Open on source map <MapPin size={15} aria-hidden="true"/></a>;
 const place=[...new Set([e.source_area,e.source_county].filter(Boolean))].join(' · ');
 return <Sheet>
  <SheetTrigger asChild>
   <button type="button" className={isDossier?actionClass:actionClass+' catalogue-map-trigger'} data-testid={testId}>Preview on map <MapPin size={15} aria-hidden="true"/></button>
  </SheetTrigger>
  <SheetContent side="bottom" className="catalogue-map-sheet" overlayClassName="catalogue-map-overlay" data-testid="catalogue-map-sheet">
   <header className="catalogue-map-header">
    <SheetTitle>{e.title}</SheetTitle>
    <SheetDescription>{place||'Reported GTA VI location'}</SheetDescription>
   </header>
   <Preview key={plan.map} plan={plan} title={e.title}/>
   <a className="btn btn-peach catalogue-map-open" data-testid="catalogue-map-open" href={plan.map} target="_blank" rel="noreferrer">
    Open interactive source map <ArrowUpRight size={16} aria-hidden="true"/>
   </a>
  </SheetContent>
 </Sheet>;
}
