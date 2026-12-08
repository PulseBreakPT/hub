import { RouteFamilyNav, GARAGE_INDEX, STORY_INDEX } from './RouteFamilies';
import { SIGNAL } from '../signal/mode';
import { TierBadge } from './TierRanking';
import { Alert } from './ui/alert';
import { Input } from './ui/input';
import { Spinner } from './ui/spinner';
import { SiteSelectField } from './SiteSelect';
import GuideHeading from './GuideHeading';
import { textOnlyIndex } from '../lib/catalogueSurfaces.mjs';
import { CatalogueMapAction } from './CatalogueMapAction';
import { navigationContext } from '../lib/navigationContext.mjs';
import { cloneElement, useLayoutEffect, useRef, useState } from 'react';
import { claimResultFocus, dossierNavigationState, restoreResultAnchor } from '../lib/dossierReturn.mjs';
import { Link, useLocation } from 'react-router-dom';
import { useCatalogueWindow, useRouteViewState } from '../hooks/useFrontendPolicy';
import { FRONTEND_POLICY } from '../lib/frontendPolicy.mjs';
import { ArrowUpRight, Eye, Info, Check, ChevronDown, MapPin } from 'lucide-react';
import { officialSubject } from '../lib/officialSubject.mjs';
import { recordStill, still, stillProps } from '../lib/images';
import { VehiclePhoto, VehicleStats } from './VehicleMedia';
import { WeaponPhoto } from './WeaponMedia';
import { CharacterPhoto } from './CharacterMedia';
import { PAGES, CANONICAL_PAGES, PAGE_BY_PATH, GROUPS, groupLinks, pathId, LABELS } from '../lib/site';
import { HUB_DESTINATIONS, factValue, uniqueRecords } from '../lib/routeProfiles.mjs';
import { cardAttributeRows } from '../lib/cardAttributes.mjs';
import { inlineFacts, markerUrl } from '../lib/catalogueSurfaces.mjs';
import { entryPath } from '../lib/api';
import { useStore } from '../lib/store';
import { Skeleton, Counter, FavButton, VerifiedTag } from './kit';

export function PageHeading({ page, children, compact = false }) {
 const group = navigationContext(page.path, PAGES);
 const crumbs = [{label:'Home', to:'/'}];
 if (group.to !== '/') crumbs.push({label:group.label, to:group.to === page.path ? undefined : group.to});
 const heroGroup=['/vehicles','/characters','/locations','/properties'].includes(page.path);
 const tool=['checklist','search','progress','game-completion','compare'].includes(page.type);
 const browseFeature=page.path==='/shops'?'shops-feature':page.path==='/missions/all'?'story-list-feature':['/explore','/garage','/style','/story','/news','/progress','/progress/100-percent','/checklist','/wildlife'].includes(page.path)?'browse-family-feature':null;
 const composition=SIGNAL?(browseFeature|| (tool?'workbench':page.type==='catalogue'?heroGroup?'catalogue-feature':'catalogue-index':undefined)):undefined;
 const artwork = !textOnlyIndex(page.path)&&page.image&&(SIGNAL?browseFeature||heroGroup||!compact&&!tool:!compact);
 return <><GuideHeading crumbs={crumbs} title={page.title} description={page.description}
   composition={composition} testId="directory-heading"
   media={artwork && <img {...stillProps(page.image,"(max-width: 700px) 100vw, 45vw")} alt={still(page.image).alt}/>}
   credit={artwork && still(page.image).title}>{children}</GuideHeading>{SIGNAL&&<RouteFamilyNav path={page.path}/>}</>;
}
export function PageLoading() {
 const {pathname}=useLocation();
 const path=pathname.replace(/\/$/,'')||'/';
 const layout=PAGE_BY_PATH[path]?.type==='catalogue'?'collection':!PAGE_BY_PATH[path]&&path.split('/').filter(Boolean).length>1?'dossier':'guide';
 return <div className="directory-body guide-loading" role="status" data-testid="page-loading" data-layout={layout}>
   <span className="sr-only">Loading the guide…</span><Spinner aria-hidden="true" role="presentation" className="text-muted-foreground"/><Skeleton className="loading-title"/><Skeleton className="loading-line"/><Skeleton className="loading-panel"/>
 </div>;
}
export const ContentNotice = ({ text = 'Sources are labelled as official, community-reported or companion editorial. Missing measurements and unavailable evidence are never filled with invented values.' }) => <aside className="content-notice" data-testid="content-notice"><Info size={16}/><p>{text} <Link to="/methodology" data-testid="notice-methodology-link">Our methodology <ArrowUpRight size={12}/></Link></p></aside>;
export const DataError = () => <Alert className="data-error" data-testid="data-error"><h2>We could not load the catalogue.</h2><p>Your local data is still on this device. Reload to try the connection again.</p><button className="btn btn-peach" data-testid="retry-catalogue" onClick={()=>window.location.reload()}>Try again</button></Alert>;

export function SpoilerGate({ children, label='Story details are hidden.', pageHeading=false }) {
 const { spoilers }=useStore();
 const [revealed,setRevealed]=useState(false);
 if(spoilers||revealed) return children;
 const Heading=pageHeading?'h1':'h2';
 return <section className="spoiler-gate" data-testid="spoiler-gate"><Eye size={24} aria-hidden="true"/><Heading>{label}</Heading><p>Keep the surprise. Reveal this section when you are ready.</p><button data-testid="reveal-spoiler" className="btn btn-peach" onClick={()=>setRevealed(true)}>Reveal this section</button></section>;
}
export const SafeTitle = ({ e }) => { const {spoilers}=useStore(); return e.spoiler&&!spoilers ? (e.chapter ? `Chapter ${e.chapter} · Hidden story entry` : 'Hidden story entry') : e.title; };

// Show documented attributes without requiring a dossier visit.
function CardAttributes({e, gear, spoilers}) {
 const rows=cardAttributeRows(e, gear, spoilers);
 if(!rows.length)return null;
 return <dl className="card-attributes" aria-label="Documented attributes" data-testid={`card-attributes-${e.slug}`}>
  {rows.map(({label,display,value})=>{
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

export function EntryCard({ e, list = false, checkable = false, compact = false, textOnly = false, groupLabel, showAttributes = false, rankPurpose = 'Overall', checkKey, checkLabels = ['Mark done','Done'], surface, extraActions }) {
 const st=useStore();
 const location=useLocation(),resultTitle=useRef(null);
 const origin=PAGE_BY_PATH[location.pathname.replace(/\/$/,'')];
 const checklist=SIGNAL&&origin?.path==='/checklist';
 const returnState=origin?.path==='/checklist'&&!checklist?undefined:dossierNavigationState(location,origin,entryPath(e),e.slug,window.history.state?.idx,window.scrollY);
 const captureResultScroll=()=>{
  if(!returnState)return;
  returnState.dossierReturn.scrollY=window.scrollY;
  if(checklist)returnState.dossierReturn.resultTop=resultTitle.current?.getBoundingClientRect().top;
 };
 useLayoutEffect(()=>{
  const title=resultTitle.current;
  let previousTop;
  if(!title||!claimResultFocus(location,e.slug,top=>{previousTop=top;}))return;
  title.focus({preventScroll:true});
  if(checklist)restoreResultAnchor(title,previousTop);
 },[checklist,location,e.slug]);
 const hidden=e.spoiler&&!st.spoilers;
 const vehicle=e.kind==='vehicles';
 const character=e.category==='personagens';
 const gear=vehicle||e.kind==='weapons';
 const attributes=showAttributes&&!hidden;
 const action=surface?.action||'detail';
 const media=surface?.media||(textOnly?'none':'context');
 const canOpen=action==='detail';
 const [failedOfficial,setFailedOfficial]=useState(null);
 const catalogueSizes=character&&origin?.path==='/characters'
  ? "(max-width: 640px) 46vw, 304px"
  : "(max-width: 700px) 52vw, 34vw";
 const subject=!hidden&&media!=='none'?officialSubject(e,catalogueSizes):null;
 const exactOfficial=subject&&subject.props.src!==failedOfficial?subject:null;
 const exact=exactOfficial||(vehicle?!!e.vehicle_photo?.path:character?!!(e.character_photo||e.character_photo_candidates?.length):e.kind==='weapons'?!!e.weapon_photo?.path:false);
 const art=media==='initials'||media==='context'||media==='verified'&&exact;
 const inline=action==='inline'||surface?.inlineDetails;
 const factRows=inline&&!hidden?inlineFacts(e):[];
 const map=hidden?null:markerUrl(e);
 const place=[e.source_area,e.source_county].filter(Boolean).join(' · ');
 const officialClass=character?'character-photo':vehicle?'vehicle-photo':e.kind==='weapons'?'wd-weapon-img':undefined;
 const image=exactOfficial?<img key={exactOfficial.props.src} {...exactOfficial.props} className={exactOfficial.stationLogo?'catalogue-station-logo':officialClass} data-logo-backplate={exactOfficial.logoBackplate} alt={exactOfficial.alt}
  data-official-subject={e.dossier_subject_still} loading="lazy" decoding="async"
  referrerPolicy="strict-origin-when-cross-origin" onError={()=>setFailedOfficial(exactOfficial.props.src)}/>:media==='initials'&&!hidden?<div className="faction-monogram" aria-hidden="true">{e.title.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('')}</div>:vehicle?<VehiclePhoto e={e} hidden={hidden}/>:!hidden&&e.kind==='weapons'?<WeaponPhoto e={e} compact/>:character?<CharacterPhoto e={e} hidden={hidden}/>:hidden?<div className="sss-hidden-art" aria-label="Spoiler-protected image"><Eye size={26}/></div>:<img {...stillProps(recordStill(e),catalogueSizes)} alt="" loading="lazy"/>;
 const recordArt=art&&(canOpen?<Link state={returnState} onClick={captureResultScroll} to={entryPath(e)} className="directory-card-image rb-card-art" data-testid={`entry-image-${e.slug}`}>{cloneElement(image, { 'aria-hidden': true })}<span className="sr-only">{hidden ? 'Open hidden story entry' : e.title}</span><span className="round-arrow" aria-hidden="true"><ArrowUpRight size={19}/></span></Link>:<div className="directory-card-image rb-card-art" data-testid={`entry-image-${e.slug}`}>{image}</div>);
 const category=LABELS[e.category];
 const label=e.subtitle?.trim();
 const describe=value=>typeof value==='string'?value.trim().toLowerCase():'';
 const usefulLabel=label&&describe(label)!==describe(e.title)&&describe(label)!==describe(origin?.title)&&describe(label)!==describe(groupLabel)?label:null;
 const topline=hidden?'Spoiler-protected':SIGNAL
  ?[usefulLabel||(!origin?.categories?.includes(e.category)&&describe(category)!==describe(groupLabel)?category:null),vehicle&&e.manufacturer&&describe(e.manufacturer)!==describe(usefulLabel)?e.manufacturer:null].filter(Boolean).join(' · ')
  :[label||category,vehicle?e.manufacturer:null].filter(Boolean).join(' · ');
 const cardTitle=canOpen?<Link ref={resultTitle} state={returnState} onClick={captureResultScroll} to={entryPath(e)} className="entry-title" data-testid={`entry-link-${e.slug}`}><SafeTitle e={e}/></Link>:<h3 className="entry-title entry-title-static" data-testid={`entry-title-${e.slug}`}><SafeTitle e={e}/></h3>;
 const favorite=<FavButton slug={e.slug} size={15}/>;
 const details=<div className="directory-card-copy">
   {SIGNAL&&!topline?<div className="entry-heading">{cardTitle}{favorite}</div>:<>
    <div className="entry-topline">{topline&&<span>{topline}</span>}{favorite}</div>
    {cardTitle}
   </>}
   {!hidden&&surface?.posterGrid&&e.poster_grid&&<p data-testid={`poster-grid-${e.slug}`}>Poster grid · <strong>{e.poster_grid.cells}</strong></p>}
   {art&&exactOfficial&&<a href={exactOfficial.source} target="_blank" rel="noreferrer" className="vehicle-data-link">Image: {exactOfficial.credit}</a>}
   {!hidden&&media==='context'&&e.category==='propriedades'&&!exactOfficial&&<small className="muted">Contextual GTA VI artwork</small>}
   {!hidden&&<TierBadge e={e} purpose={rankPurpose}/>}
   {attributes&&gear?<><CardAttributes e={e} gear spoilers={st.spoilers}/>{e.vehicle_source&&<a className="vehicle-data-link" href={e.vehicle_source} target="_blank" rel="noreferrer">Data: GTA Town</a>}</>:compact&&!hidden&&vehicle?<p className="sss-card-meta">{[e.sub_group, factValue(e,'Purchase price')||factValue(e,'Price')].filter(Boolean).join(' · ')}</p>:vehicle&&!hidden?<><VehicleStats e={e} compact/>{e.vehicle_source&&<a className="vehicle-data-link" href={e.vehicle_source} target="_blank" rel="noreferrer">Data: GTA Town</a>}</>:(!compact||list||!art)&&<p data-testid={`entry-summary-${e.slug}`}>{hidden?'Story details stay hidden until spoilers are enabled.':e.summary}</p>}
   {attributes&&!gear&&<CardAttributes e={e} gear={false} spoilers={st.spoilers}/>}
   {!hidden&&e.category==='propriedades'&&<dl className="card-attributes" aria-label="Property highlights">
    {(e.facts||[]).filter(([k])=>['Location','Vehicle registration slots','Regular app price','With BuckMe Gold'].includes(k)).map(([k,v])=><div className="card-attribute" key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
   </dl>}
   {inline&&!hidden&&(factRows.length>0||e.items?.length>0)&&<details className="catalogue-row-disclosure" data-testid={`entry-inline-${e.slug}`}>
    <summary>Show details <ChevronDown size={16} aria-hidden="true"/></summary>
    {factRows.length>0&&<dl>{factRows.map(([k,v],i)=><div key={k+i}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
    {e.items?.length>0&&<ul>{e.items.slice(0,5).map((x,i)=><li key={i}>{x}</li>)}</ul>}
   </details>}
   {action==='guide'&&!hidden&&<Link className="text-link-row" to={entryPath(e)} data-testid={`entry-guide-${e.slug}`}>Open challenge guide <ArrowUpRight size={14} aria-hidden="true"/></Link>}
   {(action==='map'||action==='inline'||surface?.mapShortcut)&&!hidden&&(map?(action==='map'?<CatalogueMapAction entry={e} href={map}/>:<a href={map} target="_blank" rel="noreferrer" className="text-link-row" data-testid={`entry-map-${e.slug}`}>Open on source map <MapPin size={15} aria-hidden="true"/></a>):place&&<p className="catalogue-row-location">{place}</p>)}
   <div className="entry-bottom"><VerifiedTag v={e.verified} testid={`entry-status-${e.slug}`}/>{checkable&&<button className={`check-pill ${st.checks[checkKey||e.slug]?'checked':''}`} aria-pressed={!!st.checks[checkKey||e.slug]} onClick={()=>st.toggleCheck(checkKey||e.slug)} data-testid={`entry-check-${e.slug}`}><Check size={14}/>{checkLabels[st.checks[checkKey||e.slug]?1:0]}</button>}{!hidden&&extraActions}</div>
   {e.total>0&&<div className="entry-counter"><Counter slug={e.slug} total={e.total} required={e.required}/></div>}
  </div>;
 if(SIGNAL){
  const skin=list?'ledger':vehicle?'motor':character?'portrait':e.category==='wildlife'?'specimen':e.category==='propriedades'?'property':'frame';
  return <article className={`sg-record directory-card${list?' is-list':''}${!art?' directory-card-no-art':''}${character?' character-directory-card':''}`} data-signal-record={skin} data-testid={`entry-card-${e.slug}`} data-record-action={action}>
   {recordArt}{details}
  </article>;
 }
 return <article className={`directory-card ${compact?'sss-card':''} ${!art&&list?'sss-text-row':''} ${!art?'directory-card-no-art':''} ${list?'is-list':''} ${vehicle?'vehicle-directory-card':character?'character-directory-card':''}`} data-testid={`entry-card-${e.slug}`} data-record-action={action}>
  {recordArt}{details}
 </article>;
}
export function HubLinks({ pages, id='hub', variant='default' }) {
 const text=variant==='text';
 const card=(p,i)=><Link key={p.path} to={p.path} className={`hub-destination ${!text&&variant!=='two'&&i===0?'lead rb-glare':''}`} data-testid={`${id}-link-${pathId(p.path)}`}>
  {!text&&<img {...stillProps(p.image)} alt="" loading="lazy"/>}
  <div><h2>{p.path.split('/').pop().replace(/-/g,' ')}</h2><p>{p.description}</p><span className="round-arrow"><ArrowUpRight size={22} aria-hidden="true"/></span></div>
 </Link>;
 if(text)return <ul className="hub-destinations hub-destinations-text" data-hub-format="list">{pages.map((p,i)=><li key={p.path}>{card(p,i)}</li>)}</ul>;
 return <div className="hub-destinations" data-hub-format={variant==='two'?'two-column':undefined}>{pages.map(card)}</div>;
}

export function HubPage({ page }) {
 const paths=HUB_DESTINATIONS[page.path]||groupLinks(page.group).map(n=>n.to).filter(p=>p!==page.path);
 const pages=paths.map(path=>CANONICAL_PAGES.find(p=>p.path===path)).filter(Boolean);
 const tooling=[
  ['Play and practise',['/quiz']],
  ['Garage and loadout',['/garage/compare','/weapons/loadout','/tier-lists']],
  ['Plan a session',['/money','/notes','/pins']],
  ['Look it up',['/cheats','/guides','/answers']],
 ];
 const groupOrder=page.path==='/garage'?GARAGE_INDEX:page.path==='/story'?STORY_INDEX:page.path==='/tools'?tooling:null;
 const groups=groupOrder?.map(([label,links])=>[label,links.map(path=>pages.find(p=>p.path===path)).filter(Boolean)]);
 const variant=page.path==='/garage'?'two':textOnlyIndex(page.path)?'text':'default';
 return <div className="sss-hub" data-testid="hub-page"><PageHeading page={page} compact={page.presentation?.compact}/><div className="directory-body"><div className="section-heading"><h2>Browse this section</h2><span data-testid="hub-section-count">{pages.length} destinations</span></div>{page.path==='/explore'&&<Link className="btn btn-peach" to="/map"><MapPin size={16}/> Open map <ArrowUpRight size={15}/></Link>}{groups?groups.map(([label,items])=>items.length>0&&<section key={label} className="route-destination-group"><h3>{label}</h3><HubLinks pages={items} variant={variant}/></section>):<HubLinks pages={pages} variant={variant}/>}<ContentNotice/></div></div>;
}

export function DirectoryPage({ entries }) {
 const [q,setQ]=useRouteViewState('sitemap:q',''); const [group,setGroup]=useRouteViewState('sitemap:group','All'); const [limit,showMore]=useCatalogueWindow('sitemap',FRONTEND_POLICY.directoryBatch);
 const st=useStore(); const dossiers=uniqueRecords(entries).filter(e=>!q||(!e.spoiler||st.spoilers)&&e.title.toLowerCase().includes(q.toLowerCase()));
 const groups=GROUPS;
 const pages=CANONICAL_PAGES.filter(p=>(group==='All'||p.group===group)&&`${p.title} ${p.path} ${p.description}`.toLowerCase().includes(q.toLowerCase()));
 return <div className="directory-body"><div className="catalogue-toolbar"><label className="field search-field">Find a page<Input data-testid="sitemap-search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Map, clothes, missions…"/></label><SiteSelectField label="Section" testId="sitemap-group" value={group} onValueChange={setGroup} options={['All',...groups]}/><span className="result-total" data-testid="sitemap-count">{pages.length} pages</span></div>{groups.map(g=>{const list=pages.filter(p=>p.group===g);return !list.length?null:<section className="sitemap-group" key={g}><h2>{g}</h2><div>{list.map(p=><Link key={p.path} to={p.path} data-testid={`sitemap-${pathId(p.path)}`}><span>{p.path}</span><small>{p.title}</small><ArrowUpRight size={16}/></Link>)}</div></section>})}<section className="sitemap-group"><h2>Individual dossiers</h2><p className="muted">{dossiers.length} records, each with its own detail page. Story titles respect your spoiler setting.</p><div>{dossiers.slice(0,limit).map(e=><Link key={e.slug} to={entryPath(e)} data-testid={`sitemap-entry-${e.slug}`}><span><SafeTitle e={e}/></span><small>{LABELS[e.category]}</small><ArrowUpRight size={16}/></Link>)}</div>{dossiers.length>limit&&<button type="button" className="btn btn-ghost sss-more" onClick={showMore}>Show more records</button>}</section></div>;
}
