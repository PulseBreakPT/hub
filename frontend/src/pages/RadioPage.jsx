import { FacetRail } from '../components/FacetRail';
import { SIGNAL } from '../signal/mode';
import { SignalMusicLead } from '../signal/Signal';
import { useRouteViewState } from '../hooks/useFrontendPolicy';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Radio, Music2, Mic2, ArrowUpRight, Search, X } from 'lucide-react';
import { PageHeading } from '../components/Directory';
import { FavButton } from '../components/kit';
import { SiteSelectField } from '../components/SiteSelect';
import { radioExactTrack, radioMatch, radioTrackTarget, radioWords } from '../lib/radioSearch.mjs';
import { entryPath } from '../lib/api';
import { officialSubject } from '../lib/officialSubject.mjs';
import { PAGE_BY_PATH } from '../lib/site';
import { claimResultFocus, dossierNavigationState } from '../lib/dossierReturn.mjs';
import { StationMetadata, fullTrackDestination, stationTone, useCreditExpansion } from './MusicCreditsEnhancements';
import './radio.css';

const GROUPS=['Stations','Unlockable playlists','Talk radio','Podcasts','More music'];
const FILTERS=['All','Hip-hop & R&B','Pop','Rock & metal','Latin & Caribbean','Dance','Jazz & blues','Country','World','Classical','Talk','Soundtrack'];
const SPOTIFY='https://spotify.link/grandtheftauto';
const CREDITS='https://www.rockstargames.com/VI/credits';
const OFFICIAL_MUSIC='https://www.rockstargames.com/VI/music';
const trimmed=value=>(value||'').slice(0,200);
const GENRES=FILTERS.map(value=>({value,label:value==='All'?'All genres':value}));
function Credits({entry}){return <a className="radio-credit" href={entry.radio_source} target="_blank" rel="noopener">Data: GTA Town <ArrowUpRight size={12}/></a>;}
function StationMark({entry,icon}) {
 const [failed,setFailed]=useState(false);
 const subject=officialSubject(entry,'112px');
 return subject&&!failed?<a href={subject.source} target="_blank" rel="noreferrer" className="radio-publisher-mark" data-logo-backplate={subject.logoBackplate} aria-label={entry.radio_commercial_release?`Rockstar release announcement for ${entry.title}`:`Rockstar station page for ${entry.title}`} title={entry.radio_commercial_release?"Release artwork: Rockstar Games":"Station mark: Rockstar Games"}>
  <img {...subject.props} alt={subject.alt} loading="lazy" decoding="async" onError={()=>setFailed(true)}/>
 </a>:<span className="radio-mark">{icon}</span>;
}
function entryReleaseLabel(e){return e.radio_commercial_release&&<small>{e.radio_commercial_release.label}</small>;}
// Use the same history and keyboard return contract as the other catalogues.
function RadioResultLink({entry,result,to=entryPath(entry),children,...props}) {
 const location=useLocation();
 const ref=useRef(null);
 const slug=`${entry.slug}-${result}`;
 const state=dossierNavigationState(location,PAGE_BY_PATH['/radio'],entryPath(entry),slug,window.history.state?.idx,window.scrollY);
 useLayoutEffect(()=>{if(ref.current&&claimResultFocus(location,slug))ref.current.focus({preventScroll:true});},[location,slug]);
 return <Link {...props} ref={ref} to={to} state={state} onClick={()=>{if(state)state.dossierReturn.scrollY=window.scrollY;}}>{children}</Link>;
}
const selectedKey=(station,track)=>JSON.stringify([station?.slug,track?.title,track?.artist,track?.mix]);
const isPublisherLink=url=>typeof url==='string'&&/^https:\/\/(?:www\.)?rockstargames\.com\//i.test(url);

function useRadioSelection(fallbackFocus) {
 const [selected,setSelected]=useState(null);
 const origin=useRef(null);
 return {
  selected,
  pick:(event,station,track=null)=>{origin.current=event.currentTarget;setSelected({station,track,key:selectedKey(station,track)});},
  clear:()=>{setSelected(null);requestAnimationFrame(()=>{
   const button=origin.current;
   if(button?.isConnected)button.focus({preventScroll:true});
   else document.querySelector(fallbackFocus)?.focus({preventScroll:true});
  });},
 };
}

function RadioSelectionBar({selected,clear}) {
 if(!selected)return null;
 return <RadioSelectionContent key={selected.key} selected={selected} clear={clear}/>;
}
function RadioSelectionContent({selected,clear}) {
 const {station,track}=selected;
 const [failed,setFailed]=useState(false);
 const mark=station&&officialSubject(station,'48px');
 const source=[track?.source,station?.radio_commercial_release?.source,mark?.source,...(station?.sources||[])].find(isPublisherLink)||OFFICIAL_MUSIC;
 return <aside className="radio-selection-dock" aria-label="Music selection" data-testid="radio-selection">
  <span className="radio-selection-art" aria-hidden="true">
   {mark&&!failed?<img {...mark.props} alt="" onError={()=>setFailed(true)}/>:<Music2 size={20}/>}
  </span>
  <div className="radio-selection-label" aria-live="polite">
   <strong title={track?.title||station.title}>{track?.title||station.title}</strong>
   <span title={[track?.artist,track?station.title:station.radio_genre].filter(Boolean).join(' · ')}>{[track?.artist,track?station.title:station.radio_genre].filter(Boolean).join(' · ')}</span>
  </div>
  <a className="radio-selection-source" href={source} target="_blank" rel="noreferrer" aria-label="Open the official Rockstar source">
   <span>{source===CREDITS?'Credits':'Source'}</span><ArrowUpRight size={17} aria-hidden="true"/>
  </a>
  <button type="button" className="radio-selection-dismiss" onClick={clear} aria-label="Close music selection"><X size={19} aria-hidden="true"/></button>
 </aside>;
}
function TrackRows({rows,showStation=false,station,selection,rowsRef}){
 return <ol className="radio-tracks" ref={rowsRef}>{rows.map((t,i)=><li key={i} tabIndex={rowsRef?-1:undefined}>
  <span className="radio-number">{String(i+1).padStart(2,'0')}</span>
  <div>{selection?<button type="button" className="radio-pick-track" aria-label={`Select track: ${t.title}`} aria-pressed={selection.selected?.key===selectedKey(t.station||station,t)} onClick={event=>selection.pick(event,t.station||station,t)}><strong>{t.title}</strong></button>:<strong>{t.title}</strong>}<small>{t.artist||'Performer not identified in credits'}{t.mix?' · '+t.mix:''}</small>{showStation&&<RadioResultLink entry={t.station} result={`match-${i}`} className="radio-station-match" to={radioTrackTarget(entryPath(t.station),t.title,t.artist,t.mix)} aria-label={`Find ${t.title} on ${t.station.title}`}>{t.station.title} <ArrowUpRight size={13} aria-hidden="true"/></RadioResultLink>}</div>
  {t.artist&&<div className="music-track-destinations">
   {SIGNAL&&fullTrackDestination(t)?<a href={fullTrackDestination(t)} target="_blank" rel="noreferrer" aria-label={`Open official full track: ${t.title}`} title="Open official full track"><ArrowUpRight size={17} aria-hidden="true"/></a>:
   <a href={`https://open.spotify.com/search/${encodeURIComponent(t.artist+' '+t.title)}`} target="_blank" rel="noopener" aria-label={`Search Spotify for ${t.title}`} title="Search Spotify"><ArrowUpRight size={17} aria-hidden="true"/></a>}
  </div>}
 </li>)}</ol>;
}
export function RadioTracklist({entry,editorial=false}){
 const [params]=useSearchParams(), {pathname,hash,state}=useLocation(), navigate=useNavigate();
 const initialRows=editorial?12:60;
 const selection=useRadioSelection('[data-testid="station-track-query"]');
 const [limit,setLimit]=useRouteViewState('radio-track:limit',initialRows);
 const expansion=useCreditExpansion(limit,setLimit,initialRows);
 const tracklist=useRef(null);
 useEffect(()=>{if(hash==='#dossier-tracklist')tracklist.current?.focus({preventScroll:true});},[hash,entry.slug]);
 const song=trimmed(params.get('song')),artist=trimmed(params.get('artist')),mix=trimmed(params.get('mix'));
 const q=song||trimmed(params.get('q'));
 const setQuery=value=>{
  const next=new URLSearchParams();
  if(value)next.set('q',trimmed(value));
  navigate({pathname,search:next.toString(),hash},{replace:true,state});
  setLimit(initialRows);
 };
 const rows=(entry.radio_tracks||[]).filter(t=>song?radioExactTrack(t,song,artist,mix):radioMatch(q,t.title,t.artist,t.mix));
 return <section ref={tracklist} className="dossier-section radio-detail" id="dossier-tracklist" tabIndex={-1} data-testid="radio-tracklist">
  <h2>Tracklist {entry.radio_tracks?.length>0&&<small> · {entry.radio_tracks.length}</small>}</h2>
  {entry.radio_tracks?.length>0?<><label className="field">Find a song<input type="search" maxLength={200} value={q} onChange={e=>setQuery(e.target.value)} placeholder="Title or artist" data-testid="station-track-query"/></label>
   {song&&<div className="radio-match-caption"><p role="status">{rows.length?`Matched track · ${rows.length} ${rows.length===1?'credit':'credits'}`:'That exact credit is not in this tracklist.'}</p><button className="btn btn-ghost" onClick={()=>setQuery('')}>Show full tracklist</button></div>}
   <TrackRows rows={rows.slice(0,limit)} station={entry} selection={SIGNAL?selection:undefined} rowsRef={expansion.rowsRef}/>{!rows.length&&!song&&<p>No tracks match your search.</p>}{rows.length>limit&&<button className="btn btn-ghost sss-more" onClick={expansion.expand}>{editorial?"Show more credits":"Show more"} · {Math.min(initialRows,rows.length-limit)}</button>}<p className="muted">Titles and performers: <a href={CREDITS} target="_blank" rel="noopener">Rockstar Games credits</a>. Credited order is not a broadcast sequence.</p></>:<p className="muted">A local tracklist has not been independently compiled for this entry. Open the source for further details.</p>}
  <div className="radio-links">{SIGNAL&&<button type="button" className="btn btn-ghost" onClick={event=>selection.pick(event,entry)} aria-pressed={selection.selected?.key===selectedKey(entry,null)}><Radio size={16} aria-hidden="true"/>Select this station</button>}<a className="btn btn-peach" href={entry.radio_source} target="_blank" rel="noopener">Source tracklist <ArrowUpRight size={16}/></a><a className="btn btn-ghost" href={SPOTIFY} target="_blank" rel="noopener">Official Spotify hub <ArrowUpRight size={16}/></a></div><Credits entry={entry}/>
  {SIGNAL&&<RadioSelectionBar selected={selection.selected} clear={selection.clear}/>}
 </section>;
}
export default function RadioPage({page,entries}){
 const selection=useRadioSelection('[data-testid="radio-query"]');
 const stations=useMemo(()=>entries.filter(e=>e.category==='radio'&&e.radio_source&&!e.retired&&!e.spoiler),[entries]);
 const [params,setParams]=useSearchParams();
 const q=trimmed(params.get('q')), filter=FILTERS.includes(params.get('genre'))?params.get('genre'):'All', view=params.get('view')==='tracks'?'tracks':'stations';
 const [limit,setLimit]=useRouteViewState('radio:limit',60);
 const expansion=useCreditExpansion(limit,setLimit,60);
 const [spinId,setSpin]=useRouteViewState('radio:spin',null);
 const spin=stations.find(e=>e.slug===spinId);
 const update=(key,value)=>{
  const next=new URLSearchParams(params);
  if(value)next.set(key,value);else next.delete(key);
  setLimit(60);
  setParams(next,{replace:true});
 };
 const catalogue=useMemo(()=>stations.filter(e=>filter==='All'||e.radio_filter===filter),[stations,filter]);
 const filtered=catalogue.filter(e=>radioMatch(q,e.title,e.radio_genre,e.radio_host,...(e.radio_official_hosts||[])));
 const tracks=useMemo(()=>catalogue.flatMap(station=>(station.radio_tracks||[]).filter(t=>radioMatch(q,t.title,t.artist,t.mix,station.title)).map(t=>({...t,station}))),[catalogue,q]);
 const trackPreview=view==='stations'&&!!radioWords(q)&&tracks.length>0;
 const total=stations.reduce((n,e)=>n+(e.radio_tracks?.length||0),0);
 const choose=()=>{const available=stations.filter(e=>e.radio_group==='Stations');const alternatives=available.filter(e=>e.slug!==spin?.slug);const pool=alternatives.length?alternatives:available;if(pool.length)setSpin(pool[Math.floor(Math.random()*pool.length)].slug);};
 return <div className="radio-page" data-testid="radio-directory"><PageHeading page={page} compact/><div className="directory-body">
  <FacetRail label="Browse stations by genre" rows={stations} keyOf={e=>e.radio_filter} active={filter} onChange={v=>update('genre',v==='All'?'':v)} options={FILTERS}/>
  <div className="radio-toolbar">
   <label className="field">Search stations, songs or artists<div className="radio-input"><Search size={16} aria-hidden="true"/><input type="search" maxLength={200} value={q} onChange={e=>update('q',e.target.value)} placeholder="Search music…" data-testid="radio-query"/></div></label>
   <SiteSelectField label="Genre" testId="radio-genre" options={GENRES} value={filter} onValueChange={value=>update('genre',value==='All'?'':value)}/>
   <div className="radio-tabs" role="group" aria-label="Radio content">{[['stations','Stations & shows'],['tracks','All tracks']].map(([key,title])=><button type="button" aria-pressed={view===key} key={key} onClick={()=>update('view',key==='stations'?'':key)}>{title}</button>)}</div>
  </div>
  {SIGNAL&&!q&&view==='stations'&&<SignalMusicLead/>}
  <section className="radio-tools" aria-label="Radio shortcuts">
   <p className="radio-inventory"><Radio size={18} aria-hidden="true"/><span><strong>{stations.filter(e=>e.radio_group==='Stations').length} stations</strong> · {total} track credits · {stations.filter(e=>e.radio_group==='Podcasts').length} podcasts</span></p>
   <div className="radio-utility-actions">
    <button type="button" className="btn btn-ghost" onClick={choose}>Spin the dial</button>
    <Link to="/collectibles/playlists">Unlockable playlists <ArrowUpRight size={14} aria-hidden="true"/></Link>
    <a href={SPOTIFY} target="_blank" rel="noopener">Official Spotify <ArrowUpRight size={14} aria-hidden="true"/></a>
   </div>
   {spin&&<div className="radio-spin-result"><p role="status">Tuned to <strong>{spin.title}</strong></p><RadioResultLink entry={spin} result="tuned">Open station <ArrowUpRight size={14} aria-hidden="true"/></RadioResultLink></div>}
  </section>
  {trackPreview&&<section className="radio-match-preview" aria-label="Matching music credits" data-testid="radio-track-preview">
   <div className="section-heading"><h2>Matching tracks</h2><span role="status">{tracks.length} matches</span></div>
   <TrackRows rows={tracks.slice(0,3)} showStation selection={SIGNAL?selection:undefined}/>
   {tracks.length>3&&<button type="button" className="btn btn-ghost" onClick={()=>update('view','tracks')}>See all {tracks.length} matching tracks</button>}
  </section>}
  {view==='tracks'?<section><div className="section-heading"><h2>All credited tracks</h2><span>{tracks.length} station/track matches</span></div><TrackRows rows={tracks.slice(0,limit)} showStation selection={SIGNAL?selection:undefined} rowsRef={expansion.rowsRef}/>{tracks.length>limit&&<button className="btn btn-ghost sss-more" onClick={expansion.expand}>Show more · {Math.min(60,tracks.length-limit)}</button>}{!tracks.length&&<p className="muted">No matching track credits.</p>}</section>:<>{GROUPS.map(group=>{const list=filtered.filter(e=>e.radio_group===group);return list.length>0&&<section className="radio-group" key={group}><div className="section-heading"><h2>{group}</h2><span>{list.length}</span></div><div className="radio-grid">{list.map(e=><article className="radio-card" key={e.slug} data-music-tone={SIGNAL?stationTone(e):undefined}><div className="radio-card-top"><StationMark entry={e} icon={group==='Podcasts'||group==='Talk radio'?<Mic2 size={26}/>:group==='More music'?<Music2 size={26}/>:<Radio size={26}/>}/><div className="radio-card-actions">{SIGNAL&&<button type="button" className="radio-pick-station" aria-label={`Select station: ${e.title}`} aria-pressed={selection.selected?.key===selectedKey(e,null)} onClick={event=>selection.pick(event,e)}><Radio size={17} aria-hidden="true"/></button>}<FavButton slug={e.slug}/></div></div><RadioResultLink entry={e} result="overview" className="radio-card-title">{e.title}<ArrowUpRight size={16} aria-hidden="true"/></RadioResultLink>{SIGNAL?<StationMetadata entry={e}/>:<><p>{e.radio_genre}</p>{(e.radio_host||e.radio_official_hosts?.length>0)&&<small>{e.radio_host||e.radio_official_hosts.join(' · ')}</small>}</>}{e.radio_tracks?.length>0?<RadioResultLink entry={e} result="tracklist" className="radio-count radio-track-link" to={`${entryPath(e)}#dossier-tracklist`} aria-label={`${e.radio_tracks.length} track credits — ${e.title} tracklist`}>{e.radio_tracks.length} track credits <ArrowUpRight size={13} aria-hidden="true"/></RadioResultLink>:entryReleaseLabel(e)||e.radio_reported_count>0&&<small>{e.radio_reported_count} reported tracks</small>}{e.radio_release_path&&e.slug==='circoloco-records-radio'&&<Link className="radio-credit" to={e.radio_release_path}>Vice City Dreamin’ announcement <ArrowUpRight size={12}/></Link>}<Credits entry={e}/></article>)}</div></section>})}{!filtered.length&&!trackPreview&&<div className="radio-empty"><p>No stations or songs match this search and genre.</p>{(q||filter!=='All')&&<button type="button" className="btn btn-ghost" onClick={()=>setParams({}, {replace:true})}>Reset search and genre</button>}</div>}</>}
  <p className="radio-footnote">Station metadata: <a href="https://gtatown.com/more/radio" target="_blank" rel="noopener">GTA Town</a>. Local music credits: <a href={CREDITS} target="_blank" rel="noopener">Rockstar Games</a>. Reported counts may differ from imported credits. No licensed audio is hosted or streamed.</p>
  {SIGNAL&&<RadioSelectionBar selected={selection.selected} clear={selection.clear}/>}
 </div></div>;
}
