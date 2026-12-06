import { useRouteViewState } from '../hooks/useFrontendPolicy';
import { Input } from '../components/ui/input';
import { Empty,EmptyDescription } from '../components/ui/empty';
import { NumberTicker } from '../components/premium/NumberTicker';
import { SiteSelectField } from '../components/SiteSelect';
import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { CAT_ROUTES, CAT_LABEL } from "../lib/api";
import { EntryCard, PageHeading, ContentNotice } from '../components/Directory';
import { ConfirmDialog, BackupTools } from './Workspace';
import { computeProgress, useStore } from "../lib/store";
import { Bar } from "../components/kit";
import { recordSurface } from '../lib/catalogueSurfaces.mjs';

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

export function Checklist({ entries }) {
 const st=useStore();const [q,setQ]=useRouteViewState('checklist:q',''),[category,setCategory]=useRouteViewState('checklist:category','All'),[state,setState]=useRouteViewState('checklist:state','All');
 const [limit,setLimit]=useState(48);
 const pool=entries.filter(e=>['missoes','trofeus','mapa','wildlife','side-missions','story-missions','collectibles','secrets','challenges'].includes(e.category));
 const done=e=>e.total>0?(st.counts[e.slug]||0)>=e.total:!!st.checks[e.slug];
 const shown=pool.filter(e=>(category==='All'||e.category===category)&&(state==='All'||done(e)===(state==='Complete'))&&(!q||`${e.spoiler&&!st.spoilers?'':e.title} ${e.subtitle}`.toLowerCase().includes(q.toLowerCase())));
 return <section data-testid="checklist"><div className="catalogue-toolbar"><label className="field search-field">Search your checklist<Input data-testid="checklist-search" value={q} onChange={e=>setQ(e.target.value)}/></label><SiteSelectField label="Category" testId="checklist-category" value={category} onValueChange={setCategory} options={['All',...[...new Set(pool.map(e=>e.category))].map(c=>({value:c,label:CAT_LABEL[c]||c}))]}/><SiteSelectField label="Progress" testId="checklist-state" value={state} onValueChange={setState} options={['All','Incomplete','Complete']}/></div><p className="muted mb-5" data-testid="checklist-count">{shown.length} records · {pool.filter(done).length} complete</p><div className="entry-collection list-view">{shown.slice(0,limit).map(e=><EntryCard key={e.slug} e={e} list surface={recordSurface('/checklist',e,'list')} checkable={!e.total}/>)}</div>{shown.length>limit&&<button type="button" className="btn btn-ghost" onClick={()=>setLimit(n=>n+48)}>Show more ({shown.length-limit} remaining)</button>}{!shown.length&&<Empty className="empty-directory" data-testid="checklist-empty"><EmptyDescription>No records match this view.</EmptyDescription></Empty>}</section>;
}
export default function ProgressPage({ page, entries }) {
 const st=useStore();const [confirm,setConfirm]=useState(false);const progress=computeProgress(entries,st);
 return <div data-testid="progress-page"><PageHeading page={page} compact/><div className="directory-body"><div className="progress-overview"><Ring pct={progress.overall}/><div><span className="eyebrow">YOUR OWN PACE</span><h2>Small discoveries. A bigger story.</h2><p>The average of your five tracker groups, saved in this browser. It is not the official game percentage and does not sync with your console.</p><Link to="/checklist" className="btn btn-peach" data-testid="progress-open-checklist">Open your checklist</Link><Link to="/progress/100-percent" className="text-link-row" data-testid="progress-open-game-checklist">GTA VI’s 35 milestones for 100%</Link></div></div><div className="progress-tracks">{progress.tracks.map((t,i)=><Link key={t.key} to={CAT_ROUTES[t.key]||'/'+t.key} className="progress-track" data-testid={`track-${t.key}`}><span>{t.label}</span><strong data-testid={`track-count-${t.key}`}>{t.done}<small> / {t.total}</small></strong><Bar testid={`track-bar-${t.key}`} pct={t.done/t.total*100} tone={i%2?'var(--cream)':'var(--pink)'}/></Link>)}</div><BackupTools/><div className="reset-section"><button className="btn btn-ghost" data-testid="reset-progress-btn" onClick={()=>setConfirm(true)}><RotateCcw size={15}/>Reset checklist progress</button><p>Notes, favorites, waypoints and personal plans will be kept.</p></div><ConfirmDialog open={confirm} onClose={()=>setConfirm(false)} title="Reset checklist progress?" description="This removes your completion ticks and counters on this device, but keeps your notes, favorites, pins and plans." onConfirm={()=>{st.reset();setConfirm(false);}}/><ContentNotice text="Completion is calculated from the source-backed records currently in this companion. Adding or correcting records can change the denominator; existing saved keys are preserved."/></div></div>;
}
