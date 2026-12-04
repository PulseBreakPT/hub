import { useState } from 'react';
import { CarFront } from 'lucide-react';

export const VEHICLE_METRICS = ['Speed', 'Acceleration', 'Handling', 'Off-road', 'Strength'];

export function VehiclePhoto({ e, hidden = false, compact = false, priority = false }) {
 const photo=e.vehicle_photo;
 const src=photo?.path ? (photo.path.startsWith('https://') ? photo.path : `${process.env.PUBLIC_URL || ''}/${photo.path}`) : null;
 const [failedSrc,setFailedSrc]=useState(null);
 if(!hidden && src && failedSrc!==src) return <img className="vehicle-photo" src={src} referrerPolicy="strict-origin-when-cross-origin" alt={e.title} loading={priority ? "eager" : "lazy"} decoding="async" fetchPriority={priority?"high":undefined} onError={()=>setFailedSrc(src)}/>;
 return <div className={`vehicle-photo-placeholder ${compact?'compact':''}`} role="img" aria-label={hidden?'Spoiler-protected vehicle':'Vehicle photograph unavailable'}><CarFront aria-hidden="true" size={compact?20:52} strokeWidth={1.2}/>{!compact&&<span>{hidden?'Vehicle hidden':'Vehicle photo unavailable'}</span>}</div>;
}

export function VehicleStats({e, compact=false, hidden=false}) {
 if(hidden) return null;
 return <div className={`vehicle-rating-list ${compact?'compact':''}`} data-testid={`vehicle-ratings-${e.slug}`}>
  {VEHICLE_METRICS.map(label=>{
   const n=e.stats?.[label+' rating / 10'];
   const valid=typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=10;
   return <div className="vehicle-rating-row" key={label}>
    <span className="vehicle-rating-label">{label}</span>
    <div className={`vehicle-rating-track ${valid?'':'unknown'}`} {...(valid?{role:'meter','aria-label':label,'aria-valuemin':0,'aria-valuemax':10,'aria-valuenow':n}:{'aria-hidden':true})}>{valid&&<i style={{width:`${n*10}%`}}/>}</div>
    <span className="vehicle-rating-number" title={valid?`${n} out of 10`:'Not documented'}>{valid?n.toFixed(1):'—'}</span>
   </div>;
  })}
 </div>;
}

export function VehiclePhotoCredit({e}) {
 const photo=e.vehicle_photo;
 if(!photo) return null;
 return <small className="vehicle-photo-credit">Photo: <a href={photo.source} target="_blank" rel="noreferrer">{photo.reference_type==='external'?'GTA Town':photo.credit}</a>{photo.reference_type==='external'?' · © respective owners':photo.license?' · '+photo.license:''}</small>;
}
