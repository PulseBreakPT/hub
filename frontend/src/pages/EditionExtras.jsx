import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { entryPath } from '../lib/api';
import { officialSubject } from '../lib/officialSubject.mjs';
import './editionExtras.css';

const publisher='https://www.rockstargames.com';
const vintage=publisher+'/VI/add-ons/vintage-vice-city';
const families=[
 ['Vehicles','vehicles',['ganado-retro-build-guide','vintage-stanier-and-garage-guide','ultimate-safehouse-vehicles-guide','ultimate-classic-car-collection-guide']],
 ['Clothing & looks','style',['goodtime-gear-edition-guide','vintage-outfits-and-hairstyles-guide','ultimate-vice-city-style-guide']],
 ['Equipment finishes','equipment',['vintage-weapon-pattern-guide','ultimate-personalized-variants-guide']],
];
const returns=new Set();
const familyOf=entry=>families.find(([, ,slugs])=>slugs.includes(entry.slug))?.[1]||'other';
const verifiedAngles={
 'vintage-stanier-and-garage-guide':[
  ['Cabin','Jason and Lucia in the Stanier’s cabin','VINTAGE_VICE_CITY_PACK_VAPID_STANIER_02.0s2wun4_vzld2.jpg'],
  ['Front fender','Front fender detail on the Stanier','VINTAGE_VICE_CITY_PACK_VAPID_STANIER_03.0dzlk-r0ehlu4.jpg'],
  ['Rear lights','Rear light detail on the Stanier','VINTAGE_VICE_CITY_PACK_VAPID_STANIER_04.0n002i9p87b~q.jpg'],
 ].map(([label,alt,file])=>({label,alt,source:vintage,props:{src:publisher+'/VI/_next/static/media/'+file+'?akim=1&imdensity=1&imwidth=1280'}})),
};
const albumsFor=entry=>{
 const subject=officialSubject(entry,'(max-width: 700px) 90vw, 680px');
 return [
  ...(subject?[{...subject,label:entry.slug==='vintage-stanier-and-garage-guide'?'Cabin overview':'Official view'}]:[]),
  ...(verifiedAngles[entry.slug]||[]),
 ];
};

function AngleImage({angle,current}) {
 const [failed,fail]=useState(false);
 if(failed)return <p className="sg-extra-image-status" role="status">Image unavailable. <a href={angle.source} target="_blank" rel="noreferrer">See the source</a></p>;
 return <img {...angle.props} alt={angle.alt} onError={()=>fail(true)} width={1280} height={720} loading={current?'eager':'lazy'} decoding="async"/>;
}

function BenefitGallery({entry}) {
 const shots=albumsFor(entry);
 const [position,setPosition]=useState(0);
 const move=step=>setPosition(i=>Math.max(0,Math.min(shots.length-1,i+step)));
 const current=shots[position];
 if(!current)return null;
 const navigation=()=>shots.length>1&&<div className="sg-extra-navigation">
  <button type="button" onClick={()=>move(-1)} disabled={position===0} aria-label="Previous benefit image"><ChevronLeft size={22} aria-hidden="true"/></button>
  <span aria-live="polite">{position+1} / {shots.length} · {current.label}</span>
  <button type="button" onClick={()=>move(1)} disabled={position===shots.length-1} aria-label="Next benefit image"><ChevronRight size={22} aria-hidden="true"/></button>
 </div>;
 return <Dialog.Root>
  <figure className="sg-extra-photo">
   <AngleImage key={current.props.src} angle={current} current/>
   <figcaption>{current.label} · <a href={current.source} target="_blank" rel="noreferrer">Rockstar Games</a></figcaption>
  </figure>
  <div className="sg-extra-photo-tools">{navigation()}
   <Dialog.Trigger asChild><button type="button" className="sg-extra-enlarge" aria-label="Enlarge benefit image"><Maximize2 size={17} aria-hidden="true"/> View larger</button></Dialog.Trigger>
  </div>
  <Dialog.Portal>
   <Dialog.Overlay className="sg-veil sg-extra-veil"/>
   <Dialog.Content className="sg-extra-viewer" aria-describedby={undefined} onKeyDown={event=>{
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();move(event.key==='ArrowLeft'?-1:1);}
   }}>
    <Dialog.Title>{entry.title}</Dialog.Title>
    <div className="sg-extra-viewer-image"><AngleImage key={current.props.src} angle={current} current/></div>
    <div className="sg-extra-viewer-bottom">
     <p>{current.label} · <a href={current.source} target="_blank" rel="noreferrer">Rockstar Games</a></p>
     {navigation()}
     <Dialog.Close asChild><button type="button"><X size={20} aria-hidden="true"/> Close</button></Dialog.Close>
    </div>
   </Dialog.Content>
  </Dialog.Portal>
 </Dialog.Root>;
}

function BenefitComparison({groups,openLink}) {
 if(groups.length!==2)return null;
 const rows=[...families.map(([label,key])=>[key,label]),['other','Other benefits']].map(([key,label])=>({label,key,items:groups.map(g=>g.entries.filter(e=>familyOf(e)===key))})).filter(row=>row.items.some(a=>a.length));
 return <details className="sg-benefit-comparison" data-testid="edition-benefit-comparison">
  <summary>Compare documented extras <ChevronDown size={18} aria-hidden="true"/></summary>
  <div className="sg-benefit-comparison-head" aria-hidden="true">{groups.map(g=><strong key={g.key}>{g.title}</strong>)}</div>
  {rows.map(({label,key,items})=><section aria-label={label} key={key}>
   <h3>{label} <small>{items.every(x=>x.length)?'Listed in both guides':'Listed in one guide'}</small></h3>
   <div className="sg-benefit-comparison-cols">{items.map((group,i)=><ul key={groups[i].key} aria-label={groups[i].title}>
    {group.length?group.map(e=><li key={e.slug}><Link to={openLink(e)}>{e.title}<ArrowUpRight size={14} aria-hidden="true"/></Link></li>):<li>Not listed in this guide</li>}
   </ul>)}</div>
  </section>)}
 </details>;
}

export default function EditionExtras({entries,bundles,bonus,group,open,onPick,hrefFor}) {
 const groups=bundles.map(bundle=>({...bundle,entries:entries.filter(e=>e.edition_bonus===bundle.key&&e.published&&!e.retired&&!e.spoiler)}));
 const focusHandled=useRef(null);const {key:locationKey}=useLocation();
 useEffect(()=>{
  if(!open)return;
  const target=bonus?'edition-benefit-'+bonus:group?'edition-extra-'+group:null;
  if(!target||target===focusHandled.current)return;
  const node=document.getElementById(target);
  if(!node)return;
  focusHandled.current=target;
  const isReturn=returns.delete(locationKey);
  requestAnimationFrame(()=>{node.focus({preventScroll:true});if(!isReturn)node.scrollIntoView({block:'start'});});
 },[bonus,group,locationKey,open]);
 return <div className="edition-bonus-groups sg-bonus-explorer" data-testid="edition-bonus-guides">
  <BenefitComparison groups={groups} openLink={hrefFor}/>
  {groups.filter(bundle=>bundle.entries.length>0).map(({key,title,label,entries:guides})=><section className="sg-edition-guide" key={key} id={'edition-extra-'+key} aria-labelledby={'edition-guide-'+key} tabIndex={-1}>
   <p className="edition-bonus-label">{label}</p><h2 id={'edition-guide-'+key}>{title}</h2>
   <ul className="sg-edition-family-counts" aria-label="Documented benefit counts">
    {[...families.map(([text,id])=>[text,id]),['Other benefits','other']].map(([text,id])=>[text,guides.filter(e=>familyOf(e)===id).length]).filter(([,count])=>count).map(([text,count])=><li key={text}>{text} <strong>{count}</strong></li>)}
   </ul>
   {guides.map(e=>{
    const expanded=bonus===e.slug;
    return <article className={`sg-edition-item ${expanded?'sg-edition-item--open':''}`} id={'edition-benefit-'+e.slug} tabIndex={-1} key={e.slug}>
     <h3><button type="button" onClick={()=>onPick(expanded?null:e.slug)} aria-expanded={expanded} aria-controls={'edition-benefit-body-'+e.slug}>{e.title}<ChevronDown size={18} aria-hidden="true"/></button></h3>
     <div id={'edition-benefit-body-'+e.slug} hidden={!expanded}>
      {expanded&&<>
       {e.summary&&<p>{e.summary}</p>}
       <BenefitGallery entry={e}/>
       <div className="sg-benefit-links"><Link className="text-link-row" to={entryPath(e)} onClick={()=>{
        returns.add(locationKey);if(returns.size>50)returns.delete(returns.values().next().value);
       }}>Open the full guide<ArrowUpRight size={16} aria-hidden="true"/></Link><Link className="text-link-row" to={hrefFor(e)} replace>Direct link to this extra<ArrowUpRight size={16} aria-hidden="true"/></Link></div>
      </>}
     </div>
    </article>;
   })}
  </section>)}
 </div>;
}
