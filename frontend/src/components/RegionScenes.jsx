import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Image as ImageIcon } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from './ui/dialog';
import { entryPath } from '../lib/api';
import { regionScenes, regionSceneSource, regionSceneUrl } from '../data/regionScenes.mjs';
import './regionScenes.css';

const order=['vice-city','leonida-keys','grassrivers','port-gellhorn','ambrosia','mount-kalaga'];
export function hasRegionScenes(entry){return entry.category==='mapa'&&Object.hasOwn(regionScenes,entry.slug)&&!entry.spoiler&&!entry.retired;}

function ScenePhoto({shot,large}){
 const [failed,fail]=useState(false);
 const [label,alt,file]=shot;
 if(failed)return <span className="region-scene-image-missing"><ImageIcon size={20} aria-hidden="true"/>{large?'Preview unavailable':'Image unavailable'}</span>;
 return <img src={regionSceneUrl(file,large?1440:640)} srcSet={(large?[640,960,1440]:[360,640,960]).map(width=>regionSceneUrl(file,width)+' '+width+'w').join(', ')}
  sizes={large?'(max-width: 700px) 95vw, 950px':'(max-width: 700px) 92vw, 54vw'} alt={alt} loading={large?'eager':'lazy'} decoding="async" onError={()=>fail(true)}/>;
}

export default function RegionScenes({entry,entries}){
 const [active,select]=useState(null);
 const opener=useRef(null);
 const title=useRef(null);
 const shots=regionScenes[entry.slug];
 const visible=order.map(slug=>entries.find(record=>record.slug===slug&&record.published&&hasRegionScenes(record))).filter(Boolean);
 const current=visible.findIndex(record=>record.slug===entry.slug);
 const prev=visible[current-1],next=visible[current+1],selected=active===null?null:shots[active];
 const browse=step=>select(index=>(index+step+shots.length)%shots.length);
 return <section className="region-scenes" id="dossier-region-scenes" aria-labelledby="region-scenes-title">
  <header className="region-scenes-heading">
   <div><p>THE COMPANION ATLAS</p><h2 id="region-scenes-title" ref={title} tabIndex={-1}>A closer look</h2></div>
   <span>{shots.length} official stills</span>
  </header>
  <div className="region-scenes-grid">
   {shots.map((shot,index)=><figure key={shot[2]}>
    <button type="button" aria-label={'Enlarge '+shot[0]} onClick={event=>{opener.current=event.currentTarget;select(index);}}>
     <ScenePhoto shot={shot}/><span className="region-scenes-enlarge" aria-hidden="true"><ArrowUpRight size={18}/></span>
    </button>
    <figcaption><span>{String(index+1).padStart(2,'0')}</span>{shot[0]}</figcaption>
   </figure>)}
  </div>
  <p className="region-scenes-credit">Still images © <a href={regionSceneSource} target="_blank" rel="noreferrer">Rockstar Games <ArrowUpRight size={13} aria-hidden="true"/></a>.</p>
  <nav className="region-scenes-sequence" aria-label="Region chapters">
   {prev&&<Link to={entryPath(prev)}><ArrowLeft size={17} aria-hidden="true"/><span><small>Previous region</small><strong>{prev.title}</strong></span></Link>}
   {next&&<Link to={entryPath(next)}><span><small>Next region</small><strong>{next.title}</strong></span><ArrowRight size={17} aria-hidden="true"/></Link>}
  </nav>
  <Dialog open={selected!==null} onOpenChange={state=>!state&&select(null)}>
   <DialogContent className="companion-dialog media-lightbox sg-media-inspector region-scene-viewer" data-testid="region-scene-viewer"
    onOpenAutoFocus={event=>{const close=event.target.querySelector('[data-testid=region-scene-viewer-close]');if(close){event.preventDefault();close.focus();}}}
    onCloseAutoFocus={event=>{const target=opener.current?.isConnected?opener.current:title.current;if(target){event.preventDefault();target.focus({preventScroll:true});}}}
    onKeyDown={event=>{if(event.altKey||event.metaKey||event.ctrlKey||!['ArrowLeft','ArrowRight'].includes(event.key))return;event.preventDefault();browse(event.key==='ArrowLeft'?-1:1);}}>
    {selected&&<>
     <header className="sg-inspector-heading"><DialogTitle>{selected[0]}</DialogTitle><DialogDescription className="sr-only">{selected[1]}</DialogDescription></header>
     <figure className="sg-inspector-stage"><ScenePhoto key={selected[2]} shot={selected} large/></figure>
     <div className="sg-inspector-tools region-scene-controls">
      <button type="button" aria-label="Previous image" onClick={()=>browse(-1)}><ArrowLeft size={20} aria-hidden="true"/></button>
      <span aria-live="polite">{active+1} / {shots.length}</span>
      <button type="button" aria-label="Next image" onClick={()=>browse(1)}><ArrowRight size={20} aria-hidden="true"/></button>
      <a href={regionSceneSource} target="_blank" rel="noreferrer">Rockstar Games <ArrowUpRight size={13} aria-hidden="true"/></a>
     </div>
    </>}
   </DialogContent>
  </Dialog>
 </section>;
}
