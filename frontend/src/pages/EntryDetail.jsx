import { ControlsFinder } from '../components/TrackerActions';
import { RouteFamilyNav } from '../components/RouteFamilies';
import { DossierSectionIndex, DossierReadingLayout, DossierSectionsReturn } from '../signal/DossierSections';
import { Link } from 'react-router-dom';
import { Component, useState } from 'react';
import RadioStory from './RadioStory';
import VehicleDossier from './VehicleDossier';
import WeaponDossier from './WeaponDossier';
import { ArrowUpRight, MapPin, FilePenLine, Check, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../lib/store';
import { entryPath, CAT_LABEL, CAT_ROUTES, formatDate } from '../lib/api';
import { DossierArtwork, dossierArtworkKind } from '../components/DossierArtwork';
import DossierEditorial from '../components/DossierEditorial';
import { ArticleBookmark, ArticleSectionSwitch, ArticleShare, BeginnerMetrics, BeginnerSteps, MissionRows } from '../components/ArticleBrowse';
import { RegionMapBridge } from '../components/RegionEditorial';
import RegionScenes, { hasRegionScenes } from '../components/RegionScenes';
import { OfficialMapViewer } from "../components/OfficialMapViewer";
import CharacterStory from './CharacterStory';
import { CharacterPhoto } from '../components/CharacterMedia';
import { VehicleStats } from '../components/VehicleMedia';
import GuideHeading from '../components/GuideHeading';
import { CatalogueMapAction } from '../components/CatalogueMapAction';
import { SIGNAL } from '../signal/mode';
import CardSetChecklist, { CardSetReturn } from '../components/CardSetChecklist';
import { RangeMedals } from '../components/RangeMedals';
import { Counter, FavButton, Sources, VerifiedTag } from '../components/kit';
import { ContentNotice, EntryCard, SpoilerGate, SafeTitle } from '../components/Directory';
import { markerUrl, recordSurface } from '../lib/catalogueSurfaces.mjs';

function VehicleAcquisition({ places }) {
 return <div className="vehicle-location-list">{places.map((place,i)=><div key={i}>
  <MapPin size={16} aria-hidden="true"/>
  <div><p>{place.description}</p>
   {place.map&&<a href={place.map} target="_blank" rel="noreferrer">View reported map area <ArrowUpRight size={13}/></a>}
   {place.guide&&<Link to={place.guide}>Story Mode cheat guide <ArrowUpRight size={13}/></Link>}
  </div>
 </div>)}</div>;
}

function VehicleDetails({e}) {
 const places=e.vehicle_locations||[];
 const visible=places.filter(place=>!place.spoiler);
 const hidden=places.filter(place=>place.spoiler);
 return <section className="dossier-section" id="dossier-performance" tabIndex={-1} data-testid="vehicle-specifications">
  <h2>Performance</h2><p className="muted">Community-reported in-game ratings, on a 0–10 scale. Missing values are not estimated.</p>
  <VehicleStats e={e}/>
  <h2>Where to find / how to obtain</h2>
  {visible.length>0&&<VehicleAcquisition places={visible}/>}
  {hidden.length>0&&<SpoilerGate label="Acquisition details may contain story spoilers."><VehicleAcquisition places={hidden}/></SpoilerGate>}
  {!places.length&&<p className="muted">No acquisition method or specific location is documented for this vehicle.</p>}
  {e.vehicle_notes?.length>0&&<><h2>Additional information</h2><ul>{e.vehicle_notes.map((n,i)=><li key={i}>{n}</li>)}</ul></>}
  <p className="muted">{e.vehicle_detail_level==='index'?'Catalogue reference only':'Source-attributed record'}</p>
 </section>;
}

function RelationRows({ rows, resolve, icon: Icon }) {
 return rows.map(row => {
  const match=resolve(row);
  return match
   ? <Link className="text-link-row" to={entryPath(match)} key={row.url}>{match.title}<Icon size={16}/></Link>
   : <div className="text-link-row local-record-label" key={row.url}>{row.name}</div>;
 });
}

function CharacterConnections({ entry, characterLink, internalLink }) {
 const { character_relationships: relationships = [], character_locations: locations = [], character_missions: missions = [] } = entry;
 const missionRows=<RelationRows rows={missions} resolve={row=>internalLink(row,['missoes','story-missions','side-missions'])} icon={ArrowUpRight}/>;
 return <section id="dossier-connections" tabIndex={-1} className="dossier-section" aria-label="Character appearances and connections">
  {relationships.length>0&&<><h2>Character connections</h2><RelationRows rows={relationships} resolve={characterLink} icon={ArrowUpRight}/></>}
  {locations.length>0&&<><h2>Where to find</h2><RelationRows rows={locations} resolve={row=>internalLink(row,['mapa','locations'])} icon={MapPin}/></>}
  {missions.length>0&&<><h2>Mission appearances</h2>{entry.spoiler?missionRows:<SpoilerGate label="Mission titles may contain spoilers.">{missionRows}</SpoilerGate>}</>}
 </section>;
}

function GangDetails({ entry, entries }) {
 const st=useStore();
 const loot=entry.gang_loot||[], story=entry.gang_story||[], connections=entry.gang_connections||[];
 const resolve=name=>{
  const normalized=name.replace(/ \(reported\)$/,'').trim().toLowerCase();
  const match=entries.find(x=>x.published&&!x.spoiler&&['vehicles','weapons'].includes(x.kind)&&x.title.trim().toLowerCase()===normalized);
  return match?<Link to={entryPath(match)}>{name}</Link>:name;
 };
 const card=entry.gang_card_reference;
 const [showCard,setShowCard]=useState(false);
 const [cardFailed,setCardFailed]=useState(false);
 const standard=entry.items||[];
 const cleared=standard.filter((_,i)=>st.checks[entry.slug+':'+i]).length;
 const discovered=standard.filter((site,i)=>st.checks[entry.slug+':discovered:'+site]||st.checks[entry.slug+':partner:'+site]||st.checks[entry.slug+':'+i]).length;
 const partner=standard.filter(site=>st.checks[entry.slug+':partner:'+site]).length;
 const statFields=[['goods','Operation goods stolen (GTA$)'],['encounters','Encounters'],['members','Members / criminals killed']];
 const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
 return <>
  {card&&<section className="dossier-section" data-testid="gang-card-reference"><h2>Original in-game emblem & gang card</h2><p>{card.emblem}. The source screenshot includes the original emblem and an example of the in-game statistics, not your personal save.</p><a className="text-link-row" href={card.url} target="_blank" rel="noreferrer">View original screenshot <ArrowUpRight size={16}/></a><button type="button" className="btn btn-ghost" aria-expanded={showCard} onClick={()=>setShowCard(v=>!v)}>{showCard?'Hide game capture':'Preview game capture'}</button>{showCard&&!cardFailed&&<figure><img src={card.url} alt={entry.title+' original in-game Progress menu and emblem'} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={()=>setCardFailed(true)} style={{width:'100%',height:'auto',borderRadius:8}}/></figure>}{showCard&&cardFailed&&<p className="muted">External screenshot unavailable. Use the source link above.</p>}<p className="muted">{card.credit} · <a href={card.source} target="_blank" rel="noreferrer">Source article</a></p></section>}
  {Number.isInteger(entry.gang_standard_operations)&&<section className="dossier-section" data-testid="gang-local-stats"><h2>Personal gang statistics</h2><p>{discovered} / {standard.length} discovered · {cleared} / {standard.length} cleared · {partner} with partner</p><p className="muted">Enter the remaining counters manually from Progress → Gangs. This companion does not connect to your console.</p><div className="vehicle-location-list">{statFields.map(([key,label])=><label key={key} className="field">{label}<input type="number" min="0" step="1" value={st.counts[entry.slug+':stat:'+key]||0} onChange={event=>{const n=Number(event.target.value);if(Number.isFinite(n))st.setCount(entry.slug+':stat:'+key,Math.max(0,Math.floor(n)));}}/></label>)}</div></section>}
  {entry.gang_reference_map&&<p><a className="text-link-row" href={entry.gang_reference_map} target="_blank" rel="noreferrer">Open the reported compound on GTA Town <MapPin size={16}/></a></p>}
  {loot.length>0&&<section className="dossier-section" data-testid="gang-loot">
   <h2>Operation intelligence</h2>
   <p className="muted">Community map markers are approximate. Estimated takes include reported valuables and are not guaranteed cash or net profit. Reported safe codes can differ: check the clue in your game.</p>
   <div className="vehicle-location-list">{loot.map(([site,weapon,vehicle,watch,bonus])=>{
    const intel=entry.gang_operation_intel?.[site]||{};
    const partnerKey=entry.slug+':partner:'+site;
    const discoveryKey=entry.slug+':discovered:'+site;
    return <div key={site}>
     <MapPin size={16} aria-hidden="true"/><div><h3>{site}{bonus?' · Ultimate Edition only':''}</h3>
      {intel.type&&<p>{intel.type} · {intel.edition}</p>}
      {intel.description&&<p>{intel.description}</p>}
      {entry.gang_operation_details?.[site]&&<><p>Area: {entry.gang_operation_details[site][0]}</p><p>Reported in-game safe / door: {entry.gang_operation_details[site][1]}</p></>}
      <p>Security: {intel.security||'Not documented'}</p>
      <p>Estimated take: {Number.isFinite(intel.take_min)&&Number.isFinite(intel.take_max)?money(intel.take_min)+' – '+money(intel.take_max)+' GTA$':'Not documented'}</p>
      {intel.alternate_take&&<p className="muted">Alternate reported take: {money(intel.alternate_take[0])} – {money(intel.alternate_take[1])} GTA$ (<a href="https://allthings.how/gta-6-gangs-list/" target="_blank" rel="noreferrer">map-card report</a>).</p>}
      {intel.contact&&<p>Reported tip: {intel.contact[0]} · {intel.contact[1]}</p>}
      {intel.source_coordinates&&<p>Community coordinates: X {intel.source_coordinates[0]} · Y {intel.source_coordinates[1]}</p>}
      {weapon&&<p>Weapon: {resolve(weapon)}</p>}{vehicle&&<p>Standout vehicle: {resolve(vehicle)}</p>}{watch&&<p>Watch: {watch}</p>}
      {!weapon&&!vehicle&&!watch&&<p className="muted">Specific valuables not documented here.</p>}
      {intel.map_url&&<a href={intel.map_url} target="_blank" rel="noreferrer">Open location on community map <ArrowUpRight size={14}/></a>}
      {!bonus&&<div><button type="button" className={'check-pill '+(st.checks[discoveryKey]?'checked':'')} aria-pressed={!!st.checks[discoveryKey]} onClick={()=>st.toggleCheck(discoveryKey)}>{st.checks[discoveryKey]?'Discovery recorded':'Mark discovered'}</button> <button type="button" className={'check-pill '+(st.checks[partnerKey]?'checked':'')} aria-pressed={!!st.checks[partnerKey]} onClick={()=>st.toggleCheck(partnerKey)}>{st.checks[partnerKey]?'Partner clear recorded':'Record clear with partner'}</button></div>}
     </div></div>;
   })}</div>
   {entry.gang_emblem_status&&<p className="muted">{entry.gang_emblem_status}</p>}
  </section>}
  {entry.gang_unavailable_operations?.length>0&&<section className="dossier-section"><h2>Unavailable / research-only operations</h2>{entry.gang_unavailable_operations.map(x=><div key={x.name}><h3>{x.name}</h3><p>{x.status} Excluded from the standard and bonus counters.</p><a href={x.source} target="_blank" rel="noreferrer">Source evidence <ArrowUpRight size={14}/></a></div>)}</section>}
  {(story.length>0||connections.length>0)&&<section className="dossier-section" data-testid="gang-story"><h2>Story, members & connections</h2>
   <SpoilerGate label="Faction relationships and mission details may contain story spoilers.">
    <div className="vehicle-location-list">{story.map(([label,value])=><div key={label}><div><h3>{label}</h3><p>{value}</p></div></div>)}</div>
    {connections.length>0&&<><h3>Linked faction and character dossiers</h3>{connections.map(x=>{const target=entries.find(e=>e.path===x.path);return <Link className="text-link-row" key={x.label+':'+x.path} to={x.path}>{target?.category==='personagens'&&target.character_photo&&<span style={{width:44,height:44,flexShrink:0,overflow:'hidden',borderRadius:6}}><CharacterPhoto e={target}/></span>}<span>{x.label} · {x.title}</span><ArrowUpRight size={16}/></Link>;})}</>}
   </SpoilerGate>
  </section>}
 </>;
}

function Dossier({ e, entries }) {
 const st=useStore();
 const visible=x=>x.published&&!x.retired&&(!x.spoiler||st.spoilers);
 const peers=entries.filter(x=>visible(x)&&x.category===e.category&&x.kind===e.kind);
 const relatedScore=x=>Number(!!e.source_county&&x.source_county===e.source_county)*3+Number(!!e.source_area&&x.source_area===e.source_area)*5+Number(!!e.sub_group&&x.sub_group===e.sub_group)*4+Number(!!e.region&&x.region===e.region);
 const related=peers.filter(x=>x.slug!==e.slug).sort((a,b)=>relatedScore(b)-relatedScore(a)).slice(0,3);
 const peerIndex=peers.findIndex(x=>x.slug===e.slug);
 const brand=e.manufacturer&&entries.find(x=>x.category==='brands'&&x.title.toLowerCase()===e.manufacturer.toLowerCase()&&(!x.spoiler||st.spoilers));
 const brandVehicles=e.category==='brands'?entries.filter(x=>x.manufacturer?.toLowerCase()===e.title.toLowerCase()&&(!x.spoiler||st.spoilers)):[];
 const characterLink=r=>entries.find(x=>x.character_source===r.url&&(!x.spoiler||st.spoilers));
 const internalLink=(r,categories)=>entries.find(x=>categories.includes(x.category)&&(!x.spoiler||st.spoilers)&&x.title.trim().toLowerCase()===r.name.trim().toLowerCase());
 const character=e.category==='personagens';
 const styleStore=e.category==='style-stores'||e.category==='brands'&&e.facts?.some(([key])=>key==='Named Hub map pins');
 const exactSources=new Set(styleStore?e.sources||[]:[]);
 const branches=styleStore?entries.filter(x=>visible(x)&&x.category==='locations'&&x.source_map?.url&&exactSources.has(x.source_map.url)&&markerUrl(x)):[];
 const connections=character&&[e.character_relationships,e.character_locations,e.character_missions].some(rows=>rows?.length);
 const dataSource=e.gtatown_source||e.vehicle_source||e.character_source;
 const isGtaTown=url=>{try{return ['gtatown.com','www.gtatown.com'].includes(new URL(url).hostname)}catch{return false}};
 const otherSources=(e.sources||[]).filter(s=>character ? !isGtaTown(s) : !dataSource||!isGtaTown(s));
 const characterFacts=character&&!st.spoilers&&!e.spoiler ? (e.facts||[]).filter(([label])=>!['first mission','last mission','relationships'].includes(label.toLowerCase())) : e.facts;
 const region=entries.find(x=>x.category==='mapa'&&x.slug===e.region);
 const chapters=entries.filter(x=>x.category==='missoes');
 const previous=e.category==='missoes'?chapters.find(x=>x.chapter===e.chapter-1):null, next=e.category==='missoes'?chapters.find(x=>x.chapter===e.chapter+1):null;
 const resolveReferences=keys=>keys?.length ? keys.map(slug=>entries.find(record=>record.slug===slug&&record.published&&!record.retired)).filter(record=>record&&(!record.spoiler||st.spoilers)) : [];
 const flamingoReferences=resolveReferences(e.flamingo_refs);
 const styleMusicReferences=resolveReferences(e.style_music_refs);
 const wildlifeReferences=resolveReferences(e.wildlife_references);
 const stuntReferences=resolveReferences(e.stunt_references);
 const racingReferences=resolveReferences(e.racing_references);
 const minigameReferences=resolveReferences(e.minigame_references);
 const wainkReferences=resolveReferences(e.waink_links);
 const explorationReferences=resolveReferences(e.exploration_refs);
 const divingReferences=resolveReferences(e.diving_refs);
 const cardReferences=resolveReferences(e.card_refs);
 const televisionReferences=resolveReferences(e.television_refs);
 const setupReferences=resolveReferences(e.setup_refs);
 const cardMembers=resolveReferences(e.card_members);
 const cardDeck=e.card_set_slug&&cardReferences.find(record=>record.slug===e.card_set_slug);
 const references=resolveReferences(e.challenge_references);
 const fishingReferences=resolveReferences(e.fishing_references);
 const editorial=['noticias','guias','patches','fixes','reviews','sales','answers'].includes(e.category);
 const exactSourceMap=SIGNAL&&e.source_map ? markerUrl(e) : null;
 const regionScenes=SIGNAL&&hasRegionScenes(e);
 const dispatch=SIGNAL&&['noticias','community-news','industry-news','guide-updates','rumours'].includes(e.category);
 const beginner=SIGNAL&&e.slug==='beginners-guide'&&e.items?.length>0;
 const articleBrowse=dispatch||beginner;
 const sectionCount=articleBrowse?entries.filter(x=>visible(x)&&(beginner?x.category==='guias':x.category===e.category)).length:0;
 const openingSummary=articleBrowse&&!e.editorial_article;
 const chapterRows=SIGNAL&&e.category==='missoes'?entries.filter(x=>x.published&&!x.retired&&x.category==='story-missions'&&x.chapter===e.chapter).sort((a,b)=>a.order-b.order):null;
 const composition=dispatch?'news-feature':beginner?'beginner-feature':SIGNAL&&['locations','districts','mapa','propriedades','wildlife','gangues'].includes(e.category)?
  dossierArtworkKind(e)==='subject'?'place-feature':dossierArtworkKind(e)==='map'?'map-record':'compact-record':undefined;
 const copy=async()=>{try{await navigator.clipboard.writeText(window.location.href);toast.success('Link copied');}catch{toast.error('Copy the link from your address bar.');}};
 return <article className={`dossier sss-dossier ${editorial?'editorial-dossier':''}`} data-signal-editorial={dispatch?'dispatch':undefined} data-testid={`entry-page-${e.slug}`}>
  <GuideHeading catalogueReturn composition={composition} crumbs={[{label:'Home',to:'/'},{label:CAT_LABEL[e.category]||e.category,to:character?'/characters':CAT_ROUTES[e.category]||'/sitemap'}]}
    title={e.title} description={e.subtitle} meta={<>{dispatch&&e.date&&/^\d{4}-\d{2}-\d{2}/.test(e.date)&&<time dateTime={e.date.slice(0,10)}>{formatDate(e.date.slice(0,10))}</time>}<VerifiedTag v={e.verified}/></>}
    media={composition==='compact-record'?null:<DossierArtwork entry={e} allowContext={!composition||dispatch||beginner} sizes={dispatch?"(max-width: 700px) 100vw, 1050px":composition==='place-feature'?'(max-width: 700px) 100vw, 88vw':undefined}/>}>
   {beginner&&<BeginnerMetrics entry={e} topics={(e.editorial_article?.sections?.length||0)+1}/>}
   {dispatch&&<div className="article-actions"><ArticleBookmark slug={e.slug}/><ArticleShare copy={copy}/></div>}
   {SIGNAL&&e.category==='mapa'&&<RegionMapBridge entry={e}/>}
   {exactSourceMap&&<CatalogueMapAction entry={e} href={exactSourceMap} placement="dossier"/>}
   {cardDeck&&<CardSetReturn card={e} deck={cardDeck}/>}
  </GuideHeading>
  {SIGNAL&&e.category==='wildlife'&&<RouteFamilyNav path="/wildlife"/>}
  <div className="dossier-content">
   {articleBrowse&&<div className="article-intro-tools">
    {beginner&&<p className="dossier-summary">{e.editorial_article?.lede||e.summary}</p>}
    <ArticleSectionSwitch news={dispatch} total={sectionCount} links={beginner?[['/guides','All guides'],['/missions','Missions'],['/progress','Progress']]:[['/news','All news'],['/patches','Updates'],['/fixes','Known fixes'],['/news/community','Community news']]}/>
    {dispatch&&openingSummary&&<p className="dossier-summary" data-testid="entry-summary">{e.summary}</p>}
    {beginner&&<BeginnerSteps entry={e}/>}
   </div>}
   <DossierReadingLayout>
   <DossierSectionIndex className={`sss-dossier-nav dossier-section-index${dispatch?' article-numbered-index':''}`} label={dispatch?'In this article':undefined} id="dossier-sections" tabIndex={-1} aria-label="Dossier sections">
    <a href="#dossier-overview">{character?'Biography':'Overview'}</a>
    {connections&&<a href="#dossier-connections">Connections</a>}
    {e.range_medals&&<a href="#range-medals">Gold medals</a>}
    {cardMembers.length>0&&<a href="#dossier-card-members">Cards in this set</a>}
    {(e.completion_links?.length>0||e.completion_goal)&&<a href="#dossier-game-progress">100% progress</a>}
    {e.official_fix_notes?.length>0&&<a href="#dossier-release-notes">Release notes</a>}
    {e.items?.length>0&&<a href="#dossier-objectives">{e.category==='guias'?'Steps':'Objectives'}</a>}
    {brandVehicles.length>0&&<a href="#dossier-brand-models">Models</a>}
    {e.kind==='vehicles'&&e.vehicle_source&&<a href="#dossier-performance">Performance &amp; acquisition</a>}
    {branches.length>0&&<a href="#dossier-branches">Store locations</a>}
    {!!e.source_map&&<a href="#dossier-location">Map location</a>}
    {e.setup_sections?.length>0&&<a href="#dossier-console-setup">{e.setup_label||"Console setup"}</a>}
    {televisionReferences.length>0&&<a href="#dossier-television">Television</a>}
    {regionScenes&&<a href="#dossier-region-scenes">Regional photos</a>}
    <a href="#dossier-facts">Details</a>
    {related.length>0&&<a href="#dossier-related">Related</a>}<a href="#dossier-sources">Sources</a>
   </DossierSectionIndex><div className="dossier-columns" id="dossier-overview" tabIndex={-1}><div className="dossier-main">
    {e.retired&&<ContentNotice text="This earlier record has been withdrawn from public listings because its claims were not verified. Your bookmark is preserved; it is not a published game fact."/>}
    {character&&<h2>Biography</h2>}
    {e.editorial_article?<DossierEditorial article={e.editorial_article} hideLede={beginner}
     recording={e.racing_kind==='Gold challenges'?otherSources.find(url=>/^https:\/\/www\.youtube\.com\/watch\?v=_xsnOm-zf2M&t=\d+s$/.test(url)):null}/>:(!openingSummary||beginner)&&<p className="dossier-summary" data-testid="entry-summary">{e.summary}</p>}
    {e.official_fix_notes?.length>0&&<section className="dossier-section" id="dossier-release-notes" data-testid="official-fix-notes" tabIndex={-1}>
     <h2>Release notes</h2>
     <p>Summarised from Rockstar's official notes. An entry may cover more than one symptom.</p>
     {e.official_fix_spoilers?.length>0&&!st.spoilers&&<p>{e.official_fix_spoilers.length} story-sensitive notes are hidden. The site’s spoiler setting controls their visibility.</p>}
     <ul className="list-disc space-y-3 pl-5">{e.official_fix_notes.map((note,i)=>(st.spoilers||!e.official_fix_spoilers?.includes(i))&&<li key={note}>{note}</li>)}</ul>
     {e.slug==='rockstar-2026-11-30-headline'&&<Link className="text-link-row" to="/fixes/rockstar-2026-12-08-general">Read the December 8 notes <ArrowUpRight size={16} aria-hidden="true"/></Link>}
     <a className="text-link-row" href={e.sources[0]} target="_blank" rel="noreferrer">Rockstar Support: original notes <ArrowUpRight size={16} aria-hidden="true"/></a>
    </section>}
    {regionScenes&&<RegionScenes key={e.slug} entry={e} entries={entries}/>}
    {connections&&<CharacterConnections entry={e} characterLink={characterLink} internalLink={internalLink}/>}
    {e.radio_release_path&&<Link className="text-link-row" to={e.radio_release_path}>Read the Vice City Dreamin’ announcement <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {e.radio_release_station&&resolveReferences([e.radio_release_station]).map(station=><div key={station.slug} className="dossier-section">
     <h2>Listen to the in-game station</h2>
     <Link className="text-link-row" to={entryPath(station)}>CircoLoco Records Radio and its credited tracks <ArrowUpRight size={16} aria-hidden="true"/></Link>
     <Link className="text-link-row" to={entryPath(station)+'?song=Addicted&artist=Larry+Latenight#dossier-tracklist'}>Find the Addicted credit <ArrowUpRight size={16} aria-hidden="true"/></Link>
    </div>)}
    {branches.length>0&&<section className="dossier-section" id="dossier-branches" tabIndex={-1} data-testid="dossier-store-branches">
     <h2>Store locations</h2><p>{branches.length} named {branches.length===1?'branch':'branches'} with a source map pin.</p>
     {branches.map(branch=><a className="text-link-row" href={markerUrl(branch)} key={branch.slug} target="_blank" rel="noreferrer">
      {[branch.source_area,branch.source_county].filter(Boolean).join(' · ')||branch.title}<MapPin size={16} aria-hidden="true"/>
     </a>)}
    </section>}
    {e.source_map&&<section className="dossier-section" id="dossier-location" tabIndex={-1} data-testid="source-map-record"><h2>Reported map location</h2><p>{[e.source_area,e.source_county].filter(Boolean).join(' · ')}</p><p className="muted">Source map coordinates: {e.source_map.x}, {e.source_map.y}. These are native GTA Town map units, not GPS or Hub atlas percentages.</p><a className="text-link-row" href={markerUrl(e)||e.source_map.url} target="_blank" rel="noreferrer">Open source location <MapPin size={16}/></a>{e.related_equipment_path&&(!e.related_equipment_spoiler||st.spoilers)&&<Link className="text-link-row" to={e.related_equipment_path}>View equipment dossier <ArrowUpRight size={16}/></Link>}</section>}
    {(e.study_tab==='Fish'||e.study_tab==='Hunting')&&<section className="dossier-section" data-testid="animal-study-flag">
     <h2>Study this species</h2><p className="muted">The study log is separate from catches and Bret’s targets.</p>
     <button type="button" className="check-pill" aria-pressed={!!st.checks['study:'+e.slug]} onClick={()=>st.toggleCheck('study:'+e.slug)}>{st.checks['study:'+e.slug]?'Study marked':'Mark study'}</button>
    </section>}
    {e.setup_sections?.length>0&&<section className="dossier-section" id="dossier-console-setup" tabIndex={-1} data-testid="console-setup">
     <h2>{e.setup_label||"Console setup"}</h2>
     {e.slug==='controls'?<ControlsFinder sections={e.setup_sections}/>:e.setup_sections.map(([heading,paragraph])=><div key={heading} className="setup-guide-chapter"><h3>{heading}</h3><p>{paragraph}</p></div>)}
     {setupReferences.length>0&&<div aria-label="Related setup guides" data-testid="setup-cross-references">
      {setupReferences.map(record=><Link className="text-link-row" key={record.slug} to={entryPath(record)}>{record.title}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}
     </div>}
    </section>}
    {televisionReferences.length>0&&<section className="dossier-section" data-testid="television-references" id="dossier-television" tabIndex={-1}>
     <h2>{e.television_refs.length===1?"On Leonida’s screens":"Explore the connections"}</h2>
     {televisionReferences.map(record=><Link className="text-link-row" key={record.slug} to={entryPath(record)}>{record.title}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}
    </section>}
    {cardMembers.length>0&&<CardSetChecklist deck={e} cards={cardMembers} checks={st.checks} toggleCheck={st.toggleCheck}/>}
    {Array.isArray(e.card_refs)&&<section className="dossier-section" data-testid="card-cross-references">
     <h2>Card collection</h2>
     <Link className="text-link-row" to="/collectibles/cards/sets">Open the set checklist<ArrowUpRight size={16} aria-hidden="true"/></Link>
     {cardReferences.map(record=><Link className="text-link-row" key={record.slug} to={entryPath(record)}>{record.title}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}
    </section>}
    {Array.isArray(e.diving_refs)&&<section className="dossier-section" data-testid="diving-cross-references">
     <h2>Diving links</h2>
     <Link className="text-link-row" to="/collectibles/diving">Open the diving checklist<ArrowUpRight size={16} aria-hidden="true"/></Link>
     {divingReferences.map(record=><Link className="text-link-row" key={record.slug} to={entryPath(record)}>{record.title}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}
    </section>}
    {e.exploration_guide&&<section className="dossier-section" data-testid="exploration-cross-references">
     <h2>Exploration links</h2>
     <Link className="text-link-row" to={e.exploration_guide==='meditation-roadmap'?'/collectibles/meditation':'/collectibles/reading'}>Open the checklist<ArrowUpRight size={16} aria-hidden="true"/></Link>
     {explorationReferences.map(record=><Link className="text-link-row" key={record.slug} to={entryPath(record)}>{record.title}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}
    </section>}
    {Array.isArray(e.waink_links)&&<section className="dossier-section" data-testid="waink-cross-references">
     <h2>WAiNK links</h2>
     <Link className="text-link-row" to="/collectibles/waink">Open the WAiNK checklist<ArrowUpRight size={16} aria-hidden="true"/></Link>
     {wainkReferences.map(record=><Link className="text-link-row" key={record.slug} to={entryPath(record)}>{record.title}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}
    </section>}
    {(minigameReferences.length>0||e.minigame_links)&&<section className="dossier-section" data-testid="minigame-cross-references">
     <h2>Minigame links</h2>
     {e.minigame_links&&<Link className="text-link-row" to="/activities/minigames">Open the minigames checklist<ArrowUpRight size={16} aria-hidden="true"/></Link>}
     {minigameReferences.map(record=><Link className="text-link-row" key={record.slug} to={entryPath(record)}>{record.title}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}
    </section>}
    {(racingReferences.length>0||e.racing_links)&&<section className="dossier-section" data-testid="racing-cross-references">
     <h2>Racing links</h2>
     {e.racing_links&&<Link className="text-link-row" to="/activities/racing">Open the racing checklist<ArrowUpRight size={16} aria-hidden="true"/></Link>}
     {racingReferences.map(record=><Link className="text-link-row" key={record.slug} to={entryPath(record)}>{record.title}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}
    </section>}
    {(stuntReferences.length>0||e.stunt_links)&&<section className="dossier-section" data-testid="stunt-cross-references">
     <h2>Stunt links</h2>
     {e.stunt_links&&<Link className="text-link-row" to="/collectibles/stunts">Open the stunt checklist<ArrowUpRight size={16} aria-hidden="true"/></Link>}
     {stuntReferences.map(record=><Link className="text-link-row" key={record.slug} to={entryPath(record)}>{record.title}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}
    </section>}
    {(e.convenience_store||e.convenience_reference_only)&&<Link className="text-link-row" to="/shops/convenience">Browse convenience stores by county <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {e.safehouse_vehicle_refs&&resolveReferences(e.safehouse_vehicle_refs).map(ref=><Link className="text-link-row" key={ref.slug} to={entryPath(ref)}>{ref.title} <ArrowUpRight size={16} aria-hidden="true"/></Link>)}
    {e.parks_directory&&<Link className="text-link-row" to="/locations/official-map">Find places in the official map grid <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {e.parks_directory&&<OfficialMapViewer/>}
    {e.parks_directory&&<Link className="text-link-row" to="/locations/parks">Open parks and sports grounds <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {resolveReferences(e.parks_refs).map(ref=><Link className="text-link-row" key={ref.slug} to={entryPath(ref)}>{ref.title} <ArrowUpRight size={16} aria-hidden="true"/></Link>)}
    {e.lodging_directory&&<Link className="text-link-row" to="/locations/hotels">Open the hotel and motel map index <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {resolveReferences(e.lodging_refs).map(ref=><Link className="text-link-row" key={ref.slug} to={entryPath(ref)}>{ref.title} <ArrowUpRight size={16} aria-hidden="true"/></Link>)}
    {e.parking_rental_peer&&resolveReferences([e.parking_rental_peer]).map(peer=><Link className="text-link-row" key={peer.slug} to={entryPath(peer)}>{peer.ev_charger?'Charger by this car park':'Car park by this charger'} <ArrowUpRight size={16} aria-hidden="true"/></Link>)}
    {e.fitness_parent_path&&<Link className="text-link-row" to={e.fitness_parent_path}>See the named Muscle Sands venue <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {(e.fitness_venue||e.fitness_coverage||e.fitness_crosslink||e.fitness_challenge_kind)&&<Link className="text-link-row" to="/activities/fitness">Browse gyms and memberships <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {e.accessory_chain_path&&<Link className="text-link-row" to={e.accessory_chain_path}>See the retailer and other branches <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {(e.clothing_branch||e.clothing_coverage||e.clothing_chain_crosslink)&&<Link className="text-link-row" to="/style/clothing-branches">Find individual clothing shops <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {(e.accessory_shop||e.accessory_coverage||e.accessory_chain_catalogue)&&<Link className="text-link-row" to="/style/accessory-shops">Browse footwear and electronics shops <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {(e.appearance_venue||e.appearance_coverage)&&<Link className="text-link-row" to="/style/appearance-shops">Browse salons and tattoo studios <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {(e.crossing_kind||e.crossing_coverage)&&<Link className="text-link-row" to="/locations/transport/bridges-tunnels">Browse bridges and tunnels <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {(e.waterfront_kind||e.waterfront_coverage)&&<Link className="text-link-row" to="/locations/transport/waterfront">Browse marinas, piers and boat ramps <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {(e.aviation_kind||e.aviation_coverage)&&<Link className="text-link-row" to="/locations/transport/aviation">Browse airfields and helipads <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {(e.parking_rental_kind||e.parking_rental_totals)&&<Link className="text-link-row" to="/locations/transport/parking-rentals">Browse parking and rentals <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {(e.ev_charger||e.ev_charging_counties)&&<Link className="text-link-row" to="/shops/ev-chargers">Browse electric chargers by county <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {(e.vehicle_service_kind||e.vehicle_service_coverage)&&<Link className="text-link-row" to="/shops/vehicle-services">Browse vehicle services by county <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {e.food_drink_parent&&<Link className="text-link-row" to={e.food_drink_parent.path}>See {e.food_drink_parent.label} <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {(e.food_drink_kind||e.food_drink_coverage)&&<Link className="text-link-row" to="/shops/street-food-and-drinks">Browse street food, bars and drinks <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {(e.dining_kind||e.dining_coverage)&&<Link className="text-link-row" to="/shops/dining">Browse fast food, cafés and takeout <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {e.music_scene_refs?.length>0&&<section className="dossier-section" data-testid="music-scene-references">
     <h2>Places and people</h2>
     {resolveReferences(e.music_scene_refs).map(ref=><Link className="text-link-row" key={ref.slug} to={entryPath(ref)}>{ref.title}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}
    </section>}
    {e.aviation_refs?.length>0&&<section className="dossier-section" data-testid="aviation-cross-references">
     <h2>{e.aviation_coverage?'Airfields and airport references':'Related aviation guide'}</h2>
     {resolveReferences(e.aviation_refs).map(ref=><Link className="text-link-row" key={ref.slug} to={entryPath(ref)}>{ref.title}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}
    </section>}
    {(e.transport_kind||e.transport_guide||e.transport_coverage)&&<Link className="text-link-row" to="/locations/transport">Browse the train and ferry directory <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {e.transport_peer&&resolveReferences([e.transport_peer]).map(peer=><Link className="text-link-row" key={peer.slug} to={entryPath(peer)}>Other terminal: {peer.transport_label} <ArrowUpRight size={16} aria-hidden="true"/></Link>)}
    {e.story_venue_link&&<Link className="text-link-row" to={e.story_venue_link}>Open the fictional Story Mode venue checklist <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {(e.atm_marker||e.atm_counties)&&<Link className="text-link-row" to="/shops/atms">Find ATM map references by county <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {e.range_medals&&<RangeMedals sections={e.range_medals} resolveReferences={resolveReferences}/>}
    {e.range_crosslink&&<Link className="text-link-row" to="/activities/shooting-range#range-medals">See the 42 Story Mode gold medals <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {e.weapon_progress_link&&<Link className="text-link-row" to={e.weapon_progress_link}>Open the weapon discovery catalogue <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {(e.completion_links?.length>0||e.completion_goal)&&<section className="dossier-section" data-testid="game-completion-reference" id="dossier-game-progress" tabIndex={-1}>
     <h2>On the 100% checklist</h2>
     <Link className="text-link-row" to="/progress/100-percent">Open all 35 game milestones <ArrowUpRight size={16} aria-hidden="true"/></Link>
     {e.completion_goal&&<Link className="text-link-row" to={e.completion_goal.route}>Open the related Hub page <ArrowUpRight size={16} aria-hidden="true"/></Link>}
     {!e.completion_goal&&e.completion_links.length<4&&e.completion_links.map(id=>resolveReferences(['completion-goal-'+id]).map(goal=><Link className="text-link-row" key={goal.slug} to={entryPath(goal)}>{goal.title}<ArrowUpRight size={16} aria-hidden="true"/></Link>))}
    </section>}
    {e.flamingo_group&&e.category==='guias'&&<Link className="text-link-row" to={'/collectibles/flamingos'+(e.flamingo_group==='All'?'':'?group='+encodeURIComponent(e.flamingo_group))}>Open the figurine checklist <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {flamingoReferences.length>0&&<section className="dossier-section" data-testid="flamingo-cross-references">
     <h2>Flamingo collection</h2>
     {flamingoReferences.map(record=><Link className="text-link-row" key={record.slug} to={entryPath(record)}>{record.title}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}
    </section>}
    {e.style_music_link&&<Link className="text-link-row" to={e.style_music_link==='styles'?'/collectibles/discovered-styles':'/collectibles/playlists'}>Open the checklist <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {styleMusicReferences.length>0&&<section className="dossier-section" data-testid="style-music-cross-references">
     <h2>Unlocks & progress</h2>
     {styleMusicReferences.map(record=><Link className="text-link-row" key={record.slug} to={entryPath(record)}>{record.title}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}
    </section>}
    {e.vehicle_scan_link&&<Link className="text-link-row" to="/vehicles/scans">Open the base-model scan checklist <ArrowUpRight size={16} aria-hidden="true"/></Link>}
    {wildlifeReferences.length>0&&<section className="dossier-section" data-testid="wildlife-cross-references">
     <h2>Wildlife links</h2>
     {wildlifeReferences.map(record=><Link className="text-link-row" key={record.slug} to={entryPath(record)}>{record.title}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}
    </section>}
    {references.length>0&&<section className="dossier-section" data-testid="challenge-cross-references">
     <h2>Challenge links</h2>
     {references.map(record=><Link className="text-link-row" key={record.slug} to={entryPath(record)}>{record.title}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}
    </section>}
    {(fishingReferences.length>0||e.fishing_index_link)&&<section className="dossier-section" data-testid="fishing-cross-references">
     <h2>Fishing links</h2>
     {e.fishing_index_link&&<Link className="text-link-row" to="/wildlife/fishing">See all fishing species <ArrowUpRight size={16} aria-hidden="true"/></Link>}
     {fishingReferences.map(record=><Link className="text-link-row" key={record.slug} to={entryPath(record)}>{record.title}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}
    </section>}
    {e.category==='gangues'&&<GangDetails entry={e} entries={entries}/>}
    {e.checked_at&&<p className="source-date" data-testid="source-checked-date">Sources reviewed {formatDate(e.checked_at)} · {e.verified==='official'?'Primary-source reference':e.verified==='editorial'?'Original companion guidance':'Attributed community report'}</p>}
    {e.code&&<section className="dossier-section"><h2>Source-reported input</h2><div className="cheat-sequence" data-testid="cheat-sequence">{e.code.map((key,i)=><kbd key={i}>{({U:'↑',D:'↓',L:'←',R:'→'})[key]}</kbd>)}</div><p className="muted">Read the source and platform instructions. These codes have not been independently tested by this companion.</p></section>}
    {!beginner&&e.items?.length>0&&<section className="dossier-section" id="dossier-objectives" tabIndex={-1}><h2>{e.category==='guias'?'Step by step':'Notes & objectives'}</h2><ol className="objective-list">{e.items.map((item,i)=><li key={i}><span>{String(i+1).padStart(2,'0')}</span><p>{item}</p><button data-testid={`objective-check-${i}`} aria-pressed={!!st.checks[`${e.slug}:${i}`]} aria-label={`Mark objective ${i+1} complete`} onClick={()=>st.toggleCheck(`${e.slug}:${i}`)} className={`check-pill ${st.checks[`${e.slug}:${i}`]?'checked':''}`}><Check size={17}/></button></li>)}</ol></section>}
    {chapterRows?.length>0&&<section className="dossier-section" data-testid="chapter-mission-list"><MissionRows key={e.slug} label="Mission checklist" rows={chapterRows}/></section>}
    {e.category==='mapa'&&<section className="dossier-section"><h2>Explore this region</h2>{!SIGNAL&&<Link className="btn btn-lime" to={`/map?region=${e.slug}`} data-testid="region-map-link">Open the illustrated map <MapPin size={16}/></Link>}<div className="linked-records">{entries.filter(x=>x.region===e.slug&&x.slug!==e.slug&&x.category!=='missoes'&&(!x.spoiler||st.spoilers)).slice(0,8).map(x=><Link to={entryPath(x)} key={x.slug} data-testid={`location-record-${x.slug}`}>{x.title}<ArrowUpRight size={15}/></Link>)}</div></section>}
    {e.kind==='vehicles'&&e.vehicle_source&&<VehicleDetails e={e}/>}
    {brandVehicles.length>0&&<section className="dossier-section" id="dossier-brand-models" tabIndex={-1}><h2>Vehicles by this manufacturer</h2>{brandVehicles.map(x=><Link className="text-link-row" key={x.slug} to={entryPath(x)}>{x.title}<ArrowUpRight size={16}/></Link>)}</section>}<div id="dossier-sources" tabIndex={-1} className="sss-dossier-sources">{dataSource&&<p className="catalogue-attribution" data-testid="record-attribution">Data: {character ? <span>GTA Town</span> : <a href={dataSource} target="_blank" rel="noreferrer">GTA Town</a>}{e.vehicle_photo||e.character_photo?' · Game images © respective owners':''}{e.character_photo_candidates?.length>0&&<span> · Image references: {[...new Map(e.character_photo_candidates.map(p=>[p.source,p])).values()].map((p,i)=><span key={p.source}>{i>0?' / ':''}{p.source.startsWith('https://gtatown.com/')?'Rockstar Games':<a href={p.source} target="_blank" rel="noreferrer">{p.credit}</a>}</span>)}</span>}{e.vehicle_photo?.reference_type==='licensed'&&e.vehicle_photo.license?` · ${e.vehicle_photo.credit} (${e.vehicle_photo.license})`:''}</p>}
    {otherSources.length>0?<Sources list={otherSources}/>:!dataSource&&<p className="source-date" data-testid="editorial-attribution">Original Leonida Companion guidance about the tools on this website. Not an official game guide.</p>}</div>
    {(e.range_medals||cardMembers.length>0)&&<a href="#dossier-sections" className="text-link-row dossier-index-return">Back to page sections</a>}
    <div className="chapter-pagination">{previous&&<Link data-testid="previous-chapter" to={entryPath(previous)}>← Chapter {previous.chapter}</Link>}{next&&<Link data-testid="next-chapter" to={entryPath(next)}>Chapter {next.chapter} →</Link>}</div>
   </div><aside className="dossier-aside" id="dossier-facts" tabIndex={-1}><div className="dossier-factcard"><div className="entry-topline"><span>THE DOSSIER</span>{!articleBrowse&&<FavButton slug={e.slug}/>}</div><dl>{[['Category',CAT_LABEL[e.category]||e.category],...(characterFacts||[])].map(([k,v],i)=><div key={i}><dt>{k}</dt><dd data-testid={`detail-fact-${i}`}>{v}</dd></div>)}</dl>{e.total>0&&<Counter slug={e.slug} total={e.total} required={e.required}/>}{!e.total&&<button className={`btn ${st.checks[e.slug]?'btn-lime':'btn-ghost'} w-full mt-5`} data-testid="detail-complete" aria-pressed={!!st.checks[e.slug]} onClick={()=>st.toggleCheck(e.slug)}><Check size={16}/>{e.card_set_total?(st.checks[e.slug]?'Full set confirmed':'Confirm full set in game'):(st.checks[e.slug]?'Marked complete':'Mark complete')}</button>}</div>
    {brand&&<Link className="aside-action" to={entryPath(brand)}>{brand.title}<ArrowUpRight size={16}/></Link>}{region&&<Link className="aside-action" to={`/locations/${region.slug}`} data-testid="detail-region"><MapPin size={16}/>{region.title}</Link>}
    {e.kind&&<Link className="aside-action" to={`/garage/compare?kind=${e.kind}&ids=${encodeURIComponent(e.slug)}`} data-testid="detail-compare">Compare this {e.kind==='vehicles'?'vehicle':'weapon'}<ArrowUpRight size={16}/></Link>}
    <Link className="aside-action" to={`/notes?entry=${encodeURIComponent(e.slug)}`} data-testid="detail-note"><FilePenLine size={16}/>Write a linked note</Link><button onClick={copy} className="aside-action" data-testid="detail-copy-link"><Copy size={16}/>Copy page link</button><Link to={`/corrections?page=${encodeURIComponent(entryPath(e))}`} className="small-link" data-testid="detail-correction">Suggest a correction</Link>
   </aside></div>
   </DossierReadingLayout>
   {related.length>0&&<section className="related-dossiers" id="dossier-related" tabIndex={-1}><div className="section-heading"><h2>Keep exploring.</h2><span>{related.length} related records</span></div><div className="entry-collection">{related.map(x=><EntryCard key={x.slug} e={x} compact surface={recordSurface('',x,'grid')}/>)}</div></section>}{e.category!=='missoes'&&!regionScenes&&peerIndex>=0&&<nav className="chapter-pagination" aria-label="Adjacent records">{peerIndex>0&&<Link to={entryPath(peers[peerIndex-1])}>← Previous</Link>}{peerIndex<peers.length-1&&<Link to={entryPath(peers[peerIndex+1])}>Next →</Link>}</nav>}
  </div>
  <DossierSectionsReturn/>
 </article>;
}
// Keep the catalogue navigable even if a specialised dossier encounters unexpected data.
class DossierBoundary extends Component {
 constructor(props){super(props);this.state={failed:false};}
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(error){console.error('Dossier rendering failed',error);}
 render(){
  if(!this.state.failed)return this.props.children;
  const e=this.props.entry;
  const to=e.kind==='vehicles'?'/vehicles':e.kind==='weapons'?'/weapons':CAT_ROUTES[e.category]||'/sitemap';
  return <article className="directory-body" data-testid="dossier-fallback" style={{minHeight:'60vh',paddingTop:32}}>
   <Link to={to} className="btn btn-ghost">Back to catalogue</Link>
   <h1 data-testid="page-title" style={{fontSize:'clamp(28px,6vw,48px)',margin:'20px 0'}}>{e.title||'Catalogue record'}</h1>
   <p role="alert">The extended layout could not load. Basic information is available below.</p>
   <p style={{margin:'12px 0'}}>{typeof e.summary==='string'?e.summary:''}</p>
   <dl>{(Array.isArray(e.facts)?e.facts:[]).filter(row=>Array.isArray(row)&&row.length>=2).map(([k,v],i)=><div key={i} style={{padding:'6px 0'}}><dt>{String(k)}</dt><dd>{String(v??'Not documented')}</dd></div>)}</dl>
   <button className="btn btn-pink" onClick={()=>this.setState({failed:false})}>Retry layout</button>
  </article>;
 }
}
export default function EntryDetail({ entry, entries }) {
 const detail=entry.kind==='vehicles'&&!entry.retired?<VehicleDossier key={entry.slug} e={entry} entries={entries}/>:entry.kind==='weapons'&&!entry.retired?<WeaponDossier key={entry.slug} e={entry} entries={entries}/>:entry.category==='radio'&&entry.radio_source&&!entry.retired?<RadioStory key={entry.slug} entry={entry} entries={entries}/>:<Dossier e={entry} entries={entries}/>;
 const article=entry.category==='personagens'&&!entry.retired?<CharacterStory key={entry.slug} entry={entry} entries={entries}/>:detail;
 const protectedDetail=<DossierBoundary key={entry.slug} entry={entry}>{article}</DossierBoundary>;
 return entry.spoiler?<div className="directory-body"><SpoilerGate pageHeading>{protectedDetail}</SpoilerGate></div>:protectedDetail;
}
