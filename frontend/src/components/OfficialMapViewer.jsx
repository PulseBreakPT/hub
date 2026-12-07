import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, Map as MapIcon, ScanLine, ZoomIn } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from './ui/dialog';
import { OFFICIAL_SUBJECTS } from '../data/officialSubjects.mjs';
import './officialMapViewer.css';

const poster=OFFICIAL_SUBJECTS['official-leonida-map-poster'];
const image=width=>'https://www.rockstargames.com'+poster.file+`?akim=1&imdensity=1&imwidth=${width}`;
const spots=[
 {name:'Mount Kalaga',cell:'C5',x:.49,y:.225},
 {name:'Richard Barebone',cell:'D7',x:.717,y:.265},
 {name:'Courtland Park',cell:'I7',x:.714,y:.626},
];
const OVERVIEW={detail:false,spot:null};

export function OfficialMapViewer() {
 const [view,setView]=useState(OVERVIEW);
 const [failed,setFailed]=useState(false);
 const viewport=useRef(null), paper=useRef(null);
 const select=(detail,spot=null)=>{setView({detail,spot});setFailed(false);};
 useLayoutEffect(()=>{
  const region=viewport.current, art=paper.current;
  if(!region||!art)return;
  if(!view.detail){region.scrollTo({top:0,left:0,behavior:'instant'});return;}
  if(view.spot)region.scrollTo({left:art.offsetWidth*view.spot.x-region.clientWidth/2,top:art.offsetHeight*view.spot.y-region.clientHeight/2,behavior:'instant'});
 },[view]);
 return <section className="official-map-module" aria-label="Official printable map" data-testid="official-map-module">
  <Dialog onOpenChange={open=>{if(!open){setView(OVERVIEW);setFailed(false);}}}>
   <DialogTrigger asChild>
    <button type="button" className="btn btn-ghost" data-testid="official-map-open"><MapIcon size={18} aria-hidden="true"/>Read the official map</button>
   </DialogTrigger>
   <DialogContent className="companion-dialog glass-lightbox official-map-dialog" data-testid="official-map-dialog">
    <DialogTitle>Rockstar’s map of Leonida</DialogTitle>
    <DialogDescription>Fit the full poster or enlarge the labels. These squares locate printed names, not in-game waypoints.</DialogDescription>
    <div className="official-map-tools" role="group" aria-label="Map zoom">
     <button type="button" aria-pressed={!view.detail} onClick={()=>select(false)}><ScanLine size={16} aria-hidden="true"/>Fit whole map</button>
     <button type="button" aria-pressed={view.detail} onClick={()=>select(true)}><ZoomIn size={16} aria-hidden="true"/>Enlarge labels</button>
    </div>
    <div className="official-map-spots" role="group" aria-label="Jump to a map label">
     {spots.map(spot=><button type="button" key={spot.cell} onClick={()=>select(true,spot)} aria-pressed={view.spot?.cell===spot.cell}>
      {spot.name} <strong>{spot.cell}</strong>
     </button>)}
    </div>
    <div ref={viewport} className={`official-map-scroll${view.detail?' is-zoomed':''}`} tabIndex={0} role="region" aria-label="Scrollable map preview" data-testid="official-map-scroll">
     {failed?<p role="status">The preview could not load. The original remains available from Rockstar below.</p>:<img ref={paper} src={image(view.detail?1920:768)} width={2805} height={3840} alt={poster.alt} decoding="async" draggable={false} onError={()=>setFailed(true)}/>}
    </div>
    <div className="official-map-footer">
     <p role="status">{view.spot?`Showing ${view.spot.name} · ${view.spot.cell}`:view.detail?'Scroll or use the arrow keys in the map to read its labels.':'Full poster, credited to Rockstar Games.'}</p>
     <a href={poster.source} target="_blank" rel="noreferrer">Print-ready files at Rockstar <ArrowUpRight size={14} aria-hidden="true"/></a>
    </div>
   </DialogContent>
  </Dialog>
  <a href={poster.source} target="_blank" rel="noreferrer">Print-ready files at Rockstar <ArrowUpRight size={14} aria-hidden="true"/></a>
 </section>;
}
