import {useEffect,useRef,useState} from 'react';
import {useLocation} from 'react-router-dom';
import {initialScrollChrome,scrollChrome} from '../../lib/scrollChrome.mjs';
export function useScrollChrome(){
 const {pathname}=useLocation(),state=useRef(initialScrollChrome);
 const [view,setView]=useState({top:true,dock:true});
 useEffect(()=>{
  let frame=0;
  const sync=()=>{
   frame=0;
   const max=Math.max(0,document.documentElement.scrollHeight-window.innerHeight);
   const next=scrollChrome(state.current,Math.min(max,Math.max(0,window.scrollY)),performance.now());
   if(next.top!==state.current.top||next.dock!==state.current.dock)setView({top:next.top,dock:next.dock});
   state.current=next;
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(sync)};
  state.current=initialScrollChrome;setView({top:true,dock:true});schedule();
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  return()=>{window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);if(frame)cancelAnimationFrame(frame)};
 },[pathname]);
 return view;
}
