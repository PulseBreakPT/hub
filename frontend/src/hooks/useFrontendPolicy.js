import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { FRONTEND_POLICY as policy, anchorId, editableTarget, mayWarm, pageWindow, rememberBounded } from '../lib/frontendPolicy.mjs';

const positions=new Map(), windows=new Map();

export function useCatalogueWindow(scope, step=policy.catalogueBatch) {
 const {key,pathname,search}=useLocation(), action=useNavigationType();
 const view=pathname+search, slot=scope+':'+key;
 const [page,setPage]=useState(()=>({view,limit:pageWindow({action,key:slot,view,memory:windows,step})}));
 const limit=page.view===view?page.limit:pageWindow({action,key:slot,view,memory:windows,step});
 useLayoutEffect(()=>{
   rememberBounded(windows,slot,{view,limit});
 },[slot,view,limit]);
 const reset=()=>setPage({view,limit:step});
 const more=()=>setPage({view,limit:limit+step});
 return [limit,more,reset];
}

const go=top=>window.scrollTo({top,left:0,behavior:'instant'});
export function useRouteExperience(frame) {
 const {key,pathname,hash,state}=useLocation(), action=useNavigationType();
 const previous=useRef(null);
 useLayoutEffect(()=>{
   const initial=window.history.scrollRestoration;
   window.history.scrollRestoration='manual';
   return ()=>{window.history.scrollRestoration=initial;};
 },[]);
 useLayoutEffect(()=>{
   const last=previous.current;
   const pageChanged=last?.pathname!==pathname;
   previous.current={pathname,hash};
   const target=anchorId(hash);
   let applyHash=!!target&&(pageChanged||last?.hash!==hash||action==='POP');
   const fallback=state?.restoreDossierScroll;
   const saved=action==='POP'?positions.get(key):typeof fallback==='number'&&Number.isFinite(fallback)&&fallback>=0?fallback:undefined;
   let y=window.scrollY, raf=0, timer=0, observer, restoring=applyHash||saved!==undefined;
   const root=frame.current;
   const stop=()=>{restoring=false;observer?.disconnect();clearTimeout(timer);if(raf)cancelAnimationFrame(raf);raf=0;};
   const run=()=>{
     raf=0;
     if(!root?.isConnected){stop();return;}
     if(applyHash){
       const el=document.getElementById(target);
       if(el){
         el.scrollIntoView({block:'start',behavior:'instant'});
         if(action!=='POP'&&state?.focusRouteAnchor===target&&root.contains(el)&&el.getAttribute('tabindex')==='-1')el.focus({preventScroll:true});
         y=window.scrollY;stop();return;
       }
       if(saved===undefined)return;
       applyHash=false;
     }
     if(root.querySelector('[data-testid=page-loading]'))return;
     const max=Math.max(0,document.documentElement.scrollHeight-window.innerHeight);
     if(saved<=max+2){go(saved);y=window.scrollY;stop();}
   };
   const queue=()=>{if(restoring&&!raf)raf=requestAnimationFrame(run);};
   const onScroll=()=>{if(!restoring)y=window.scrollY;};
   const cancelForInput=event=>{
     if(event.type==='keydown'&&!['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key))return;
     stop();y=window.scrollY;
   };
   if(pageChanged&&!restoring)go(0);
   if(pageChanged&&last&&action!=='POP'&&!target&&!restoring)root?.focus({preventScroll:true});
   y=window.scrollY;
   if(restoring&&root){
     observer=new MutationObserver(queue);observer.observe(root,{childList:true,subtree:true});
     timer=window.setTimeout(()=>{if(!applyHash&&saved!==undefined)go(saved);y=window.scrollY;stop();},policy.restoreDeadline);
     queue();
   }
   window.addEventListener('scroll',onScroll,{passive:true});
   for(const event of ['wheel','touchstart','keydown'])window.addEventListener(event,cancelForInput,{passive:true});
   return ()=>{
     rememberBounded(positions,key,y);
     stop();window.removeEventListener('scroll',onScroll);
     for(const event of ['wheel','touchstart','keydown'])window.removeEventListener(event,cancelForInput);
   };
 },[action,frame,hash,key,pathname,state]);
}

export function useInputEnvironment() {
 useEffect(()=>{
   const viewport=window.visualViewport;
   const root=document.documentElement;
   let raf=0, keyboard=false;
   const sync=()=>{
     raf=0;
     const height=viewport?Math.round(viewport.height):window.innerHeight;
     const inset=Math.max(0,Math.round(window.innerHeight-height-(viewport?.offsetTop||0)));
     const typing=editableTarget(document.activeElement);
     const next=typing&&inset>=policy.keyboardInset&&(viewport?.scale||1)<=1.05;
     if(keyboard!==next){keyboard=next;root.toggleAttribute('data-hub-keyboard',keyboard);}
     if(keyboard){root.style.setProperty('--hub-visual-height',height+'px');root.style.setProperty('--hub-keyboard-inset',inset+'px');}
     else{root.style.removeProperty('--hub-visual-height');root.style.removeProperty('--hub-keyboard-inset');}
   };
   const queue=()=>{if(!raf)raf=requestAnimationFrame(sync);};
   for(const name of ['focusin','focusout'])document.addEventListener(name,queue);
   window.addEventListener('resize',queue,{passive:true});
   viewport?.addEventListener('resize',queue,{passive:true});
   viewport?.addEventListener('scroll',queue,{passive:true});
   return ()=>{
     if(raf)cancelAnimationFrame(raf);
     for(const name of ['focusin','focusout'])document.removeEventListener(name,queue);
     window.removeEventListener('resize',queue);
     viewport?.removeEventListener('resize',queue);viewport?.removeEventListener('scroll',queue);
     root.removeAttribute('data-hub-keyboard');root.style.removeProperty('--hub-visual-height');root.style.removeProperty('--hub-keyboard-inset');
   };
 },[]);
}

export function useRouteWarmup(warm) {
 useEffect(()=>{
   let timer=0, intent=null, warmed=false;
   const cancel=()=>{clearTimeout(timer);intent=null;};
   const schedule=event=>{
     if(warmed||event.type==='pointerover'&&event.pointerType!=='mouse')return;
     const link=event.target?.closest?.('a[href]');
     if(!link||link===intent||link.target||link.origin!==location.origin||link.pathname===location.pathname||link.hash||link.download)return;
     cancel();intent=link;
     timer=window.setTimeout(()=>{
       const net=navigator.connection, low={saveData:net?.saveData,effectiveType:net?.effectiveType,deviceMemory:navigator.deviceMemory,hidden:document.hidden};
       if(!link.isConnected||!mayWarm(low))return;
       warmed=true;Promise.resolve().then(warm).catch(()=>{warmed=false;});
     },policy.warmIntentDelay);
   };
   const leave=event=>{if(intent?.contains(event.target)&&!intent.contains(event.relatedTarget))cancel();};
   document.addEventListener('pointerover',schedule);document.addEventListener('pointerout',leave);
   document.addEventListener('focusin',schedule);document.addEventListener('focusout',leave);
   return ()=>{cancel();document.removeEventListener('pointerover',schedule);document.removeEventListener('pointerout',leave);document.removeEventListener('focusin',schedule);document.removeEventListener('focusout',leave);};
 },[warm]);
}

const viewState=new Map();
// Only small, public presentation settings; never drafts, account data or saved records.
export function useRouteViewState(scope, initialValue) {
 const {key}=useLocation(), action=useNavigationType(), slot=scope+':'+key;
 const [value,setValue]=useState(()=>action==='POP'&&viewState.has(slot)?viewState.get(slot):initialValue);
 useLayoutEffect(()=>{rememberBounded(viewState,slot,value,policy.retainedPages*3);},[slot,value]);
 return [value,setValue];
}
