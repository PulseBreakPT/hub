import { useEffect, useState } from 'react';
import { List, ArrowUp } from 'lucide-react';
import { SIGNAL } from './mode';

// Use the index already rendered for this dossier. No duplicate links, menu
// state, or new browser history entry.
export function DossierSectionsReturn({target='dossier-sections'}) {
 return SIGNAL?<SectionReturn target={target}/>:null;
}
function SectionReturn({target}) {
 const [passed,setPassed]=useState(false);
 useEffect(()=>{
  const index=document.getElementById(target);
  if(!index)return undefined;
  let frame=0,last=false;
  const measure=()=>{
   frame=0;
   const next=index.getBoundingClientRect().bottom<=0;
   if(last!==next){last=next;setPassed(next);}
  };
  const queue=()=>{if(!frame)frame=requestAnimationFrame(measure);};
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(queue):null;
  observer?.observe(index.closest('article')||index);
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue,{passive:true});
  measure();
  return ()=>{
   window.removeEventListener('scroll',queue);
   window.removeEventListener('resize',queue);
   observer?.disconnect();
   if(frame)cancelAnimationFrame(frame);
  };
 },[target]);
 if(!passed)return null;
 return <button className="sg-section-return" type="button" onClick={()=>{
  const index=document.getElementById(target);
  if(!index)return;
  const destination=getComputedStyle(index).position==='sticky'
   ?index.closest('.sg-reading-layout')||index:index;
  index.focus({preventScroll:true});
  destination.scrollIntoView({block:'start',behavior:'instant'});
 }}><List size={17} aria-hidden="true"/> Page sections <ArrowUp size={14} aria-hidden="true"/></button>;
}

export function DossierReadingLayout({children}) {
 return SIGNAL?<div className="sg-reading-layout">{children}</div>:children;
}
