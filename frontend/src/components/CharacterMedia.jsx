import { useState } from 'react';
import { UserRound } from 'lucide-react';
export function CharacterPhoto({e,hidden=false}) {
 const [failed,setFailed]=useState(null);
 const src=e.character_photo;
 return !hidden&&src&&failed!==src?<img className="character-photo" src={src} alt={e.title} loading="lazy" decoding="async" onError={()=>setFailed(src)}/>:<div className="character-photo-placeholder"><UserRound size={44} strokeWidth={1.2}/><span>{hidden?'Story character hidden':'Portrait unavailable'}</span></div>;
}
