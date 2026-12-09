import { ReferenceFilters, referenceCataloguePaths } from '../components/ReferenceFilters';
import { TrackerActions, trackerRoute, trackerCanMark, trackerComplete } from '../components/TrackerActions';
import { FacetRail, catalogueRailLabels, CatalogueRoutes } from '../components/FacetRail';
import { GuideFirstSteps, CollectionSetIndex, NewsLead } from '../components/RouteFamilies';
import ShopIndex from '../components/ShopIndex';
import { MissionRows } from '../components/ArticleBrowse';
import { TIERS, purposes, rankGear, compareRanks } from '../lib/tierRanking.mjs';
import { useDeferredValue, useMemo, useState } from 'react';
import { useCatalogueWindow } from '../hooks/useFrontendPolicy';
import { RouteDirectory } from '../components/RouteDirectory';
import { normalize } from '../lib/searchRank.mjs';
import { buildCatalogueCompare } from '../components/CatalogueCompare';
import { SiteSelectField } from '../components/SiteSelect';
import { useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, ArrowUpRight, X } from 'lucide-react';
import { PageHeading, ContentNotice, EntryCard } from '../components/Directory';
import { selectEntries, pathId, vehicleScanKey, wildlifeStudyKey } from '../lib/site';
import { activityHasGuide, featuredSections, isMissionIndex, missionChapter, recordSurface, markerUrl } from '../lib/catalogueSurfaces.mjs';
import { useStore } from '../lib/store';
import { SIGNAL } from '../signal/mode';
import { RegionalJourney } from '../components/RegionEditorial';
import { fullCardSetMarked, gangOperationsMarked, meditationKey, standardIssueKey, vaultMarked, vaultProgressKey } from '../lib/completionProgress.mjs';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '../components/ui/sheet';

export default function Category({ page, entries }) {
 const [params,setParams]=useSearchParams(); const st=useStore();
 const toolbarFilters=referenceCataloguePaths.has(page.path);
 const profile=page.presentation; const [visibleLimit,showMore,resetWindow]=useCatalogueWindow('collection'); const [filtersOpen,setFiltersOpen]=useState(false);
 const q=params.get('q')||'', group=params.get('group')||'All', status=params.get('status')||'All', region=params.get('region')||'All', sort=params.get('sort')||(['timeline','editorial'].includes(profile.format)?'Newest':'Featured'), view=profile.view;
 const deferredQuery=useDeferredValue(q);
 const searchTerm=normalize(deferredQuery);
 const matchesQuery=value=>searchTerm?normalize(value).includes(searchTerm):value.toLowerCase().includes(deferredQuery.trim().toLowerCase());
 const update=(k,v)=>{resetWindow();setParams(p=>{const n=new URLSearchParams(p);v&&v!=='All'?n.set(k,v):n.delete(k);return n;},{replace:true});};
 const all=useMemo(()=>selectEntries(entries,page),[entries,page]);
 const gear=!page.vehicleScans&&page.weaponProgress!=='standard'&&(page.kind==='weapons'||page.kind==='vehicles'),tier=params.get('tier')||'All',purpose=purposes(page.kind).includes(params.get('purpose'))?params.get('purpose'):'Overall';
 const factionCatalogue=page.path==='/gangs';
 const atmGuide=page.atmCatalogue?entries.find(e=>e.slug==='buckme-atm-map-guide'&&e.published&&!e.retired):null;
 const supplyGuide=page.convenienceCatalogue?entries.find(e=>e.slug==='convenience-store-supplies'&&e.published&&!e.retired):null;
 const foodDrinkGuide=page.foodDrinkCatalogue?entries.find(e=>e.slug==='street-food-and-drinks-map-guide'&&e.published&&!e.retired):null;
 const diningGuide=page.diningCatalogue?entries.find(e=>e.slug==='dining-map-and-food-guide'&&e.published&&!e.retired):null;
 const transportGuide=page.transportCatalogue?entries.find(e=>e.slug==='public-transport-guide'&&e.published&&!e.retired):null;
 const vehicleServiceGuide=page.vehicleServiceCatalogue?entries.find(e=>e.slug==='vehicle-services-guide'&&e.published&&!e.retired):null;
 const evGuide=page.evChargingCatalogue?entries.find(e=>e.slug==='electric-vehicle-charging-guide'&&e.published&&!e.retired):null;
 const parkingGuide=page.parkingRentalCatalogue?entries.find(e=>e.slug==='parking-and-vehicle-rental-guide'&&e.published&&!e.retired):null;
 const clothingGuide=page.clothingCatalogue?entries.find(e=>e.slug==='clothing-store-branches-guide'&&e.published&&!e.retired):null;
 const fitnessGuide=page.fitnessCatalogue?entries.find(e=>e.slug==='gym-memberships-and-training-guide'&&e.published&&!e.retired):null;
 const accessoryGuide=page.accessoryCatalogue?entries.find(e=>e.slug==='footwear-and-electronics-shop-guide'&&e.published&&!e.retired):null;
 const appearanceGuide=page.appearanceCatalogue?entries.find(e=>e.slug==='hair-and-tattoo-shop-guide'&&e.published&&!e.retired):null;
 const crossingGuide=page.crossingCatalogue?entries.find(e=>e.slug==='bridges-and-tunnels-guide'&&e.published&&!e.retired):null;
 const waterfrontGuide=page.waterfrontCatalogue?entries.find(e=>e.slug==='waterfront-map-guide'&&e.published&&!e.retired):null;
 const aviationGuide=page.aviationCatalogue?entries.find(e=>e.slug==='aviation-map-guide'&&e.published&&!e.retired):null;
 const unmatchedStores=clothingGuide?.clothing_references||accessoryGuide?.accessory_references||appearanceGuide?.appearance_references||supplyGuide?.convenience_reference_only||diningGuide?.dining_reference_only||transportGuide?.transport_reference_only||vehicleServiceGuide?.vehicle_service_reference_only||parkingGuide?.parking_rental_references||[];
 const shownUnmatched=status==='All'||status==='community'?unmatchedStores.filter(({name,county,kind,line,note})=>(!kind||group==='All'||kind===group)&&(region==='All'||county===region)&&matchesQuery(`${name} ${county} ${line||''} ${note||''}`)):[];
 const challengeCatalogue=page.path==='/challenges';
 const missionIndex=isMissionIndex(page.path);
 const regionalOverview=page.path==='/locations';
 const countyDirectory=['/locations/vice-dale','/locations/mariana'].includes(page.path);
 const activityOverview=page.path==='/activities';
 const kindOf=e=>page.posterIndex?e.poster_grid?.section:page.parksCatalogue?e.parks_kind:page.lodgingCatalogue?e.lodging_kind:page.clothingCatalogue?e.clothing_branch:page.fitnessCatalogue?e.fitness_venue:page.accessoryCatalogue?e.accessory_shop:page.foodDrinkCatalogue?e.food_drink_kind:page.appearanceCatalogue?e.appearance_venue:page.crossingCatalogue?e.crossing_kind:page.waterfrontCatalogue?e.waterfront_kind:page.aviationCatalogue?e.aviation_kind:page.parkingRentalCatalogue?e.parking_rental_kind:page.styleStoreCatalogue?e.facts?.find(([key])=>key==='Store type')?.[1]||'Other style stores':page.vehicleServiceCatalogue?e.vehicle_service_kind:page.transportCatalogue?e.transport_kind:page.diningCatalogue?e.dining_kind:page.robberyCatalogue?e.robbery_set||'Guides':page.weaponProgress==='standard'?e.weapon_progress_tab:missionIndex?missionChapter(e):page.flamingoCatalogue?e.flamingo_group:page.styleDiscovery?e.discovered_style:page.playlistDiscovery?e.playlist_scan:page.studyCatalogue?e.study_tab:page.divingCatalogue?e.diving_kind:page.readingCatalogue?e.reading_set:page.wainkCatalogue?e.waink_set:page.stuntCatalogue?e.stunt_kind:page.racingCatalogue?e.racing_kind:page.minigameCatalogue?e.minigame_kind:e.sub_group;
 const cardSets=page.cardSetsCatalogue?all.filter(e=>e.card_set_total):[];
 const completedSets=cardSets.filter(e=>fullCardSetMarked(e,st.checks)).length;
 const knownCards=cardSets.flatMap(e=>e.card_members||[]);
 const matchedSets=cardSets.filter(e=>e.card_members?.length===e.card_set_total).length;
 const cardsFound=knownCards.filter(slug=>st.checks[slug]).length;
 const diveGroups=page.divingCatalogue?['Underwater discoveries','Kenton sets','Kenton treasures'].map(kind=>{
   const members=all.filter(e=>e.diving_kind===kind&&(!e.spoiler||st.spoilers));
   return {kind,total:members.length,done:members.filter(e=>st.checks[e.slug]).length};
 }):[];
 const readable=page.readingCatalogue?all.filter(e=>e.reading_set&&(!e.spoiler||st.spoilers)):[];
 const readingsDone=readable.filter(e=>st.checks[e.slug]).length;
 const meditations=page.meditationCatalogue?all.filter(e=>e.meditation_slots?.length&&(!e.spoiler||st.spoilers)):[];
 const medDone=meditations.reduce((n,e)=>n+e.meditation_slots.filter(slot=>st.checks[meditationKey(e,slot)]).length,0);
 const totalNoFlusherTags=15;
 const scanSets=[['Landmarks',31],['Curiosities',35],['Sculptures',23],['Peewees Billboards',4],['No Flusher Tags',totalNoFlusherTags]];
 const scans=page.wainkCatalogue?all.filter(e=>e.waink_set&&(!e.spoiler||st.spoilers)):[];
 const unmatchedTags=Math.max(0,totalNoFlusherTags-scans.filter(e=>e.waink_set==='No Flusher Tags').length);
 const scanned=scans.filter(e=>st.checks[e.slug]);
 const miniGoals=[['Basketball hoops',90],['Pool opponents',5],['Mini golf',2],['Video games',4]];
 const miniGroups=page.minigameCatalogue?miniGoals.map(([kind,goal])=>{
   const members=all.filter(e=>e.minigame_kind===kind);
   return {kind,goal,total:members.length,done:members.filter(e=>st.checks[e.slug]).length};
 }):[];
 const raceGroups=page.racingCatalogue?['Unique races','Gold challenges','Drone time trials'].map(kind=>{
   const members=all.filter(e=>e.racing_kind===kind);
   return {kind,total:members.length,done:members.filter(e=>st.checks[e.slug]).length};
 }):[];
 const topFunVenues=new Set(page.racingCatalogue?all.filter(e=>e.drone_venue&&e.drone_stage<3&&st.checks[e.slug]).map(e=>e.drone_venue):[]).size;
 const stunts=page.stuntCatalogue?all.filter(e=>e.stunt_counted):[];
 const stuntsDone=stunts.filter(e=>st.checks[e.slug]).length;
 const stuntGroups=page.stuntCatalogue?['Stunt jump','Under the bridge','Knife flight','Base jump'].map(kind=>{
   const members=stunts.filter(e=>e.stunt_kind===kind);
   return {kind,total:members.length,done:members.filter(e=>st.checks[e.slug]).length};
 }):[];

 const fishingCatalogue=page.path==='/wildlife/fishing';
 const flamingos=page.flamingoCatalogue?all.filter(e=>!e.spoiler||st.spoilers):[];
 const flamingosDone=flamingos.filter(e=>st.checks[e.slug]).length;
 const flamingoCounties=page.flamingoCatalogue?[...new Set(flamingos.map(e=>e.flamingo_group))].sort().map(label=>{
  const members=flamingos.filter(e=>e.flamingo_group===label);
  return {label,total:members.length,done:members.filter(e=>st.checks[e.slug]).length};
 }):[];
 const stylesVisible=page.styleDiscovery?all.filter(e=>!e.spoiler||st.spoilers):[];
 const stylesDone=stylesVisible.filter(e=>st.checks[e.slug]).length;
 const knownStyles=page.styleDiscovery?[['Jason styles',13],['Lucia styles',15],['Magazine tattoos',17],['Luxury watches',34]].map(([label,goal])=>{
   const known=all.filter(e=>e.discovered_style===label);
   return {label,goal,known:known.length,done:stylesVisible.filter(e=>e.discovered_style===label&&st.checks[e.slug]).length};
 }):[];
 const playlistSets=page.playlistDiscovery?['The Sniper of La Perle','The Vault Radio'].map(label=>{
   const posters=all.filter(e=>e.playlist_scan===label&&(!e.spoiler||st.spoilers));
   return {label,total:posters.length,done:posters.filter(e=>st.checks[e.slug]).length};
 }):[];
 const venueGoals=[['Bank jobs',22],['Payday Loan jobs',7],['Smash ’n’ Grabs',34]];
 const venueGroups=page.robberyCatalogue?venueGoals.map(([label,goal])=>{
  const members=all.filter(e=>e.robbery_set===label&&(!e.spoiler||st.spoilers));
  return {label,goal,total:members.length,done:members.filter(e=>st.checks[e.slug]).length};
 }):[];
 const vaultDone=page.robberyCatalogue?all.filter(e=>(!e.spoiler||st.spoilers)&&vaultMarked(e,st.checks)).length:0;
 const standardRows=page.weaponProgress==='standard'?all.filter(e=>!e.spoiler||st.spoilers):[];
 const standardDone=standardRows.filter(e=>st.checks[standardIssueKey(e)]).length;
 const standardGroups=page.weaponProgress==='standard'?['Guns','Melee','Explosives'].map(label=>{
  const members=standardRows.filter(e=>e.weapon_progress_tab===label);
  return {label,total:members.length,done:members.filter(e=>st.checks[standardIssueKey(e)]).length};
 }):[];
 const baseScans=page.vehicleScans?all.filter(e=>!e.spoiler||st.spoilers):[];
 const baseScanned=baseScans.filter(e=>st.checks[vehicleScanKey(e)]).length;
 const studySpecies=page.studyGuide?all.filter(e=>(e.study_species||page.studyCatalogue&&e.study_tab)&&(!e.spoiler||st.spoilers)):[];
 const studyGuide=page.studyGuide?entries.find(e=>e.slug===page.studyGuide&&e.published&&!e.retired):null;
 const studied=studySpecies.filter(e=>st.checks[wildlifeStudyKey(e)]).length;
 const hiddenStudies=page.studyGuide?all.filter(e=>e.study_tab&&e.spoiler&&!st.spoilers).length:0;
 const fishSpecies=fishingCatalogue?all.filter(e=>e.fish_species):[];
 const fishCaught=fishSpecies.filter(e=>st.checks[e.slug]).length;
 const inGameChallenges=challengeCatalogue?all.filter(e=>e.source_dataset==='challenges'):[];
 const challengesDone=inGameChallenges.filter(e=>st.checks[e.slug]).length;
 const gangGroups=factionCatalogue?all.filter(e=>Number.isInteger(e.gang_standard_operations)):[];
 const gangTotal=gangGroups.reduce((n,e)=>n+e.gang_standard_operations,0);
 const gangDone=gangGroups.reduce((n,e)=>n+gangOperationsMarked(e,st.checks),0);
 const partnerDone=gangGroups.reduce((n,e)=>n+(e.items||[]).filter(site=>st.checks[e.slug+':partner:'+site]).length,0);
 const gangDiscovered=gangGroups.reduce((n,e)=>n+(e.items||[]).filter((site,i)=>st.checks[e.slug+':discovered:'+site]||st.checks[e.slug+':partner:'+site]||st.checks[`${e.slug}:${i}`]).length,0);
 const characterCatalogue=page.path==='/characters'||all.some(e=>e.category==='personagens')&&all.every(e=>e.category==='personagens');
 const base=all.filter(e=>!(characterCatalogue||page.wainkCatalogue||page.readingCatalogue||page.meditationCatalogue||page.divingCatalogue||page.studyGuide||page.vehicleScans||page.styleDiscovery||page.playlistDiscovery||page.flamingoCatalogue||page.weaponProgress==='standard')||st.spoilers||!e.spoiler);
 const groups=['All',...[...new Set(base.map(kindOf).filter(Boolean))].sort()];
 const regionValue=e=>e.diving_county||e.source_county||e.region;
 const regions=['All',...new Set(base.map(regionValue).filter(Boolean))];
 const tracking=trackerRoute(page.path);
 const completion=tracking&&['todo','done'].includes(params.get('completion'))?params.get('completion'):'All';
 const trackerRows=tracking?base.filter(e=>trackerCanMark(page,e)&&(st.spoilers||!e.spoiler)&&(group==='All'||kindOf(e)===group)&&(region==='All'||regionValue(e)===region)):[];
 const trackerDone=trackerRows.filter(e=>trackerComplete(page,e,st.checks)).length;
 let shown=base.filter(e=>(group==='All'||kindOf(e)===group)&&(region==='All'||regionValue(e)===region)&&(status==='All'||(status==='Saved'?st.favorites.includes(e.slug):e.verified===status))&&matchesQuery(`${e.spoiler&&!st.spoilers?'':e.title+' '+e.summary+' '+(e.subtitle||'')+' '+[e.source_area,e.source_county,e.source_set,e.source_type,e.source_category,e.poster_grid?.label,e.poster_grid?.cells].filter(Boolean).join(' ')+' '+((e.parks_kind||e.lodging_kind||e.fitness_venue||e.accessory_shop||e.food_drink_kind||e.appearance_venue||e.robbery_set||e.flamingo_slot||e.discovered_style||e.playlist_scan||e.source_dataset||e.waink_set||e.reading_set||e.meditation_slots||e.diving_kind)?(e.facts||[]).flat().join(' '):'')+(page.path==='/fixes'?' '+(e.official_fix_notes||[]).filter((_,i)=>st.spoilers||!e.official_fix_spoilers?.includes(i)).join(' '):'')+(factionCatalogue?' '+(e.facts||[]).flat().join(' ')+' '+(e.items||[]).join(' ')+(st.spoilers?' '+(e.gang_story||[]).flat().join(' '):''):'')}`));
 if(completion!=='All')shown=shown.filter(e=>trackerCanMark(page,e)&&(st.spoilers||!e.spoiler)&&trackerComplete(page,e,st.checks)===(completion==='done'));
 if(gear&&tier!=='All')shown=shown.filter(e=>rankGear(e,purpose).tier===tier);
 shown=[...shown].sort((a,b)=>countyDirectory&&sort==='Featured'&&(a.category==='districts')!==(b.category==='districts')?(a.category==='districts'?-1:1):regionalOverview&&sort==='Featured'&&(a.category==='mapa')!==(b.category==='mapa')?(a.category==='mapa'?-1:1):gear&&sort==='Score'?compareRanks(a,b,purpose):sort==='A–Z'?a.title.localeCompare(b.title):sort==='Z–A'?b.title.localeCompare(a.title):sort==='Newest'?(b.date||'').localeCompare(a.date||''):sort==='Speed'?(b.stats?.['Speed rating / 10']??-1)-(a.stats?.['Speed rating / 10']??-1):sort==='Acceleration'?(b.stats?.['Acceleration rating / 10']??-1)-(a.stats?.['Acceleration rating / 10']??-1):page.robberyCatalogue?(a.robbery_order??999)-(b.robbery_order??999):page.weaponProgress==='standard'?a.weapon_progress_order-b.weapon_progress_order:page.flamingoCatalogue?a.flamingo_slot-b.flamingo_slot:a.order-b.order);
 const chips=[['group','Category',group],['status','Source',status],['region','Region',region],...(tracking?[['completion','Progress',completion]]:[]),...(gear?[['tier','Tier',tier],['purpose','Purpose',purpose==='Overall'?'All':purpose]]:[])].filter(([, ,value])=>value!=='All');
 const resetFilters=()=>{resetWindow();setParams(previous=>{const next=new URLSearchParams(previous);for(const key of ['group','status','region','tier','purpose','completion'])next.delete(key);return next;},{replace:true});};
 const filterFields=prefix=><div className="catalogue-filter-fields">
   {(groups.length>2||group!=='All')&&<SiteSelectField label="Category" testId={prefix+'-group'} value={group} onValueChange={v=>update('group',v)} options={groups}/>}
   <SiteSelectField label="Source" testId={prefix+'-status'} value={status} onValueChange={v=>update('status',v)} options={['All',{value:'official',label:'Official sources'},{value:'community',label:'Community sources'},{value:'editorial',label:'Companion guides'},'Saved']}/>
   {(regions.length>2||region!=='All')&&<SiteSelectField label="Region / county" testId={prefix+'-region'} value={region} onValueChange={v=>update('region',v)} options={regions.map(r=>({value:r,label:r==='All'?r:r.replace(/-/g,' ')}))}/>}
   {gear&&<><SiteSelectField label="Tier" value={tier} options={['All',...TIERS]} onValueChange={v=>update('tier',v)}/><SiteSelectField label="Purpose" value={purpose} options={purposes(page.kind)} onValueChange={v=>update('purpose',v)}/></>}
   <button type="button" className="reset-filters" data-testid={prefix+'-reset'} disabled={!chips.length} onClick={resetFilters}>Reset filters</button>
 </div>;
 const compare=buildCatalogueCompare(gear?page.kind:null,gear?base.filter(e=>!e.spoiler||st.spoilers):[],params,setParams);
 const checkable=!page.atmCatalogue&&(page.robberyCatalogue||page.vehicleScans||page.minigameCatalogue||page.racingCatalogue||profile.format==='checklist'||['trofeus','gangues','side-missions','challenges','collectibles','wildlife','secrets'].some(c=>page.categories?.includes(c))||page.layout==='checklist');
 const newsLead=page.path==='/news'&&!q.trim()&&sort==='Newest'&&!chips.length&&!shown[0]?.spoiler&&shown[0]?.image&&/^\d{4}-\d{2}-\d{2}/.test(shown[0]?.date)?shown[0]:null;
 const shownWindow=shown.slice(newsLead?1:0,visibleLimit);
 const sectionRows=clothingGuide&&group==='All'&&sort==='Featured'?clothingGuide.clothing_coverage.map(({kind})=>({label:kind,rows:shownWindow.filter(e=>e.clothing_branch===kind),mode:'list'})):
 fitnessGuide&&group==='All'&&sort==='Featured'?fitnessGuide.fitness_coverage.map(({kind})=>({label:kind,rows:shownWindow.filter(e=>e.fitness_venue===kind),mode:'list'})):
 accessoryGuide&&group==='All'&&sort==='Featured'?accessoryGuide.accessory_coverage.map(({kind})=>({label:kind,rows:shownWindow.filter(e=>e.accessory_shop===kind),mode:'list'})):
 foodDrinkGuide&&group==='All'&&sort==='Featured'?foodDrinkGuide.food_drink_coverage.map(({kind})=>({label:kind,rows:shownWindow.filter(e=>e.food_drink_kind===kind),mode:'list'})):
 appearanceGuide&&group==='All'&&sort==='Featured'?appearanceGuide.appearance_coverage.map(({kind})=>({label:kind,rows:shownWindow.filter(e=>e.appearance_venue===kind),mode:'list'})):
 crossingGuide&&group==='All'&&sort==='Featured'?crossingGuide.crossing_coverage.map(({kind})=>({label:kind,rows:shownWindow.filter(e=>e.crossing_kind===kind),mode:'list'})):
 waterfrontGuide&&group==='All'&&sort==='Featured'?waterfrontGuide.waterfront_coverage.map(({kind})=>({label:kind,rows:shownWindow.filter(e=>e.waterfront_kind===kind),mode:'list'})):
 aviationGuide&&group==='All'&&sort==='Featured'?aviationGuide.aviation_coverage.map(({kind})=>({label:kind,rows:shownWindow.filter(e=>e.aviation_kind===kind),mode:'list'})):
 parkingGuide&&group==='All'&&sort==='Featured'?parkingGuide.parking_rental_totals.map(({kind})=>({label:kind,rows:shownWindow.filter(e=>e.parking_rental_kind===kind),mode:'list'})):
 evGuide&&region==='All'&&sort==='Featured'?evGuide.ev_charging_counties.map(({county})=>({label:county,rows:shownWindow.filter(e=>e.source_county===county),mode:'list'})):
 page.vehicleServiceCatalogue&&group==='All'&&sort==='Featured'?(vehicleServiceGuide?.vehicle_service_coverage||[]).map(({kind})=>({label:kind,rows:shownWindow.filter(e=>e.vehicle_service_kind===kind),mode:'list'})):
 page.transportCatalogue&&group==='All'&&sort==='Featured'?(transportGuide?.transport_coverage||[]).map(({kind})=>({label:kind,rows:shownWindow.filter(e=>e.transport_kind===kind),mode:'list'})):
 page.diningCatalogue&&group==='All'&&sort==='Featured'?(diningGuide?.dining_coverage||[]).map(({kind})=>({label:kind,rows:shownWindow.filter(e=>e.dining_kind===kind),mode:'list'})):
missionIndex?[...new Set(shownWindow.map(missionChapter))].sort().map(label=>({label,rows:shownWindow.filter(e=>missionChapter(e)===label),mode:'list'})):
 regionalOverview?[{label:'Regions',rows:shownWindow.filter(e=>e.category==='mapa'),mode:'grid'},{label:'Districts & map points',rows:shownWindow.filter(e=>e.category!=='mapa'),mode:'list'}]:
 countyDirectory?[{label:'Districts',rows:shownWindow.filter(e=>e.category==='districts'),mode:'grid'},{label:'Map points',rows:shownWindow.filter(e=>e.category!=='districts'),mode:'list'}]:
 activityOverview?[{label:'Activity guides',rows:shownWindow.filter(activityHasGuide),mode:'grid'},{label:'Places and activities',rows:shownWindow.filter(e=>!activityHasGuide(e)),mode:'list'}]:
 (group==='All'&&sort==='Featured'?featuredSections(page.path,shownWindow,view):null)||[{label:null,rows:shownWindow,mode:view}];
 const renderEntries=({label,rows,mode})=>{
  if(page.path==='/missions/all'&&rows.length){
   const permanent=all.filter(e=>missionChapter(e)===label);
   return <div key={label} className="article-mission-group">
    {[['Story mission',label],['Story task',label+' · Story tasks'],['Side mission',label+' · Side missions']].map(([kind,title])=>{
     const shown=rows.filter(e=>e.mission_kind===kind);
     const name=kind==='Story mission'&&(st.spoilers||label==='Chapter 1')?(permanent.find(e=>e.mission_kind===kind)?.subtitle||title):title;
     return shown.length?<MissionRows key={kind} label={name} rows={shown} totalRows={permanent.filter(e=>e.mission_kind===kind)}/>:null;
    })}
   </div>;
  }
  const list=mode==='list';
  const inner=<div className={`entry-collection sss-grid sss-cols-${regionalOverview&&!list?3:profile.columns||3} ${list?'list-view':''} ${characterCatalogue&&!list?'character-grid':''}`} data-view={mode}>
   {rows.map(e=><EntryCard e={e} key={e.slug} list={list} groupLabel={label} surface={recordSurface(page.path,e,mode)}
    checkable={checkable&&(!page.robberyCatalogue||!!e.robbery_set)&&!page.meditationCatalogue&&(!page.minigameCatalogue||miniGoals.some(([k])=>k===e.minigame_kind))&&(!page.racingCatalogue||e.racing_kind!=='Venue and access')&&(!page.stuntCatalogue||e.stunt_counted)&&(e.category!=='gangues'||Number.isInteger(e.gang_standard_operations))}
    checkKey={page.weaponProgress==='standard'?standardIssueKey(e):page.vehicleScans?vehicleScanKey(e):page.studyGuide?wildlifeStudyKey(e):undefined}
    checkLabels={page.robberyCatalogue?['Mark venue complete','Venue complete']:page.weaponProgress==='standard'?['Mark discovered','Discovered']:page.flamingoCatalogue?['Mark found','Found']:page.vehicleScans||page.playlistDiscovery?['Mark scanned','Scanned']:page.styleDiscovery?['Mark discovered','Discovered']:undefined} extraActions={compare.action(e)||(page.robberyCatalogue&&e.robbery_vault?<button type="button" className={`check-pill ${vaultMarked(e,st.checks)?'checked':''}`} data-testid={`vault-check-${e.slug}`} aria-pressed={vaultMarked(e,st.checks)} disabled={!!st.checks[e.slug]} onClick={()=>st.toggleCheck(vaultProgressKey(e))}>{vaultMarked(e,st.checks)?'Vault recorded':'Mark vault only'}</button>:undefined)} compact showAttributes={page.weaponProgress!=='standard'&&!page.robberyCatalogue} rankPurpose={purpose}/>)}
  </div>;
  return !rows.length?null:label?<section key={label} className="catalogue-group"><h2>{label}</h2>{inner}</section>:inner;
 };
 return <div data-filter-placement={toolbarFilters?'toolbar':undefined} data-collection-columns={profile.columns===2?2:undefined} className={`catalogue-v2 generic-catalogue sss-catalogue sss-format-${profile.format} ${page.layout==='editorial'?'editorial-catalogue':''} ${page.kind==='vehicles'?'vehicle-catalogue':''} ${characterCatalogue?'character-catalogue':''}`} data-testid={`category-page-${pathId(page.path)}`}>
  <PageHeading page={page} compact={profile.compact}/>
  <div className="directory-body">
   <CatalogueRoutes path={page.path}/>
   {page.path==='/guides'&&<GuideFirstSteps entries={entries}/>}
   {page.path==='/collectibles'&&<CollectionSetIndex entries={entries}/>}
   {page.path==='/shops'&&<ShopIndex entries={entries} spoilers={st.spoilers}/>} 
   {SIGNAL&&regionalOverview&&!q&&group==='All'&&region==='All'&&status==='All'&&<RegionalJourney rows={base.filter(e=>e.category==='mapa'&&e.published&&!e.retired&&(!e.spoiler||st.spoilers))}/>}
   {['/style/hairstyles','/style/tattoos'].includes(page.path)&&<Link className="text-link-row" to="/collectibles/discovered-styles">See the in-game magazine and watch checklist <ArrowUpRight size={16} aria-hidden="true"/></Link>}
   {page.flamingoCatalogue&&<section className="dossier-factcard" aria-label="Local Flamingo progress" data-testid="flamingo-progress">
    <div className="entry-topline"><span>FLAMINGO FIGURINES</span><strong aria-live="polite">{Math.min(flamingosDone,100)} / 100 for game completion</strong></div>
    <p>{flamingosDone} / {flamingos.length} documented figurines marked. Cards, decorative birds and map references without a confirmed match do not count.</p>
    <dl>{flamingoCounties.map(({label,total,done})=><div key={label}><dt><Link to={'/collectibles/flamingos?group='+encodeURIComponent(label)}>{label}</Link></dt><dd>{done} / {total}</dd></div>)}</dl>
    <p className="muted">Check the local mark after the game recognises a figurine. This list does not read your GTA VI save.</p>
    <Link className="text-link-row" to="/guides/flamingo-collection-roadmap">Flamingo guide and county routes <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {page.styleDiscovery&&<section className="dossier-factcard" aria-label="Local Discovered Styles progress" data-testid="discovered-styles-progress">
    <div className="entry-topline"><span>DISCOVERED STYLES</span><strong aria-live="polite">{Math.min(stylesDone,70)} / 70 for game completion</strong></div>
    <dl>{knownStyles.map(({label,goal,known,done})=><div key={label}><dt>{label}</dt><dd>{done} / {known} documented{known<goal?' · '+goal+' in-game':''}</dd></div>)}</dl>
    <p>{all.length} of 79 entries individually documented. Five watch slots are not verified here; extra pins do not count as extra unlocks.</p>
    {stylesVisible.length<all.length&&<p className="muted">{all.length-stylesVisible.length} entry hidden by your spoiler setting.</p>}
    <Link className="text-link-row" to="/guides/discovered-styles-roadmap">Where to use your unlocks <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {page.playlistDiscovery&&<section className="dossier-factcard" aria-label="Local Unique Playlists progress" data-testid="unique-playlists-progress">
    <div className="entry-topline"><span>UNIQUE PLAYLISTS</span><strong aria-live="polite">{playlistSets.filter(x=>x.total>0&&x.total===x.done).length} / 2 unlocked</strong></div>
    <dl>{playlistSets.map(({label,total,done})=><div key={label}><dt>{label}</dt><dd>{done} / {total} posters</dd></div>)}</dl>
    <p>Mark each confirmed WAiNK scan. Both unlocks count towards 100%; local marks do not sync with the game.</p>
    <Link className="text-link-row" to="/guides/unique-playlists-roadmap">How to play the unlocked music <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {page.path==='/weapons'&&<><Link className="text-link-row" to="/weapons/standard-issue">Standard Issue checklist for 100% <ArrowUpRight size={16} aria-hidden="true"/></Link><Link className="text-link-row" to="/weapons/verified-variants">Browse verified Variants <ArrowUpRight size={16} aria-hidden="true"/></Link></>}
   {page.diningCatalogue&&<Link className="text-link-row" to="/shops/street-food-and-drinks">Browse street food, bars and liquor shops <ArrowUpRight size={16} aria-hidden="true"/></Link>}
   {page.path==='/locations'&&<Link className="text-link-row" to="/locations/transport">Find trains, ferries and bus stops <ArrowUpRight size={16} aria-hidden="true"/></Link>}
   {page.busStopCatalogue&&<Link className="text-link-row" to="/locations/transport">Back to trains and ferries <ArrowUpRight size={16} aria-hidden="true"/></Link>}
   {page.styleStoreCatalogue&&<Link className="text-link-row" to="/style/accessory-shops">Find footwear and electronics branches <ArrowUpRight size={16} aria-hidden="true"/></Link>}
   {page.styleStoreCatalogue&&<Link className="text-link-row" to="/style/clothing-branches">Find individual clothing shops on the map <ArrowUpRight size={16} aria-hidden="true"/></Link>}
   {atmGuide&&<section className="dossier-factcard" aria-label="ATM map coverage" data-testid="atm-coverage">
    <div className="entry-topline"><span>GTA VI STORY MODE</span><strong>{all.length} existing map references</strong></div>
    <dl>{atmGuide.atm_counties.map(({county,count})=><div key={county}><dt><Link to={'?region='+encodeURIComponent(county)}>{county}</Link></dt><dd>{count} {count===1?'pin':'pins'}</dd></div>)}</dl>
    <p>These are Hub map markers, not the game's deposit counter. Bank venues and their objectives are separate.</p>
    <Link className="text-link-row" to={atmGuide.path}>Using the BuckMe finder and deposit limits <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {clothingGuide&&<section className="dossier-factcard" aria-label="Clothing branch coverage" data-testid="clothing-coverage">
    <div className="entry-topline"><span>GTA VI STORY MODE</span><strong>67 listings · {all.length} matched map pins</strong></div>
    <dl>{clothingGuide.clothing_coverage.map(({kind,total,mapped})=><div key={kind}><dt><Link to={'?group='+encodeURIComponent(kind)}>{kind}</Link></dt><dd>{mapped} of {total} mapped</dd></div>)}</dl>
    <p>Stock 305 requires the Ultimate Edition. Seven listings have no matched pin; footwear shops are separate.</p>
    <Link className="text-link-row" to={clothingGuide.path}>Clothing map and edition guide <ArrowUpRight size={16} aria-hidden="true"/></Link>
    <Link className="text-link-row" to="/style/stores">Browse clothing brands and chains <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {fitnessGuide&&<section className="dossier-factcard" aria-label="Gym map coverage" data-testid="gym-coverage">
    <div className="entry-topline"><span>GTA VI STORY MODE</span><strong>9 named gyms · {all.length} matched map pins</strong></div>
    <dl>{fitnessGuide.fitness_coverage.map(({kind,mapped})=><div key={kind}><dt><Link to={'?group='+encodeURIComponent(kind)}>{kind}</Link></dt><dd>{mapped} {mapped===1?'venue':'venues'}</dd></div>)}</dl>
    <p>Muscle Sands is free. Eight other gyms have a reported one-time membership. The guide keeps Jason’s home gym and the tracked challenges separate.</p>
    <Link className="text-link-row" to={fitnessGuide.path}>See training and membership notes <ArrowUpRight size={16} aria-hidden="true"/></Link>
    <Link className="text-link-row" to="/guides/challenges-fitness-guide">Track the ten fitness challenges <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {accessoryGuide&&<section className="dossier-factcard" aria-label="Accessory shop coverage" data-testid="accessory-coverage">
    <div className="entry-topline"><span>GTA VI STORY MODE</span><strong>32 named branches · {all.length} matched map pins</strong></div>
    <dl>{accessoryGuide.accessory_coverage.map(({kind,total,mapped})=><div key={kind}><dt><Link to={'?group='+encodeURIComponent(kind)}>{kind}</Link></dt><dd>{mapped} of {total} mapped</dd></div>)}</dl>
    <p>These are separate in-game map layers. Three shoe shops have named references, but no exact Hub pins.</p>
    <Link className="text-link-row" to={accessoryGuide.path}>Using the footwear and electronics filters <ArrowUpRight size={16} aria-hidden="true"/></Link>
    <Link className="text-link-row" to="/style/stores">Browse clothing chains <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {appearanceGuide&&<section className="dossier-factcard" aria-label="Appearance shop coverage" data-testid="appearance-coverage">
    <div className="entry-topline"><span>GTA VI STORY MODE</span><strong>29 shops · {all.length} matched map pins</strong></div>
    <dl>{appearanceGuide.appearance_coverage.map(({kind,total,mapped})=><div key={kind}><dt>{kind}</dt><dd>{mapped} of {total} mapped</dd></div>)}</dl>
    <p>Sara’s Unisex Salon and Electric Fang Tattoo are Ultimate Edition venues. Unmatched listings below have no guessed coordinates.</p>
    <Link className="text-link-row" to={appearanceGuide.path}>How to find and use these shops <ArrowUpRight size={16} aria-hidden="true"/></Link>
    <Link className="text-link-row" to="/collectibles/discovered-styles">Track magazine styles <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {crossingGuide&&<section className="dossier-factcard" aria-label="Bridge and tunnel map coverage" data-testid="crossing-coverage">
    <div className="entry-topline"><span>GTA VI STORY MODE</span><strong>{all.length} existing Hub crossing pins</strong></div>
    <dl>{crossingGuide.crossing_coverage.map(({kind,mapped})=><div key={kind}><dt>{kind}</dt><dd>{mapped} mapped</dd></div>)}</dl>
    <p>A bridge or tunnel can have more than one map pin. This list is separate from the flight challenge.</p>
    <Link className="text-link-row" to={crossingGuide.path}>What each crossing type covers <ArrowUpRight size={16} aria-hidden="true"/></Link>
    <Link className="text-link-row" to="/collectibles/stunts?group=Under%20the%20bridge">Track Under the Bridge flights <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {waterfrontGuide&&<section className="dossier-factcard" aria-label="Waterfront map coverage" data-testid="waterfront-coverage">
    <div className="entry-topline"><span>GTA VI STORY MODE</span><strong>{all.length} existing Hub waterfront pins</strong></div>
    <dl>{waterfrontGuide.waterfront_coverage.map(({kind,mapped})=><div key={kind}><dt>{kind}</dt><dd>{mapped} mapped</dd></div>)}</dl>
    <p>These are community-mapped landmarks. A pin does not guarantee a boat spawn, rental or storage.</p>
    <Link className="text-link-row" to={waterfrontGuide.path}>What each waterfront map layer covers <ArrowUpRight size={16} aria-hidden="true"/></Link>
    <Link className="text-link-row" to="/locations/transport?group=Ferry%20terminals">Find ferry routes and fares <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {aviationGuide&&<section className="dossier-factcard" aria-label="Aviation map coverage" data-testid="aviation-coverage">
    <div className="entry-topline"><span>GTA VI STORY MODE</span><strong>{all.length} existing Hub aviation pins</strong></div>
    <dl>{aviationGuide.aviation_coverage.map(({kind,mapped})=><div key={kind}><dt>{kind}</dt><dd>{mapped} mapped</dd></div>)}</dl>
    <p>These are map pins, not unique airport complexes or guaranteed aircraft spawns.</p>
    <Link className="text-link-row" to={aviationGuide.path}>What each aviation map layer covers <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {parkingGuide&&<section className="dossier-factcard" aria-label="Parking and rental coverage" data-testid="parking-rental-coverage">
    <div className="entry-topline"><span>GTA VI STORY MODE</span><strong>{all.length} existing Hub map pins</strong></div>
    <dl>{parkingGuide.parking_rental_totals.map(({kind,mapped,reported})=><div key={kind}><dt>{kind}</dt><dd>{mapped} {reported?`of ${reported} matched`:'mapped'}</dd></div>)}</dl>
    <p>Parking and rental markers do not imply you can buy, register or store a vehicle there. The {unmatchedStores.length} source-only rental references link to the original maps.</p>
    <Link className="text-link-row" to={parkingGuide.path}>Parking vs renting vs owning a garage <ArrowUpRight size={16} aria-hidden="true"/></Link>
    <Link className="text-link-row" to="/properties">Browse property garages instead <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {evGuide&&<section className="dossier-factcard" aria-label="Electric charger coverage" data-testid="ev-charger-coverage">
    <div className="entry-topline"><span>GTA VI STORY MODE</span><strong>{all.length} existing Hub charger pins</strong></div>
    <dl>{evGuide.ev_charging_counties.map(({county,pins})=><div key={county}><dt>{county}</dt><dd>{pins} pins</dd></div>)}</dl>
    <p>These are community-mapped pins, not an official completion count. The reference map reports {evGuide.ev_reference_count} pins; the extra references are not matched to new Hub coordinates.</p>
    <Link className="text-link-row" to={evGuide.path}>How charging works in GTA VI <ArrowUpRight size={16} aria-hidden="true"/></Link>
    <Link className="text-link-row" to="/shops/vehicle-services?group=Gas%20stations">Looking for regular fuel stations? <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {vehicleServiceGuide&&<section className="dossier-factcard" aria-label="Vehicle service coverage" data-testid="vehicle-service-coverage">
    <div className="entry-topline"><span>GTA VI STORY MODE</span><strong>{all.length+unmatchedStores.length} in-game service locations</strong></div>
    <dl>{vehicleServiceGuide.vehicle_service_coverage.map(({kind,total,mapped})=><div key={kind}><dt>{kind}</dt><dd>{total} listed · {mapped} matched pins</dd></div>)}</dl>
    <p>Two workshops are exclusive to the Ultimate Edition. Named branches without a confirmed Hub pin are listed separately.</p>
    <Link className="text-link-row" to={vehicleServiceGuide.path}>Compare services and find their game map filters <ArrowUpRight size={16} aria-hidden="true"/></Link>
    <Link className="text-link-row" to="/shops/ev-chargers">Browse electric vehicle chargers separately <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {transportGuide&&<section className="dossier-factcard" aria-label="Transport reference coverage" data-testid="transport-coverage">
    <div className="entry-topline"><span>PUBLIC TRANSPORT</span><strong>{all.length+unmatchedStores.length} in-game references</strong></div>
    <dl>{transportGuide.transport_coverage.map(({kind,total,mapped})=><div key={kind}><dt>{kind}</dt><dd>{total} listed · {mapped} matched pins</dd></div>)}</dl>
    <p>Rail pins are separated from line-only references. Both ferry terminals are linked without new coordinates.</p>
    <Link className="text-link-row" to={transportGuide.path}>Fares, travel options and game map filters <ArrowUpRight size={16} aria-hidden="true"/></Link>
    <Link className="text-link-row" to="/locations/transport/bus-stops">Browse existing bus stop markers <ArrowUpRight size={16} aria-hidden="true"/></Link>
    <Link className="text-link-row" to="/locations/transport/parking-rentals">Browse parking and rentals <ArrowUpRight size={16} aria-hidden="true"/></Link>
    <Link className="text-link-row" to="/locations/transport/aviation">Find airfields and helipads <ArrowUpRight size={16} aria-hidden="true"/></Link>
    <Link className="text-link-row" to="/locations/transport/waterfront">Find marinas, piers and boat ramps <ArrowUpRight size={16} aria-hidden="true"/></Link>
    <Link className="text-link-row" to="/locations/transport/bridges-tunnels">Find bridges and tunnels <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {foodDrinkGuide&&<section className="dossier-factcard" aria-label="Food and drink map coverage" data-testid="food-drink-coverage">
    <div className="entry-topline"><span>GTA VI STORY MODE</span><strong>{all.length} existing Hub map references</strong></div>
    <dl>{foodDrinkGuide.food_drink_coverage.map(({kind,mapped,game_total})=><div key={kind}><dt><Link to={'?group='+encodeURIComponent(kind)}>{kind}</Link></dt><dd>{mapped} Hub pins · {game_total} in-game counter</dd></div>)}</dl>
    <p>These are different counts. A Hub marker can point to an extra venue or a separate facility on the same property.</p>
    <Link className="text-link-row" to={foodDrinkGuide.path}>Using the three in-game map filters <ArrowUpRight size={16} aria-hidden="true"/></Link>
    <Link className="text-link-row" to="/shops/dining">Find fast food, cafés and takeout <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {diningGuide&&<section className="dossier-factcard" aria-label="Dining directory coverage" data-testid="dining-coverage">
    <div className="entry-topline"><span>FOOD &amp; DRINK</span><strong>{all.length+unmatchedStores.length} named dining references</strong></div>
    <dl>{diningGuide.dining_coverage.map(({kind,named,game_total,mapped})=><div key={kind}><dt>{kind}</dt><dd>{game_total===null?`${named} outside the counter`:`${named} of ${game_total} named`} · {mapped} matched pins</dd></div>)}</dl>
    <p>Fast food and blue-icon cafés have separate in-game counters. The 15 white-icon cafés are extras; one counted café is not named in the current reference.</p>
    <Link className="text-link-row" to={diningGuide.path}>Food effects and in-game map filters <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {supplyGuide&&<section className="dossier-factcard" aria-label="Convenience store coverage" data-testid="convenience-coverage">
    <div className="entry-topline"><span>FOOD &amp; DRINK</span><strong>{all.length+unmatchedStores.length} in-game store references</strong></div>
    <p>{all.length} matched to existing map pins. The other {unmatchedStores.length} are named in the game reference but have no confirmed Hub pin.</p>
    <Link className="text-link-row" to={supplyGuide.path}>What you can buy and how to find stores <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {page.robberyCatalogue&&<section className="dossier-factcard" aria-label="Local Story Mode venue progress" data-testid="story-venue-progress">
    <div className="entry-topline"><span>GTA VI STORY MODE</span><strong>64 venue entries</strong></div>
    <dl>{venueGroups.map(({label,goal,total,done})=><div key={label}><dt>{label}</dt><dd aria-live="polite">{done} / {total} · goal {goal}</dd></div>)}<div><dt>Vault objectives</dt><dd aria-live="polite">{vaultDone} / 8</dd></div></dl>
    <p className="muted">Confirm an objective in GTA VI before marking it. A completed large-bank venue includes its vault. A vault mark alone does not complete the entire venue.</p>
    <Link className="text-link-row" to="/guides/story-venue-completion-roadmap">How these objectives are counted <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {page.weaponProgress==='standard'&&<section className="dossier-factcard" aria-label="Local Standard Issue progress" data-testid="weapon-standard-progress">
    <div className="entry-topline"><span>STANDARD ISSUE</span><strong aria-live="polite">{Math.min(standardDone,50)} / 50 for game completion</strong></div>
    <p>{standardDone} / {standardRows.length} Standard Issue discoveries marked. Variants, favourites and collection marks are separate.</p>
    <dl>{standardGroups.map(({label,total,done})=><div key={label}><dt>{label}</dt><dd>{done} / {total}</dd></div>)}</dl>
    <Link className="text-link-row" to="/guides/standard-issue-roadmap">Standard Issue game milestone <ArrowUpRight size={16} aria-hidden="true"/></Link>
    <Link className="text-link-row" to="/weapons/verified-variants">Browse verified Variants separately <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {page.weaponProgress==='variant'&&<p className="catalogue-attribution" data-testid="weapon-variant-scope">{all.length} verified named Variant matches. They do not contribute to Standard Issue progress.</p>}
   {page.vehicleScans&&<section className="dossier-factcard" aria-label="Local base vehicle progress" data-testid="vehicle-scan-progress">
    <div className="entry-topline"><span>BASE-MODEL SCANS</span><strong aria-live="polite">{Math.min(baseScanned,200)} / 200 for game completion</strong></div>
    <p>{baseScanned} of {baseScans.length} visible base models marked. The Hub has matched {all.length} of 277 Progress slots; Standouts and unresolved identities do not count here.</p>
    {baseScans.length<all.length&&<p className="muted">{all.length-baseScans.length} models are hidden by your spoiler setting.</p>}
    <p className="muted">Mark a vehicle after it appears in GTA VI’s Progress menu. These marks stay on this device and are separate from your vehicle collection.</p>
    <Link className="text-link-row" to="/guides/vehicle-scan-roadmap">How to scan and check your in-game progress <ArrowUpRight size={16} aria-hidden="true"/></Link>
    <Link className="text-link-row" to="/vehicles">Return to all vehicles <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {page.path==='/collectibles/cards'&&<Link className="text-link-row" to="/collectibles/cards/sets">Track the 18 full card sets <ArrowUpRight size={16} aria-hidden="true"/></Link>}
   {page.cardSetsCatalogue&&<section className="dossier-factcard" aria-label="Local card set checklist" data-testid="card-sets-progress">
    <div className="entry-topline"><span>CARD SET CHECKLIST</span><strong aria-live="polite">{completedSets} / {cardSets.length} full sets recorded</strong></div>
    <dl><div><dt>Don’t Touch My Deck</dt><dd>{Math.min(3,completedSets)} / 3</dd></div>
     <div><dt>Card sets for 100%</dt><dd>{Math.min(15,completedSets)} / 15</dd></div>
     <div><dt>Individually matched cards marked</dt><dd>{cardsFound} / {knownCards.length}</dd></div></dl>
    <p className="muted">Check the set in GTA VI before marking it complete manually. The {matchedSets} individually matched sets can also complete automatically, one mark per variant.</p>
    <Link className="text-link-row" to="/guides/card-collection-roadmap">View the collection roadmap <ArrowUpRight size={16} aria-hidden="true"/></Link>
    <Link className="text-link-row" to="/collectibles/cards">Browse individual pickup records <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {page.divingCatalogue&&<section className="dossier-factcard" aria-label="Local diving checklist" data-testid="diving-progress">
    <div className="entry-topline"><span>DIVING CHECKLIST</span><strong>Visits, set clears and finds</strong></div>
    <dl>{diveGroups.map(({kind,total,done})=><div key={kind}><dt>{kind}</dt><dd aria-live="polite">{done} / {total}{kind==='Kenton sets'?' · 5 for 100%':''}</dd></div>)}</dl>
    <p className="muted">Mark a discovery after visiting it, a set after clearing it, and treasure after recovery. Visits and single finds do not clear a set. Progress stays on this device.</p>
    <Link className="text-link-row" to="/guides/diving-roadmap">View the underwater roadmap <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {page.readingCatalogue&&<section className="dossier-factcard" aria-label="Local reading checklist" data-testid="reading-progress">
    <div className="entry-topline"><span>READING CHECKLIST</span><strong aria-live="polite">{Math.min(readingsDone,30)} / 30 for 100% completion</strong></div>
    <dl>{['Magazines, Books & Comics','Book Swaps'].map(group=>{
      const members=readable.filter(e=>e.reading_set===group);
      return <div key={group}><dt>{group}</dt><dd>{members.filter(e=>st.checks[e.slug]).length} / {members.length}</dd></div>;
    })}</dl>
    <p className="muted">Mark one entry per title. Extra copies and style unlocks do not count. Progress stays on this device.</p>
    <Link className="text-link-row" to="/guides/reading-checklist-roadmap">View the reading roadmap <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {page.meditationCatalogue&&<section className="dossier-factcard" aria-label="Local meditation checklist" data-testid="meditation-progress">
    <div className="entry-topline"><span>MEDITATION CHECKLIST</span><strong aria-live="polite">{medDone} / 18 sessions · {Math.min(15,medDone)} / 15 for 100%</strong></div>
    <p className="muted">Mark each protagonist separately. The early tutorial is optional; the recovery lesson is not an extra session. Progress stays on this device.</p>
    <Link className="text-link-row" to="/guides/meditation-roadmap">Find the next spot or recover the introduction <ArrowUpRight size={16} aria-hidden="true"/></Link>
    {meditations.filter(e=>shown.some(record=>record.slug===e.slug)).map(e=><fieldset key={e.slug} className="catalogue-active-filters">
      <legend>{e.title}</legend>
      {e.meditation_slots.map(slot=><button type="button" className="check-pill" aria-pressed={!!st.checks[meditationKey(e,slot)]}
        aria-label={`Mark ${e.title}: ${slot}`} key={slot} onClick={()=>st.toggleCheck(meditationKey(e,slot))}>{slot}{st.checks[meditationKey(e,slot)]?' ✓':''}</button>)}
    </fieldset>)}
   </section>}
   {page.wainkCatalogue&&<section className="dossier-factcard" aria-label="Local WAiNK checklist" data-testid="waink-progress">
    <div className="entry-topline"><span>WAiNK CHECKLIST</span><strong aria-live="polite">{Math.min(scanned.length,100)} / 100 for the trophy and 100% completion</strong></div>
    <dl>{scanSets.map(([kind,total])=><div key={kind}><dt>{kind}</dt><dd>{scanned.filter(e=>e.waink_set===kind).length} / {total}</dd></div>)}</dl>
    <p className="muted">{scans.length} of 108 scans matched in the Hub. {unmatchedTags>0&&`${unmatchedTags} ${unmatchedTags===1?'tag still needs':'tags still need'} location verification. `}Marks stay on this device.</p>
    <Link className="text-link-row" to="/guides/waink-scan-roadmap">How to scan and reach 100 <ArrowUpRight size={16} aria-hidden="true"/></Link>
    <Link className="text-link-row" to="/collectibles/ahol">Separate collection: Ahol Street Art <ArrowUpRight size={16} aria-hidden="true"/></Link>
    <Link className="text-link-row" to="/collectibles/murals">Separate collection: 1010 Murals <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {page.wainkOther&&<section className="dossier-factcard" aria-label="Separate collection" data-testid="waink-separate">
    <h2>{page.wainkOther==='1010'?'Photograph all five murals':'Geographies of Trash'}</h2>
    <p className="muted">{page.wainkOther==='1010'?'First view the early Chapter 3 Snapmatic post. If you miss it, the mural photos may not register.':'The in-game collection has 112 objects. The Hub includes existing map records; some are not individually matched.'} This collection does not count towards the 100 WAiNK scans.</p>
    <Link className="text-link-row" to="/collectibles/waink">Back to the WAiNK checklist <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {factionCatalogue&&<p className="catalogue-attribution" data-testid="gang-operation-progress"><strong>{gangDone} / {gangTotal} standard operations completed</strong> · {gangDiscovered} / {gangTotal} discovered · 33 compounds · 6 fronts · 1 optional Ultimate Edition site (not counted). <span data-testid="gang-partner-progress">Partner clears: {partnerDone} / 25 for Pinhole (reported challenge).</span> Progress is saved on this device.</p>}
   {challengeCatalogue&&inGameChallenges.length>0&&<section className="dossier-factcard" aria-label="Local challenge progress" data-testid="in-game-challenge-progress">
    <div className="entry-topline"><span>IN-GAME CHALLENGES</span><strong aria-live="polite">{challengesDone} / {inGameChallenges.length} marked on this device</strong></div>
    <dl><div><dt>One Last Thing</dt><dd>{Math.min(challengesDone,50)} / 50</dd></div><div><dt>Challenge goal for 100%</dt><dd>{Math.min(challengesDone,70)} / 70</dd></div></dl>
    <p className="muted">Personal checklist. Check Progress → Challenges in GTA VI to confirm awards and completion.</p>
    <Link className="text-link-row" to="/guides/challenge-roadmap">View the challenge roadmap <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {fishingCatalogue&&fishSpecies.length>0&&<section className="dossier-factcard" aria-label="Local fishing checklist" data-testid="fishing-species-progress">
    <div className="entry-topline"><span>FISHING COMPENDIUM</span><strong aria-live="polite">{fishCaught} / {fishSpecies.length} species marked</strong></div>
    <p className="muted">Mark a species after landing it. This checklist is saved on this device and does not read your GTA VI save.</p>
    <Link className="text-link-row" to="/activities/fishing">Fishing activity guide <ArrowUpRight size={16} aria-hidden="true"/></Link>
    <Link className="text-link-row" to="/guides/fishing-tackle-guide">Rods and lures <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {fishingCatalogue&&<Link className="text-link-row" to="/wildlife/study?group=Fish">Track fish studies separately <ArrowUpRight size={16} aria-hidden="true"/></Link>}
   {studySpecies.length>0&&<section className="dossier-factcard" aria-label="Local wildlife checklist" data-testid="wildlife-study-progress">
    <div className="entry-topline"><span>WILDLIFE STUDIES</span><strong aria-live="polite">{studied} / {studySpecies.length} visible studies marked</strong></div>
    {page.studyCatalogue&&<p><strong>{Math.min(studied,100)} / 100 for game completion</strong>. The Hub lists {studySpecies.length + hiddenStudies} of 255 game entries.</p>}
    {hiddenStudies>0&&<p className="muted">{hiddenStudies} entries are hidden by your spoiler setting.</p>}
    <p className="muted">Mark an entry after studying it in GTA VI. Fishing catches and Bret’s requests do not add another study. Progress stays on this device.</p>
    {studyGuide&&<Link className="text-link-row" to={studyGuide.path}>{studyGuide.title} <ArrowUpRight size={16} aria-hidden="true"/></Link>}
   </section>}
   {stunts.length>0&&<section className="dossier-factcard" aria-label="Local stunt checklist" data-testid="stunt-progress">
    <div className="entry-topline"><span>STUNT CHECKLIST</span><strong aria-live="polite">{stuntsDone} / {stunts.length} marked on this device</strong></div>
    <dl><div><dt>Cunning Stunts</dt><dd>{Math.min(250,stuntsDone)} / 250</dd></div><div><dt>Stunt goal for 100%</dt><dd>{Math.min(300,stuntsDone)} / 300</dd></div>
     {stuntGroups.map(({kind,done,total})=><div key={kind}><dt>{kind}</dt><dd>{done} / {total}</dd></div>)}
    </dl>
    <p className="muted">Personal checklist. Parachute pickups don’t increase the stunt total. Confirm completion in GTA VI.</p>
    <Link className="text-link-row" to="/guides/stunt-roadmap">View the stunt roadmap <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {raceGroups.some(row=>row.total>0)&&<section className="dossier-factcard" aria-label="Local racing checklist" data-testid="racing-progress">
    <div className="entry-topline"><span>RACING CHECKLIST</span><strong>Three separate goals</strong></div>
    <dl>{raceGroups.map(({kind,total,done})=><div key={kind}><dt>{kind}</dt><dd aria-live="polite">{done} / {total}</dd></div>)}
     <div><dt>Top Fun trophy venues</dt><dd aria-live="polite">{topFunVenues} / 14</dd></div>
    </dl>
    <p className="muted">Mark a race after winning, a challenge after gold, or a drone trial after it counts in game. The first two drone trials require par; finishing the third is enough. Progress is stored on this device.</p>
    <Link className="text-link-row" to="/guides/racing-roadmap">View the racing roadmap <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {miniGroups.some(row=>row.total>0)&&<section className="dossier-factcard" aria-label="Local minigames checklist" data-testid="minigames-progress">
    <div className="entry-topline"><span>MINIGAMES CHECKLIST</span><strong>Four separate goals</strong></div>
    <dl>{miniGroups.map(({kind,goal,total,done})=><div key={kind}><dt>{kind}</dt><dd aria-live="polite">{done} / {total} · goal {goal}</dd></div>)}</dl>
    <p className="muted">Mark a scored hoop, a defeated opponent, a played mini-golf course or a launched title. Practice tables, full-size golf and extra cabinets do not increase these counters.</p>
    <Link className="text-link-row" to="/guides/minigames-roadmap">View the minigames roadmap <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>}
   {tracking&&<TrackerActions rows={trackerRows} completed={trackerDone} value={completion}
    onChange={v=>update('completion',v)} hasMap={trackerRows.some(e=>!!markerUrl(e))}
    countsLabel={page.meditationCatalogue?'Locations with every listed session marked':'Checklist records saved on this device'}/>}
   {tracking&&page.path!=='/challenges'&&<FacetRail label="Browse by area" rows={base.filter(e=>st.spoilers||!e.spoiler)}
    keyOf={regionValue} active={region} onChange={v=>update('region',v)} options={regions}/>}
   {catalogueRailLabels[page.path]&&<FacetRail label={catalogueRailLabels[page.path]} rows={base.filter(e=>st.spoilers||!e.spoiler||missionIndex)} keyOf={kindOf} active={group} onChange={v=>update('group',v)} options={groups}/>}
   <div className="catalogue-toolbar">
    <label className="field search-field">Search this collection<input data-testid="catalogue-search" value={q} onChange={e=>update('q',e.target.value)} placeholder="Find a name, category or detail…"/></label>
    <SiteSelectField className="catalogue-sort-field" label="Sort by" testId="catalogue-sort" value={sort} onValueChange={v=>update('sort',v)} options={['Featured','A–Z','Z–A','Newest',...(gear?['Score']:[])]}/>
    <div className="catalogue-actions">
     {toolbarFilters?<ReferenceFilters open={filtersOpen} onOpenChange={setFiltersOpen} title="Filters"
      trigger={<button type="button" className="catalogue-filter-trigger" data-testid="catalogue-open-filters"><SlidersHorizontal size={16}/> <span>Filters</span>{chips.length>0&&<b>{chips.length}</b>}</button>} fields={filterFields('catalogue-mobile')} countLabel={`Show ${shown.length+shownUnmatched.length} results`} showId="catalogue-show-results"/>:     <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
      <SheetTrigger asChild><button type="button" className="catalogue-filter-trigger" data-testid="catalogue-open-filters"><SlidersHorizontal size={16}/> <span>Filters</span>{chips.length>0&&<b>{chips.length}</b>}</button></SheetTrigger>
      <SheetContent side="bottom" className="catalogue-filter-sheet" overlayClassName="catalogue-filter-overlay">
       <SheetHeader className="catalogue-sheet-header"><SheetTitle>Filters</SheetTitle><SheetDescription>Refine this collection.</SheetDescription></SheetHeader>
       <div className="catalogue-sheet-scroll">{filterFields('catalogue-mobile')}</div>
       <div className="catalogue-sheet-footer"><SheetClose asChild><button type="button" className="btn btn-peach" data-testid="catalogue-show-results">Show {shown.length+shownUnmatched.length} results</button></SheetClose></div>
      </SheetContent>
     </Sheet>}
    </div>
   </div>
   {page.path==='/locations'&&<Link className="text-link-row" to="/locations/official-map">Find place names on the official map <ArrowUpRight size={16} aria-hidden="true"/></Link>}
   {page.posterIndex&&<Link className="text-link-row" to="/guides/official-leonida-map-parks">Open Rockstar’s printable map in the guide <ArrowUpRight size={16} aria-hidden="true"/></Link>}
   {page.path==='/locations'&&<Link className="text-link-row" to="/locations/parks">Browse parks and sports grounds <ArrowUpRight size={16} aria-hidden="true"/></Link>}
   {page.parksCatalogue&&<Link className="text-link-row" to="/guides/official-leonida-map-parks">Read the official Leonida map <ArrowUpRight size={16} aria-hidden="true"/></Link>}
   {page.path==='/locations'&&<Link className="text-link-row" to="/locations/hotels">Browse hotels & motels <ArrowUpRight size={16} aria-hidden="true"/></Link>}
   {page.lodgingCatalogue&&<Link className="text-link-row" to="/guides/leonida-hotels-and-motels">How to read these lodging pins <ArrowUpRight size={16} aria-hidden="true"/></Link>}
   {!q&&group==='All'&&region==='All'&&status==='All'&&<RouteDirectory path={page.path} entries={entries} spoilers={st.spoilers}/>}
   <div className="catalogue-layout"><aside className="catalogue-filters catalogue-desktop-filters" data-testid="catalogue-filters" aria-label="Catalogue filters"><h2><SlidersHorizontal size={15}/> Filters</h2>{filterFields('catalogue')}</aside>
   <section className="catalogue-results" aria-busy={deferredQuery!==q}><div className="result-heading"><span data-testid="catalogue-count" role="status">{shown.length} of {base.length} {page.parksCatalogue||page.lodgingCatalogue||page.convenienceCatalogue||page.diningCatalogue||page.transportCatalogue||page.vehicleServiceCatalogue||page.evChargingCatalogue||page.parkingRentalCatalogue||page.aviationCatalogue||page.waterfrontCatalogue||page.crossingCatalogue||page.appearanceCatalogue||page.foodDrinkCatalogue||page.accessoryCatalogue||page.fitnessCatalogue||page.clothingCatalogue||page.atmCatalogue?'map matches':'records'}{characterCatalogue&&!st.spoilers&&all.length>base.length?` · ${all.length-base.length} story characters hidden`:''}</span>{compare.button}{gear&&<Link className="hub-rank-link" to={'/tier-lists/'+page.kind}>Tier rankings</Link>}</div>
    {compare.tray}
    {chips.length>0&&<ul className="catalogue-active-filters" aria-label="Active filters">{chips.map(([key,label,value])=><li key={key}><button type="button" className="glass-filter-chip" onClick={()=>update(key,'All')} aria-label={`Remove ${label} filter`}>{label}: {value.replace(/-/g,' ')} <X size={14}/></button></li>)}</ul>}
   {shownUnmatched.length>0&&<details className="dossier-factcard" key={deferredQuery?'searched':'all'} open={deferredQuery?true:undefined} data-testid={clothingGuide?'clothing-reference-only':accessoryGuide?'accessory-reference-only':appearanceGuide?'appearance-reference-only':parkingGuide?'parking-rental-reference-only':vehicleServiceGuide?'vehicle-service-reference-only':transportGuide?'transport-reference-only':diningGuide?'dining-reference-only':'convenience-reference-only'}>
     <summary>{shownUnmatched.length} {shownUnmatched.length===1?'reference':'references'} without a matched pin</summary>
     <ul>{shownUnmatched.map(({name,county,kind,line,reference,note})=><li key={[county,name,kind].join("|")}>{name} · {county}{line&&!name.includes(line)?` · ${line}`:kind&&!line?` · ${kind}`:null}{note&&<> · {note}</>}{reference&&<> · <a href={reference} target="_blank" rel="noreferrer" aria-label={parkingGuide?`Open source map: ${name}`:undefined}>{parkingGuide?'Open source map':'In-game map capture'}</a></>}</li>)}</ul>
     {diningGuide?.dining_coverage.filter(({kind})=>kind!=='Extra cafés').map(({kind,source})=><a key={kind} href={source} target="_blank" rel="noreferrer" className="text-link-row">PowerPyx: {kind} <ArrowUpRight size={14} aria-hidden="true"/></a>)}
     {vehicleServiceGuide?.vehicle_service_coverage.filter(({kind})=>shownUnmatched.some(reference=>reference.kind===kind)).map(({kind,source})=><a key={kind} href={source} target="_blank" rel="noreferrer" className="text-link-row">PowerPyx: {kind} <ArrowUpRight size={14} aria-hidden="true"/></a>)}
     {parkingGuide?.parking_rental_totals.find(({kind})=>kind==='Rentals')?.source&&<a href={parkingGuide.parking_rental_totals.find(({kind})=>kind==='Rentals').source} target="_blank" rel="noreferrer" className="text-link-row">Vehicle rental map reference <ArrowUpRight size={14} aria-hidden="true"/></a>}
     {clothingGuide?.sources?.[0]&&<a href={clothingGuide.sources[0]} target="_blank" rel="noreferrer" className="text-link-row">PowerPyx clothing shop reference <ArrowUpRight size={14} aria-hidden="true"/></a>}
     {accessoryGuide?.accessory_coverage.filter(({kind})=>shownUnmatched.some(r=>r.kind===kind)).map(({kind,source})=><a href={source} key={kind} target="_blank" rel="noreferrer" className="text-link-row">PowerPyx: {kind} <ArrowUpRight size={14} aria-hidden="true"/></a>)}
     {appearanceGuide?.sources?.slice(0,2).filter((source,index)=>shownUnmatched.some(r=>(r.kind==='Tattoo studio')===Boolean(index))).map(source=><a href={source} key={source} target="_blank" rel="noreferrer" className="text-link-row">PowerPyx: {source.includes('tattoo')?'tattoo studios':'hair and beauty locations'} <ArrowUpRight size={14} aria-hidden="true"/></a>)}
     {supplyGuide?.sources?.[0]&&<a href={supplyGuide.sources[0]} target="_blank" rel="noreferrer" className="text-link-row">PowerPyx in-game map reference <ArrowUpRight size={14} aria-hidden="true"/></a>}
    </details>}
    {newsLead&&<NewsLead entry={newsLead}/>}
    {shown.length?sectionRows.map(renderEntries):shownUnmatched.length?null:<div className="empty-directory" data-testid="catalogue-empty"><h2>{base.length?'No records match these filters.':'What the checked sources establish'}</h2><p>{base.length?'Try another term or reset your filters.':'Detailed records are not available in the material checked for this section. We do not replace missing evidence with invented entries. Read the methodology and explore related source-backed pages above.'}</p><button onClick={()=>setParams({})} data-testid="catalogue-empty-reset" className="btn btn-ghost">Reset filters</button>{page.path==='/style/outfits'?<Link to="/style/create" className="btn btn-peach">Create your own outfit</Link>:<Link to="/methodology" data-testid="catalogue-methodology" className="btn btn-peach">Read our source policy</Link>}</div>}
   {shown.length>visibleLimit&&<button type="button" className="btn btn-ghost sss-more" onClick={showMore}>Show more · {Math.min(visibleLimit,shown.length)} / {shown.length}</button>}
   </section></div>{base.some(e=>e.vehicle_source||e.character_source)&&<p className="catalogue-attribution">Data: <a href="https://gtatown.com/" target="_blank" rel="noreferrer">GTA Town</a></p>}<ContentNotice/>
  </div>
 </div>;
}
