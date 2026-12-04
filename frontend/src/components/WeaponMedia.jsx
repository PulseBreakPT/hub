import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { safeExternal } from '../lib/vehicleDossier.mjs';

export function WeaponPhoto({e,compact=false}){
 const path=safeExternal(e.weapon_photo?.path);
 const [failed,setFailed]=useState(null);
 return path&&failed!==path?<img className="wd-weapon-img" src={path} alt={e.title+' in GTA VI'} loading={compact?'lazy':'eager'} decoding="async" fetchPriority={compact?'low':'high'} referrerPolicy="no-referrer" onError={()=>setFailed(path)}/>:<div className="wd-photo-placeholder" role="img" aria-label="Weapon photograph unavailable"><ImageOff size={compact?20:36}/>{!compact&&<span>No exact weapon image documented</span>}</div>;
}
