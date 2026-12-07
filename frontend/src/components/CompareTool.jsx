import { useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Copy, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { ContentNotice } from './Directory';
import ComparisonMatrix from './ComparisonMatrix';
import { SiteSelectField } from './SiteSelect';
import { useStore } from '../lib/store';
import './compareTool.css';

const KINDS = {
 vehicles: {label:'Vehicles', singular:'vehicle', limit:4},
 weapons: {label:'Weapons', singular:'weapon', limit:2},
};

function validIds(ids, index, limit) {
 return Array.isArray(ids) ? [...new Set(ids.filter(id=>index.has(id)))].slice(0,limit) : [];
}

export default function CompareTool({ entries }) {
 const [params]=useSearchParams();
 const location=useLocation(),navigate=useNavigate();
 const {spoilers}=useStore();
 const kind=params.get('kind')==='weapons'?'weapons':'vehicles';
 const scope=KINDS[kind],origin=location.state?.fromCatalogueSelection===true;
 const [pick,setPick]=useState(null);
 const picker=useRef(null);
 const availability=useMemo(()=>{
  const indexes={vehicles:new Map(),weapons:new Map()};
  for (const entry of entries) {
   if ((entry.kind==='vehicles'||entry.kind==='weapons')&&(!entry.spoiler||spoilers)) indexes[entry.kind].set(entry.slug,entry);
  }
  return indexes;
 },[entries,spoilers]);
 const selection=Object.fromEntries(Object.keys(KINDS).map(key=>[key,validIds(
  key===kind ? (params.get('ids')||'').split(',') : location.state?.compareSelections?.[key],
  availability[key],KINDS[key].limit,
 )]));
 const ids=selection[kind],index=availability[kind],full=ids.length===scope.limit;
 const selected=ids.map(id=>index.get(id));
 const currentPick=pick?.kind===kind&&index.has(pick.id)&&!ids.includes(pick.id)?pick.id:'';
 const update=(nextKind,nextIds)=>{
  const checked=validIds(nextIds,availability[nextKind],KINDS[nextKind].limit);
  const query=new URLSearchParams({kind:nextKind,...(checked.length?{ids:checked.join(',')}:{})});
  const pathname=process.env.REACT_APP_STATIC_CATALOGUE==='true'?'/garage/compare/':location.pathname;
  navigate({pathname,search:'?'+query.toString()},{
   replace:origin,
   state:{...location.state,compareSelections:{...selection,[nextKind]:checked}},
  });
 };
 const changeKind=nextKind=>{
  if(nextKind===kind)return;
  setPick(null);
  update(nextKind,selection[nextKind]);
 };
 const remove=id=>{
  update(kind,ids.filter(value=>value!==id));
  requestAnimationFrame(()=>picker.current?.querySelector(".hub-select-trigger")?.focus({preventScroll:true}));
 };
 const copy=async()=>{
  try{
   const url=new URL(window.location.href);
   url.search=new URLSearchParams({kind,ids:ids.join(',')}).toString();
   await navigator.clipboard.writeText(url.href);
   toast.success('Comparison link copied');
  }catch{toast.error('Copy the URL from your address bar.');}
 };
 return <section className="compare-tool" data-testid="compare-tool">
  {origin&&<button type="button" className="btn btn-ghost compare-tool-return" data-testid="compare-back-to-catalogue" onClick={()=>navigate(-1)}><ArrowLeft size={16} aria-hidden="true"/>Back to filtered catalogue</button>}
  <div className="tool-toolbar">
   <div className="seg compare-tool-scopes" role="group" aria-label="Comparison category">
    {Object.entries(KINDS).map(([key,option])=><button type="button" key={key} data-testid={`compare-kind-${key}`} data-active={kind===key} aria-pressed={kind===key} onClick={()=>changeKind(key)}>
     <span>{option.label}</span><span className="compare-tool-count">{selection[key].length}/{option.limit}<span className="sr-only"> selected</span></span>
    </button>)}
   </div>
   <button type="button" className="btn btn-ghost compare-tool-share" disabled={!ids.length} onClick={copy} data-testid="compare-share"><Copy size={15} aria-hidden="true"/>Share comparison</button>
  </div>
  <div className="compare-picker" ref={picker}>
   <SiteSelectField searchable label={`Add a ${scope.singular}`} testId="compare-select" value={currentPick}
    onValueChange={id=>setPick({kind,id})} disabled={full||!index.size}
    options={[{value:'',label:'Choose a record'},...[...index.values()].filter(e=>!ids.includes(e.slug)).map(e=>({value:e.slug,label:e.title}))]}/>
   <button type="button" className="btn btn-peach" disabled={!currentPick||full} data-testid="compare-add"
    onClick={()=>{update(kind,[...ids,currentPick]);setPick(null);}}><Plus size={16} aria-hidden="true"/>Add to comparison</button>
  </div>
  <p className="compare-tool-status" role="status">{ids.length} of {scope.limit} {scope.label.toLowerCase()} selected.{full?' Remove one to add another.':''}</p>
  {!selected.length?<div className="empty-directory" data-testid="compare-empty"><h2>Choose a {scope.singular} to compare.</h2><p>Add records above. Switching category keeps both selections, but a shared link opens only the current comparison.</p></div>:
   <ComparisonMatrix key={kind} entries={selected} kind={kind} onRemove={remove}/>}
  <ContentNotice text="Ratings are attributed to the linked community databases. They are not measured speeds, damage values or independent testing by this companion."/>
 </section>;
}
