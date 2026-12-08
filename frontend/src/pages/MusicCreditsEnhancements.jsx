import { deluxeTracklist } from '../data/commercialSoundtrack.mjs';
import { useLayoutEffect, useRef } from 'react';
import { ArrowUpRight, Disc3, Music2 } from 'lucide-react';
import { officialSubject } from '../lib/officialSubject.mjs';
import { radioWords } from '../lib/radioSearch.mjs';
import './musicCreditsEnhancements.css';

const MUSIC_GUIDE='https://www.rockstargames.com/VI/music';

// Contrast-safe tints sampled from the publisher’s existing station marks.
// Stations without a verified mark keep the site's neutral station color.
const tones={
 'circoloco-radio-logo':'rose',
 'back-country-radio-publisher-logo':'indigo',
 'cocoteo-fm-publisher-logo':'orchid',
 'dirty-south-classics-publisher-logo':'sand',
 'flash-fm-publisher-logo':'sunset',
 'the-chamber-publisher-logo':'coral',
};
export function stationTone(entry) {
 return officialSubject(entry,'48px')?.stationLogo ? tones[entry.dossier_subject_still] : undefined;
}

export function StationMetadata({entry}) {
 const host=entry.radio_host||entry.radio_official_hosts?.join(' · ');
 if(!entry.radio_genre&&!host)return null;
 return <dl className="music-station-meta">
  {entry.radio_genre&&<div><dt>Genre</dt><dd>{entry.radio_genre}</dd></div>}
  {host&&<div><dt>Host</dt><dd>{host}</dd></div>}
 </dl>;
}

// Artist/title facts and official external destinations from Rockstar's music page.
// Keep commercial formats separate from soundtrack singles and local in-game credits.
const singles=[
 ['Starting from Zero (feat. Michael McDonald)','startingfromzero',['Justice','Justice feat. Michael McDonald','Justice, Michael McDonald']],
 ['Ambulance Ride','ambulanceride',['Justice']],
 ['Speedboat Sunset','speedboatsunset',['Justice']],
 ['Pusher (feat. Gesaffelstein)','pusher',['Justice','Justice feat. Gesaffelstein','Justice, Gesaffelstein']],
 ['Flower in a Hurricane (feat. Tame Impala, SZA, King Gizzard & The Lizard Wizard)','flowerinahurricane',['Justice','Justice feat. Tame Impala, SZA, King Gizzard & The Lizard Wizard']],
].map(([title,path,artists])=>({title,artists,href:'https://justice.lnk.to/'+path}));

export function fullTrackDestination(track) {
 // Try only the verified credit, never an approximate artist/title or a different mix.
 if(!track?.title||!track.artist||track.mix)return undefined;
 const title=radioWords(track.title), artist=radioWords(track.artist);
 return singles.find(single=>radioWords(single.title)===title&&single.artists.some(name=>radioWords(name)===artist))?.href;
}

const releases={
 'radio-original-score-justice':{
  kind:'Original score',
  digital:{label:'Official digital release',href:'https://justice.lnk.to/gtaoriginalscoredigital'},
  singles,
  formats:[
   {title:'Crystal-clear triple vinyl',href:'https://justice.lnk.to/gtaoriginalscoreccvproduct',file:'exclusiveVinyl.0tb.kvi4kc2iz.jpg'},
   {title:'2-CD edition',href:'https://justice.lnk.to/gtaoriginalscorecdproduct',file:'doubleCD.02mfk4epthl1x.jpg'},
  ],
 },
 'radio-gta-vi-the-album':{
  kind:'Soundtrack album',
  digital:{label:'Official Deluxe digital release',href:'https://gtavi-thealbum.lnk.to/deluxeedition'},
  formats:[
   {title:'Exclusive splatter vinyl',href:'https://gtavithealbum.lnk.to/vinyl',file:'D2C_SPLATTER.0us~vn1m.~ikt.jpg'},
   {title:'Standard vinyl',href:'https://www.gtavi-thealbum.com/products/grand-theft-auto-vi-the-album-standard-vinyl?variant=71303749763325',file:'Standard_Vinyl.0ae1f5-yv15...png'},
  ],
 },
};
function DeluxeTracks(){
 const list=(start,end)=><ol className="music-single-list music-commercial-tracks" start={start+1}>
  {deluxeTracklist.slice(start,end).map(([title,artist],offset)=><li key={start+offset}>
   <span aria-hidden="true">{start+offset+1}</span><div><strong>{title}</strong><small>{artist}</small></div>
  </li>)}
 </ol>;
 return <section id="release-tracklist" className="music-release-panel music-tracks-panel" aria-labelledby="radio-deluxe-tracks" tabIndex={-1}>
  <p className="music-release-kicker">The Deluxe Edition</p>
  <h2 id="radio-deluxe-tracks">Tracklist <small>61</small></h2>
  <p>34 standard tracks and 27 bonus tracks, in the order shown in <a href={MUSIC_GUIDE} target="_blank" rel="noreferrer">Rockstar’s music guide</a>. For listening, open the official release below.</p>
  {list(0,6)}
  <details className="music-commercial-expanded">
   <summary>Show the remaining 55 tracks</summary>
   {list(6,34)}
   <h3>Deluxe bonus tracks</h3>
   {list(34,61)}
  </details>
 </section>;
}
const sourceImage=(file,width)=>`https://www.rockstargames.com/VI/_next/static/media/${file}?akim=1&imdensity=1&imwidth=${width}`;
const formatSrcSet=file=>[360,640].map(width=>sourceImage(file,width)+' '+width+'w').join(', ');
export function MusicReleaseFormats({entry}) {
 const release=releases[entry.slug];
 if(!release||!entry.radio_commercial_release)return null;
 return <div className="music-release-guide" data-testid="music-release-guide">
  {entry.slug==='radio-gta-vi-the-album'&&<DeluxeTracks/>}
  {release.singles&&<section id="release-tracklist" className="music-release-panel music-tracks-panel" aria-labelledby="radio-published-singles" tabIndex={-1}>
   <p className="music-release-kicker"><Music2 size={16} aria-hidden="true"/> Original score</p>
   <h2 id="radio-published-singles">Singles</h2>
   <p>These are the singles listed by Rockstar, not the full score or the game’s radio credits. Choose a service on the official release page; nothing plays on the Hub.</p>
   <ol className="music-single-list">{release.singles.map((single,index)=><li key={single.href}>
    <span aria-hidden="true">{index+1}</span>
    <div><strong>{single.title}</strong><small>Justice</small></div>
    <a className="music-external-link" href={single.href} target="_blank" rel="noreferrer" aria-label={`Choose a service for ${single.title}`}>Choose a service <ArrowUpRight size={17} aria-hidden="true"/></a>
   </li>)}</ol>
  </section>}
  <section className="music-release-panel" aria-labelledby="radio-digital-release">
   <p className="music-release-kicker">{release.kind}</p>
   <h2 id="radio-digital-release">Digital release</h2>
   <p>{entry.radio_commercial_release.label}. This is a commercial release, not an in-game station tracklist.</p>
   <a className="music-external-link" href={release.digital.href} target="_blank" rel="noreferrer">{release.digital.label} <ArrowUpRight size={17} aria-hidden="true"/></a>
  </section>
  <section className="music-release-panel" aria-labelledby="radio-physical-formats">
   <p className="music-release-kicker"><Disc3 size={16} aria-hidden="true"/> Physical editions</p>
   <h2 id="radio-physical-formats">Physical formats</h2>
   <p>Artwork and format references are from the <a href={MUSIC_GUIDE} target="_blank" rel="noreferrer">official Rockstar music guide</a>. The links below open the listed external product pages.</p>
   <ul className="music-format-grid">{release.formats.map(format=><li key={format.href}>
    <figure>
     <img src={sourceImage(format.file,360)} srcSet={formatSrcSet(format.file)} sizes="(max-width: 690px) 90vw, 360px" alt={`${format.title} product artwork`} loading="lazy" decoding="async" referrerPolicy="strict-origin-when-cross-origin"/>
     <figcaption>{format.title}</figcaption>
    </figure>
    <a className="music-external-link" href={format.href} target="_blank" rel="noreferrer">See format <ArrowUpRight size={17} aria-hidden="true"/><span className="sr-only">: {format.title}</span></a>
   </li>)}</ul>
  </section>
 </div>;
}

// New credits appear at the position of the old control, without reordering
// or moving the reader to the top. Focus has a valid target on the final batch too.
export function useCreditExpansion(limit,setLimit,step) {
 const rowsRef=useRef(null), pending=useRef(null);
 useLayoutEffect(()=>{
  if(!pending.current)return;
  const {count,last,top}=pending.current;
  pending.current=null;
  const next=rowsRef.current?.children[count];
  if(!next)return;
  if(last?.isConnected){
   const delta=last.getBoundingClientRect().top-top;
   if(Math.abs(delta)>1)window.scrollBy({top:delta,behavior:'instant'});
  }
  next.focus({preventScroll:true});
 },[limit]);
 const expand=()=>{
  const rows=rowsRef.current;
  if(!rows)return;
  const last=rows.lastElementChild;
  pending.current={count:rows.children.length,last,top:last?.getBoundingClientRect().top};
  setLimit(current=>current+step);
 };
 return {rowsRef,expand};
}
