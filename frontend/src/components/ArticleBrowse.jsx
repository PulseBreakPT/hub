import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, BookOpen, Check, ChevronDown, Copy, Eye, Newspaper, Search, SlidersHorizontal } from 'lucide-react';
import { normalize } from '../lib/searchRank.mjs';
import { useStore } from '../lib/store';
import { Input } from './ui/input';
import './articleBrowse.css';

export function ArticleBookmark({slug}) {
 const {favorites,toggleFav}=useStore(), saved=favorites.includes(slug);
 return <button type="button" className="article-action" aria-pressed={saved} onClick={()=>toggleFav(slug)}>
  <Bookmark size={18} fill={saved?'currentColor':'none'}/>{saved?'Saved':'Save'}
 </button>;
}
export function ArticleSectionSwitch({news,total,links}) {
 const Icon=news?Newspaper:BookOpen;
 return <details className="article-switch">
  <summary><Icon size={17} aria-hidden="true"/><strong>{news?'News':'Guides'}</strong><span>{total}</span><small>Explore this section</small><ChevronDown size={16} aria-hidden="true"/></summary>
  <ul>{links.map(([href,label])=><li key={href}><Link to={href}>{label}</Link></li>)}</ul>
 </details>;
}
export function BeginnerMetrics({entry,topics}) {
 const {checks}=useStore();
 return <><dl className="article-metrics">
  <div><dd>{entry.items.length}</dd><dt>steps</dt></div><div><dd>{topics}</dd><dt>topics</dt></div>
  <div><dd>{entry.items.filter((_,i)=>checks[entry.slug+':'+i]).length}</dd><dt>completed</dt></div>
 </dl><ArticleBookmark slug={entry.slug}/></>;
}
export function ArticleShare({copy}) {
 return <button type="button" className="article-action" onClick={copy} aria-label="Copy article link"><Copy size={17}/></button>;
}
export function BeginnerSteps({entry}) {
 const {checks,toggleCheck}=useStore();
 const [query,setQuery]=useState(''), [show,setShow]=useState(false), [filter,setFilter]=useState('all');
 const rows=entry.items.map((text,i)=>({text,i,on:!!checks[entry.slug+':'+i]}));
 const tokens=normalize(query).split(' ').filter(Boolean);
 const result=rows.filter(({text,on})=>(filter==='all'||(filter==='done')===on)&&tokens.every(token=>normalize(text).includes(token)));
 return <section className="article-steps" id="dossier-objectives" aria-label="Beginner guide checklist" tabIndex={-1}>
  <div className="article-search"><label><Search size={18} aria-hidden="true"/><Input type="search" value={query} onChange={event=>setQuery(event.target.value)} aria-label="Search beginner guide steps" placeholder={`Search ${rows.length} steps`}/></label>
  <button className="article-action" onClick={()=>setShow(x=>!x)} aria-label="Filter steps" aria-expanded={show} aria-controls="beginner-filters"><SlidersHorizontal size={18}/></button></div>
  <div id="beginner-filters" hidden={!show} className="article-segments" role="group" aria-label="Step progress">
   {Object.entries({all:'All',todo:'To do',done:'Done'}).map(([key,label])=><button type="button" key={key} aria-pressed={key===filter} onClick={()=>setFilter(key)}>{label}</button>)}
  </div>
  <div className="article-list-title"><h2>Step by step</h2><span role="status">{result.length} of {rows.length}</span></div>
  {result.length?<ol className="article-rows">{result.map(({text,i,on})=><li key={i}>
   <button type="button" aria-label={`Mark step ${i+1} ${on?'incomplete':'complete'}`} aria-pressed={on} className="article-check" onClick={()=>toggleCheck(entry.slug+':'+i)} data-testid={`objective-check-${i}`}>{on&&<Check size={16}/>}</button>
   <span className="article-position">{i+1}.</span><span>{text}</span>
  </li>)}</ol>:<p>No steps match. <button className="article-action" onClick={()=>{setFilter('all');setQuery('');}}>Clear filters</button></p>}
 </section>;
}
export function MissionRows({label,rows,totalRows=rows}) {
 const {spoilers,checks,toggleCheck}=useStore();
 const [all,setAll]=useState(false),[revealed,setRevealed]=useState([]);
 const hidden=rows.filter(e=>e.spoiler);
 const done=totalRows.filter(e=>checks[e.slug]).length;
 return <section className="article-mission-group" aria-label={label} data-testid="mission-ordered-list">
  <div className="article-list-title"><h2>{label}</h2><span aria-live="polite">{done}/{totalRows.length} done</span></div>
  {!!hidden.length&&!spoilers&&<button type="button" className="article-action" aria-expanded={all} onClick={()=>{setAll(x=>!x);setRevealed([]);}}><Eye size={16}/>{all?'Hide spoilers':`Show ${hidden.length} hidden names`}</button>}
  <ol className="article-rows entry-collection list-view" data-view="list">{rows.map(e=>{
   const show=!e.spoiler||spoilers||all||revealed.includes(e.slug),checked=!!checks[e.slug];
   const fact=key=>e.facts?.find(([k])=>k===key)?.[1];
   const pos=fact('Source order')||totalRows.findIndex(x=>x.slug===e.slug)+1;
   return <li key={e.slug}><button type="button" className="article-check" aria-label={`Mark mission ${pos} ${checked?'incomplete':'complete'}`} aria-pressed={checked} onClick={()=>toggleCheck(e.slug)}>{checked&&<Check size={16}/>}</button>
    <span className="article-position">{pos}.</span>
    {show?<><span>{e.title}</span><small>{fact('Protagonist')}</small></>:<><span className="mission-mask" aria-label="Hidden mission name"/><button type="button" className="mission-reveal" aria-label={`Reveal mission ${pos}`} onClick={()=>setRevealed(p=>[...p,e.slug])}><Eye size={15}/> Show</button></>}
   </li>;})}</ol>
 </section>;
}
