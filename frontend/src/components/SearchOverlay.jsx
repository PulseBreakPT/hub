import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowUpRight } from 'lucide-react';
import { api, entryPath, CAT_LABEL } from '../lib/api';
import { img } from '../lib/images';
import { CharacterPhoto } from './CharacterMedia';
import { useStore } from '../lib/store';
import { VehiclePhoto } from './VehicleMedia';
import { uniqueRecords } from '../lib/routeProfiles.mjs';
import { CANONICAL_PAGES, pathId } from '../lib/site';
import { SafeTitle } from './Directory';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from './ui/dialog';

export function useSearch(q) {
 const [res,setRes]=useState([]),[loading,setLoading]=useState(false),[error,setError]=useState(false);
 useEffect(()=>{const term=q.trim();const abort=new AbortController();setError(false);setRes([]);if(term.length<2){setLoading(false);return;}setLoading(true);const timer=setTimeout(()=>api.get('/search',{params:{q:term.slice(0,80)},signal:abort.signal}).then(r=>{if(!abort.signal.aborted)setRes(uniqueRecords(r.data));}).catch(e=>{if(!abort.signal.aborted)setError(true);}).finally(()=>{if(!abort.signal.aborted)setLoading(false);}),180);return()=>{clearTimeout(timer);abort.abort();};},[q]);
 const pages=q.trim().length<2?[]:CANONICAL_PAGES.filter(p=>`${p.title} ${p.path} ${p.description}`.toLowerCase().includes(q.trim().toLowerCase()));
 return {res,pages,loading,error};
}
export const ResultRow = ({ e, onClick, scope='search' }) => {const st=useStore();const hidden=e.spoiler&&!st.spoilers;return <Link to={entryPath(e)} onClick={onClick} className="search-result-row" data-testid={`${scope}-result-${e.slug}`}>{e.kind==='vehicles'?<VehiclePhoto e={e} hidden={hidden} compact/>:e.category==='personagens'?<CharacterPhoto e={e} hidden={hidden}/>:hidden?<span aria-hidden="true"/>:<img src={img(e.image)} alt=""/>}<div><small>{CAT_LABEL[e.category]||e.category}</small><strong><SafeTitle e={e}/></strong><span>{hidden?'Spoiler-protected record':e.subtitle}</span></div><ArrowUpRight size={18}/></Link>;};
export const PageResult = ({ p, onClick, scope='search' }) => <Link to={p.path} onClick={onClick} className="page-search-result" data-testid={`${scope}-page-${pathId(p.path)}`}><div><small>{p.group} / PAGE</small><strong>{p.path.split('/').pop().replace(/-/g,' ')}</strong></div><ArrowUpRight size={17}/></Link>;
const SUGGEST=['Lucia','Vice City','Vehicles','Radio','Trophies','Notes'];
export function SearchOverlay({ open, onClose }) {
 const [q,setQ]=useState('');const {res,pages,loading,error}=useSearch(q);const navigate=useNavigate();
 useEffect(()=>{if(!open)setQ('');},[open]);
 return <Dialog open={open} onOpenChange={v=>!v&&onClose()}><DialogContent className="companion-dialog search-dialog" data-testid="search-overlay"><DialogTitle className="sr-only">Search Leonida Companion</DialogTitle><DialogDescription className="sr-only">Find pages, characters, vehicles and guides.</DialogDescription><form className="global-search-form" onSubmit={e=>{e.preventDefault();if(q.trim()){navigate(`/search?q=${encodeURIComponent(q)}`);onClose();}}}><Search size={20}/><input autoFocus aria-label="Search the companion" data-testid="search-input" placeholder="Find your next discovery…" value={q} maxLength={80} onChange={e=>setQ(e.target.value)}/></form><div className="search-results-scroll">{q.trim().length<2?<div className="search-suggestions"><p>QUICK DISCOVERIES</p>{SUGGEST.map(s=><button key={s} data-testid={`search-suggest-${s.toLowerCase().replace(/ /g,'-')}`} className="btn btn-ghost" onClick={()=>setQ(s)}>{s}</button>)}</div>:<>{pages.slice(0,5).map(p=><PageResult key={p.path} p={p} onClick={onClose} scope="overlay"/>)}{loading?<p data-testid="search-loading" className="search-message">Searching records…</p>:res.slice(0,10).map(e=><ResultRow key={e.slug} e={e} onClick={onClose} scope="overlay"/>)}{error&&<p role="alert" data-testid="search-error" className="search-message">Records could not be loaded. Page results are still available.</p>}{!loading&&!error&&!res.length&&!pages.length&&<p data-testid="search-no-results" className="search-message">No results for “{q}”. Try a name or another term.</p>}<Link className="search-all" data-testid="search-all-results" to={`/search?q=${encodeURIComponent(q)}`} onClick={onClose}>View all results <ArrowUpRight size={16}/></Link></>}</div></DialogContent></Dialog>;
}
