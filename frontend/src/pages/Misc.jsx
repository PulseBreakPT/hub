import { useCatalogueWindow, useRouteViewState } from '../hooks/useFrontendPolicy';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X, ChevronDown } from 'lucide-react';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { CAT_LABEL } from '../lib/api';
import { useStore } from '../lib/store';
import { EntryCard } from '../components/Directory';
import { ResultRow, PageResult, useSearch, findCheats, SearchLink } from '../components/SearchOverlay';
import { SiteSelectField } from '../components/SiteSelect';
import { recordGroup } from '../lib/searchRank.mjs';
import { rememberSearch } from '../lib/recentSearches';
import './searchResults.css';

export function FavoritesPage({ entries }) {
 const {favorites}=useStore();const [q,setQ]=useRouteViewState('favorites:q','');const saved=entries.filter(e=>favorites.includes(e.slug));
 const shown=saved.filter(e=>e.title.toLowerCase().includes(q.toLowerCase()));
 const groups=[...new Set(shown.map(e=>e.category))];
 const archived=favorites.filter(s=>!entries.some(e=>e.slug===s));
 return <section data-testid="favorites-page"><div className="catalogue-toolbar"><label className="field search-field">Search your favorites<input data-testid="favorites-search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Find a saved record…"/></label><span data-testid="favorites-count">{saved.length} saved records</span></div>{groups.map(c=><section key={c} className="favorite-section"><h2>{CAT_LABEL[c]||c}</h2><div className="entry-collection">{shown.filter(e=>e.category===c).map(e=><EntryCard key={e.slug} e={e}/>)}</div></section>)}{!shown.length&&<div className="empty-directory" data-testid="favorites-empty"><h2>{q?'No favorites match.':'Keep the good stuff.'}</h2><p>Tap the heart on a dossier to save it here. Favorites stay on this device.</p><Link to="/characters" className="btn btn-peach" data-testid="favorites-empty-cta">Meet the characters</Link></div>}{archived.length>0&&<section className="archived-saves"><h2>Earlier saved references</h2><p>These records were withdrawn from public listings while their claims are reviewed. Your bookmarks have not been deleted.</p>{archived.map(s=><Link key={s} data-testid={`archived-favorite-${s}`} to={`/archive/${s}`}>{s.replace(/-/g,' ')} →</Link>)}</section>}</section>;
}

const SCOPES = ['All','Pages','Records'];
const EVERY_CATEGORY = 'All categories';
function ResultSection({title, rows, renderRow, batch=12, kind=''}) {
 const [visible,showMore]=useCatalogueWindow('search:'+title,batch);
 const list=useRef(null), keyboardIndex=useRef(null);
 useLayoutEffect(()=>{
  if(keyboardIndex.current===null)return;
  list.current?.children[keyboardIndex.current]?.querySelector('a[href]')?.focus();
  keyboardIndex.current=null;
 },[visible]);
 if(!rows.length)return null;
 return <section aria-label={title} className={'search-result-section '+kind}>
  <h2>{title} <span>{rows.length}</span></h2>
  <ul className="search-result-list" ref={list}>{rows.slice(0,visible).map(row=><li key={row.slug||row.path||row.to}>{renderRow(row)}</li>)}</ul>
  {visible<rows.length&&<button type="button" className="btn btn-ghost search-more" onClick={event=>{if(event.detail===0)keyboardIndex.current=visible;showMore();}}>
   Show {Math.min(batch,rows.length-visible)} more <span className="sr-only">{title.toLowerCase()}</span><ChevronDown size={16} aria-hidden="true"/>
  </button>}
 </section>;
}
export function SearchPage() {
 const [params,setParams]=useSearchParams();
 const q=params.get('q')||'', hasQuery=q.trim().length>=2;
 const scope=SCOPES.find(scope=>scope.toLowerCase()===params.get('scope'))||'All';
 const category=params.get('category')||EVERY_CATEGORY;
 const {res,pages,records,pageMatches,loading,error}=useSearch(q);
 const cheats=useMemo(()=>findCheats(q),[q]);
 const input=useRef(null), summary=useRef(null);
 const counts=useMemo(()=>{
  const map=new Map();
  for(const record of res){const group=recordGroup(record);map.set(group,(map.get(group)||0)+1);}
  if(cheats.length)map.set('Cheats',cheats.length);
  return map;
 },[res,cheats]);
 const groups=[...new Set([...counts.keys(),...(category===EVERY_CATEGORY?[]:[category])])].sort((a,b)=>a.localeCompare(b));
 const selected=e=>category===EVERY_CATEGORY||recordGroup(e)===category;
 const results=scope==='Pages'?[]:res.filter(selected);
 const cheatRows=scope!=='Pages'&&(category===EVERY_CATEGORY||category==='Cheats')?cheats:[];
 const pageRows=scope==='Records'?[]:pages;
 const total=results.length+pageRows.length+cheatRows.length;
 const topRecord=scope==='Pages'?null:records.find(({row})=>selected(row));
 const topPage=scope==='Records'?null:pageMatches[0];
 const best=hasQuery&&!loading&&Math.max(topRecord?.score||0,topPage?.score||0)>=82
  ?(topRecord?.score||0)>=(topPage?.score||0)?topRecord:topPage:null;
 const change=(key,value)=>setParams(old=>{const next=new URLSearchParams(old);value?next.set(key,value):next.delete(key);return next;},{replace:true});
 const updateQuery=value=>{change('q',value);};
 const clear=()=>{setParams(old=>{const next=new URLSearchParams(old);next.delete('q');next.delete('category');return next;},{replace:true});input.current?.focus();};
 const chooseScope=value=>setParams(old=>{
  const next=new URLSearchParams(old);
  value==='All'?next.delete('scope'):next.set('scope',value.toLowerCase());
  if(value!=='Records')next.delete('category');
  return next;
 },{replace:true});
 const chooseCategory=value=>setParams(old=>{
  const next=new URLSearchParams(old);
  if(value===EVERY_CATEGORY)next.delete('category');else{next.set('scope','records');next.set('category',value);}
  return next;
 },{replace:true});
 const remember=()=>rememberSearch(q);
 const recordRow=e=><ResultRow key={e.slug} e={e} query={q} onClick={remember}/>;
 const pageRow=p=><PageResult key={p.path} p={p} onClick={remember}/>;
 const sectionKey=[q,scope,category].join('|');
 return <section className="search-page-body search-workspace" data-testid="search-page">
  <form className="global-search-form search-workspace-form" role="search" onSubmit={event=>{event.preventDefault();if(hasQuery){remember();summary.current?.focus({preventScroll:true});}}}>
   <Search size={22} aria-hidden="true"/>
   <input ref={input} type="search" aria-label="Search pages and records" data-testid="search-page-input" value={q} maxLength={80}
    onChange={e=>updateQuery(e.target.value)} placeholder="Characters, places, vehicles, answers…" autoComplete="off" enterKeyHint="search"/>
   {q&&<button type="button" className="search-workspace-clear" aria-label="Clear search" onClick={clear}><X size={18} aria-hidden="true"/></button>}
  </form>
  <div className="search-workspace-controls">
   <div className="seg" role="group" aria-label="Result type">
    {SCOPES.map(type=><button type="button" data-testid={`search-tab-${type.toLowerCase()}`} key={type}
     data-active={scope===type} aria-pressed={scope===type} onClick={()=>chooseScope(type)}>{type}</button>)}
   </div>
   {hasQuery&&scope!=='Pages'&&groups.length>0&&<SiteSelectField label="Record category" testId="search-category" value={category}
    onValueChange={chooseCategory} options={[EVERY_CATEGORY,...groups.map(g=>({value:g,label:`${g} (${counts.get(g)||0})`}))]}/>}
  </div>
  <p tabIndex={-1} ref={summary} data-testid="search-count" className="search-workspace-status" role="status">
   {!hasQuery?'Enter at least two characters to search.':loading&&scope!=='Pages'?'Searching records…':`${total} ${total===1?'result':'results'}${category!==EVERY_CATEGORY?' · '+category:''}`}
  </p>
  {hasQuery&&<>
   {error&&scope!=='Pages'&&<p role="alert" data-testid="search-page-error">Records could not be loaded. Page and cheat results are still available.</p>}
   {best&&<section aria-label="Best match" className="search-result-section search-best-match"><h2>Best match</h2>{best.row.slug?recordRow(best.row):pageRow(best.row)}</section>}
   <ResultSection key={sectionKey+'records'} title="Records" rows={results.filter(e=>e!==best?.row)} renderRow={recordRow} batch={16}/>
   <ResultSection key={sectionKey+'pages'} title="Pages" rows={pageRows.filter(e=>e!==best?.row)} renderRow={pageRow} batch={8}/>
   <ResultSection key={sectionKey+'cheats'} title="Cheats" rows={cheatRows} renderRow={item=><SearchLink key={item.to} item={item} scope="cheat" query={q} onClick={remember}/>}/>
   {!total&&(!loading||scope==='Pages')&&(!error||scope==='Pages')&&<div className="empty-directory" data-testid="search-empty">
    <strong>No results{scope==='All'&&category===EVERY_CATEGORY?'':' in this view'}.</strong> Try another name, {scope!=='All'||category!==EVERY_CATEGORY?<><button type="button" className="search-reset-scope" onClick={()=>chooseScope('All')}>show all result types</button>, or </>:null}browse the <Link to="/sitemap" data-testid="search-sitemap-link">complete directory</Link>.
   </div>}
  </>}
 </section>;
}
