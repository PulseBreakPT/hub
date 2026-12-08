import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from './ui/table';
import { TierBadge } from './TierRanking';
import { VehiclePhoto } from './VehicleMedia';
import { img } from '../lib/images';
import { entryPath } from '../lib/api';
import './comparisonMatrix.css';

const rowId=field=>field.toLowerCase().replace(/[^a-z0-9]+/g,'-');
function valueFor(e,field) {
 if(field==='Category')return e.sub_group||'Not documented';
 if(field==='Manufacturer')return e.manufacturer||'Not documented';
 if(field==='Evidence')return e.verified==='official'?'Official source':'Community database';
 return e.stats?.[field]??'Not documented';
}

export default function ComparisonMatrix({ entries, kind, onRemove }) {
 const area=useRef(null),id=useId(),hintId=id+'-help';
 const [edges,setEdges]=useState({wide:false,prev:false,next:false});
 const [differences,setDifferences]=useState(false);
 const fields=['Category','Manufacturer',...new Set(entries.flatMap(e=>Object.keys(e.stats||{})).filter(k=>!['Category','Manufacturer','Evidence'].includes(k))),'Evidence'];
 const visibleFields=differences&&entries.length>1?fields.filter(field=>new Set(entries.map(e=>valueFor(e,field))).size>1):fields;
 const updateEdges=useCallback(()=>{
  const el=area.current;if(!el)return;
  const max=el.scrollWidth-el.clientWidth;
  const next={wide:max>2,prev:el.scrollLeft>2,next:el.scrollLeft<max-2};
  setEdges(old=>old.wide===next.wide&&old.prev===next.prev&&old.next===next.next?old:next);
 },[]);
 useEffect(()=>{
  const el=area.current;
  updateEdges();
  if(!el||typeof ResizeObserver==='undefined')return;
  const observer=new ResizeObserver(updateEdges);
  observer.observe(el);
  const table=el.querySelector('table');
  if(table)observer.observe(table);
  return ()=>observer.disconnect();
 },[entries.length,updateEdges]);
 const move=direction=>{
  const el=area.current;
  if(!el)return;
  const max=el.scrollWidth-el.clientWidth;
  if(direction<0?el.scrollLeft<=2:el.scrollLeft>=max-2)return;
  const width=el.querySelector('[data-compare-column]')?.getBoundingClientRect().width||el.clientWidth/2;
  el.scrollLeft+=width*direction;
  updateEdges();
 };
 const onKeys=e=>{
  if(e.target!==area.current||!edges.wide)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();move(e.key==='ArrowLeft'?-1:1);
  }
  if(e.key==='Home'||e.key==='End'){
   e.preventDefault();
   const el=area.current;el.scrollLeft=e.key==='Home'?0:el.scrollWidth;
   updateEdges();
  }
 };
 const name=kind==='vehicles'?'Vehicle comparison':'Weapon comparison';
 return <section className="comparison-matrix" data-testid="comparison-matrix">
  <div className="comparison-matrix-heading">
   <div><h2>{name}</h2><p id={hintId}>{entries.length} {entries.length===1?'record':'records'}{edges.wide?' · Swipe or use the arrows to see more. Row labels stay visible.':''}</p></div>
   {entries.length>1&&<label className="compare-difference"><input type="checkbox" checked={differences} onChange={e=>setDifferences(e.target.checked)}/>Differences only</label>}
   {edges.wide&&<div className="comparison-matrix-controls" role="group" aria-label="Scroll comparison">
    <button type="button" className="btn btn-ghost" aria-controls={id} aria-label="Previous comparison column" aria-disabled={!edges.prev} data-testid="compare-scroll-prev" onClick={()=>move(-1)}><ChevronLeft size={17} aria-hidden="true"/></button>
    <button type="button" className="btn btn-ghost" aria-controls={id} aria-label="Next comparison column" aria-disabled={!edges.next} data-testid="compare-scroll-next" onClick={()=>move(1)}><ChevronRight size={17} aria-hidden="true"/></button>
   </div>}
  </div>
  <div ref={area} id={id} className="comparison-scroll glass-data-table" role="region" aria-label={name+' table'}
   aria-describedby={hintId} tabIndex={edges.wide?0:undefined} data-testid="compare-scroll-region" onScroll={updateEdges} onKeyDown={onKeys}
   style={{'--comparison-count':entries.length}}>
   <table className="comparison-table" data-testid="comparison-table">
    <caption className="sr-only">{name} by field</caption>
    <colgroup><col className="compare-label-column"/>{entries.map(e=><col key={e.slug}/>)}</colgroup>
    <TableHeader><TableRow><TableHead scope="col">Detail</TableHead>{entries.map(e=>
     <TableHead key={e.slug} scope="col" data-compare-column>
      {e.kind==='vehicles'?<VehiclePhoto e={e} compact/>:<img src={img(e.image)} alt="" loading="lazy"/>}
      <Link to={entryPath(e)} data-testid={`compare-detail-${e.slug}`}>{e.title}</Link><TierBadge e={e}/>
      <button type="button" aria-label={`Remove ${e.title} from comparison`} data-testid={`compare-remove-${e.slug}`} onClick={()=>onRemove(e.slug)}>Remove</button>
     </TableHead>)}</TableRow></TableHeader>
    <TableBody>{visibleFields.length===0&&<TableRow><TableCell colSpan={entries.length+1}>No differences in the documented comparison fields.</TableCell></TableRow>}{visibleFields.map(field=><TableRow key={field}><TableHead scope="row">{field}</TableHead>
     {entries.map(e=>{const value=valueFor(e,field);return <TableCell key={e.slug} data-missing={value==='Not documented'||undefined} data-testid={`compare-value-${e.slug}-${rowId(field)}`}>{value}</TableCell>;})}
    </TableRow>)}</TableBody>
   </table>
  </div>
 </section>;
}
