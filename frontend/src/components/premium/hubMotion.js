import { useEffect } from 'react';

// Only animate visible cards, once per DOM update. No scroll listeners,
// permanent RAF loop, scroll hijacking, or mandatory browser API.
const CARD = '.entry-collection > .directory-card';
const MAX_CARDS = 24;
const matchDuration=distance=>Math.round(Math.max(150,Math.min(290,145+distance*.48)));
const EASE = 'cubic-bezier(.22,.75,.25,1)';
const visible = r => r.width > 0 && r.height > 0 &&
  r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
const point = r => ({x:r.left+window.scrollX,y:r.top+window.scrollY,w:r.width,h:r.height});
const source = img => img?.getAttribute('src') || '';
const path = () => window.location.pathname.replace(/\/$/,'');
export function useHubMotion(preference) {
  useEffect(() => {
    if (preference === 'off' || !window.MutationObserver || !Element.prototype.animate) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let observer, frame = 0, prior = new Map(), route = path(), pending = null;
    const running = new Map();
    const cancel = node => { running.get(node)?.cancel(); running.delete(node); };
    const stop = () => {
      observer?.disconnect();
      if(frame) cancelAnimationFrame(frame);
      frame=0; prior.clear(); pending=null;
      for(const a of running.values()) a.cancel();
      running.clear();
    };
    const play = (node, frames, duration) => {
      cancel(node);
      const a = node.animate(frames,{duration,easing:EASE});
      running.set(node,a);
      const clear=()=>{if(running.get(node)===a)running.delete(node);};
      a.onfinish=clear; a.oncancel=clear;
    };
    const read = () => {
      frame=0;
      if(reduced.matches || document.hidden) { prior.clear(); pending=null; return; }
      const nextRoute=path();
      const sameRoute=nextRoute===route;
      if(!sameRoute){prior.clear();route=nextRoute;}
      const next=new Map();
      const changes=[];
      for(const card of document.querySelectorAll(CARD)){
        if(next.size>=MAX_CARDS)break;
        const rect=card.getBoundingClientRect();
        if(!visible(rect))continue;
        const pos=point(rect);
        const old=prior.get(card);
        if(sameRoute && old && !running.has(card)){
          const dx=old.x-pos.x,dy=old.y-pos.y;
          if(Math.abs(dx)+Math.abs(dy)>4 && Math.abs(dx)<window.innerWidth && Math.abs(dy)<window.innerHeight){
            changes.push([card,dx,dy]);
          }
        }
        next.set(card,pos);
      }
      prior=next;
      for(const [card,dx,dy] of changes)play(card,[{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate(0,0)'}],matchDuration(Math.hypot(dx,dy)));
      // A matching, already-loaded catalogue image may grow into its dossier.
      // Missing/mismatched artwork or a slow route uses the normal CSS entrance.
      if(pending){
        if(performance.now()-pending.at>900){pending=null;return;}
        if(nextRoute!==pending.to)return;
        const dossier=document.querySelector('.hub-page-frame :is(.sss-dossier,.vehicle-dossier,.weapon-dossier)');
        const media=dossier?.querySelector('.guide-heading-media > img');
        if(!media || !media.complete || !media.naturalWidth)return;
        const old=pending;pending=null;
        if(source(media)!==old.src)return;
        const rect=media.getBoundingClientRect();
        if(!visible(rect))return;
        const dx=old.rect.left-rect.left,dy=old.rect.top-rect.top;
        const sx=old.rect.width/rect.width,sy=old.rect.height/rect.height;
        if(sx<.15||sy<.15||sx>2||sy>2||Math.abs(dx)>window.innerWidth||Math.abs(dy)>window.innerHeight)return;
        play(media,[{transformOrigin:'top left',transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')',opacity:.8},{transformOrigin:'top left',transform:'none',opacity:1}],320);
      }
    };
    const schedule=()=>{if(!frame&&!reduced.matches&&!document.hidden)frame=requestAnimationFrame(read);};
    const click=e=>{
      if(reduced.matches||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      const link=e.target instanceof Element?e.target.closest('a[href]'):null;
      const card=link?.closest('.directory-card');
      if(!card||link.target||link.origin!==window.location.origin)return;
      const image=card.querySelector('.directory-card-image img');
      const to=link.pathname.replace(/\/$/,'');
      if(!image?.complete||!image.naturalWidth||to===path()||!link.matches('.directory-card-image,.entry-title'))return;
      const rect=image.getBoundingClientRect();
      if(visible(rect))pending={to,src:source(image),rect,at:performance.now()};
    };
    const refresh=()=>{
      stop();
      if(reduced.matches||document.hidden)return;
      const root=document.getElementById('conteudo');
      if(!root)return;
      observer=new MutationObserver(schedule);
      observer.observe(root,{childList:true,subtree:true});
      schedule();
    };
    refresh();
    document.addEventListener('click',click,true);
    document.addEventListener('load',schedule,true);
    document.addEventListener('visibilitychange',refresh);
    reduced.addEventListener?.('change',refresh);
    return ()=>{
      stop();
      document.removeEventListener('click',click,true);
      document.removeEventListener('load',schedule,true);
      document.removeEventListener('visibilitychange',refresh);
      reduced.removeEventListener?.('change',refresh);
    };
  },[preference]);
}
