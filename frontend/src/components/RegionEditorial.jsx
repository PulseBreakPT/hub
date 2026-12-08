import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin, Play } from 'lucide-react';
import { entryPath } from '../lib/api';
import { regionStill, still, stillProps } from '../lib/images';
import { officialSubject } from '../lib/officialSubject.mjs';
import { ROCKSTAR_SCREENSHOTS } from '../data/officialStills.mjs';
import './regionEditorial.css';

const sequence=['vice-city','leonida-keys','grassrivers','port-gellhorn','ambrosia','mount-kalaga'];
const crops={
 'vice-city':['50% 50%','62% 48%'],
 'leonida-keys':['50% 48%','59% 46%'],
 'grassrivers':['53% 54%','63% 62%'],
 'port-gellhorn':['50% 49%','48% 41%'],
 'ambrosia':['60% 54%','54% 60%'],
 'mount-kalaga':['50% 48%','51% 47%'],
};
// Each alternate asset is an already documented shot of the same subject.
const sceneImages={
 'jason-duval':'jason-strength-training-rockstar',
 'lucia-caminos':'vintage-looks-rockstar',
 'cal-hampton':'pool-activity-rockstar',
 'boobie-ike':'jack-of-hearts-rockstar',
};
const subjectsWithClips=new Set(['jason-duval','lucia-caminos','cal-hampton','boobie-ike','dre-quan-priest','raul-bautista','brian-heder','real-dimez']);
const formatted=num=>String(num).padStart(2,'0');
const mapPath=slug=>'/map?region='+encodeURIComponent(slug);

function RegionImage({entry,detail=false}) {
 const key=regionStill(entry.slug);
 if(!key)return null;
 const [desktop,mobile]=crops[entry.slug]||[];
 return <img {...stillProps(key,detail?'(max-width: 700px) 90vw, 42vw':'(max-width: 700px) 100vw, 980px')}
  alt={still(key).alt} loading="lazy" style={{'--region-desktop-crop':desktop,'--region-mobile-crop':mobile}}/>;
}

export function RegionalJourney({rows}) {
 const [selected,setSelected]=useState(null);
 const ordered=sequence.map(slug=>rows.find(record=>record.slug===slug)).filter(Boolean);
 const position=Math.max(0,ordered.findIndex(e=>e.slug===selected));
 const current=ordered[position],previous=ordered[position-1],next=ordered[position+1];
 if(!current)return null;
 return <section className="region-editorial-journey" aria-labelledby="region-journey-title" data-testid="region-editorial-journey">
  <header className="region-editorial-header"><div><p>THE COMPANION ATLAS</p><h2 id="region-journey-title">Postcards from Leonida</h2></div>
   <div className="region-editorial-progress" aria-live="polite">
    <strong>{formatted(position+1)}</strong><span> / {formatted(ordered.length)}</span>
    <span className="sr-only"> · {current.title}</span>
   </div>
  </header>
  <article className="region-editorial-postcard" data-region={current.slug}>
   <RegionImage entry={current}/>
   <div className="region-editorial-caption"><p>REGION GUIDE</p><h3>{current.title}</h3>
    <div className="region-editorial-actions"><Link to={entryPath(current)}>Read the region guide <ArrowUpRight size={17} aria-hidden="true"/></Link>
     <Link to={mapPath(current.slug)}>Open in the atlas <MapPin size={17} aria-hidden="true"/></Link></div>
   </div>
   <a className="region-editorial-credit" href={ROCKSTAR_SCREENSHOTS} target="_blank" rel="noreferrer">Rockstar Games image <span className="sr-only">(opens in a new tab)</span></a>
  </article>
  {ordered.length>1&&<nav className="region-editorial-next" aria-label="Region sequence">
   <button type="button" disabled={!previous} onClick={()=>setSelected(previous.slug)} aria-label={previous?'Previous region: '+previous.title:'Previous region'}><ArrowLeft size={17} aria-hidden="true"/></button>
   <div className="region-editorial-divider"><span>{next?'NEXT REGION':'END OF THE ROUTE'}</span><strong>{next?.title||'All regions explored in this sequence'}</strong></div>
   <button type="button" disabled={!next} onClick={()=>setSelected(next.slug)} aria-label={next?'Next region: '+next.title:'Next region'}><ArrowRight size={17} aria-hidden="true"/></button>
  </nav>}
 </section>;
}
export function RegionMapBridge({entry}) {
 if(!entry?.slug) return null;
 return <Link className="btn btn-peach region-editorial-map" to={mapPath(entry.slug)} data-testid="region-map-link">Open the illustrated map <MapPin size={17} aria-hidden="true"/></Link>;
}

export function CharacterEditorialNote({text}) {
 return text?<aside className="character-editorial-note" aria-label="Companion editorial note">
  <span>CHARACTER DESK</span><p>{text}</p>
 </aside>:null;
}

export function CharacterEditorialScene({entry}) {
 const scene=sceneImages[entry.slug];
 const additional=scene&&scene!==entry.dossier_subject_still?officialSubject({dossier_subject_still:scene},'(max-width: 700px) 90vw, 780px'):null;
 if(!additional)return null;
 return <div className="character-editorial-scene"><figure>
  <img {...additional.props} alt={additional.alt} loading="lazy" decoding="async" referrerPolicy="strict-origin-when-cross-origin"
   onError={event=>{event.currentTarget.closest('figure').hidden=true;}}/>
  <figcaption>{additional.alt} · <a href={additional.source||ROCKSTAR_SCREENSHOTS} target="_blank" rel="noreferrer">Rockstar Games</a></figcaption>
 </figure></div>;
}

export function CharacterClipLink({entry}) {
 return subjectsWithClips.has(entry.slug)?<Link className="btn btn-ghost character-editorial-clip" to={'/media/videos?clip='+encodeURIComponent(entry.slug)}>
  <Play size={16} aria-hidden="true"/> Open the official clip <span className="sr-only">for {entry.title}</span><ArrowUpRight size={16} aria-hidden="true"/>
 </Link>:null;
}

export function CharacterRelationshipPortraits({records=[]}) {
 const picks=records.map(record=>({record,art:officialSubject(record,'(max-width: 700px) 44vw, 220px')})).filter(({art})=>art).slice(0,2);
 if(!picks.length)return null;
 return <div className="character-editorial-portraits" aria-label="Portraits of related characters">
  {picks.map(({record,art})=><Link className="character-editorial-portrait" key={record.slug} to={entryPath(record)}>
   <div className="character-editorial-portrait-art">
    <span aria-hidden="true">{record.title.trim().split(/\s+/).slice(0,2).map(word=>word[0]).join('')}</span>
    <img {...art.props} alt={art.alt} loading="lazy" decoding="async" referrerPolicy="strict-origin-when-cross-origin" onError={event=>{event.currentTarget.hidden=true;}}/>
   </div>
   <span>{record.title}<ArrowUpRight size={16} aria-hidden="true"/></span>
  </Link>)}
 </div>;
}

export function CharacterRegionPostcard({entry}) {
 if(!entry||!regionStill(entry.slug))return null;
 return <section className="character-editorial-region" aria-labelledby="character-region-title">
  <Link to={entryPath(entry)} className="character-editorial-region-link">
   <RegionImage entry={entry} detail/>
   <div><p>CONTINUE EXPLORING</p><h2 id="character-region-title">{entry.title}</h2><span>Read the region guide <ArrowUpRight size={16} aria-hidden="true"/></span></div>
  </Link>
 </section>;
}
