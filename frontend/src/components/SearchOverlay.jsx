import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, ArrowUpRight, ChevronRight, X, Trophy, Car, Gamepad2, CircleDollarSign, LockKeyhole, CheckCircle2, Diamond, Map, Flag, Users, Crosshair, Music2, Shirt, BookOpen, MapPin, FileText } from 'lucide-react';
import { api, entryPath, CAT_LABEL, useApi } from '../lib/api';
import { img } from '../lib/images';
import { WeaponPhoto } from './WeaponMedia';
import { CharacterPhoto } from './CharacterMedia';
import { useStore } from '../lib/store';
import { VehiclePhoto } from './VehicleMedia';
import { uniqueRecords } from '../lib/routeProfiles.mjs';
import { CANONICAL_PAGES, PAGE_BY_PATH, pageLabel, pathId } from '../lib/site';
import { SafeTitle } from './Directory';
import { Dialog, DialogPortal, DialogTitle, DialogDescription } from './ui/dialog';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { recentVisits, clearVisits } from '../lib/recentVisits';
import cheats from '../data/cheats.json';
import './fullscreenSearch.css';

export function useSearch(q) {
 const [res,setRes]=useState([]),[loading,setLoading]=useState(false),[error,setError]=useState(false);
 useEffect(()=>{const term=q.trim();const abort=new AbortController();setError(false);setRes([]);if(term.length<2){setLoading(false);return;}setLoading(true);const timer=setTimeout(()=>api.get('/search',{params:{q:term.slice(0,80)},signal:abort.signal}).then(r=>{if(!abort.signal.aborted)setRes(uniqueRecords(r.data));}).catch(e=>{if(!abort.signal.aborted)setError(true);}).finally(()=>{if(!abort.signal.aborted)setLoading(false);}),180);return()=>{clearTimeout(timer);abort.abort();};},[q]);
 const pages=q.trim().length<2?[]:CANONICAL_PAGES.filter(p=>`${p.title} ${p.path} ${p.description}`.toLowerCase().includes(q.trim().toLowerCase()));
 return {res,pages,loading,error};
}
export const ResultRow = ({ e, onClick, scope='search' }) => {const st=useStore();const hidden=e.spoiler&&!st.spoilers;return <Link to={entryPath(e)} onClick={onClick} className="search-result-row" data-testid={`${scope}-result-${e.slug}`}>{e.kind==='vehicles'?<VehiclePhoto e={e} hidden={hidden} compact/>:!hidden&&e.kind==='weapons'?<WeaponPhoto e={e} compact/>:e.category==='personagens'?<CharacterPhoto e={e} hidden={hidden}/>:hidden?<span aria-hidden="true"/>:<img src={img(e.image)} alt=""/>}<div><small>{CAT_LABEL[e.category]||e.category}</small><strong><SafeTitle e={e}/></strong><span>{hidden?'Spoiler-protected record':e.subtitle}</span></div><ArrowUpRight size={18}/></Link>;};
export const PageResult = ({ p, onClick, scope='search' }) => <Link to={p.path} onClick={onClick} className="page-search-result" data-testid={`${scope}-page-${pathId(p.path)}`}><div><small>{p.group} / PAGE</small><strong>{p.path.split('/').pop().replace(/-/g,' ')}</strong></div><ArrowUpRight size={17}/></Link>;
// Curated quick destinations, not claimed traffic rankings.
const JUMP=[
 {to:'/missions',title:'Story missions',category:'Story',icon:Flag},
 {to:'/trophies',title:'Trophies',category:'Progress',icon:Trophy},
 {to:'/garage/free-cars',title:'Free cars',category:'Garage',icon:Car},
 {to:'/cheats',title:'Cheats',category:'Guides',icon:Gamepad2},
 {to:'/money',title:'Making money',category:'Guides · savings planner',icon:CircleDollarSign},
];
const POPULAR=[
 {...JUMP[2],tone:'lime'},
 JUMP[3],
 {to:'/gangs?q=Standard%20operations',title:'Safe codes',category:'Gang operations',icon:LockKeyhole,tone:'pink'},
 {to:'/checklist',title:'Checklist',category:'Progress',icon:CheckCircle2},
 {to:'/collectibles/cards',title:'Collectible cards',category:'Progress',icon:Diamond},
 {to:'/gangs',title:'Gangs & factions',category:'Story',icon:Users},
 {to:'/map',title:'Open the map',category:'Explore',icon:Map},
];
function iconFor(path,entry) {
 if(entry?.kind==='vehicles'||/vehicle|garage/.test(path))return Car;
 if(entry?.kind==='weapons'||path.includes('weapons'))return Crosshair;
 if(/gangs|characters|cast/.test(path))return Users;
 if(/map|locations/.test(path))return Map;
 if(/trophies/.test(path))return Trophy;
 if(/cheats/.test(path))return Gamepad2;
 if(/radio/.test(path))return Music2;
 if(/style/.test(path))return Shirt;
 if(/missions/.test(path))return Flag;
 if(/collectibles/.test(path))return Diamond;
 if(/guides/.test(path))return BookOpen;
 return FileText;
}
function recentItem(path,entries,spoilers) {
 const page=PAGE_BY_PATH[path];
 if(page)return {to:path,title:pageLabel(page),category:page.group,icon:iconFor(path)};
 const e=entries?.find(x=>entryPath(x)===path&&x.published!==false&&!x.retired);
 if(!e)return null;
 return {to:path,title:e.spoiler&&!spoilers?'Hidden story entry':e.title,category:CAT_LABEL[e.category]||e.category,icon:iconFor(path,e)};
}
export function SearchLink({item,onClick,compact=false,scope='shortcut'}) {
 const Icon=item.icon||MapPin;
 return <Link to={item.to} onClick={onClick} className={'fs-search-row '+(compact?'fs-search-jump':'')} data-testid={'search-'+scope+'-'+pathId(item.to)}>
   <span className={'fs-search-icon '+(item.tone?'tone-'+item.tone:'')}><Icon size={22} strokeWidth={2}/></span>
   <span className="fs-search-copy"><strong>{item.title}</strong>{!compact&&item.category&&<small>{item.category}</small>}</span>
   <ChevronRight className="fs-search-chevron" size={20} aria-hidden="true"/>
 </Link>;
}
export function findCheats(q) {
 const term=q.trim().toLowerCase();
 return term.length<2?[]:cheats.flatMap(group=>group.records.filter(record=>term.split(/\s+/).every(word=>[record.name,record.effect,record.requirement,group.title,'cheats'].join(' ').toLowerCase().includes(word))).map(record=>({to:'/cheats?q='+encodeURIComponent(record.name),title:record.name,category:'Cheats · '+group.title,icon:Gamepad2})));
}
export function SearchOverlay({ open, onClose }) {
 const [q,setQ]=useState('');
 const [history,setHistory]=useState([]);
 const {res,pages,loading,error}=useSearch(q);
 const {data:entries}=useApi(open?'/entries':null);
 const {spoilers}=useStore();
 const navigate=useNavigate();
 const loc=useLocation();
 const input=useRef(null),close=useRef(null),returnFocus=useRef(null),scroll=useRef(null);
 const previousPath=useRef(loc.pathname);
 useEffect(()=>{
  if(!open){setQ('');return;}
  setHistory(recentVisits());
 },[open]);
 useEffect(()=>{
  if(previousPath.current!==loc.pathname&&open)onClose();
  previousPath.current=loc.pathname;
 },[loc.pathname,open,onClose]);
 useEffect(()=>{scroll.current?.scrollTo({top:0});},[q]);
 const recent=history.map(p=>recentItem(p,entries,spoilers)).filter(Boolean).slice(0,5);
 const term=q.trim().toLowerCase();
 const cheatResults=findCheats(q);
 const visibleRecords=res.filter(e=>spoilers||!e.spoiler);
 const hasQuery=term.length>=2;
 return <Dialog open={open} onOpenChange={v=>!v&&onClose()}><DialogPortal>
   <DialogPrimitive.Overlay className="fs-search-backdrop"/>
   <DialogPrimitive.Content className="hub-fullscreen-search" data-testid="search-overlay" onOpenAutoFocus={event=>{
    event.preventDefault();returnFocus.current=document.activeElement;
    if(window.matchMedia('(pointer:coarse)').matches)close.current?.focus({preventScroll:true});else input.current?.focus();
   }} onCloseAutoFocus={event=>{event.preventDefault();if(returnFocus.current?.isConnected&&typeof returnFocus.current.focus==='function')returnFocus.current.focus();else document.querySelector('[data-testid="search-open-btn"]')?.focus();}}>
    <DialogTitle className="sr-only">Search Leonida Companion</DialogTitle><DialogDescription className="sr-only">Find pages, locations, vehicles, cheats and your recent visits.</DialogDescription>
    <div className="fs-search-shell">
     <header className="fs-search-top">
      <div className="fs-search-identity"><span className="fs-search-brand brand-monogram" aria-hidden="true">VI</span><span className="fs-search-divider" aria-hidden="true"/><span>Search</span></div>
      <button ref={close} type="button" onClick={onClose} className="fs-search-close" aria-label="Close search" data-testid="search-overlay-close"><X size={25} strokeWidth={2}/></button>
     </header>
     <div className="fs-search-controls">
      <form className="global-search-form fs-search-form" role="search" onSubmit={event=>{event.preventDefault();if(hasQuery){navigate('/search?q='+encodeURIComponent(q.trim()));onClose();}}}>
       <Search size={23} aria-hidden="true"/><input ref={input} aria-label="Search the companion" data-testid="search-input" placeholder="Search spots, cars, cheats" value={q} maxLength={80} onChange={event=>setQ(event.target.value)} autoComplete="off" autoCorrect="off" enterKeyHint="search"/>
       {q&&<button type="button" className="fs-search-reset" aria-label="Clear search" onClick={()=>{setQ('');input.current?.focus();}}><X size={17}/></button>}
      </form>
     </div>
     <div className={`fs-search-scroll ${hasQuery ? '' : 'fs-search-discovery'}`} ref={scroll}>
      {!hasQuery?<>{q.trim()&&<p className="fs-search-message">Enter at least two characters to search.</p>}
       <section aria-label="Jump to"><h2 className="fs-search-heading">Jump to <span className="fs-search-count" aria-label={JUMP.length+" shortcuts"}>{JUMP.length}</span></h2>{JUMP.map(item=><SearchLink key={item.to} item={item} compact scope="jump" onClick={onClose}/>)}</section>
       {history.length>0&&<section aria-label="Recent visits"><div className="fs-search-section-head"><h2 className="fs-search-heading">Recent <span className="fs-search-count" aria-label={recent.length+" available recent pages"}>{recent.length}</span></h2><button type="button" data-testid="search-clear-recent" onClick={()=>{clearVisits();setHistory([]);}}>Clear</button></div>{recent.map(item=><SearchLink key={item.to} item={item} scope="recent" onClick={onClose}/>)}{!recent.length&&<p className="fs-search-message">No available recent pages.</p>}</section>}
       <section aria-label="Popular shortcuts"><h2 className="fs-search-heading">Popular <span className="fs-search-count" aria-label={POPULAR.length+" shortcuts"}>{POPULAR.length}</span></h2>{POPULAR.map(item=><SearchLink key={item.to} item={item} scope="popular" onClick={onClose}/>)}</section>
      </>:<>
       <section aria-label="Search results"><h2 className="fs-search-heading">Results {!loading&&!error&&<span className="fs-search-count" aria-label={(pages.length+cheatResults.length+visibleRecords.length)+" matches across search groups"}>{pages.length+cheatResults.length+visibleRecords.length}</span>}</h2>
       {pages.slice(0,6).map(p=><SearchLink key={p.path} item={{to:p.path,title:pageLabel(p),category:p.group,icon:iconFor(p.path)}} onClick={onClose}/>)}
       {cheatResults.slice(0,6).map(item=><SearchLink key={item.to} item={item} onClick={onClose}/>)}
       {loading?<p data-testid="search-loading" role="status" className="fs-search-message">Searching records…</p>:visibleRecords.slice(0,18).map(e=><ResultRow key={e.slug} e={e} onClick={onClose} scope="overlay"/>)}
       {error&&<p role="alert" data-testid="search-error" className="fs-search-message">Records could not be loaded. Page and cheat results are still available.</p>}
       {!loading&&!error&&!visibleRecords.length&&!pages.length&&!cheatResults.length&&<p data-testid="search-no-results" className="fs-search-message">No results for “{q}”. Try a name or another term.</p>}
       <Link className="fs-search-all" data-testid="search-all-results" to={'/search?q='+encodeURIComponent(q.trim())} onClick={onClose}>View all results <ArrowUpRight size={17}/></Link>
       </section>
      </>}
     </div>
    </div>
   </DialogPrimitive.Content>
  </DialogPortal></Dialog>;
}
