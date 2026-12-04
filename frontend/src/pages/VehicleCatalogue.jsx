import { PageContext, FacetShortcuts } from '../components/PageContext';
import { TIERS, purposes, rankGear, compareRanks } from '../lib/tierRanking.mjs';
import { useDeferredValue, useMemo, useState } from 'react';
import { useCatalogueWindow } from '../hooks/useFrontendPolicy';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, LayoutGrid, List, Search, SlidersHorizontal, X } from 'lucide-react';
import { ContentNotice, EntryCard, PageHeading } from '../components/Directory';
import { SiteSelectField } from '../components/SiteSelect';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '../components/ui/sheet';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/accordion';
import { useStore } from '../lib/store';
import { pathId, selectEntries } from '../lib/site';
import { FILTER_KEYS, SORTS, filterVehicleRows, readVehicleFilters, vehicleFacets } from '../lib/vehicleFilters.mjs';
import './vehicleCatalogue.css';

const LABELS={group:'Class',maker:'Manufacturer',type:'Vehicle type',drive:'Drivetrain',seats:'Seats',speedMin:'Minimum speed rating',accelMin:'Minimum acceleration rating',handlingMin:'Minimum handling rating',strengthMin:'Minimum strength rating',purchase:'Purchase price',variant:'Variant',acquisition:'Acquisition',photo:'Photo',registration:'Registration fee',status:'Source / saved',region:'Region'};
const BROWSE=['group','maker','type','variant'];
const ADVANCED=['drive','seats','speedMin','accelMin','handlingMin','strengthMin','purchase','acquisition','photo','registration','status','region'];

function VehicleFilters({ facets, filters, update, active, reset, prefix }) {
 const draw=key=>facets[key].length>1&&<SiteSelectField key={key} label={LABELS[key]} options={facets[key]} value={filters[key]}
  onValueChange={value=>update(key,value)} testId={`${prefix}-${key}`}/>;
 return <>
  <div className="vehicle-filter-fields">{BROWSE.map(draw)}</div>
  <Accordion type="single" collapsible defaultValue={ADVANCED.some(key=>filters[key]!=='All')?'more':undefined}>
   <AccordionItem value="more" className="vehicle-filter-accordion">
    <AccordionTrigger>More filters</AccordionTrigger>
    <AccordionContent><div className="vehicle-filter-fields">{ADVANCED.map(draw)}</div></AccordionContent>
   </AccordionItem>
  </Accordion>
  <button type="button" className="vehicle-clear" onClick={reset} disabled={!active}>Clear all filters</button>
 </>;
}

export default function VehicleCatalogue({ page, entries }) {
 const st=useStore();
 const [params,setParams]=useSearchParams();
 const [filtersOpen,setFiltersOpen]=useState(false);const [limit,showMore,resetWindow]=useCatalogueWindow('vehicles');
 const rows=useMemo(()=>selectEntries(entries,page).filter(e=>!e.spoiler||st.spoilers),[entries,page,st.spoilers]);
 const facets=useMemo(()=>vehicleFacets(rows),[rows]);
 const filters=readVehicleFilters(params,facets);
 const query=params.get('q')||'';
 const deferredQuery=useDeferredValue(query);
 const sort=[...SORTS,'Score'].includes(params.get('sort'))?params.get('sort'):'Featured';
 const tier=params.get('tier')||'All',purpose=purposes('vehicles').includes(params.get('purpose'))?params.get('purpose'):'Overall';
 const preferred=page.presentation?.view||'grid';
 const view=page.presentation?.locked?preferred:['list','grid'].includes(params.get('view'))?params.get('view'):preferred;
 const matched=filterVehicleRows(rows,filters,deferredQuery,sort==='Score'?'Featured':sort,st.favorites).filter(e=>tier==='All'||rankGear(e,purpose).tier===tier);
 const shown=sort==='Score'?[...matched].sort((a,b)=>compareRanks(a,b,purpose)):matched;
 const update=(key,value)=>{resetWindow();setParams(previous=>{
  const current=new URLSearchParams(previous);
  if(!value||value==='All'||key==='sort'&&value==='Featured'||key==='view'&&value===preferred)current.delete(key);
  else current.set(key,value);
  return current;
 },{replace:true});};
 const reset=()=>{resetWindow();setParams(previous=>{const current=new URLSearchParams(previous);[...FILTER_KEYS,'tier','purpose'].forEach(key=>current.delete(key));return current;},{replace:true});};
 const chips=Object.entries(filters).filter(([,v])=>v!=='All');
 const active=chips.length+(query.trim()?1:0)+(tier!=='All'?1:0)+(purpose!=='Overall'?1:0);
 const rankFilters=<div className="vehicle-filter-fields"><SiteSelectField label="Tier" value={tier} options={['All',...TIERS]} onValueChange={v=>update('tier',v)}/><SiteSelectField label="Purpose" value={purpose} options={purposes('vehicles')} onValueChange={v=>update('purpose',v)}/></div>;
 const compare=<Link to="/garage/compare?kind=vehicles" className="btn btn-ghost" data-testid="catalogue-compare">Compare <ArrowUpRight size={14}/></Link>;

 return <div className="catalogue-v2 vehicle-catalogue sss-catalogue" data-testid={`category-page-${pathId(page.path)}`}>
  <PageHeading page={page} compact/>
  <div className="directory-body vehicle-browser">
   <div className="vehicle-toolbar">
    <label className="field vehicle-search">Search vehicles
     <span><Search size={16} aria-hidden="true"/><Input type="search" value={query} onChange={event=>update('q',event.target.value)} placeholder="Model, manufacturer or class…" data-testid="catalogue-search"/></span>
    </label>
    <SiteSelectField label="Sort by" options={[...SORTS,'Score']} value={sort} onValueChange={value=>update('sort',value)} testId="catalogue-sort"/>
    <div className="vehicle-layout-actions">
     {!page.presentation?.locked&&<div className="view-switch" aria-label="Display mode">
      <button type="button" data-testid="catalogue-grid" aria-label="Grid view" aria-pressed={view==='grid'} onClick={()=>update('view','grid')}><LayoutGrid size={18}/></button>
      <button type="button" data-testid="catalogue-list" aria-label="List view" aria-pressed={view==='list'} onClick={()=>update('view','list')}><List size={18}/></button>
     </div>}
     <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
      <SheetTrigger asChild><Button type="button" variant="outline" className="vehicle-mobile-trigger" data-testid="vehicle-open-filters"><SlidersHorizontal size={17}/> Filters{active>0&&<span>{active}</span>}</Button></SheetTrigger>
      <SheetContent side="bottom" className="vehicle-filter-sheet" overlayClassName="vehicle-filter-overlay">
       <SheetHeader><SheetTitle>Vehicle filters</SheetTitle><SheetDescription>Choose what you want to find.</SheetDescription></SheetHeader>
       <div className="vehicle-sheet-scroller">{rankFilters}<VehicleFilters {...{facets,filters,update,active,reset}} prefix="vehicle-mobile"/></div>
       <div className="vehicle-sheet-footer"><SheetClose asChild><Button type="button" className="btn btn-peach" data-testid="vehicle-show-results">Show {shown.length} {shown.length===1?'vehicle':'vehicles'}</Button></SheetClose></div>
      </SheetContent>
     </Sheet>
    </div>
   </div>
   <div className="catalogue-layout vehicle-catalogue-layout">
    <aside className="vehicle-desktop-filters" aria-label="Vehicle filters" data-testid="catalogue-filters">
     <div className="vehicle-filter-heading"><SlidersHorizontal size={17}/><h2>Filters</h2>{active>0&&<span>{active}</span>}</div>
     {rankFilters}<VehicleFilters {...{facets,filters,update,active,reset}} prefix="catalogue"/>
    </aside>
    <section className="vehicle-results" aria-busy={deferredQuery!==query}>
     <div className="vehicle-result-bar"><p role="status" data-testid="catalogue-count"><strong>{shown.length}</strong> of {rows.length} vehicles</p>{compare}<Link className="hub-rank-link" to="/tier-lists/vehicles">Tier rankings</Link></div>
     {facets.group.length>2&&<FacetShortcuts label="Vehicle classes" values={facets.group.map(o=>o.value)} current={filters.group} onChange={value=>update("group",value)}/>}
     {(!!query.trim()||!!chips.length||tier!=='All'||purpose!=='Overall')&&<ul className="vehicle-filter-chips" aria-label="Active filters">
      {!!query.trim()&&<li><button type="button" onClick={()=>update('q','')} aria-label="Remove search filter">Search: {query}<X aria-hidden="true" size={14}/></button></li>}
      {tier!=='All'&&<li><button type="button" onClick={()=>update('tier','All')}>Tier: {tier}<X size={14}/></button></li>}{purpose!=='Overall'&&<li><button type="button" onClick={()=>update('purpose','Overall')}>Purpose: {purpose}<X size={14}/></button></li>}{chips.map(([key,value])=><li key={key}><button type="button" onClick={()=>update(key,'All')} aria-label={`Remove ${LABELS[key]} filter`}>{LABELS[key]}: {facets[key].find(option=>option.value===value)?.label}<X aria-hidden="true" size={14}/></button></li>)}
     </ul>}
     {shown.length>0?<div className={`entry-collection sss-grid sss-cols-4 ${view==='list'?'list-view':'vehicle-grid'}`}>{shown.slice(0,limit).map(e=><EntryCard key={e.slug} e={e} list={view==='list'} compact showAttributes rankPurpose={purpose} textOnly={page.presentation?.locked&&view==='list'} checkable={page.layout==='checklist'}/>)}</div>:
      <div className="empty-directory" data-testid="catalogue-empty"><h2>No vehicles match these filters.</h2><p>Change a filter or clear them to see more vehicles.</p><Button type="button" className="btn btn-peach" onClick={reset}>Clear all filters</Button></div>}
    {shown.length>limit&&<button type="button" className="btn btn-ghost sss-more" onClick={showMore}>Show more · {limit} / {shown.length}</button>}
    </section>
   </div>
   <ContentNotice text="Filters use documented catalogue values. Vehicles without a reported rating, registration fee or location are not treated as zero."/><PageContext page={page}/>
  </div>
 </div>;
}
