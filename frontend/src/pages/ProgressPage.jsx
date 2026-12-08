import { useCatalogueWindow } from '../hooks/useFrontendPolicy';
import { Input } from '../components/ui/input';
import { Empty,EmptyDescription } from '../components/ui/empty';
import { NumberTicker } from '../components/premium/NumberTicker';
import { SiteSelectField } from '../components/SiteSelect';
import { useDeferredValue, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigationType, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import { CAT_LABEL } from "../lib/api";
import { EntryCard, PageHeading, ContentNotice } from '../components/Directory';
import { ConfirmDialog, BackupTools } from './Workspace';
import { computeProgress, PROGRESS_GROUPS, useStore } from "../lib/store";
import { Bar } from "../components/kit";
import { normalize } from '../lib/searchRank.mjs';
import { SIGNAL } from '../signal/mode';
import { missingChecklistResult } from '../lib/dossierReturn.mjs';
import { recordSurface } from '../lib/catalogueSurfaces.mjs';
import './progressPage.css';

function Ring({ pct }) {
  const r = 88, c = 2 * Math.PI * r;
  return (
    <div className="glass-circular-progress relative w-56 h-56 md:w-64 md:h-64" role="progressbar" aria-label="Personal progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Number.isFinite(pct)?Math.max(0,Math.min(100,pct)):0}>
      <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
        <defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stopColor="var(--cream)" /><stop offset="1" stopColor="#f4a3c4" /></linearGradient></defs>
        <circle cx="100" cy="100" r={r} stroke="rgba(255,255,255,.08)" strokeWidth="14" fill="none" />
        <motion.circle cx="100" cy="100" r={r} stroke="url(#rg)" strokeWidth="14" fill="none" strokeLinecap="round" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c - (c * pct) / 100 }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-7xl font-black leading-none" data-testid="overall-progress"><NumberTicker value={pct} suffix="%"/></span>
        <span className="eyebrow text-[10px] text-white/55 mt-1">Personal progress</span>
      </div>
    </div>
  );
}

const CHECKLIST_CATEGORIES=['missoes','trofeus','mapa','wildlife','side-missions','story-missions','collectibles','secrets','challenges'];
const PROGRESS_STATES=['All','Incomplete','Complete'];
export function Checklist({ entries }) {
 const st=useStore();
 const [params,setParams]=useSearchParams();
 const location=useLocation();
 const statusNode=useRef(null);
 const [returnedScope,setReturnedScope]=useState(null);
 const track=PROGRESS_GROUPS.find(([key])=>key===params.get('track'));
 const categories=track?track[2]:CHECKLIST_CATEGORIES;
 const category=categories.includes(params.get('category'))?params.get('category'):'All';
 const state=PROGRESS_STATES.find(label=>label.toLowerCase()===params.get('progress'))||'All';
 const q=params.get('q')||'';
 const deferred=useDeferredValue(q), term=normalize(deferred);
 const input=useRef(null);
 const [limit,showMore,resetWindow]=useCatalogueWindow('checklist',48);
 const update=(key,value)=>{
  resetWindow();
  setParams(previous=>{
   const next=new URLSearchParams(previous);
   if(value&&(key==='q'||value!=='All'))next.set(key,value);else next.delete(key);
   return next;
  },{replace:true});
 };
 const clear=()=>{update('q','');input.current?.focus();};
 const pool=entries.filter(e=>categories.includes(e.category));
 const done=e=>e.total>0?(st.counts[e.slug]||0)>=e.total:!!st.checks[e.slug];
 const visibleCategory=pool.filter(e=>category==='All'||e.category===category);
 const shown=visibleCategory.filter(e=>(state==='All'||done(e)===(state==='Complete'))&&
  (!term||(!e.spoiler||st.spoilers)&&normalize(`${e.title} ${e.subtitle||''}`).includes(term)));
 const completed=visibleCategory.filter(done).length;
 const rendered=shown.slice(0,limit);
 const leftView=returnedScope===location.key;
 useLayoutEffect(()=>{
  if(!SIGNAL||deferred!==q||!missingChecklistResult(location,rendered))return;
  setReturnedScope(location.key);
 },[location,deferred,q,rendered]);
 useLayoutEffect(()=>{
  if(!leftView)return;
  const frame=requestAnimationFrame(()=>requestAnimationFrame(()=>{
   const el=statusNode.current;
   if(!el)return;
   el.focus({preventScroll:true});
   el.scrollIntoView({block:'center',behavior:'instant'});
  }));
  return ()=>cancelAnimationFrame(frame);
 },[leftView]);
 return <section data-testid="checklist">
  {track&&<div className="section-heading">
   <h2>{track[1]}</h2><Link to="/checklist" className="btn btn-ghost">All tracker groups</Link>
  </div>}
  <div className="catalogue-toolbar">
   <label className="field search-field">Search your checklist<Input ref={input} type="search" data-testid="checklist-search"
    value={q} maxLength={100} onChange={event=>update('q',event.target.value)} placeholder="Find an objective…"/></label>
   {categories.length>1&&<SiteSelectField label="Category" testId="checklist-category" value={category}
    onValueChange={value=>update('category',value)} options={['All',...[...new Set(pool.map(e=>e.category))].map(c=>({value:c,label:CAT_LABEL[c]||c}))]}/>}
   <SiteSelectField label="Progress" testId="checklist-state" value={state}
    onValueChange={value=>update('progress',value==='All'?value:value.toLowerCase())} options={PROGRESS_STATES}/>
  </div>
  <p ref={statusNode} tabIndex={SIGNAL?-1:undefined} className="muted mb-5 checklist-summary" data-testid="checklist-count" role="status">
   {shown.length} shown · {completed} of {visibleCategory.length} records complete in this scope
   {leftView&&<span className="checklist-return-note">The item you opened is no longer in these results. Your filters are unchanged.</span>}
  </p>
  <div aria-busy={deferred!==q} className="entry-collection list-view">
   {rendered.map(e=><EntryCard key={e.slug} e={e} list surface={recordSurface('/checklist',e,'list')} checkable={!e.total}/>)}
  </div>
  {shown.length>limit&&<button type="button" className="btn btn-ghost" onClick={showMore}>Show more ({shown.length-limit} remaining)</button>}
  {!shown.length&&<Empty className="empty-directory" data-testid="checklist-empty">
   <EmptyDescription>{term?'No records match this search.':state==='Incomplete'?'Nothing left to complete here.':'No records match this view.'}</EmptyDescription>
   {term?<button type="button" className="btn btn-ghost" onClick={clear}>Clear checklist search</button>:
    state!=='All'&&<button type="button" className="btn btn-ghost" onClick={()=>update('progress','All')}>Show all progress states</button>}
  </Empty>}
 </section>;
}
const MILESTONE_SHORTCUTS=[
 ['/vehicles/scans','Vehicle scans','200 base-model scans'],
 ['/wildlife/study','Animal studies','100 distinct animals'],
 ['/collectibles/flamingos','Flamingo figurines','100 documented finds'],
 ['/activities/shooting-range#range-medals','Shooting range','Story Mode gold medal checklist'],
];

const milestoneOrigins=new Map();
function MilestoneShortcuts(){
 const {key}=useLocation(), action=useNavigationType(), section=useRef(null);
 useLayoutEffect(()=>{
  if(!SIGNAL||action!=='POP')return undefined;
  const path=milestoneOrigins.get(key);
  if(!path)return undefined;
  milestoneOrigins.delete(key);
  const frame=requestAnimationFrame(()=>{
   const link=[...section.current?.querySelectorAll('[data-milestone-path]')||[]].find(el=>el.dataset.milestonePath===path);
   link?.focus({preventScroll:true});
  });
  return ()=>cancelAnimationFrame(frame);
 },[action,key]);
 const remember=(event,path)=>{
  if(!SIGNAL||event.defaultPrevented||event.button!==0||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
  milestoneOrigins.delete(key);
  milestoneOrigins.set(key,path);
  if(milestoneOrigins.size>32)milestoneOrigins.delete(milestoneOrigins.keys().next().value);
 };
 return <section ref={section} className="progress-milestones" aria-labelledby="progress-milestones-heading">
  <h2 id="progress-milestones-heading">Track an in-game goal</h2>
  <ul>{MILESTONE_SHORTCUTS.map(([path,label,detail])=><li key={path}>
   <Link to={path} data-milestone-path={path} state={SIGNAL&&path.includes('#')?{focusRouteAnchor:path.split('#')[1]}:undefined} onClick={event=>remember(event,path)}><div><strong>{label}</strong><span>{detail}</span></div><ArrowUpRight size={17} aria-hidden="true"/></Link>
  </li>)}</ul>
 </section>;
}
export default function ProgressPage({ page, entries }) {
 const st=useStore();const [confirm,setConfirm]=useState(false);const progress=computeProgress(entries,st);
 return <div data-testid="progress-page"><PageHeading page={page} compact/><div className="directory-body"><div className="progress-overview"><Ring pct={progress.overall}/><div><span className="eyebrow">YOUR OWN PACE</span><h2>Small discoveries. A bigger story.</h2><p>The average of your five tracker groups, saved in this browser. It is not the official game percentage and does not sync with your console.</p><Link to="/checklist" className="btn btn-peach" data-testid="progress-open-checklist">Open your checklist</Link><Link to="/progress/100-percent" className="text-link-row" data-testid="progress-open-game-checklist">GTA VI’s 35 milestones for 100%</Link></div></div><div className="progress-tracks">{progress.tracks.map((t,i)=><Link key={t.key} to={'/checklist?track='+encodeURIComponent(t.key)+(t.done<t.total?'&progress=incomplete':'')} className="progress-track" data-testid={`track-${t.key}`}><span>{t.label}<span className="progress-track-hint">{t.done<t.total?'Open unfinished checklist':'Review checklist'}</span></span><strong data-testid={`track-count-${t.key}`}>{t.done}<small> / {t.total}</small></strong><Bar testid={`track-bar-${t.key}`} pct={t.done/t.total*100} tone={i%2?'var(--cream)':'var(--pink)'}/></Link>)}</div><MilestoneShortcuts/><BackupTools/><div className="reset-section"><button className="btn btn-ghost" data-testid="reset-progress-btn" onClick={()=>setConfirm(true)}><RotateCcw size={15}/>Reset checklist progress</button><p>Notes, favorites, waypoints and personal plans will be kept.</p></div><ConfirmDialog open={confirm} onClose={()=>setConfirm(false)} title="Reset checklist progress?" description="This removes your completion ticks and counters on this device, but keeps your notes, favorites, pins and plans." onConfirm={()=>{st.reset();setConfirm(false);}}/><ContentNotice text="Completion is calculated from the source-backed records currently in this companion. Adding or correcting records can change the denominator; existing saved keys are preserved."/></div></div>;
}
