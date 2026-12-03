// React Bits SpotlightCard / TiltedCard interaction model, reduced to one delegated
// pointer update per frame. Upstream: 5427a690fb5f489113f83cbfbde0f29e7f345e0c.
import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useStore } from '../../lib/store';

export function useSurfaceMotion(){
  const root=useRef(null);
  const {motion: preference}=useStore();
  const reduced=useReducedMotion();
  useEffect(()=>{
    const node=root.current;
    if(!node||preference==='off'||reduced||!window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)').matches)return;
    let active=null,raf=0,point=null;
    const reset=()=>{
      if(active){
        active.removeAttribute('data-rb-lit');
        for(const key of ['--rb-x','--rb-y','--rb-rx','--rb-ry'])active.style.removeProperty(key);
      }
      active=null;
    };
    const draw=()=>{
      raf=0;
      if(!active||!point)return;
      const rect=active.getBoundingClientRect();
      if(!rect.width||!rect.height)return;
      const x=Math.min(1,Math.max(0,(point.x-rect.left)/rect.width));
      const y=Math.min(1,Math.max(0,(point.y-rect.top)/rect.height));
      active.style.setProperty('--rb-x',(x*100).toFixed(1)+'%');
      active.style.setProperty('--rb-y',(y*100).toFixed(1)+'%');
      active.style.setProperty('--rb-rx',((.5-y)*3).toFixed(2)+'deg');
      active.style.setProperty('--rb-ry',((x-.5)*3).toFixed(2)+'deg');
      active.setAttribute('data-rb-lit','true');
    };
    const move=e=>{
      if(e.pointerType!=='mouse'){reset();return;}
      const next=e.target instanceof Element?e.target.closest('[data-rb-surface]'):null;
      if(next!==active){reset();active=next&&node.contains(next)?next:null;}
      if(!active)return;
      point={x:e.clientX,y:e.clientY};
      if(!raf)raf=requestAnimationFrame(draw);
    };
    const leave=()=>{if(raf)cancelAnimationFrame(raf);raf=0;point=null;reset();};
    node.addEventListener('pointermove',move,{passive:true});
    node.addEventListener('pointerleave',leave);
    window.addEventListener('blur',leave);
    return ()=>{leave();node.removeEventListener('pointermove',move);node.removeEventListener('pointerleave',leave);window.removeEventListener('blur',leave);};
  },[preference,reduced]);
  return root;
}
