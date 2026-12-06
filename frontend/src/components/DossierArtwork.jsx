import { useState } from 'react';
import { still, stillProps } from '../lib/images';
import { OFFICIAL_STILLS, ROCKSTAR_SCREENSHOTS } from '../data/officialStills.mjs';
import { OFFICIAL_SUBJECTS } from '../data/officialSubjects.mjs';

const ROCKSTAR='https://www.rockstargames.com';
const sizes='(max-width: 760px) 100vw, 42vw';
const safeUrl=url=>{
 try{const parsed=new URL(url);return parsed.protocol==='https:'?parsed.href:null;}catch{return null;}
};
function rockstarUrl(path,width) {
 return ROCKSTAR+path+`?akim=1&imdensity=1&imwidth=${width}`;
}
function namedStill(e) {
 const key=e.dossier_subject_still;
 if(Object.hasOwn(OFFICIAL_SUBJECTS,key)){
  const source=OFFICIAL_SUBJECTS[key];
  return {props:{src:rockstarUrl(source.file,640),srcSet:[360,640,1280].map(w=>rockstarUrl(source.file,w)+' '+w+'w').join(', '),sizes},
   alt:source.alt,source:ROCKSTAR_SCREENSHOTS,credit:'Rockstar Games',mode:'official-subject'};
 }
 if(Object.hasOwn(OFFICIAL_STILLS,key))return {props:stillProps(key,sizes),alt:still(key).alt,
  source:ROCKSTAR_SCREENSHOTS,credit:'Rockstar Games',mode:'official-subject'};
 return null;
}
function characterImages(e) {
 const alternatives=(e.character_photo_candidates||[]).map(x=>typeof x==='string'?x:x?.url);
 return [...new Set([e.character_photo,...alternatives].filter(Boolean))].flatMap(url=>{
  const src=safeUrl(url);if(!src)return [];
  const address=new URL(src);
  const publisher=address.hostname==='www.rockstargames.com'||address.hostname==='rockstargames.com';
  if(publisher&&address.searchParams.has('imwidth'))address.searchParams.set('imwidth','640');
  return [{props:{src:address.href},alt:e.title+' in GTA VI',mode:'portrait',
   source:publisher?ROCKSTAR_SCREENSHOTS:safeUrl(e.character_source)||src,credit:publisher?'Rockstar Games':e.character_photo_credit||'Attributed portrait source'}];
 });
}
function itemPhoto(e) {
 const photo=(e.kind==='vehicles'?e.vehicle_photo:e.kind==='weapons'?e.weapon_photo:null);
 if(!photo?.path)return null;
 const src=safeUrl(photo.path)||(/^(?:vehicle-cards|gta-vi-stills)\/[a-z\d][a-z\d._-]+\.(?:png|webp|jpg)$/i.test(photo.path)?`${process.env.PUBLIC_URL||''}/${photo.path}`:null);
 if(!src)return null;
 return {props:{src},alt:e.title+' in GTA VI',source:safeUrl(photo.source),credit:photo.credit||'Attributed game image',mode:'item'};
}
function factionPhoto(e) {
 const ref=e.gang_card_reference;
 const src=safeUrl(ref?.url);
 return src?{props:{src},alt:e.title+' in the GTA VI Progress menu',source:safeUrl(ref.source)||src,
  credit:ref.credit||'Attributed gameplay capture',mode:'faction'}:null;
}
export function DossierArtwork({entry:e}) {
 const [failed,setFailed]=useState([]);
 const key=Object.hasOwn(OFFICIAL_STILLS,e.dossier_cover)?e.dossier_cover:'guide';
 const fallback={props:stillProps(key,sizes),alt:still(key).alt,credit:'Rockstar Games',source:ROCKSTAR_SCREENSHOTS,mode:'context'};
 const candidates=[namedStill(e),...characterImages(e),itemPhoto(e),factionPhoto(e),fallback].filter(Boolean);
 const chosen=candidates.find(x=>!failed.includes(x.props.src));
 const mode=chosen?.mode||'missing';
 const label={context:'Context image, not the exact subject','official-subject':'Image of this subject',portrait:'Image of this character',item:'Image of this item',faction:'In-game faction reference',missing:'Image unavailable'}[mode];
 return <>
  {chosen&&<img key={chosen.props.src} {...chosen.props} alt={chosen.alt} className={`dossier-cover-art dossier-cover-${mode}`}
    referrerPolicy="strict-origin-when-cross-origin" loading="eager" fetchPriority="high" decoding="async"
    onError={()=>setFailed(previous=>[...previous,chosen.props.src])}/>}
  <figcaption data-testid="dossier-art-caption" data-image-scope={mode}>
   {label}{chosen&&<> · {chosen.source?<a href={chosen.source} target="_blank" rel="noreferrer">{chosen.credit}</a>:chosen.credit}</>}
  </figcaption>
 </>;
}
