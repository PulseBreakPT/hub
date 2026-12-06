import { useRouteViewState } from '../hooks/useFrontendPolicy';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Radio, Music2, Mic2, ArrowUpRight, Search } from 'lucide-react';
import { PageHeading } from '../components/Directory';
import { FavButton } from '../components/kit';
import { entryPath } from '../lib/api';
import './radio.css';

const GROUPS=['Stations','Unlockable playlists','Talk radio','Podcasts','More music'];
const FILTERS=['All','Hip-hop & R&B','Pop','Rock & metal','Latin & Caribbean','Dance','Jazz & blues','Country','World','Classical','Talk','Soundtrack'];
const SPOTIFY='https://spotify.link/grandtheftauto';
const CREDITS='https://www.rockstargames.com/VI/credits';
const matches=(q,...v)=>v.join(' ').toLowerCase().includes(q.trim().toLowerCase());
function Credits({entry}){return <a className="radio-credit" href={entry.radio_source} target="_blank" rel="noopener">Data: GTA Town <ArrowUpRight size={12}/></a>;}
function TrackRows({rows,showStation=false}){
 return <ol className="radio-tracks">{rows.map((t,i)=><li key={i}>
  <span className="radio-number">{String(i+1).padStart(2,'0')}</span>
  <div><strong>{t.title}</strong><small>{t.artist||'Performer not identified in credits'}{t.mix?' · '+t.mix:''}</small>{showStation&&<Link to={entryPath(t.station)}>{t.station.title}</Link>}</div>
  {t.artist&&<a href={`https://open.spotify.com/search/${encodeURIComponent(t.artist+' '+t.title)}`} target="_blank" rel="noopener" aria-label={`Search Spotify for ${t.title}`} title="Search Spotify"><ArrowUpRight size={17}/></a>}
 </li>)}</ol>;
}
export function RadioTracklist({entry}){
 const [q,setQ]=useRouteViewState('radio-track:q',''),[limit,setLimit]=useRouteViewState('radio-track:limit',60);
 const rows=(entry.radio_tracks||[]).filter(t=>matches(q,t.title,t.artist,t.mix));
 return <section className="dossier-section radio-detail" id="dossier-tracklist" data-testid="radio-tracklist">
  <h2>Tracklist {entry.radio_tracks?.length>0&&<small> · {entry.radio_tracks.length}</small>}</h2>
  {entry.radio_tracks?.length>0?<><label className="field">Find a song<input type="search" value={q} onChange={e=>{setQ(e.target.value);setLimit(60);}} placeholder="Title or artist"/></label><TrackRows rows={rows.slice(0,limit)}/>{!rows.length&&<p>No tracks match your search.</p>}{rows.length>limit&&<button className="btn btn-ghost sss-more" onClick={()=>setLimit(n=>n+60)}>Show more</button>}<p className="muted">Titles and performers: <a href={CREDITS} target="_blank" rel="noopener">Rockstar Games credits</a>. Credited order is not a broadcast sequence.</p></>:<p className="muted">A local tracklist has not been independently compiled for this entry. Open the source for further details.</p>}
  <div className="radio-links"><a className="btn btn-peach" href={entry.radio_source} target="_blank" rel="noopener">Source tracklist <ArrowUpRight size={16}/></a><a className="btn btn-ghost" href={SPOTIFY} target="_blank" rel="noopener">Official Spotify hub <ArrowUpRight size={16}/></a></div><Credits entry={entry}/>
 </section>;
}
export default function RadioPage({page,entries}){
 const stations=useMemo(()=>entries.filter(e=>e.category==='radio'&&e.radio_source&&!e.retired),[entries]);
 const [q,setQ]=useRouteViewState('radio:q',''),[filter,setFilter]=useRouteViewState('radio:filter','All'),[view,setView]=useRouteViewState('radio:view','stations'),[limit,setLimit]=useRouteViewState('radio:limit',60);
 const [spin,setSpin]=useState(null);
 const filtered=stations.filter(e=>(filter==='All'||e.radio_filter===filter)&&matches(q,e.title,e.radio_genre,e.radio_host,...(e.radio_official_hosts||[]))||((filter==='All'||e.radio_filter===filter)&&(e.radio_tracks||[]).some(t=>matches(q,t.title,t.artist))));
 const tracks=useMemo(()=>stations.filter(e=>filter==='All'||e.radio_filter===filter).flatMap(station=>(station.radio_tracks||[]).filter(t=>matches(q,t.title,t.artist,station.title)).map(t=>({...t,station}))),[stations,q,filter]);
 const total=stations.reduce((n,e)=>n+(e.radio_tracks?.length||0),0);
 const choose=()=>{const pool=stations.filter(e=>e.radio_group==='Stations');if(pool.length)setSpin(pool[Math.floor(Math.random()*pool.length)]);};
 return <div className="radio-page" data-testid="radio-directory"><PageHeading page={page} compact/><div className="directory-body">
  <section className="radio-banner"><div><p className="eyebrow">LEONIDA ON AIR</p><h2>Find your frequency.</h2><p>{stations.filter(e=>e.radio_group==='Stations').length} stations · {total} imported track credits · {stations.filter(e=>e.radio_group==='Podcasts').length} podcasts</p><a href={SPOTIFY} className="btn btn-peach" target="_blank" rel="noopener">Official Spotify hub <ArrowUpRight size={16}/></a></div><div className="radio-spin"><Radio size={30}/><p>{spin?spin.title:'Find a station for your next drive'}</p><button className="btn btn-ghost" onClick={choose}>Spin the dial</button>{spin&&<Link to={entryPath(spin)}>Open station <ArrowUpRight size={14}/></Link>}</div></section>
  <Link className="text-link-row" to="/collectibles/playlists">Unlock the two Unique Playlists <ArrowUpRight size={16} aria-hidden="true"/></Link>
  <div className="radio-toolbar"><label className="field">Search stations, songs or artists<div className="radio-input"><Search size={16}/><input type="search" value={q} onChange={e=>{setQ(e.target.value);setLimit(60);}} placeholder="Search music…"/></div></label><div className="radio-tabs" role="group" aria-label="Radio display">{[['stations','Stations & shows'],['tracks','All tracks']].map(([key,title])=><button type="button" aria-pressed={view===key} key={key} onClick={()=>{setView(key);setLimit(60);}}>{title}</button>)}</div></div>
  <div className="radio-filters" role="group" aria-label="Music genre">{FILTERS.map(v=><button type="button" key={v} aria-pressed={filter===v} onClick={()=>{setFilter(v);setLimit(60);}}>{v}</button>)}</div>
  {view==='tracks'?<section><div className="section-heading"><h2>All credited tracks</h2><span>{tracks.length} station/track matches</span></div><TrackRows rows={tracks.slice(0,limit)} showStation/>{tracks.length>limit&&<button className="btn btn-ghost sss-more" onClick={()=>setLimit(n=>n+60)}>Show more</button>}{!tracks.length&&<p className="muted">No matching track credits.</p>}</section>:<>{GROUPS.map(group=>{const list=filtered.filter(e=>e.radio_group===group);return list.length>0&&<section className="radio-group" key={group}><div className="section-heading"><h2>{group}</h2><span>{list.length}</span></div><div className="radio-grid">{list.map(e=><article className="radio-card" key={e.slug}><div className="radio-card-top"><span className="radio-mark">{group==='Podcasts'||group==='Talk radio'?<Mic2 size={26}/>:group==='More music'?<Music2 size={26}/>:<Radio size={26}/>}</span><FavButton slug={e.slug}/></div><Link to={entryPath(e)} className="radio-card-title">{e.title}<ArrowUpRight size={16}/></Link><p>{e.radio_genre}</p>{(e.radio_host||e.radio_official_hosts?.length>0)&&<small>{e.radio_host||e.radio_official_hosts.join(' · ')}</small>}{e.radio_reported_count!=null&&<span className="radio-count">{e.radio_reported_count} reported tracks</span>}{e.radio_tracks?.length>0&&<small>{e.radio_tracks.length} local credits</small>}<Credits entry={e}/></article>)}</div></section>})}{!filtered.length&&<p className="muted">No matching station or show.</p>}</>}
  <p className="radio-footnote">Station metadata: <a href="https://gtatown.com/more/radio" target="_blank" rel="noopener">GTA Town</a>. Local music credits: <a href={CREDITS} target="_blank" rel="noopener">Rockstar Games</a>. Reported counts may differ from imported credits. No licensed audio is hosted or streamed.</p>
 </div></div>;
}
