import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { dossierMapPlan, MAP_CREDITS, MAP_LICENSE, MAP_ORIGINAL } from '../lib/dossierMapArt.mjs';
import { still, stillProps } from '../lib/images';
import { OFFICIAL_STILLS, ROCKSTAR_SCREENSHOTS } from '../data/officialStills.mjs';
import { officialSubject } from '../lib/officialSubject.mjs';

const sizes='(max-width: 760px) 100vw, 42vw';
const safeUrl=url=>{
 try{const parsed=new URL(url);return parsed.protocol==='https:'?parsed.href:null;}catch{return null;}
};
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
export function MapArtwork({plan,title,onFail,linkToPin=true}) {
 const [loaded,setLoaded]=useState(0);
 const ready=loaded===plan.tiles.length;
 return <>
  <div className="dossier-map-preview" role="img" aria-label={ready?'Community map pin for '+title:'Loading the community map for '+title} data-testid="dossier-direct-map" data-map-ready={ready}>
   {plan.tiles.map(tile=><img key={tile.src} src={tile.src} alt="" draggable={false} aria-hidden="true" loading="eager" decoding="async" referrerPolicy="no-referrer"
       style={{left:tile.left+'%',top:tile.top+'%'}} onLoad={()=>setLoaded(n=>n+1)} onError={onFail}/>)}
   {ready?<span className="dossier-map-pin" aria-hidden="true"><MapPin size={28}/></span>:<span className="dossier-map-placeholder" aria-hidden="true">Loading location map…</span>}
  </div>
  <figcaption data-testid="dossier-art-caption" data-image-scope="map">
   Reported game location · {linkToPin&&<><a href={plan.map} target="_blank" rel="noreferrer">Open this pin</a> · </>}<a href={MAP_ORIGINAL} target="_blank" rel="noreferrer">Map: GTA VI Mapping Community</a>, via <a href={MAP_CREDITS} target="_blank" rel="noreferrer">GTA Town</a> (<a href={MAP_LICENSE} target="_blank" rel="noreferrer">CC BY 4.0</a>; cropped and marked)
  </figcaption>
 </>;
}
const artworkCandidates=(e,sizes)=>[officialSubject(e,sizes),...characterImages(e),itemPhoto(e),factionPhoto(e)].filter(Boolean);
export function dossierArtworkKind(e) {
 return artworkCandidates(e,sizes).length?'subject':dossierMapPlan(e.source_map)?'map':null;
}
export function DossierArtwork({entry:e,allowContext=true,sizes:preferredSizes=sizes}) {
 const [failed,setFailed]=useState([]);
 const [mapFailed,setMapFailed]=useState(false);
 const key=Object.hasOwn(OFFICIAL_STILLS,e.dossier_cover)?e.dossier_cover:'guide';
 const fallback={props:stillProps(key,sizes),alt:still(key).alt,credit:'Rockstar Games',source:ROCKSTAR_SCREENSHOTS,mode:'context'};
 const candidates=artworkCandidates(e,preferredSizes);
 const subject=candidates.find(x=>!failed.includes(x.props.src));
 const plan=!subject&&!mapFailed?dossierMapPlan(e.source_map):null;
 if(plan)return <MapArtwork plan={plan} title={e.title} onFail={()=>setMapFailed(true)}/>;
 const chosen=subject||(allowContext&&!failed.includes(fallback.props.src)?fallback:null);
 const mode=chosen?.mode||'missing';
 const label=chosen?.factionInsignia?'Official screenshot of the faction insignia':chosen?.stationLogo?'Official station logo':subject&&e.radio_commercial_release?'Official release artwork':subject&&e.parks_directory?'Official printable map preview':{context:'Context image, not the exact subject','official-subject':'Image of this subject',portrait:'Image of this character',item:'Image of this item',faction:'In-game faction reference',missing:'Image unavailable'}[mode];
 return <>
  {chosen&&<img key={chosen.props.src} {...chosen.props} alt={chosen.alt} className={`dossier-cover-art dossier-cover-${mode}${chosen.stationLogo?' dossier-station-logo':subject&&e.parks_directory?' dossier-map-poster':''}`}
    data-logo-backplate={chosen.logoBackplate} referrerPolicy="strict-origin-when-cross-origin" loading="eager" fetchPriority="high" decoding="async"
    onError={()=>setFailed(previous=>[...previous,chosen.props.src])}/>}
  <figcaption data-testid="dossier-art-caption" data-image-scope={mode} data-official-subject={mode==='official-subject'?e.dossier_subject_still:undefined}>
   {label}{chosen&&<> · {chosen.source?<a href={chosen.source} target="_blank" rel="noreferrer">{chosen.credit}</a>:chosen.credit}</>}
  </figcaption>
 </>;
}
