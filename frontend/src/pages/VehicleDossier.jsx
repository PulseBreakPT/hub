import { RouteFamilyNav } from '../components/RouteFamilies';
import { DossierSectionIndex, DossierSectionsReturn } from '../signal/DossierSections';
import { TierPanel } from '../components/TierRanking';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin, Check, Copy, FilePenLine, Wrench, Trophy, ChevronLeft, ChevronRight, Plus, Play, Map as MapIcon, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../lib/store';
import { entryPath } from '../lib/api';
import { stillProps } from '../lib/images';
import { PAGE_BY_PATH, vehicleScanKey } from '../lib/site';
import { fact, safeExternal, vehicleDossierData } from '../lib/vehicleDossier.mjs';
import { VehiclePhoto, VehicleStats } from '../components/VehicleMedia';
import GuideHeading from '../components/GuideHeading';
import { DossierArtwork, dossierArtworkKind } from '../components/DossierArtwork';
import { SIGNAL } from '../signal/mode';
import { FavButton, Sources, VerifiedTag } from '../components/kit';
import { SpoilerGate } from '../components/Directory';
import './vehicleDossier.css';

const moneyLabels=['Purchase price','Registration cost','Sell value'];
function Block({id,title,children,aside}) {
 return <section className="vd-section" id={id} data-testid={id} tabIndex={-1} aria-labelledby={id+'-heading'}><header><h2 id={id+'-heading'}>{title}</h2>{aside}</header>{children}</section>;
}
const TextLink=({to,children})=><Link className="vd-text-link" to={to}>{children}<ArrowUpRight size={16}/></Link>;
const External=({href,children})=>href&&<a className="vd-text-link" href={href} target="_blank" rel="noreferrer">{children}<ExternalLink size={15}/></a>;
function PlaceList({places}) {
 return <div className="vd-place-list">{places.map((p,i)=><article className="vd-place" key={p.description+i}><span className="vd-place-icon"><MapPin size={19}/></span><div><h3>{p.description}</h3>{safeExternal(p.map)&&<External href={safeExternal(p.map)}>Open on map</External>}{p.guide&&p.guide.startsWith('/')&&!p.guide.startsWith('//')&&<TextLink to={p.guide}>View guide</TextLink>}</div></article>)}</div>;
}
function VehicleRows({rows}) {
 return <div className="vd-related-list">{rows.map(x=><Link to={entryPath(x)} key={x.slug} className="vd-related-row"><div className="vd-related-photo"><VehiclePhoto e={x} compact/></div><span><strong>{x.title}</strong><small>{[x.manufacturer,x.sub_group].filter(Boolean).join(' · ')}</small></span><ChevronRight size={17}/></Link>)}</div>;
}
function HelpCards(){
 return <div className="vd-guide-grid">{[['/weapons','Weapons','weapons'],['/garage/compare','Compare vehicles','car'],['/garage/free-cars','Free cars','car']].map(([to,title,art])=><Link key={to} to={to} className="vd-guide"><img {...stillProps(art,"(max-width: 700px) 90vw, 360px")} alt="" loading="lazy"/><div><h3>{title}</h3><span>{PAGE_BY_PATH[to]?.description}</span><b>Explore <ArrowUpRight size={14}/></b></div></Link>)}</div>;
}
export default function VehicleDossier({e,entries}) {
 const st=useStore();
 const d=useMemo(()=>vehicleDossierData(e,entries,st.spoilers),[e,entries,st.spoilers]);
 const [note,setNote]=useState('');
 const collected=!!st.checks[e.slug];
 const scanned=!!st.checks[vehicleScanKey(e)];
 const brand=e.manufacturer&&entries.find(x=>x.category==='brands'&&x.title.toLowerCase()===e.manufacturer.toLowerCase()&&(!x.spoiler||st.spoilers));
 const localBuilds=st.builds.filter(b=>b.vehicle===e.slug);
 const localNotes=st.notes.filter(n=>n.entry===e.slug);
 const map=d.maps[0]||d.gangLoot.find(p=>p.map)?.map;
 const inspiration=fact(e,'Real-life inspiration','Based on');
 const related=[...new Map([...d.variants,...d.sameClass,...d.sameMaker].map(x=>[x.slug,x])).values()].slice(0,8);
 const peers=entries.filter(x=>x.kind==='vehicles'&&x.published!==false&&!x.retired&&(!x.spoiler||st.spoilers));const index=peers.findIndex(x=>x.slug===e.slug);
 const facts=e.facts||[];
 const customFacts=facts.filter(([k])=>/customi[sz]|modif|tuning|paint|livery|upgrade/i.test(k));
 const video=safeExternal(fact(e,'Video','Trailer','Video URL'));
 const image=safeExternal(fact(e,'Real-life image','Real-life photo'));
 const copy=async()=>{try{await navigator.clipboard.writeText(window.location.href);toast.success('Link copied');}catch{toast.error('Copy the link from your address bar.');}};
 const saveNote=event=>{event.preventDefault();if(!note.trim())return;st.saveItem('notes',{title:e.title+' · Field note',entry:e.slug,body:note.trim(),updatedAt:new Date().toISOString()});setNote('');toast.success('Saved on this device');};
 const art=SIGNAL?dossierArtworkKind(e):null;
 const composition=SIGNAL?(art==='subject'?'motor-feature':art==='map'?'map-record':'compact-record'):undefined;
 return <article className="vehicle-dossier" data-testid={'entry-page-'+e.slug}>
  <GuideHeading catalogueReturn composition={composition} crumbs={[{label:'Home',to:'/'},{label:'Garage',to:'/garage'},{label:'Vehicles',to:'/vehicles'}]}
    title={e.title} description={e.summary} summaryId="entry-summary" meta={<VerifiedTag v={e.verified}/>}
    media={!(SIGNAL&&!art)&&<DossierArtwork entry={e} allowContext={!SIGNAL} sizes="(max-width: 700px) 100vw, 50vw"/>}>
    <div className="vd-quickfacts">{[['Manufacturer',e.manufacturer],['Class',e.sub_group],['Drivetrain',fact(e,'Drivetrain')],['Seats',fact(e,'Seats')]].filter(([,v])=>v).map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div>
    <div className="vd-actions">{d.shown.length>0&&<a href="#vehicle-acquisition" className="btn btn-ghost"><MapPin size={16}/>Where to find</a>}<button type="button" className={'btn '+(collected?'btn-lime':'btn-pink')} data-testid="detail-complete" aria-pressed={collected} onClick={()=>st.toggleCheck(e.slug)}><Check size={17}/>{collected?'Collected':'Mark collected'}</button><FavButton slug={e.slug}/><button type="button" className="btn btn-ghost" onClick={copy} data-testid="detail-copy-link"><Copy size={16}/>Share</button><Link className="btn btn-ghost" to={'/garage/compare?kind=vehicles&ids='+encodeURIComponent(e.slug)} data-testid="detail-compare">Compare <ArrowUpRight size={15}/></Link></div>
    <div className="vd-mini-meta"><span>{e.vehicle_detail_level==='index'?'Catalogue reference':'Source-attributed record'}</span>{e.checked_at&&<span data-testid="source-checked-date">Reviewed {e.checked_at}</span>}</div>
  </GuideHeading>
  {SIGNAL&&<RouteFamilyNav path="/vehicles"/>}
  <div className="vd-container vd-body">
   <DossierSectionIndex className="vd-jumps" id="vehicle-sections" tabIndex={-1} aria-label="Vehicle sections">
     {e.scan_status&&<a href="#vehicle-scan">Scan</a>}
     <a href="#vehicle-specifications">Specs</a>
     <a href="#vehicle-performance">Stats</a>
     <a href="#vehicle-acquisition">How to get</a>
     <a href="#vehicle-related">Related</a>
     <a href="#dossier-sources">Sources</a>
    </DossierSectionIndex>
   <TierPanel e={e} entries={entries}/>
   <div className="vd-overview">
    <div className="vd-map-card">
     <div className="vd-map-preview"><MapIcon size={50} strokeWidth={1}/><div><strong>{map?'Reported vehicle location':'Location not documented'}</strong><p>{map?'Open the community map for the source marker.':'No verified location marker is available for this vehicle.'}</p></div></div>
     {map?<a href={map} target="_blank" rel="noreferrer" className="btn btn-pink"><MapPin size={16}/>Open the full map <ArrowUpRight size={15}/></a>:<Link to="/map" className="btn btn-ghost">Explore the Hub atlas <MapPin size={15}/></Link>}
    </div>
   </div>
   {e.scan_status&&<Block id="vehicle-scan" title="Progress Database">
    <p>{e.scan_status==='base'?`Base model · ${e.sub_group} · slot ${e.scan_slot}. Counts towards the 200-vehicle goal.`:e.scan_status==='standout'?'Standout variant. This does not add a base-model scan.':'No confirmed base slot. This fiche is not included in the scan counter.'}</p>
    {e.scan_status==='base'&&<button type="button" className={'btn '+(scanned?'btn-lime':'btn-ghost')} data-testid="vehicle-scan-toggle" aria-pressed={scanned} onClick={()=>st.toggleCheck(vehicleScanKey(e))}><Check size={17}/>{scanned?'Scanned':'Mark scanned'}</button>}
    {e.scan_status==='unmatched'&&fact(e,'Verification note')&&<p className="vd-muted">{fact(e,'Verification note')}</p>}
    <TextLink to="/vehicles/scans">View the base-model scan checklist</TextLink>
    {e.flamingo_refs?.length>0&&<TextLink to="/guides/flamingo-collection-roadmap">Separate Story Mode figurine guide</TextLink>}
   </Block>}
   <Block id="vehicle-specifications" title="Specifications">
    {facts.length?<dl className="vd-facts">{facts.map(([k,v],i)=><div key={k+i}><dt>{k}</dt><dd data-testid={'detail-fact-'+i}>{k==='Manufacturer'&&brand?<Link to={entryPath(brand)}>{v}</Link>:v}</dd></div>)}</dl>:<p className="vd-muted">No detailed specifications documented.</p>}
    {moneyLabels.some(k=>fact(e,k)!==undefined)&&<p className="vd-muted">Registration, purchase and resale values are different amounts. Only documented values are shown.</p>}
   </Block>
   <Block id="vehicle-performance" title="Stats"><VehicleStats e={e}/><p className="vd-muted">Reported in-game ratings out of 10, not measured speeds. Missing values are not estimated.</p></Block>
   {d.ranks.length>0&&<Block id="vehicle-rankings" title="Where it ranks" aside={<span>{e.sub_group}</span>}><dl className="vd-facts">{d.ranks.map(r=><div key={r.label}><dt>{r.label}</dt><dd>#{r.rank} / {r.total} <small>rated records</small></dd></div>)}</dl><p className="vd-muted">Calculated from the documented ratings in this class in the Hub. Equal ratings share a rank; missing values are excluded.</p></Block>}
   <Block id="vehicle-tier" title="Personal tier"><p className="vd-muted">Your rating, saved on this device.</p><div className="vd-tier-buttons">{['S','A','B','C','D'].map(t=><button type="button" key={t} aria-pressed={st.tiers[e.slug]===t} onClick={()=>st.update('tiers',p=>({...p,[e.slug]:p[e.slug]===t?'':t}))}>{t}</button>)}</div></Block>
   <Block id="vehicle-acquisition" title="How to get / where to find" aside={<span>{d.shown.length} references</span>}>
    {d.shown.length>0&&<PlaceList places={d.shown}/>}
    {!st.spoilers&&d.locations.some(p=>p.spoiler)&&<SpoilerGate label="Acquisition details may contain story spoilers."><PlaceList places={d.locations.filter(p=>p.spoiler)}/></SpoilerGate>}
    {!d.locations.length&&<p className="vd-muted">No documented acquisition method for this vehicle.</p>}
    {d.gangLoot.length>0&&<><h3 className="vd-subtitle">Gang operations</h3>{d.gangLoot.map(p=><article className="vd-place" key={p.path+p.name}><span className="vd-place-icon"><Trophy size={18}/></span><div><h3>{p.name}</h3><p>{p.gang}{p.bonus?' · Ultimate Edition':''}</p><TextLink to={p.path}>View operation dossier</TextLink><External href={p.map}>Open on map</External></div></article>)}</>}
    <a className="vd-text-link vd-jump-return" href="#vehicle-sections">Back to vehicle sections</a>
   </Block>
   <Block id="vehicle-customization" title="Customization & player builds" aside={<span>{localBuilds.length} saved</span>}>
    {customFacts.length>0?<dl className="vd-facts">{customFacts.map(([k,v],i)=><div key={k+i}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>:<p className="vd-muted">Vehicle-specific upgrades and prices are not documented in this record.</p>}
    {localBuilds.map(b=><div className="vd-local-item" key={b.id}><strong>{b.title}</strong><p>{b.body}</p></div>)}
    <Link className="btn btn-pink" to={'/garage/builds?vehicle='+encodeURIComponent(e.slug)}><Wrench size={16}/>Add your build</Link>
   </Block>
   <Block id="vehicle-inspiration" title="Real-life inspiration">{inspiration?<><p>{inspiration}</p>{image&&<a href={image} target="_blank" rel="noreferrer">View source image <ExternalLink size={14}/></a>}</>:<p className="vd-muted">No real-life model documented.</p>}</Block>
   {video&&<Block id="vehicle-media" title="Watch"><a className="vd-media-link" href={video} target="_blank" rel="noreferrer"><Play size={24}/>Watch the referenced video <ArrowUpRight size={16}/></a></Block>}
   <Block id="vehicle-about" title={'About the '+e.title}><p>{e.summary}</p>{e.vehicle_notes?.length>0&&<ul className="vd-notes">{e.vehicle_notes.map((n,i)=><li key={i}>{n}</li>)}</ul>}</Block>
   <Block id="vehicle-notes" title="Your notes" aside={<span>Private · local</span>}><form className="vd-note-form" onSubmit={saveNote}><textarea aria-label="Your vehicle note" maxLength={6000} rows={2} placeholder="Add your observations…" value={note} onChange={event=>setNote(event.target.value)}/><button type="submit" className="btn btn-pink" disabled={!note.trim()}><Plus size={16}/>Save</button></form>{localNotes.map(n=><div className="vd-local-item" key={n.id}><p>{n.body}</p></div>)}<Link to={'/notes?entry='+encodeURIComponent(e.slug)} className="vd-text-link" data-testid="detail-note"><FilePenLine size={16}/>Manage linked notes</Link></Block>
   <Block id="vehicle-related" title="More vehicles like this">{related.length?<VehicleRows rows={related}/>:<p className="vd-muted">No matching related records.</p>}<TextLink to={'/vehicles?group='+encodeURIComponent(e.sub_group||'All')}>Browse this class</TextLink></Block>
   {d.sameMaker.length>0&&<Block id="vehicle-manufacturer" title={'More from '+e.manufacturer}><VehicleRows rows={d.sameMaker.slice(0,6)}/><TextLink to={'/vehicles?maker='+encodeURIComponent(e.manufacturer)}>View all manufacturer vehicles</TextLink></Block>}
   <Block id="vehicle-garage" title="More in Garage"><HelpCards/></Block>
   <Block id="vehicle-faq" title="Frequently asked questions">
    {[['Where can I get the '+e.title+'?',d.shown.length?d.shown[0].description:'No acquisition method is documented in this record.'],['How much does it cost?',moneyLabels.map(k=>fact(e,k)!==undefined?k+': '+fact(e,k):null).filter(Boolean).join(' · ')||'No verified cost is documented.'],['What is it based on?',inspiration||'No real-life inspiration has been documented.']].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}
   </Block>
   <Block id="dossier-sources" title="Sources & corrections"><p className="catalogue-attribution" data-testid="record-attribution">{e.vehicle_source?<a href={safeExternal(e.vehicle_source)} target="_blank" rel="noreferrer">Data: GTA Town</a>:'Source-attributed vehicle record'}</p><Sources list={e.sources||[]}/><Link to={'/corrections?page='+encodeURIComponent(entryPath(e))} className="vd-text-link" data-testid="detail-correction">Suggest a correction <ArrowUpRight size={16}/></Link></Block>
   <nav className="vd-pagination" aria-label="Adjacent vehicles">{index>0&&<Link to={entryPath(peers[index-1])}><ChevronLeft size={18}/>Previous</Link>}{index>=0&&index<peers.length-1&&<Link to={entryPath(peers[index+1])}>Next<ChevronRight size={18}/></Link>}</nav>
  </div>
  <DossierSectionsReturn target="vehicle-sections"/>
 </article>;
}
