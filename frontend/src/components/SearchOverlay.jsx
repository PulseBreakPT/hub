import { SIGNAL } from '../signal/mode';
import { SignalOverlayBrand } from '../signal/Signal';
import { TierBadge } from './TierRanking';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, ArrowUpRight, ChevronRight, X, Trophy, Car, Gamepad2, CircleDollarSign, LockKeyhole, Diamond, Map as MapIcon, Flag, Users, Crosshair, Music2, Shirt, BookOpen, MapPin, FileText } from 'lucide-react';
import { entryPath, CAT_LABEL, useApi } from '../lib/api';
import { img } from '../lib/images';
import { WeaponPhoto } from './WeaponMedia';
import { CharacterPhoto } from './CharacterMedia';
import { useStore } from '../lib/store';
import { VehiclePhoto } from './VehicleMedia';
import { uniqueRecords } from '../lib/routeProfiles.mjs';
import { CANONICAL_PAGES, PAGE_BY_PATH, pageLabel, pathId } from '../lib/site';
import { directoryByKey, rootKeys } from '../lib/directoryMenu.mjs';
import { SafeTitle } from './Directory';
import { ranked, recordGroup, recordSearchText } from '../lib/searchRank.mjs';
import { recentSearches, rememberSearch, clearSearches } from '../lib/recentSearches';
import { Dialog, DialogPortal, DialogTitle, DialogDescription } from './ui/dialog';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { recentVisits, clearVisits } from '../lib/recentVisits';
import { claimResultFocus, dossierNavigationState, overlayResultNavigationState } from '../lib/dossierReturn.mjs';
import cheats from '../data/cheats.json';
import './fullscreenSearch.css';

export function useSearch(q) {
 const term=q.trim().slice(0,80);
 const {data,loading,error}=useApi(term.length>=2?'/entries':null);
 const {spoilers}=useStore();
 const records=useMemo(()=>term.length<2||!data?[]:ranked(uniqueRecords(data).filter(e=>e.published!==false&&!e.retired&&(spoilers||!e.spoiler)),term,e=>e.title,recordSearchText),[data,term,spoilers]);
 const pageMatches=useMemo(()=>term.length<2?[]:ranked(CANONICAL_PAGES,term,p=>pageLabel(p),p=>[p.title,p.path,p.description].join(' ')),[term]);
 return {res:records.map(x=>x.row),pages:pageMatches.map(x=>x.row),records,pageMatches,loading:term.length>=2&&loading,error:term.length>=2&&error};
}
function Highlight({text,query}){
 const value=String(text??''),term=String(query??'').trim();
 if(term.length<2)return value;
 const index=value.toLowerCase().indexOf(term.toLowerCase());
 if(index<0)return value;
 return <>{value.slice(0,index)}<mark className="fs-search-highlight">{value.slice(index,index+term.length)}</mark>{value.slice(index+term.length)}</>;
}
export const ResultRow = ({ e, onClick, scope='search', query='' }) => {
 const st=useStore(),location=useLocation(),result=useRef(null);
 const hidden=e.spoiler&&!st.spoilers, target=entryPath(e);
 const state=!SIGNAL?undefined:scope==='overlay'
  ? overlayResultNavigationState(query,target,e.slug)
  : dossierNavigationState(location,PAGE_BY_PATH['/search'],target,e.slug,window.history.state?.idx,window.scrollY);
 useLayoutEffect(()=>{
  if(!SIGNAL||scope!=='search'||!result.current||location.state?.showSearchResult)return;
  let previousTop;
  if(!claimResultFocus(location,e.slug,top=>{previousTop=top;}))return;
  const row=result.current;
  row.focus({preventScroll:true});
  // The result slot, rather than a document pixel, survives late thumbnail layout.
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(!row.isConnected||document.activeElement!==row)return;
   if(Number.isFinite(previousTop)&&previousTop>=0&&previousTop<window.innerHeight){
    window.scrollBy({top:row.getBoundingClientRect().top-previousTop,behavior:'instant'});
   }
  }));
 },[location,e.slug,scope]);
 const select=event=>{
  if(state&&!state.dossierReturn.overlay){
   state.dossierReturn.scrollY=window.scrollY;
   state.dossierReturn.resultTop=result.current?.getBoundingClientRect().top;
  }
  onClick?.(event);
 };
 return <Link ref={result} to={target} state={state} onClick={select} className="search-result-row" data-testid={`${scope}-result-${e.slug}`}>{e.kind==='vehicles'?<VehiclePhoto e={e} hidden={hidden} compact/>:!hidden&&e.kind==='weapons'?<WeaponPhoto e={e} compact/>:e.category==='personagens'?<CharacterPhoto e={e} hidden={hidden}/>:hidden?<span aria-hidden="true"/>:<img src={img(e.image)} alt="" loading="lazy"/>}<div><small>{CAT_LABEL[e.category]||e.category}</small><strong>{query&&!hidden?<Highlight text={e.title} query={query}/>:<SafeTitle e={e}/>}</strong><span>{hidden?'Spoiler-protected record':e.subtitle}</span>{!hidden&&<TierBadge e={e}/>}</div><ArrowUpRight size={18}/></Link>;};
export const PageResult = ({ p, onClick, scope='search' }) => <Link to={p.path} onClick={onClick} className="page-search-result" data-testid={`${scope}-page-${pathId(p.path)}`}><div><small>{p.group} / PAGE</small><strong>{p.title||pageLabel(p)}</strong></div><ArrowUpRight size={17}/></Link>;
// Curated quick destinations, not claimed traffic rankings.
const JUMP=[
 {to:'/vehicles',title:'Vehicles',category:'Garage',icon:Car},
 {to:'/weapons',title:'Weapons',category:'Garage',icon:Crosshair},
 {to:'/characters',title:'Characters',category:'Story',icon:Users},
 {to:'/map',title:'Map',category:'Explore',icon:MapIcon},
 {to:'/gangs',title:'Gangs & factions',category:'Story',icon:Users},
 {to:'/missions',title:'Missions',category:'Story',icon:Flag},
];
const SIGNAL_JUMPS=rootKeys.map(key=>{
 const {to,label}=directoryByKey.get(key);
 return {to:to||'/media',title:label,icon:iconFor(to||'/media')};
});
const SUGGESTED=[
 {query:'Free cars',icon:Car},
 {query:'Safe codes',icon:LockKeyhole},
 {query:'Cheats',icon:Gamepad2},
 {query:'Making money',icon:CircleDollarSign},
 {query:'Trophies',icon:Trophy},
];
function iconFor(path,entry) {
 if(entry?.kind==='vehicles'||/vehicle|garage/.test(path))return Car;
 if(entry?.kind==='weapons'||path.includes('weapons'))return Crosshair;
 if(/gangs|characters|cast/.test(path))return Users;
 if(/map|locations/.test(path))return MapIcon;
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
export function SearchLink({item,onClick,compact=false,scope='shortcut',query=''}) {
 const Icon=item.icon||MapPin;
 return <Link to={item.to} onClick={onClick} className={'fs-search-row '+(compact?'fs-search-jump':'')} data-testid={'search-'+scope+'-'+pathId(item.to)}>
   <span className={'fs-search-icon '+(item.tone?'tone-'+item.tone:'')}><Icon size={22} strokeWidth={2}/></span>
   <span className="fs-search-copy"><strong><Highlight text={item.title} query={query}/></strong>{!compact&&item.category&&<small>{item.category}</small>}</span>
   <ChevronRight className="fs-search-chevron" size={20} aria-hidden="true"/>
 </Link>;
}
export function findCheats(q) {
 const term=q.trim().toLowerCase();
 return term.length<2?[]:cheats.flatMap(group=>group.records.filter(record=>term.split(/\s+/).every(word=>[record.name,record.effect,record.requirement,group.title,'cheats'].join(' ').toLowerCase().includes(word))).map(record=>({to:'/cheats?q='+encodeURIComponent(record.name),title:record.name,category:'Cheats · '+group.title,icon:Gamepad2})));
}
export function SearchOverlay({ open, onClose }) {
 const [q,setQ]=useState('');
 const [scope,setScope]=useState('all');
 const [history,setHistory]=useState([]);
 const [queries,setQueries]=useState([]);
 const {res,pages,records,pageMatches,loading,error}=useSearch(q);
 const {data:entries}=useApi(open&&history.some(path=>!PAGE_BY_PATH[path])?'/entries':null);
 const {spoilers}=useStore();
 const navigate=useNavigate();
 const loc=useLocation();
 const input=useRef(null),close=useRef(null),returnFocus=useRef(null),scroll=useRef(null);
 const previousPath=useRef(loc.pathname);
 useEffect(()=>{
  if(!open){setQ('');setScope('all');return;}
  setHistory(recentVisits());
  setQueries(recentSearches());
 },[open]);
 useEffect(()=>{
  if(previousPath.current!==loc.pathname&&open)onClose();
  previousPath.current=loc.pathname;
 },[loc.pathname,open,onClose]);
 useEffect(()=>{scroll.current?.scrollTo({top:0});},[q,scope]);
 const recent=history.map(p=>recentItem(p,entries,spoilers)).filter(Boolean).slice(0,5);
 const term=q.trim().toLowerCase();
 const cheatResults=useMemo(()=>findCheats(q),[q]);
 const scopes=[
  ['all','All',res.length+pages.length+cheatResults.length],
  ['records','Records',res.length+cheatResults.length],
  ['pages','Pages',pages.length],
  ['cheats','Cheats',cheatResults.length],
 ];
 const visibleRecords=scope==='all'||scope==='records'?res:[];
 const visiblePages=scope==='all'||scope==='pages'?pages:[];
 const visibleCheats=scope==='all'||scope==='records'||scope==='cheats'?cheatResults:[];
 const hasQuery=term.length>=2;
 const total=visibleRecords.length+visiblePages.length+visibleCheats.length;
 const fullSearch=new URLSearchParams({q:q.trim()});
 if(scope==='pages'||scope==='records')fullSearch.set('scope',scope);
 if(scope==='cheats'){fullSearch.set('scope','records');fullSearch.set('category','Cheats');}
 const fullDestination='/search?'+fullSearch;
 const bestRecord=visibleRecords.length?records[0]:null,bestPage=visiblePages.length?pageMatches[0]:null;
 const best=hasQuery&&(!loading||scope==='pages')&&Math.max(bestRecord?.score||0,bestPage?.score||0)>=82
  ? (bestRecord?.score||0)>=(bestPage?.score||0)?{record:bestRecord.row}:{page:bestPage.row}:null;
 const groups=new Map();
 for(const e of visibleRecords){if(e===best?.record)continue;const key=recordGroup(e);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(e);}
 const pageRows=visiblePages.filter(x=>x!==best?.page);
 const select=()=>{rememberSearch(q);onClose();};
 const suggest=value=>{setScope('all');setQ(value);input.current?.focus();};
 const keyboard=e=>{
  if(!['ArrowDown','ArrowUp'].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  const rows=Array.from(scroll.current?.querySelectorAll('a[href]:not(.fs-search-all),button:not([disabled])')||[]);
  const i=rows.indexOf(document.activeElement);
  if(document.activeElement!==input.current&&i<0)return;
  if(!rows.length)return;
  e.preventDefault();
  if(e.key==='ArrowDown')rows[Math.min(i+1,rows.length-1)]?.focus();
  else if(i<=0)input.current?.focus();
  else rows[i-1]?.focus();
 };
 const clearQuery=()=>{setQ('');setScope('all');input.current?.focus();};
 const noResults=(!loading||scope==='pages'||scope==='cheats')&&(!error||scope==='pages'||scope==='cheats')&&!total;
 const shortcuts=SIGNAL?SIGNAL_JUMPS:JUMP;
 const heading=(name,count)=><h2 className="fs-search-heading">{name}<span className="fs-search-count" aria-label={count+' results'}>{count}</span></h2>;
 const renderPage=p=><SearchLink key={p.path} item={{to:p.path,title:pageLabel(p),category:p.group,icon:iconFor(p.path)}} scope="page" query={q} onClick={select}/>;
 const renderRecord=e=><ResultRow key={e.slug} e={e} onClick={select} scope="overlay" query={q}/>;
 const renderQuery=(value,Icon,scope)=><button type="button" className="fs-search-row fs-search-query" key={value} onClick={()=>suggest(value)} data-testid={'search-'+scope+'-'+pathId(value)}><span className="fs-search-icon"><Icon size={20} aria-hidden="true"/></span><span className="fs-search-copy"><strong>{value}</strong></span><ChevronRight size={20} className="fs-search-chevron" aria-hidden="true"/></button>;

 return <Dialog open={open} onOpenChange={v=>!v&&onClose()}><DialogPortal>
   <DialogPrimitive.Overlay className="fs-search-backdrop"/>
   <DialogPrimitive.Content className={`hub-fullscreen-search${SIGNAL?" sg-search-overlay":""}`} data-testid="search-overlay" onKeyDown={keyboard} onOpenAutoFocus={event=>{
    event.preventDefault();returnFocus.current=document.activeElement;
    if(window.matchMedia('(pointer:coarse)').matches)close.current?.focus({preventScroll:true});else input.current?.focus();
   }} onCloseAutoFocus={event=>{
    event.preventDefault();
    // Radix releases the focus scope and portal locks during unmount.
    // Wait a frame before returning focus to the visible trigger.
    const original=returnFocus.current;
    requestAnimationFrame(()=>{
      if(document.querySelector('[role="dialog"][data-state="open"]')||document.activeElement?.closest?.('main'))return;
      const compact=document.querySelector('.page-bg')?.dataset.scrollChrome==='compact';
      const fallback=document.querySelector(compact&&!SIGNAL?'[data-testid="menu-bubble"]':'[data-testid="search-open-btn"]');
      const usable=original instanceof HTMLElement&&original!==document.body&&original.isConnected
        &&!original.closest('[data-state=closed],#site-menu,.hub-fullscreen-search')
        &&getComputedStyle(original).visibility==='visible';
      (usable?original:fallback)?.focus({preventScroll:true});
    });
   }}>
    <DialogTitle className="sr-only">Search Leonida Companion</DialogTitle><DialogDescription className="sr-only">Find pages, locations, vehicles, cheats and your recent visits.</DialogDescription>
    <div className="fs-search-shell">
     <header className="fs-search-top">
      <div className={SIGNAL?"fs-search-identity sg-cinema-brand":"fs-search-identity"}>{SIGNAL?<SignalOverlayBrand label="Search"/>:<><span className="fs-search-brand brand-monogram" aria-hidden="true">VI</span><span className="fs-search-divider" aria-hidden="true"/><span>Search</span></>}</div>
      <button ref={close} type="button" onClick={onClose} className="fs-search-close" aria-label="Close search" data-testid="search-overlay-close"><X size={25} strokeWidth={2}/></button>
     </header>
     <div className="fs-search-controls">
      <form className="global-search-form fs-search-form" role="search" onSubmit={event=>{event.preventDefault();if(hasQuery){navigate(fullDestination);select();}}}>
       <Search size={23} aria-hidden="true"/><input ref={input} aria-label="Search the companion" data-testid="search-input" placeholder="Search vehicles, weapons, places…" value={q} maxLength={80} onChange={event=>setQ(event.target.value)} autoComplete="off" autoCorrect="off" enterKeyHint="search"/>
       {q&&<button type="button" className="fs-search-reset" aria-label="Clear search" onClick={clearQuery}><X size={17}/></button>}
      </form>
      {hasQuery&&<div className="fs-search-scopes" role="group" aria-label="Filter results by type">
       {scopes.map(([key,label,count])=><button key={key} type="button" aria-pressed={scope===key} onClick={()=>setScope(key)}>
        <span>{label}</span><small aria-label={count+' results'}>{count}</small>
       </button>)}
      </div>}
     </div>
     <div className={`fs-search-scroll ${hasQuery ? '' : 'fs-search-discovery'}`} ref={scroll}>
      {!hasQuery?<>{q.trim()&&<p className="fs-search-message">Enter at least two characters to search.</p>}
       <section aria-label="Jump to">{heading('Quick access',shortcuts.length)}{shortcuts.map(item=><SearchLink key={item.to} item={item} compact scope="jump" onClick={onClose}/>)}</section>
       {queries.length>0&&<section aria-label="Recent searches"><div className="fs-search-section-head">{heading('Recent searches',queries.length)}<button type="button" onClick={()=>{clearSearches();setQueries([]);}}>Clear</button></div>{queries.slice(0,5).map(value=>renderQuery(value,Search,'history'))}</section>}
       {history.length>0&&<section aria-label="Recent visits"><div className="fs-search-section-head">{heading('Recently viewed',recent.length)}<button type="button" data-testid="search-clear-recent" onClick={()=>{clearVisits();setHistory([]);}}>Clear</button></div>{recent.map(item=><SearchLink key={item.to} item={item} scope="recent" onClick={onClose}/>)}{!recent.length&&<p className="fs-search-message">No available recent pages.</p>}</section>}
       <section aria-label="Suggested searches">{heading('Suggested searches',SUGGESTED.length)}{SUGGESTED.map(item=>renderQuery(item.query,item.icon,'suggestion'))}</section>
      </>:<>
       <section aria-label="Search results" className="fs-search-summary"><div className="fs-search-summary-main"><div role="status" aria-live="polite">{heading('Results',total)}<p className="fs-search-term">For <bdi>{q.trim()}</bdi></p>{loading&&scope!=='pages'&&scope!=='cheats'&&<p data-testid="search-loading" className="fs-search-message">Searching records…</p>}</div><Link className="fs-search-all" data-testid="search-all-results" to={fullDestination} onClick={select}>View all results <ArrowUpRight size={17} aria-hidden="true"/></Link></div>
       {error&&<p role="alert" data-testid="search-error" className="fs-search-message">Records could not be loaded. Page and cheat results are still available.</p>}
       {noResults&&<div className="fs-search-empty" data-testid="search-no-results">
        <Search size={22} aria-hidden="true"/>
        <div><p>No {scope==='all'?'results':scope} found.</p><span>{scope==='all'?'Try a shorter name or another term.':'See whether this term appears under another type.'}</span></div>
        <button type="button" onClick={scope==='all'?clearQuery:()=>setScope('all')}>{scope==='all'?'Start a new search':'Search all types'}</button>
       </div>}
       </section>
       {best&&<section aria-label="Best match" className="fs-search-best"><h2 className="fs-search-heading">Best match</h2>{best.record?renderRecord(best.record):renderPage(best.page)}</section>}
       {Array.from(groups,([name,items])=><section key={name} aria-label={name}>{heading(name,items.length)}{items.slice(0,4).map(renderRecord)}</section>)}
       {pageRows.length>0&&<section aria-label="Matching pages">{heading('Pages',pageRows.length)}{pageRows.slice(0,4).map(renderPage)}</section>}
       {visibleCheats.length>0&&<section aria-label="Matching cheats">{heading('Cheats',visibleCheats.length)}{visibleCheats.slice(0,4).map(item=><SearchLink key={item.to} item={item} query={q} onClick={select}/>)}</section>}
      </>}
     </div>
    </div>
   </DialogPrimitive.Content>
  </DialogPortal></Dialog>;
}
