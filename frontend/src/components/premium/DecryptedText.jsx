// Adapted from React Bits DecryptedText, DavidHDev/react-bits @ 5427a690fb5f489113f83cbfbde0f29e7f345e0c.
// Fixed glyph layout, sequential scramble, bounded lifetime; no extra animation engine.
import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useStore } from '../../lib/store';

const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
export default function DecryptedText({text}) {
  const {motion: preference}=useStore();
  const reduced=useReducedMotion();
  const enabled=preference!=='off'&&!reduced;
  const [frame,setFrame]=useState(null);
  useEffect(()=>{
    if(!enabled || !text){setFrame(null);return;}
    const chars=Array.from(text);
    let step=0;
    const steps=10;
    const timer=setInterval(()=>{
      step++;
      if(step>=steps){clearInterval(timer);setFrame(null);return;}
      setFrame(chars.map((char,i)=>/\s/.test(char)||i<Math.ceil(chars.length*step/steps)
        ?char:alphabet[(char.codePointAt(0)+i*17+step*13)%alphabet.length]));
    },32);
    return ()=>clearInterval(timer);
  },[enabled,text]);
  if(!enabled||!frame)return text;
  return <span className="rb-decoded" aria-label={text}>
    {Array.from(text).map((char,i)=>/\s/.test(char)?char:<span className="rb-decoded-cell" key={i} aria-hidden="true">
      <span className="rb-decoded-measure">{char}</span><span className="rb-decoded-glyph">{frame[i]??char}</span>
    </span>)}
  </span>;
}
