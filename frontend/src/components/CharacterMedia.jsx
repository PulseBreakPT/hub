import { useState } from 'react';
import { UserRound } from 'lucide-react';
export function CharacterPhoto({e,hidden=false,priority=false}) {
 const [failed,setFailed]=useState([]);
 const candidates=[...new Set([e.character_photo,...(e.character_photo_candidates||[]).map(p=>p.url)].filter(Boolean))];
 const src=candidates.find(url=>!failed.includes(url));
 return !hidden&&src?<img className="character-photo" src={src} alt={e.title} loading={priority ? "eager" : "lazy"} decoding="async" fetchPriority={priority?"high":undefined} referrerPolicy="strict-origin-when-cross-origin" onError={()=>setFailed(previous=>[...previous,src])}/>:<div className="character-photo-placeholder"><UserRound size={44} strokeWidth={1.2}/><span>{hidden?'Story character hidden':'Portrait unavailable'}</span></div>;
}
