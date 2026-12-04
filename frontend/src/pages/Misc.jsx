import { useRouteViewState } from '../hooks/useFrontendPolicy';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { CAT_LABEL } from '../lib/api';
import { useStore } from '../lib/store';
import { EntryCard } from '../components/Directory';
import { ResultRow, PageResult, useSearch, findCheats, SearchLink } from '../components/SearchOverlay';

export function FavoritesPage({ entries }) {
 const {favorites}=useStore();const [q,setQ]=useRouteViewState('favorites:q','');const saved=entries.filter(e=>favorites.includes(e.slug));
 const shown=saved.filter(e=>e.title.toLowerCase().includes(q.toLowerCase()));
 const groups=[...new Set(shown.map(e=>e.category))];
 const archived=favorites.filter(s=>!entries.some(e=>e.slug===s));
 return <section data-testid="favorites-page"><div className="catalogue-toolbar"><label className="field search-field">Search your favorites<input data-testid="favorites-search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Find a saved record…"/></label><span data-testid="favorites-count">{saved.length} saved records</span></div>{groups.map(c=><section key={c} className="favorite-section"><h2>{CAT_LABEL[c]||c}</h2><div className="entry-collection">{shown.filter(e=>e.category===c).map(e=><EntryCard key={e.slug} e={e}/>)}</div></section>)}{!shown.length&&<div className="empty-directory" data-testid="favorites-empty"><h2>{q?'No favorites match.':'Keep the good stuff.'}</h2><p>Tap the heart on a dossier to save it here. Favorites stay on this device.</p><Link to="/characters" className="btn btn-peach" data-testid="favorites-empty-cta">Meet the characters</Link></div>}{archived.length>0&&<section className="archived-saves"><h2>Earlier saved references</h2><p>These records were withdrawn from public listings while their claims are reviewed. Your bookmarks have not been deleted.</p>{archived.map(s=><Link key={s} data-testid={`archived-favorite-${s}`} to={`/archive/${s}`}>{s.replace(/-/g,' ')} →</Link>)}</section>}</section>;
}
export function SearchPage() {
 const [params,setParams]=useSearchParams();const q=params.get('q')||'';const {res,pages,loading,error}=useSearch(q);const [tab,setTab]=useRouteViewState('search:tab','All');const cheatResults=findCheats(q);
 return <section className="search-page-body" data-testid="search-page"><label className="global-search-form"><Search size={22}/><input aria-label="Search pages and records" data-testid="search-page-input" value={q} maxLength={80} onChange={e=>setParams({q:e.target.value},{replace:true})} placeholder="Characters, places, vehicles, answers…"/></label><div className="tool-toolbar"><div className="seg">{['All','Pages','Records'].map(t=><button data-testid={`search-tab-${t.toLowerCase()}`} key={t} data-active={tab===t} onClick={()=>setTab(t)}>{t}</button>)}</div><span data-testid="search-count">{pages.length} pages · {res.length+cheatResults.length} records</span></div>{q.trim().length<2?<p className="search-message">Enter at least two characters to search.</p>:<>{tab!=='Records'&&pages.map(p=><PageResult key={p.path} p={p}/>)}{tab!=='Pages'&&cheatResults.map(item=><SearchLink key={item.to} item={item} scope="cheat"/>)}{tab!=='Pages'&&(loading?<p className="search-message">Searching records…</p>:res.map(e=><ResultRow key={e.slug} e={e} query={q}/>))}{error&&<p role="alert" data-testid="search-page-error">The records could not be loaded. Please try another search.</p>}{!loading&&!error&&!res.length&&!pages.length&&!cheatResults.length&&<div className="empty-directory" data-testid="search-empty">No results. Try another name or browse the <Link to="/sitemap" data-testid="search-sitemap-link">complete directory</Link>.</div>}</>}</section>;
}
