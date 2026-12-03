import { SiteSelectField } from './SiteSelect';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Eye, Info, Check } from 'lucide-react';
import { recordStill, still, stillProps } from '../lib/images';
import { VehiclePhoto, VehicleStats } from './VehicleMedia';
import { CharacterPhoto } from './CharacterMedia';
import { PAGES, CANONICAL_PAGES, GROUPS, groupLinks, pathId, LABELS, pageLabel, byLabel } from '../lib/site';
import { HUB_DESTINATIONS, factValue, uniqueRecords } from '../lib/routeProfiles.mjs';
import { entryPath } from '../lib/api';
import { useStore } from '../lib/store';
import { Breadcrumb, Counter, FavButton, VerifiedTag } from './kit';

export const PageHeading = ({ page, children, compact = false }) => (
 <header className={`directory-heading ${compact ? 'compact' : ''}`} data-testid="directory-heading">
  <div className="directory-heading-copy">
   <Breadcrumb items={[{label:'Home',to:'/'},{label:page.group || 'Companion',to:'/sitemap'},{label:page.path?.split('/').pop()?.replace(/-/g,' ') || page.title}]} />
   <p className="eyebrow directory-kicker" data-testid="page-kicker">LEONIDA COMPANION / {page.group || 'FIELD GUIDE'}</p>
   <h1 data-testid="page-title">{page.title}</h1>
   <p className="directory-description" data-testid="page-description">{page.description}</p>
   {children}
  </div>
  {!compact && <div className="directory-heading-art"><img {...stillProps(page.image,"(max-width: 700px) 100vw, 48vw")} alt={still(page.image).alt}/><span>ONLY IN LEONIDA</span></div>}
 </header>
);
export const SectionNav = ({ page }) => {
 const main=groupLinks(page.group).map(n=>n.to);
 const family=CANONICAL_PAGES.filter(p=>p.path!==page.path&&(p.path.startsWith(page.path+'/')||page.path.startsWith(p.path+'/'))&&!['chapter'].includes(p.type)).map(p=>p.path);
 const links=[...new Set([...family,...main])].map(path=>CANONICAL_PAGES.find(p=>p.path===path)).filter(p=>p&&p.path!==page.path);
 return <nav className="section-ribbon no-scrollbar" aria-label={`${page.group} sections`} data-testid="section-navigation">{links.map(p=><Link key={p.path} to={p.path} data-testid={`section-link-${pathId(p.path)}`}>{pageLabel(p)}<ArrowUpRight size={12}/></Link>)}</nav>;
};
export const ContentNotice = ({ text = 'Sources are labelled as official, community-reported or companion editorial. Missing measurements and unavailable evidence are never filled with invented values.' }) => <aside className="content-notice" data-testid="content-notice"><Info size={16}/><p>{text} <Link to="/methodology" data-testid="notice-methodology-link">Our methodology <ArrowUpRight size={12}/></Link></p></aside>;
export const DataError = () => <div className="data-error" role="alert" data-testid="data-error"><h2>We could not load the catalogue.</h2><p>Your local data is still on this device. Reload to try the connection again.</p><button className="btn btn-peach" data-testid="retry-catalogue" onClick={()=>window.location.reload()}>Try again</button></div>;

export function SpoilerGate({ children, label='Story details are hidden.' }) {
 const { spoilers }=useStore();
 const [revealed,setRevealed]=useState(false);
 if(spoilers||revealed) return children;
 return <section className="spoiler-gate" data-testid="spoiler-gate"><Eye size={24}/><h2>{label}</h2><p>Keep the surprise. Reveal this section when you are ready.</p><button data-testid="reveal-spoiler" className="btn btn-peach" onClick={()=>setRevealed(true)}>Reveal this section</button></section>;
}
export const SafeTitle = ({ e }) => { const {spoilers}=useStore(); return e.spoiler&&!spoilers ? (e.chapter ? `Chapter ${e.chapter} · Hidden story entry` : 'Hidden story entry') : e.title; };

// Show documented attributes without requiring a dossier visit.
const attributeText = value => {
 if(typeof value==='string')return value.trim();
 if(typeof value==='number'&&Number.isFinite(value))return String(value);
 if(typeof value==='boolean')return value?'Yes':'No';
 if(Array.isArray(value))return value.map(attributeText).filter(Boolean).join(' · ');
 return '';
};
function CardAttributes({e, gear, spoilers}) {
 const rows=new Map();
 const add=(label,value)=>{
  const name=String(label??'').trim(), display=attributeText(value);
  if(!name||!display||/^(unknown|not documented|not available|n\/a|—|-)$/i.test(display))return;
  if(!spoilers&&/spoiler|first mission|last mission|relationships|story outcome/i.test(name))return;
  const key=name.toLowerCase().replace(/[^a-z0-9]/g,'');
  if(!rows.has(key))rows.set(key,{label:name,display,value});
 };
 for(const [label,value] of Object.entries(e.stats||{}))add(label,value);
 if(gear){
  add(e.kind==='vehicles'?'Manufacturer':'Brand',e.manufacturer);
  add(e.kind==='vehicles'?'Class':'Type',e.sub_group);
  for(const pair of e.facts||[])if(Array.isArray(pair)&&pair.length>=2)add(pair[0],pair[1]);
 }
 if(!rows.size)return null;
 return <dl className="card-attributes" aria-label="Documented attributes" data-testid={`card-attributes-${e.slug}`}>
  {[...rows.values()].map(({label,display,value})=>{
   const scale=label.match(/(?:rating\s*)?\/\s*(10|100)\s*$/i);
   const max=scale?Number(scale[1]):0;
   const meter=max>0&&typeof value==='number'&&value>=0&&value<=max;
   const name=meter?label.replace(/\s*(?:rating\s*)?\/\s*(10|100)\s*$/i,'').trim():label;
   return <div className={`card-attribute ${meter?'card-attribute-rating':''}`} key={label}>
    <dt>{name}</dt><dd>{display}{meter?` / ${max}`:''}</dd>
    {meter&&<span className="card-attribute-track" aria-hidden="true"><i style={{width:`${value/max*100}%`}}/></span>}
   </div>;
  })}
 </dl>;
}

export function EntryCard({ e, list = false, checkable = false, compact = false, textOnly = false, showAttributes = false }) {
 const st=useStore();
 const hidden=e.spoiler&&!st.spoilers;
 const vehicle=e.kind==='vehicles';
 const character=e.category==='personagens';
 const gear=vehicle||e.kind==='weapons';
 const attributes=showAttributes&&!hidden;
 return <article className={`directory-card ${compact?'sss-card':''} ${textOnly?'sss-text-row':''} ${list?'is-list':''} ${vehicle?'vehicle-directory-card':character?'character-directory-card':''}`} data-testid={`entry-card-${e.slug}`}>
  {!textOnly&&<Link to={entryPath(e)} className="directory-card-image" data-testid={`entry-image-${e.slug}`}>{vehicle?<VehiclePhoto e={e} hidden={hidden}/>:character?<CharacterPhoto e={e} hidden={hidden}/>:hidden?<div className="sss-hidden-art" aria-label="Spoiler-protected image"><Eye size={26}/></div>:<img {...stillProps(recordStill(e),"(max-width: 700px) 52vw, 34vw")} alt="" loading="lazy"/>}<span className="round-arrow"><ArrowUpRight size={19}/></span></Link>}
  <div className="directory-card-copy">
   <div className="entry-topline"><span>{hidden?'Spoiler-protected':e.subtitle || LABELS[e.category]}{!hidden&&vehicle&&e.manufacturer?` · ${e.manufacturer}`:""}</span><FavButton slug={e.slug} size={15}/></div>
   <Link to={entryPath(e)} className="entry-title" data-testid={`entry-link-${e.slug}`}><SafeTitle e={e}/></Link>
   {attributes&&gear?<><CardAttributes e={e} gear spoilers={st.spoilers}/>{e.vehicle_source&&<a className="vehicle-data-link" href={e.vehicle_source} target="_blank" rel="noreferrer">Data: GTA Town</a>}</>:compact&&!hidden&&vehicle?<p className="sss-card-meta">{[e.sub_group, factValue(e,'Purchase price')||factValue(e,'Price')].filter(Boolean).join(' · ')}</p>:vehicle&&!hidden?<><VehicleStats e={e} compact/>{e.vehicle_source&&<a className="vehicle-data-link" href={e.vehicle_source} target="_blank" rel="noreferrer">Data: GTA Town</a>}</>:(!compact||list)&&<p data-testid={`entry-summary-${e.slug}`} >{hidden?'Spoiler-protected research entry. Open to choose whether to reveal the details.':e.summary}</p>}
   {attributes&&!gear&&<CardAttributes e={e} gear={false} spoilers={st.spoilers}/>}
   <div className="entry-bottom"><VerifiedTag v={e.verified} testid={`entry-status-${e.slug}`}/>{checkable&&<button className={`check-pill ${st.checks[e.slug]?'checked':''}`} aria-pressed={!!st.checks[e.slug]} onClick={()=>st.toggleCheck(e.slug)} data-testid={`entry-check-${e.slug}`}><Check size={14}/>{st.checks[e.slug]?'Done':'Mark done'}</button>}</div>
   {e.total>0&&<div className="entry-counter"><Counter slug={e.slug} total={e.total} required={e.required}/></div>}
  </div>
 </article>;
}
export function HubLinks({ pages, id='hub' }) {
 return <div className="hub-destinations">{pages.map((p,i)=><Link to={p.path} key={p.path} className={`hub-destination ${i===0?'lead':''}`} data-testid={`${id}-link-${pathId(p.path)}`}><img {...stillProps(p.image)} alt="" loading="lazy"/><div><span className="eyebrow">{p.group} / {String(i+1).padStart(2,'0')}</span><h2>{p.path.split('/').pop().replace(/-/g,' ')}</h2><p>{p.description}</p><span className="round-arrow"><ArrowUpRight size={22}/></span></div></Link>)}</div>;
}
export function HubPage({ page }) {
 const paths=HUB_DESTINATIONS[page.path]||groupLinks(page.group).map(n=>n.to).filter(p=>p!==page.path);
 const pages=paths.map(path=>CANONICAL_PAGES.find(p=>p.path===path)).filter(Boolean);
 return <div className="sss-hub" data-testid="hub-page"><PageHeading page={page} compact={page.presentation?.compact}/><SectionNav page={page}/><div className="directory-body"><div className="section-heading"><h2>Find your next obsession.</h2><span data-testid="hub-section-count">{pages.length} destinations</span></div><HubLinks pages={pages}/><ContentNotice/></div></div>;
}

export function DirectoryPage({ entries }) {
 const [q,setQ]=useState(''); const [group,setGroup]=useState('All'); const [limit,setLimit]=useState(60);
 const st=useStore(); const dossiers=uniqueRecords(entries).filter(e=>!q||(!e.spoiler||st.spoilers)&&e.title.toLowerCase().includes(q.toLowerCase()));
 const groups=GROUPS;
 const pages=CANONICAL_PAGES.filter(p=>(group==='All'||p.group===group)&&`${p.title} ${p.path} ${p.description}`.toLowerCase().includes(q.toLowerCase()));
 return <div className="directory-body"><div className="catalogue-toolbar"><label className="field search-field">Find a page<input data-testid="sitemap-search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Map, clothes, missions…"/></label><SiteSelectField label="Section" testId="sitemap-group" value={group} onValueChange={setGroup} options={['All',...groups]}/><span className="result-total" data-testid="sitemap-count">{pages.length} pages</span></div>{groups.map(g=>{const list=pages.filter(p=>p.group===g);return !list.length?null:<section className="sitemap-group" key={g}><h2>{g}</h2><div>{list.map(p=><Link key={p.path} to={p.path} data-testid={`sitemap-${pathId(p.path)}`}><span>{p.path}</span><small>{p.title}</small><ArrowUpRight size={16}/></Link>)}</div></section>})}<section className="sitemap-group"><h2>Individual dossiers</h2><p className="muted">{dossiers.length} records, each with its own detail page. Story titles respect your spoiler setting.</p><div>{dossiers.slice(0,limit).map(e=><Link key={e.slug} to={entryPath(e)} data-testid={`sitemap-entry-${e.slug}`}><span><SafeTitle e={e}/></span><small>{LABELS[e.category]}</small><ArrowUpRight size={16}/></Link>)}</div>{dossiers.length>limit&&<button type="button" className="btn btn-ghost sss-more" onClick={()=>setLimit(n=>n+60)}>Show more records</button>}</section></div>;
}
