import { SIGNAL } from '../signal/mode';
import { DossierSectionIndex, DossierSectionsReturn } from '../signal/DossierSections';
import { TierPanel } from '../components/TierRanking';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Scale, Ellipsis, ChevronDown, ChevronRight, Crosshair, Check, Plus, Copy, MapPin, FilePenLine, ArrowUpRight } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../lib/store';
import { standardIssueKey } from '../lib/completionProgress.mjs';
import { entryPath } from '../lib/api';
import GuideHeading from '../components/GuideHeading';
import { DossierArtwork } from '../components/DossierArtwork';
import { WeaponPhoto } from '../components/WeaponMedia';
import { PAGE_BY_PATH, pageLabel, selectEntries } from '../lib/site';
import { HUB_DESTINATIONS, uniqueRecords } from '../lib/routeProfiles.mjs';
import { safeExternal } from '../lib/vehicleDossier.mjs';
import { Sources, VerifiedTag } from '../components/kit';
import './weaponDossier.css';

const metrics=['Damage','Accuracy','Range','Handling'];
const metric=(e,key)=>{const n=e.stats?.[key+' rating / 10'];return typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=10?n:null;};
const norm=x=>String(x||'').toLowerCase().replace(/[^a-z0-9]/g,'');
function Section({id,title,children}){return <section className="wd-section" id={id} data-testid={id} tabIndex={SIGNAL?-1:undefined}><h2>{title}</h2>{children}</section>;}
export default function WeaponDossier({e,entries}){
 const st=useStore();
 const [more,setMore]=useState(false);
 const saved=st.favorites.includes(e.slug), owned=!!st.checks[e.slug], planned=st.loadout.includes(e.slug);
 const visible=uniqueRecords(entries).filter(x=>x.published!==false&&!x.retired&&(!x.spoiler||st.spoilers));
 const weapons=visible.filter(x=>x.kind==='weapons');
 const peers=weapons.filter(x=>x.slug!==e.slug&&x.sub_group===e.sub_group);
 const related=[...new Map([...peers,...weapons.filter(x=>x.slug!==e.slug)].map(x=>[x.slug,x])).values()].slice(0,6);
 const garage=(HUB_DESTINATIONS['/garage']||[]).filter(path=>path!=='/weapons'&&PAGE_BY_PATH[path]);
 const ranks=metrics.flatMap(key=>{const value=metric(e,key);if(value===null)return [];const values=peers.map(x=>metric(x,key)).filter(n=>n!==null);return [{key,rank:1+values.filter(n=>n>value).length,total:values.length+1}];});
 const loot=visible.filter(x=>x.category==='gangues').flatMap(g=>(g.gang_loot||[]).filter(row=>norm(String(row[1]||'').replace(/ \(reported\)$/i,''))===norm(e.title)).map(row=>({name:row[0],gang:g.title,path:entryPath(g),map:safeExternal(g.gang_operation_intel?.[row[0]]?.map_url)})));
 const copy=async()=>{try{await navigator.clipboard.writeText(window.location.href);toast.success('Link copied');}catch{toast.error('Copy the link from your address bar.');}};
 const togglePlan=()=>{if(!planned&&st.loadout.length>=4){toast.error('Your personal plan already has four items.');return;}st.update('loadout',old=>planned?old.filter(x=>x!==e.slug):[...old,e.slug]);};
 return <article className="weapon-dossier" data-testid={'entry-page-'+e.slug}>
  <GuideHeading catalogueReturn crumbs={[{label:'Home',to:'/'},{label:'Garage',to:'/garage'},{label:'Weapons',to:'/weapons'}]}
    title={e.title} description={e.summary} summaryId="entry-summary"
    meta={<><VerifiedTag v={e.verified}/>{e.sub_group && <span>{e.sub_group}</span>}</>}
    media={<DossierArtwork entry={e}/>}>
   <div className="wd-actions">
    <button className="wd-pill" aria-pressed={saved} onClick={()=>st.toggleFav(e.slug)} data-testid={'fav-btn-'+e.slug}><Bookmark size={20} fill={saved?'currentColor':'none'}/>{saved?'Saved':'Save'}</button>
    <Link className="wd-pill" data-testid="detail-compare" to={'/garage/compare?kind=weapons&ids='+encodeURIComponent(e.slug)}><Scale size={20}/>Compare</Link>
    <button className="wd-pill wd-more" aria-label="More weapon actions" aria-expanded={more} onClick={()=>setMore(v=>!v)}><Ellipsis size={23}/></button>
   </div>
   {more&&<div className="wd-more-panel"><button onClick={togglePlan} aria-pressed={planned}><Plus size={16}/>{planned?'Remove from plan':'Add to plan'}</button><button onClick={()=>st.toggleCheck(e.slug)} data-testid="detail-complete" aria-pressed={owned}><Check size={16}/>{owned?'Owned':'Own it'}</button><button onClick={copy} data-testid="detail-copy-link"><Copy size={16}/>Share</button><Link to={'/notes?entry='+encodeURIComponent(e.slug)} data-testid="detail-note"><FilePenLine size={16}/>Write a note</Link></div>}
  </GuideHeading>
  {e.weapon_progress_type&&<div className="wd-container"><section className="dossier-factcard" data-testid="weapon-progress-dossier">
   <h2>GTA VI Progress Database</h2>
   <p>{e.weapon_progress_type==='standard'?e.weapon_progress_tab+' · Standard Issue. Counts towards the goal of 50.':e.weapon_progress_type==='variant'?'Verified Variant. Does not count towards Standard Issue.':'No exact Progress slot confirmed. Not part of the Standard Issue checklist.'}</p>
   {e.weapon_progress_type==='standard'&&<button type="button" className={'btn '+(st.checks[standardIssueKey(e)]?'btn-lime':'btn-ghost')} aria-pressed={!!st.checks[standardIssueKey(e)]} data-testid="standard-issue-toggle" onClick={()=>st.toggleCheck(standardIssueKey(e))}><Check size={16}/>{st.checks[standardIssueKey(e)]?'Discovered':'Mark discovered'}</button>}
   <Link className="text-link-row" to="/weapons/standard-issue">Open the Standard Issue checklist <ArrowUpRight size={16} aria-hidden="true"/></Link>
  </section></div>}

  <div className="wd-container">
   {SIGNAL&&<DossierSectionIndex id="weapon-sections" className="sss-dossier-nav sg-weapon-sections" tabIndex={-1} aria-label="Weapon sections">
    <a href="#weapon-stats">Stats</a><a href="#dossier-facts">Details</a>
    <a href="#weapon-acquisition">How to get it</a><a href="#weapon-tier">Your tier</a>
    <a href="#dossier-sources">Sources</a>
   </DossierSectionIndex>}
   <TierPanel e={e} entries={entries}/>
   <details className="wd-garage-switch"><summary><span className="wd-garage-title"><Crosshair size={21}/><strong>Weapons</strong><span data-testid="weapon-count">{weapons.length}</span></span><span className="wd-garage-more">{garage.length} more in Garage <ChevronDown size={20}/></span></summary><nav aria-label="Garage sections"><Link to="/garage">Garage home <ChevronRight size={16}/></Link>{garage.map(path=>{const p=PAGE_BY_PATH[path];return <Link key={path} to={path}><span>{pageLabel(p)}{p.categories&&<small> {selectEntries(visible,p).length}</small>}</span><ChevronRight size={16}/></Link>;})}</nav></details>
   <Section id="weapon-stats" title="Stats">
    {metrics.some(key=>metric(e,key)!==null)?<div className="wd-stats">{metrics.map(key=>{const n=metric(e,key);return <div className="wd-stat" key={key}><span>{key}</span><div className="wd-track" {...(n!==null?{role:'meter','aria-label':key,'aria-valuemin':0,'aria-valuemax':10,'aria-valuenow':n}:{})}>{n!==null&&<i style={{width:n*10+'%'}}/>}</div><b>{n===null?'—':n.toFixed(1)}</b></div>;})}</div>:<p className="wd-muted">No numerical ratings documented.</p>}
    <p className="wd-muted">Community-reported game ratings, not independent measurements.</p>
   </Section>
   <Section id="dossier-facts" title="Details"><dl className="wd-facts">{(e.facts||[]).map(([k,v],i)=><div key={k+i}><dt>{k}</dt><dd data-testid={'detail-fact-'+i}>{v}</dd></div>)}</dl></Section>
   <Section id="weapon-acquisition" title="How to get it">
    {(e.weapon_locations||[]).map((p,i)=><div className="wd-place" key={i}><MapPin size={19}/><span>{p.description}{p.guide&&p.guide.startsWith("/")&&!p.guide.startsWith("//")&&<Link to={p.guide}>View location dossier <ArrowUpRight size={13}/></Link>}{safeExternal(p.map)&&<a href={safeExternal(p.map)} target="_blank" rel="noreferrer">Map <ArrowUpRight size={13}/></a>}</span></div>)}
    {loot.map(p=><div className="wd-place" key={p.path+p.name}><MapPin size={19}/><span>{p.name} · {p.gang}<Link to={p.path}>Gang dossier <ArrowUpRight size={13}/></Link>{p.map&&<a href={p.map} target="_blank" rel="noreferrer">Map <ArrowUpRight size={13}/></a>}</span></div>)}
    {!e.weapon_locations?.length&&!loot.length&&<p className="wd-muted">No confirmed acquisition location documented in this record.</p>}
   </Section>
   {ranks.length>0&&<Section id="weapon-ranks" title="Where it ranks"><dl className="wd-facts">{ranks.map(r=><div key={r.key}><dt>{r.key}</dt><dd>#{r.rank} / {r.total}</dd></div>)}</dl><p className="wd-muted">Rank within documented Hub records in this class, not the full game catalogue.</p></Section>}
   <Section id="weapon-tier" title="Your tier"><div className="wd-tiers">{['S','A','B','C','D'].map(t=><button key={t} aria-pressed={st.tiers[e.slug]===t} onClick={()=>st.update('tiers',old=>({...old,[e.slug]:old[e.slug]===t?'':t}))}>{t}</button>)}</div><p className="wd-muted">Personal ranking · saved on this device.</p></Section>
   {related.length>0&&<Section id="dossier-related" title="More weapons like this"><div className="wd-related">{related.map(x=><Link key={x.slug} to={entryPath(x)}><div className="wd-thumb"><WeaponPhoto e={x} compact/></div><span><strong>{x.title}</strong><small>{x.sub_group}</small></span><ChevronRight size={17}/></Link>)}</div></Section>}
   <Section id="dossier-sources" title="Sources"><VerifiedTag v={e.verified}/>{e.checked_at&&<p className="wd-muted" data-testid="source-checked-date">Reviewed {e.checked_at}</p>}{e.weapon_source&&<a href={safeExternal(e.weapon_source)} target="_blank" rel="noreferrer">Data: GTA Town</a>}<Sources list={e.sources||[]}/><Link className="wd-back" data-testid="detail-correction" to={'/corrections?page='+encodeURIComponent(entryPath(e))}>Suggest a correction <ArrowUpRight size={15}/></Link></Section>
  </div>
  <DossierSectionsReturn target="weapon-sections"/>
 </article>;
}
