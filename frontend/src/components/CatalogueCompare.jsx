import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Plus, X } from 'lucide-react';

export function buildCatalogueCompare(kind, pool, params, setParams) {
 const max=kind==='weapons'?2:4;
 const available=new Map(kind?pool.filter(e=>e.kind===kind).map(e=>[e.slug,e]):[]);
 const active=!!kind&&params.get('compare')==='1';
 const ids=active?[...new Set((params.get('compareIds')||'').split(','))].filter(id=>available.has(id)).slice(0,max):[];
 const write=(next,enabled=true)=>setParams(previous=>{
  const q=new URLSearchParams(previous);
  if(enabled){q.set('compare','1');if(next.length)q.set('compareIds',next.join(','));else q.delete('compareIds');}
  else {q.delete('compare');q.delete('compareIds');}
  return q;
 },{replace:true,preventScrollReset:true});
 const toggle=id=>{if(available.has(id)){if(ids.includes(id))write(ids.filter(x=>x!==id));else if(ids.length<max)write([...ids,id]);}};
 const button=kind?<button type="button" className="btn btn-ghost" data-testid="catalogue-compare"
   aria-expanded={active} aria-controls={active?'catalogue-compare-selection':undefined} onClick={()=>write([],!active)}>
   {active?'Exit compare':'Compare'}{active?<X size={14} aria-hidden="true"/>:<Plus size={14} aria-hidden="true"/>}
 </button>:null;
 const action=e=>{
  if(!active||!available.has(e.slug))return null;
  const pressed=ids.includes(e.slug);
  return <button type="button" className="btn btn-ghost catalogue-compare-pick" data-testid={'compare-pick-'+e.slug} aria-pressed={pressed}
   aria-label={pressed?'Remove '+e.title+' from comparison':'Select '+e.title+' for comparison'}
   disabled={!pressed&&ids.length>=max} onClick={()=>toggle(e.slug)}>{pressed?<Check size={14} aria-hidden="true"/>:<Plus size={14} aria-hidden="true"/>}
   {pressed?'Selected':'Select'}
  </button>;
 };
 const selected=ids.map(id=>available.get(id));
 const link='/garage/compare?'+new URLSearchParams({kind:kind||'vehicles',ids:ids.join(',')});
 const tray=active?<section className="catalogue-compare-tray dossier-factcard" id="catalogue-compare-selection" aria-label="Comparison selection" data-testid="catalogue-compare-tray">
  <div className="section-heading"><h2>Compare side by side</h2><span role="status">{ids.length} of {max} selected</span></div>
  {selected.length>0?<ul className="catalogue-compare-selected" aria-label="Selected items">{selected.map(e=><li key={e.slug}><button type="button" className="btn btn-ghost"
     aria-label={'Remove '+e.title+' from comparison'} onClick={()=>toggle(e.slug)}>{e.title}<X size={14} aria-hidden="true"/></button></li>)}</ul>:<p>Select items from the results below. You can keep searching without clearing the selection.</p>}
  {ids.length>=2?<Link className="btn btn-peach" to={link} state={{fromCatalogueSelection:true}} data-testid="catalogue-open-comparison">
   Compare {ids.length} {kind}<ArrowUpRight size={16} aria-hidden="true"/>
  </Link>:<p className="muted">Select at least two {kind} to compare.</p>}
 </section>:null;
 return {button,action,tray};
}
