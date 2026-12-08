import { SIGNAL } from '../signal/mode';
import { useRouteViewState } from '../hooks/useFrontendPolicy';
import { Slider } from '../components/ui/slider';
import { SiteSelectField } from '../components/SiteSelect';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Plus, Minus, LocateFixed, MapPin, Check, Trash2, Pencil } from 'lucide-react';
import { stillProps } from '../lib/images';
import { useStore } from '../lib/store';
import { PageHeading, ContentNotice } from '../components/Directory';
import { ConfirmDialog } from './Workspace';
import { normalize } from '../lib/searchRank.mjs';
import './mapWaypoints.css';

function PinEditor({ draft, setDraft, onSave, onCancel }) {
 return <form className="workspace-form pin-form" onSubmit={e=>{e.preventDefault();if(draft.title.trim())onSave();}} data-testid="pin-editor"><h2>{draft.id?'Edit waypoint':'Save a waypoint'}</h2><label className="field">Name<input data-testid="pin-title" value={draft.title} required maxLength={100} onChange={e=>setDraft({...draft,title:e.target.value})}/></label><label className="field">Note<textarea data-testid="pin-note" value={draft.body||''} maxLength={2000} rows={3} onChange={e=>setDraft({...draft,body:e.target.value})}/></label><div className="coordinate-fields">{['x','y'].map(k=><label className="field" key={k}>{k.toUpperCase()} (% of atlas grid)<input data-testid={`pin-${k}`} type="number" min="0" max="100" step="0.1" required value={draft[k]} onChange={e=>setDraft({...draft,[k]:Math.min(100,Math.max(0,Number(e.target.value)))})}/></label>)}</div><div className="form-actions"><button className="btn btn-peach" data-testid="pin-save" type="submit" disabled={!draft.title.trim()}>Save waypoint</button><button type="button" className="btn btn-ghost" data-testid="pin-cancel" onClick={onCancel}>Cancel</button></div></form>;
}
export function PinsPage() {
 const st=useStore();const [draft,setDraft]=useState(null),[remove,setRemove]=useState(null),[q,setQ]=useRouteViewState('pins:q','');
 const term=normalize(q);
 const visible=[...st.pins].reverse().filter(pin=>!term||normalize(pin.title+' '+(pin.body||'')).includes(term));
 return <section data-testid="pins-workspace"><div className="section-heading"><h2>Your waypoints</h2><button className="btn btn-peach" data-testid="pin-create" onClick={()=>setDraft({title:'',body:'',x:50,y:50})}><Plus size={16}/>New waypoint</button></div>{draft&&<PinEditor draft={draft} setDraft={setDraft} onCancel={()=>setDraft(null)} onSave={()=>{st.saveItem('pins',{...draft,title:draft.title.trim()});setDraft(null);setQ('');}}/>}
 {st.pins.length>0&&<div className="workspace-find"><label className="field search-field">Find a saved waypoint<input type="search" data-testid="pins-search" value={q} maxLength={100} onChange={event=>setQ(event.target.value)} placeholder="Search name or note…"/></label>
 <p role="status">{visible.length} of {st.pins.length} saved on this device</p></div>}
 {term&&st.pins.length>0&&!visible.length&&<div className="empty-directory"><h3>No matching waypoints</h3><button type="button" className="btn btn-ghost" onClick={()=>setQ('')}>Clear waypoint search</button></div>}
 <div className="saved-records">{visible.map(p=><article className="saved-record" key={p.id} data-testid={`pin-record-${p.id}`}><div className="entry-topline"><span>{p.x}% X / {p.y}% Y</span><div className="record-actions"><button data-testid={`pin-edit-${p.id}`} aria-label={`Edit ${p.title}`} onClick={()=>setDraft(p)}><Pencil size={16}/></button><button data-testid={`pin-delete-${p.id}`} aria-label={`Delete ${p.title}`} onClick={()=>setRemove(p.id)}><Trash2 size={16}/></button></div></div><h3>{p.title}</h3><p>{p.body}</p><Link to={`/map?pin=${encodeURIComponent(p.id)}#atlas-map`} data-testid={`pin-open-map-${p.id}`}>See on map <MapPin size={14}/></Link></article>)}</div>{!st.pins.length&&!draft&&<div className="empty-directory" data-testid="pins-empty"><h2>A place worth remembering?</h2><p>Add a named waypoint here or drop one on the atlas grid.</p><Link to="/map" className="btn btn-lime" data-testid="pins-empty-map">Open the map</Link></div>}<ConfirmDialog open={!!remove} onClose={()=>setRemove(null)} onConfirm={()=>{st.removeItem('pins',remove);if(draft?.id===remove)setDraft(null);setRemove(null);}} title="Delete this waypoint?" description="Only this private waypoint will be removed."/></section>;
}

export default function MapPage({ page, entries }) {
 const regions=entries.filter(e=>e.category==='mapa');const st=useStore(); const [params,setParams]=useSearchParams();const {hash}=useLocation();
 const [zoom,setZoom]=useRouteViewState('map:zoom',1),[pan,setPan]=useRouteViewState('map:pan',{x:0,y:0}),[angle,setAngle]=useRouteViewState('map:angle',-12),[tilt,setTilt]=useRouteViewState('map:tilt',40),[q,setQ]=useRouteViewState('map:q',''),[layer,setLayer]=useRouteViewState('map:layer','All'),[adding,setAdding]=useState(false),[draft,setDraft]=useState(null);
 const drag=useRef(null),moved=useRef(false),plane=useRef(null),stage=useRef(null),canvas=useRef(null),mapSearch=useRef(null);
 const requestedPin=params.get('pin');
 const pin=st.pins.find(p=>p.id===requestedPin);
 const selected=pin||(!requestedPin&&(regions.find(r=>r.slug===params.get('region'))||regions[0]));
 const query=normalize(q);
 const matches=item=>!query||normalize(item.title).includes(query);
 const visibleRegions=layer==='My waypoints'?[]:regions.filter(matches).filter(r=>layer!=='Unvisited regions'||!st.checks[r.slug]);
 const pinLayer=['All','My waypoints'].includes(layer);
 const visiblePins=st.pins.filter(p=>p.id===pin?.id||(pinLayer&&matches(p)));
 const select=item=>setParams(item.id?{pin:item.id}:{region:item.slug},{replace:true});
 const center=useCallback((target,moveFocus)=>{
  if(!target||!canvas.current||!stage.current)return;
  const viewport=canvas.current, surface=stage.current;
  setZoom(1);
  setPan({
   x:viewport.clientWidth/2-surface.offsetLeft-surface.offsetWidth*target.x/100,
   y:viewport.clientHeight/2-surface.offsetTop-surface.offsetHeight*target.y/100,
  });
  if(moveFocus){
   viewport.scrollIntoView({block:'start',behavior:'instant'});
   viewport.focus({preventScroll:true});
  }
 },[setZoom,setPan]);
 useEffect(()=>{
  if(!page.perspective&&hash==='#atlas-map'&&pin)center(pin,false);
 },[hash,page.perspective,pin,center]);
 const begin=e=>{if(e.target.closest('button')){if(SIGNAL)moved.current=false;return;}if(adding)return;drag.current={x:e.clientX,y:e.clientY,pan};moved.current=false;e.currentTarget.setPointerCapture(e.pointerId);};
 const move=e=>{
  if(!drag.current)return;
  const dx=e.clientX-drag.current.x,dy=e.clientY-drag.current.y;
  if(Math.abs(dx)+Math.abs(dy)>4)moved.current=true;
  const origin=drag.current.pan;
  if(!SIGNAL||!canvas.current||!stage.current){setPan({x:origin.x+dx,y:origin.y+dy});return;}
  // A fitted atlas cannot be dragged into empty space. A deliberately centred
  // waypoint remains reachable, even when it lies near the edge of the grid.
  const bound=(viewportSize,stageSize,from)=>Math.max(Math.abs(from),0,(stageSize*zoom-viewportSize)/2);
  const x=bound(canvas.current.clientWidth,stage.current.offsetWidth,origin.x);
  const y=bound(canvas.current.clientHeight,stage.current.offsetHeight,origin.y);
  const clamp=(value,limit)=>Math.max(-limit,Math.min(limit,value));
  setPan({x:clamp(origin.x+dx,x),y:clamp(origin.y+dy,y)});
 };
 const place=(x,y)=>{if(x>=0&&x<=100&&y>=0&&y<=100){setDraft({title:'',body:'',x,y});setAdding(false);}};
 const drop=e=>{if(!adding||page.perspective)return;const rect=plane.current.getBoundingClientRect();const x=Math.round((e.clientX-rect.left)/rect.width*1000)/10,y=Math.round((e.clientY-rect.top)/rect.height*1000)/10;place(x,y);};
 const mapUrl=path=>SIGNAL?{pathname:path,search:params.toString()}:path;
 const zoomControls=<div className="atlas-controls" role={SIGNAL?'group':undefined} aria-label={SIGNAL?'Map scale and position':undefined}>
  <button type="button" data-testid="map-zoom-out" aria-label="Zoom out" onClick={()=>setZoom(z=>Math.max(.6,z-.2))}><Minus size={20}/></button>
  <span data-testid="map-zoom-value">{Math.round(zoom*100)}%</span>
  <button type="button" data-testid="map-zoom-in" aria-label="Zoom in" onClick={()=>setZoom(z=>Math.min(3,z+.2))}><Plus size={20}/></button>
  <button type="button" data-testid="map-recenter" aria-label="Recenter map" onClick={()=>{setPan({x:0,y:0});setZoom(1);moved.current=false;}}><LocateFixed size={20}/></button>
 </div>;
 const savedWaypoints=<Link to="/pins" className="btn btn-ghost" data-testid="map-saved-pins">Saved waypoints ({st.pins.length})</Link>;
 const toolbar=<div className="map-toolbar"><div className="seg"><Link data-testid="map-2d-link" to={mapUrl('/map')} aria-current={!page.perspective?'page':undefined} className={!page.perspective?'active':''}>2D atlas</Link><Link data-testid="map-3d-link" to={mapUrl('/map/3d')} aria-current={page.perspective?'page':undefined} className={page.perspective?'active':''}>Perspective</Link></div>{!SIGNAL&&savedWaypoints}<button type="button" disabled={page.perspective} aria-pressed={SIGNAL?adding:undefined} className={`btn ${adding?'btn-lime':'btn-peach'}`} data-testid="map-add-pin" onClick={()=>setAdding(!adding)}>{adding?(SIGNAL?'Cancel waypoint':'Tap the grid to place a pin'):'Add waypoint'}</button></div>;
 const caption=<p className="atlas-caption" data-testid="map-disclaimer">Atlas grid · Approximate positions · Drag to pan</p>;
 const sidebar=<aside className="atlas-sidebar" aria-label="Regions, layers and waypoints"><label className="field">Find a region or waypoint<input ref={mapSearch} data-testid="map-search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Vice City, Keys…"/></label><SiteSelectField label="Layers" testId="map-layer" value={layer} onValueChange={setLayer} options={['All','Regions','My waypoints','Unvisited regions']}/><div className="atlas-region-list">{visibleRegions.map(r=><button key={r.slug} className={selected?.slug===r.slug?'active':''} data-testid={`map-region-${r.slug}`} aria-pressed={SIGNAL?selected?.slug===r.slug:undefined} onClick={()=>select(r)}><MapPin size={14}/>{r.title}{st.checks[r.slug]&&<Check size={14}/>}</button>)}{visiblePins.map(p=><button key={p.id} className={p.id===pin?.id?'active':undefined} aria-pressed={p.id===pin?.id} data-testid={`map-pin-list-${p.id}`} onClick={()=>select(p)}><MapPin size={14}/>{p.title}</button>)}</div>
 {SIGNAL&&savedWaypoints}
 {draft?<PinEditor draft={draft} setDraft={setDraft} onCancel={()=>setDraft(null)} onSave={()=>{const id=crypto.randomUUID();st.saveItem('pins',{...draft,id,title:draft.title.trim()});setDraft(null);setParams({pin:id});}}/>:requestedPin&&!pin?<p className="muted" role="status" data-testid="map-missing-pin">This waypoint isn’t saved in this browser.</p>:selected&&<div className="atlas-selected" data-testid="region-panel"><span>{selected.id?'YOUR WAYPOINT':'REGION DOSSIER'}</span><h2 data-testid="region-title">{selected.title}</h2><p>{selected.summary||selected.body}</p>
 {pin&&(page.perspective?<Link className="btn btn-ghost" to={`/map?pin=${encodeURIComponent(pin.id)}#atlas-map`}>Center in the 2D atlas</Link>:<button type="button" className="btn btn-ghost" data-testid="map-focus-waypoint" onClick={()=>center(pin,true)}><LocateFixed size={15} aria-hidden="true"/>Center on waypoint</button>)}
 {pin&&(!pinLayer||!matches(pin))&&<p className="muted">The selected waypoint stays visible while you filter the map.</p>}
 {!selected.id&&<><button className={`btn ${st.checks[selected.slug]?'btn-lime':'btn-ghost'}`} data-testid="map-mark-visited" aria-pressed={!!st.checks[selected.slug]} onClick={()=>st.toggleCheck(selected.slug)}><Check size={15}/>{st.checks[selected.slug]?'Visited':'Mark visited'}</button><Link to={`/locations/${selected.slug}`} className="small-link" data-testid="region-detail-link">Read the region dossier →</Link></>}</div>}
 </aside>;
 const map=<div className={SIGNAL?'sg-atlas-map':undefined}>
 {SIGNAL&&<div className="sg-atlas-tools">
  {zoomControls}
  <button type="button" className="btn btn-ghost" onClick={()=>mapSearch.current?.focus()} data-testid="map-focus-filters">Find on map</button>
 </div>}
 {SIGNAL&&adding&&<div className="sg-atlas-placing"><span>Tap the grid to place a waypoint.</span> <button type="button" className="btn btn-ghost" onClick={()=>place(50,50)}>Place at grid center</button></div>}
 <div className={`atlas-viewport ${page.perspective?'perspective-view':''} ${adding?'adding-pin':''}`} ref={canvas} id="atlas-map" tabIndex={-1} aria-label="Leonida illustrated atlas" data-testid="map-canvas" onPointerDown={begin} onPointerMove={move} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null} onWheel={e=>setZoom(z=>Math.max(.6,Math.min(3,z-e.deltaY*.001)))}>
 <div ref={stage} className="atlas-stage" style={{transform:`translate(${pan.x}px,${pan.y}px) scale(${zoom})`}}><div ref={plane} className="atlas-plane" data-testid="map-plane" onClick={drop} style={{transform:page.perspective?`rotateX(${tilt}deg) rotateZ(${angle}deg)`:'none'}}><img {...stillProps("map","(max-width: 700px) 85vw, 54vw")} alt="" aria-hidden="true" draggable="false"/><div className="atlas-coordinate-grid" aria-hidden="true"/>
 {visibleRegions.map(r=><button key={r.slug} style={{left:`${r.x}%`,top:`${r.y}%`}} className={`atlas-marker ${selected?.slug===r.slug?'selected':''}`} data-testid={`map-marker-${r.slug}`} aria-pressed={SIGNAL?selected?.slug===r.slug:undefined} aria-label={r.title} onClick={e=>{e.stopPropagation();if(!moved.current||(SIGNAL&&e.detail===0))select(r);}}><span/><b>{r.title.replace(' National Park','')}</b></button>)}
 {visiblePins.map(p=><button key={p.id} style={{left:`${p.x}%`,top:`${p.y}%`}} className={`atlas-marker custom-marker${p.id===pin?.id?" selected":""}`} data-testid={`map-custom-pin-${p.id}`} aria-pressed={p.id===pin?.id} aria-label={p.title} onClick={e=>{e.stopPropagation();select(p);}}><MapPin size={25}/><b>{p.title}</b></button>)}
 </div></div>{!SIGNAL&&<><div className="atlas-controls"><button data-testid="map-zoom-in" aria-label="Zoom in" onClick={()=>setZoom(z=>Math.min(3,z+.2))}><Plus size={20}/></button><span data-testid="map-zoom-value">{Math.round(zoom*100)}%</span><button data-testid="map-zoom-out" aria-label="Zoom out" onClick={()=>setZoom(z=>Math.max(.6,z-.2))}><Minus size={20}/></button><button data-testid="map-recenter" aria-label="Recenter map" onClick={()=>{setPan({x:0,y:0});setZoom(1);}}><LocateFixed size={20}/></button></div>{caption}</>}</div>
 {SIGNAL&&caption}
 {page.perspective&&<div className="perspective-controls"><div className="field">Rotation<Slider thumbLabel="Rotation" className="hub-map-slider" data-testid="map-rotation" min={-90} max={90} value={[angle]} onValueChange={([value])=>setAngle(value)}/></div><div className="field">Tilt<Slider thumbLabel="Tilt" className="hub-map-slider" data-testid="map-tilt" min={0} max={60} value={[tilt]} onValueChange={([value])=>setTilt(value)}/></div></div>}
 </div>;
 return <div data-testid="map-page"><PageHeading page={page} compact/><div className="directory-body map-body">{toolbar}
 <div className="atlas-layout">{SIGNAL?<>{map}{sidebar}</>:<>{sidebar}{map}</>}</div>
 <ContentNotice text="The official GTA VI screenshot is a decorative backdrop, not a game map. Markers retain their approximate atlas-grid positions. Switch to 2D to add a waypoint."/></div></div>;
}
