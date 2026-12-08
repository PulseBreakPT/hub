import { ReferenceFilters } from '../components/ReferenceFilters';
import { FacetRail } from '../components/FacetRail';
import { TIERS, purposes, rankGear, compareRanks } from '../lib/tierRanking.mjs';
import { useDeferredValue, useMemo, useState } from 'react';
import { useCatalogueWindow } from '../hooks/useFrontendPolicy';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { buildCatalogueCompare } from '../components/CatalogueCompare';
import { ContentNotice, EntryCard, PageHeading } from '../components/Directory';
import { recordSurface } from '../lib/catalogueSurfaces.mjs';
import { SiteSelectField } from '../components/SiteSelect';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/accordion';
import { useStore } from '../lib/store';
import { pathId, selectEntries } from '../lib/site';
import { FILTER_KEYS, SORTS, filterVehicleRows, readVehicleFilters, vehicleFacets, vehicleType } from '../lib/vehicleFilters.mjs';
import './vehicleCatalogue.css';

const LABELS={group:'Class',maker:'Manufacturer',type:'Vehicle type',drive:'Drivetrain',seats:'Seats',speedMin:'Minimum speed',variant:'Variant',acquisition:'Acquisition',photo:'Photo',registration:'Registration fee',status:'Source / saved',region:'Region'};
const BROWSE=['group','maker','type','variant'];
const ADVANCED=['drive','seats','speedMin','acquisition','photo','registration','status','region'];

function VehicleFilters({ facets, filters, update, active, reset, prefix, typeCounts, typeTotal }) {
 const draw=key=>facets[key].length>1&&<SiteSelectField key={key} label={LABELS[key]} options={facets[key]} value={filters[key]}
  onValueChange={value=>update(key,value)} testId={`${prefix}-${key}`}/>;
 return <>
  {typeCounts&&facets.type.length>1&&<fieldset className="reference-filter-type"><legend>Vehicle type</legend>
   {facets.type.map(({value,label})=><label key={value}><input type="radio" name={prefix+'-type-choice'} value={value}
    checked={filters.type===value} onChange={()=>update('type',value)}/><span>{label}</span><small>{value==='All'?typeTotal:typeCounts.get(value)||0}</small></label>)}
  </fieldset>}
  <div className="vehicle-filter-fields">{BROWSE.filter(key=>!typeCounts||key!=='type').map(draw)}</div>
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
 const typeCounts=useMemo(()=>rows.reduce((counts,e)=>{const key=vehicleType(e);if(key)counts.set(key,(counts.get(key)||0)+1);return counts;},new Map()),[rows]);
 const filters=readVehicleFilters(params,facets);
 const query=params.get('q')||'';
 const deferredQuery=useDeferredValue(query);
 const sort=[...SORTS,'Score'].includes(params.get('sort'))?params.get('sort'):'Featured';
 const tier=params.get('tier')||'All',purpose=purposes('vehicles').includes(params.get('purpose'))?params.get('purpose'):'Overall';
 const view=page.presentation.view;
 const matched=filterVehicleRows(rows,filters,deferredQuery,sort==='Score'?'Featured':sort,st.favorites).filter(e=>tier==='All'||rankGear(e,purpose).tier===tier);
 const shown=sort==='Score'?[...matched].sort((a,b)=>compareRanks(a,b,purpose)):matched;
 const update=(key,value)=>{resetWindow();setParams(previous=>{
  const current=new URLSearchParams(previous);
  if(!value||value==='All'||key==='sort'&&value==='Featured')current.delete(key);
  else current.set(key,value);
  return current;
 },{replace:true});};
 const reset=()=>{resetWindow();setParams(previous=>{const current=new URLSearchParams(previous);[...FILTER_KEYS,'tier','purpose'].forEach(key=>current.delete(key));return current;},{replace:true});};
 const chips=Object.entries(filters).filter(([,v])=>v!=='All');
 const active=chips.length+(query.trim()?1:0)+(tier!=='All'?1:0)+(purpose!=='Overall'?1:0);
 const rankFilters=<div className="vehicle-filter-fields"><SiteSelectField label="Tier" value={tier} options={['All',...TIERS]} onValueChange={v=>update('tier',v)}/><SiteSelectField label="Purpose" value={purpose} options={purposes('vehicles')} onValueChange={v=>update('purpose',v)}/></div>;
 const compare=buildCatalogueCompare('vehicles',rows,params,setParams);

 return <div data-filter-placement="toolbar" data-collection-columns={page.presentation.columns===2?2:undefined} className="catalogue-v2 vehicle-catalogue sss-catalogue" data-testid={`category-page-${pathId(page.path)}`}>
  <PageHeading page={page} compact/>
  <div className="directory-body vehicle-browser">
   {page.path==='/vehicles'&&<Link className="text-link-row" to="/vehicles/scans">Track base-model scans for 100% <ArrowUpRight size={16} aria-hidden="true"/></Link>}
   <FacetRail label="Browse by class" rows={rows} keyOf={e=>e.sub_group} active={filters.group} onChange={v=>update('group',v)} options={facets.group.map(o=>o.value)}/>
   {page.path==='/garage/free-cars'&&<section className="route-shortcuts" aria-label="Free vehicles">
    <p>{rows.length} vehicles with a documented free acquisition route or listed zero price. A vehicle can have more than one location.</p>
    <Link className="text-link-row" to="/garage/best-car-for">Find a car for your play style <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   <div className="vehicle-toolbar">
    <label className="field vehicle-search">Search vehicles
     <span><Search size={16} aria-hidden="true"/><Input type="search" value={query} onChange={event=>update('q',event.target.value)} placeholder="Model, manufacturer or class…" data-testid="catalogue-search"/></span>
    </label>
    <SiteSelectField label="Sort by" options={[...SORTS,'Score']} value={sort} onValueChange={value=>update('sort',value)} testId="catalogue-sort"/>
    <div className="vehicle-layout-actions">
     <ReferenceFilters open={filtersOpen} title="Filter vehicles" onOpenChange={setFiltersOpen}
      trigger={<Button type="button" variant="outline" className="vehicle-mobile-trigger" data-testid="vehicle-open-filters"><SlidersHorizontal size={17}/> Filters{active>0&&<span>{active}</span>}</Button>} fields={<>{rankFilters}<VehicleFilters {...{facets,filters,update,active,reset}} prefix="vehicle-mobile" typeCounts={typeCounts} typeTotal={rows.length}/></>}
      countLabel={`Show ${shown.length} ${shown.length===1?'vehicle':'vehicles'}`} showId="vehicle-show-results"/>
    </div>
   </div>
   <div className="catalogue-layout vehicle-catalogue-layout">
    <aside className="vehicle-desktop-filters" aria-label="Vehicle filters" data-testid="catalogue-filters">
     <div className="vehicle-filter-heading"><SlidersHorizontal size={17}/><h2>Filters</h2>{active>0&&<span>{active}</span>}</div>
     {rankFilters}<VehicleFilters {...{facets,filters,update,active,reset}} prefix="catalogue"/>
    </aside>
    <section className="vehicle-results" aria-busy={deferredQuery!==query}>
     <div className="vehicle-result-bar"><p role="status" data-testid="catalogue-count"><strong>{shown.length}</strong> of {rows.length} vehicles</p>{compare.button}<Link className="hub-rank-link" to="/tier-lists/vehicles">Tier rankings</Link></div>
     {(!!query.trim()||!!chips.length||tier!=='All'||purpose!=='Overall')&&<ul className="vehicle-filter-chips" aria-label="Active filters">
      {!!query.trim()&&<li><button type="button" onClick={()=>update('q','')} aria-label="Remove search filter">Search: {query}<X aria-hidden="true" size={14}/></button></li>}
      {tier!=='All'&&<li><button type="button" onClick={()=>update('tier','All')}>Tier: {tier}<X size={14}/></button></li>}{purpose!=='Overall'&&<li><button type="button" onClick={()=>update('purpose','Overall')}>Purpose: {purpose}<X size={14}/></button></li>}{chips.map(([key,value])=><li key={key}><button type="button" onClick={()=>update(key,'All')} aria-label={`Remove ${LABELS[key]} filter`}>{LABELS[key]}: {facets[key].find(option=>option.value===value)?.label}<X aria-hidden="true" size={14}/></button></li>)}
     </ul>}
     {compare.tray}
     {shown.length>0?<div className={`entry-collection sss-grid sss-cols-4 ${view==='list'?'list-view':'vehicle-grid'}`} data-view={view}>{shown.slice(0,limit).map(e=><EntryCard key={e.slug} e={e} list={view==='list'} compact showAttributes rankPurpose={purpose} surface={recordSurface(page.path,e,view)} extraActions={compare.action(e)} checkable={page.layout==='checklist'}/>)}</div>:
      <div className="empty-directory" data-testid="catalogue-empty"><h2>No vehicles match these filters.</h2><p>Change a filter or clear them to see more vehicles.</p><Button type="button" className="btn btn-peach" onClick={reset}>Clear all filters</Button></div>}
    {shown.length>limit&&<button type="button" className="btn btn-ghost sss-more" onClick={showMore}>Show more · {limit} / {shown.length}</button>}
    </section>
   </div>
   <ContentNotice text="Filters use documented catalogue values. Vehicles without a reported rating, registration fee or location are not treated as zero."/>
  </div>
 </div>;
}
