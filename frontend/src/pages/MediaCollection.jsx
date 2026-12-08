import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight, Copy, ExternalLink, Eye, Play } from 'lucide-react';
import { useStore } from '../lib/store';
import { SIGNAL } from '../signal/mode';
import { SignalMediaLead, SignalMediaTabs } from '../signal/Signal';
import { still, stillProps } from '../lib/images';
import { FEATURED_STILLS, OFFICIAL_STILLS, ROCKSTAR_SCREENSHOTS } from '../data/officialStills.mjs';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { OFFICIAL_VIDEO_PAGE, OFFICIAL_CLIPS, MEDIA_ARCHIVES, MEDIA_COLLECTIONS, MEDIA_DECKS, archiveUrl, galleryKeys, mediaStill } from './mediaCollection.mjs';
import ArtworkFormatExplorer from './ArtworkFormatExplorer';
import './mediaCollection.css';

const ARTWORK='https://www.rockstargames.com/VI/media/artwork-wallpapers';
const PS='https://www.playstation.com/en-us/games/grand-theft-auto-vi/';
const OFFICIAL_VIDEOS=[
 {id:'rz1B4B2yBZY',title:'Launch Trailer',art:'duo',duration:'1:29',date:'October 15, 2026',url:'https://www.rockstargames.com/VI/launch-trailer'},
 {id:'tJbzMqJGH4k',title:'An Extended Look',art:'vice-city',duration:'26:48',date:'August 27, 2026'},
 {id:'VQRLujxTm3c',title:'Trailer 2',art:'guide',duration:'2:47',date:'May 6, 2025'},
 {id:'QdBZY2fkU-0',title:'Trailer 1',art:'hero',duration:'1:31',date:'December 4, 2023'},
];
const RELEASE_VIDEO={
 id:'55kss26g',title:'Grand Theft Auto VI: Out Now',duration:'0:30',date:'November 19, 2026',
 url:'https://www.rockstargames.com/VI/out-now',
 player:'https://www.rockstargames.com/videoplayer?autoplay=false&embed=&id=55kss26g&locale=en_us',
 poster:'https://www.rockstargames.com/VI/_next/static/media/pre-load.0zuzm7cd1f3h1.jpg?akim=1&imdensity=1&imwidth=1440',
};
const Ext=({href,children,id})=><a href={href} target="_blank" rel="noopener noreferrer" className="external-link" data-testid={id}>{children}<ExternalLink size={14} aria-hidden="true"/></a>;
function focusMediaClose(event) {
 const close=event.target.querySelector('button[data-testid$="-close"]');
 if(!close)return;
 event.preventDefault();
 close.focus({preventScroll:true});
}
function returnToMediaCard(event, opener, fallback) {
 const target=opener.current?.isConnected?opener.current:fallback.current;
 if(!target)return;
 event.preventDefault();
 requestAnimationFrame(()=>target?.isConnected&&target.focus({preventScroll:true}));
 opener.current=null;
}
const itemFor=key=>mediaStill(key)||still(key);
const mediaImage=(key,sizes)=>{
 if(Object.hasOwn(OFFICIAL_STILLS,key))return stillProps(key,sizes);
 const file=mediaStill(key)?.file;
 if(!file)return {};
 const at=width=>`https://www.rockstargames.com${file}?akim=1&imdensity=1&imwidth=${width}`;
 return {src:at(640),srcSet:[360,640,1440].map(width=>at(width)+' '+width+'w').join(', '),sizes,decoding:'async'};
};
function MediaShelfTitle({id,title,count,to,linkLabel}) {
 return <div className="sg-media-shelf-head collection-shelf-title"><h2 id={id}>{title} <span className="collection-count">{count}</span></h2>
  {to&&<Link to={to} aria-label={linkLabel}>{count} <ArrowUpRight size={17} aria-hidden="true"/></Link>}</div>;
}
function ClipVideo({clip}) {
 const [error,setError]=useState(false);
 if(error)return <p className="collection-video-fallback">This clip could not load here. Open the publisher’s video below.</p>;
 return <video key={clip.id} src={clip.video} poster={clip.poster} controls playsInline preload="none" className="media-video-frame" aria-label={clip.title} onError={()=>setError(true)}/>;
}
const featuredVideos=[RELEASE_VIDEO,...OFFICIAL_VIDEOS];
const watchPath=(video,clip=false)=>'/media/videos?'+(clip?'clip':'video')+'='+encodeURIComponent(video.id);
const videoCover=(video,sizes)=>video.poster?{src:video.poster}:stillProps(video.art,sizes);
function VideoCards({videos,onSelect,clips=false}){
 return <div className="media-gallery sg-watch-grid" data-testid={clips?'official-clip-grid':'official-video-grid'}>
  {videos.map(video=><button type="button" key={video.id} data-watch-id={video.id} aria-label={(clips?'Open clip: ':'Open video: ')+video.title} onClick={event=>onSelect(event,video,clips)}>
   <img {...videoCover(video,'(max-width: 700px) 90vw, 32vw')} alt="" loading="lazy"/>
   <span className="sg-media-play" aria-hidden="true"><Play size={20} fill="currentColor"/></span>
   {video.duration&&<small className="sg-watch-duration">{video.duration}</small>}
   <span><span><strong>{video.title}</strong><small>{clips?'Rockstar clip':video.date}</small></span><ArrowUpRight size={17} aria-hidden="true"/></span>
  </button>)}
 </div>;
}
function WatchStage({video}){
 const [activated,activate]=useState(false);
 const stage=useRef(null);
 return <div ref={stage} className="collection-watch-stage" data-testid="official-video-player">
  {activated?(video.video?<ClipVideo clip={video}/>:<iframe className="media-video-frame" title={video.title}
   src={video.player||'https://www.youtube-nocookie.com/embed/'+video.id+'?autoplay=0'} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>):
   <button type="button" aria-label={'Load player for '+video.title} onClick={()=>{activate(true);requestAnimationFrame(()=>{
    const target=stage.current?.querySelector('video,iframe');
    target?.focus({preventScroll:true});
   });}}>
    <img {...videoCover(video,'(max-width: 700px) 95vw, 1120px')} alt="" fetchPriority="high"/>
    <span><Play size={22} fill="currentColor" aria-hidden="true"/> Load player</span>
   </button>}
 </div>;
}
function OfficialVideos({compact=false}) {
 const navigate=useNavigate();
 const {hash,state}=useLocation();
 const [params]=useSearchParams();
 const clipId=compact?null:params.get('clip');
 const videoId=compact?null:params.get('video');
 const current=(clipId&&OFFICIAL_CLIPS.find(item=>item.id===clipId))||(videoId&&featuredVideos.find(item=>item.id===videoId));
 const opener=useRef(null), title=useRef(null), previous=useRef(null);
 const select=(event,video,clip)=>{
  if(!current)opener.current=event.currentTarget.dataset.watchId;
  navigate(watchPath(video,clip),{replace:!!current,state:{watchFrom:current?state?.watchFrom:!compact}});
 };
 const returnToCollection=event=>{
  if(!state?.watchFrom||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return;
  event.preventDefault();navigate(-1);
 };
 useEffect(()=>{
  let frame=0;
  if(current){
   frame=requestAnimationFrame(()=>{
    title.current?.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'});
   });
  }else if(!compact&&previous.current){
   const origin=opener.current;
   opener.current=null;
   frame=requestAnimationFrame(()=>{
    const target=[...document.querySelectorAll('button[data-watch-id]')].find(button=>button.dataset.watchId===origin);
    (target||title.current)?.focus({preventScroll:true});
   });
  }else if(!compact&&hash==='#short-clips'){
   frame=requestAnimationFrame(()=>document.getElementById('short-clips')?.scrollIntoView());
  }
  previous.current=current?.id;
  return ()=>cancelAnimationFrame(frame);
 },[current,compact,hash]);
 const videos=(compact?featuredVideos.slice(0,3):featuredVideos).filter(video=>video!==current);
 const clips=(compact?OFFICIAL_CLIPS.slice(0,3):OFFICIAL_CLIPS).filter(video=>video!==current);
 const currentExternal=current&&(current.video||current.url||'https://www.youtube.com/watch?v='+current.id);
 return <>
  {current?<article className="collection-watch-page" data-testid="video-watch-page">
   <Link to="/media/videos" className="collection-watch-return" onClick={returnToCollection}>← All videos</Link>
   <div className="collection-watch-grid">
    <WatchStage key={current.id} video={current}/>
    <div className="collection-watch-copy">
     <p className="sg-label">{clipId?'ROCKSTAR SHORT CLIP':'ROCKSTAR VIDEO'}</p>
     <h1 ref={title} tabIndex={-1}>{current.title}</h1>
     {current.date&&<p>{current.date} · {current.duration}</p>}
     <Ext href={currentExternal} id="official-video-fallback">Open the publisher’s video</Ext>
     {current.path&&<Link className="collection-subject-link" to={current.path}>Read the character profile <ArrowUpRight size={14} aria-hidden="true"/></Link>}
    </div>
   </div>
  </article>:!compact&&<header className="collection-watch-index">
   <h1 ref={title} tabIndex={-1}>Videos <small>{featuredVideos.length}</small></h1>
   <p>Trailers and other videos published by Rockstar Games.</p>
  </header>}
  <section className={compact?'sg-media-shelf':undefined} aria-labelledby={compact||current?'sg-recent-video':undefined}>
   {(compact||current)&&<MediaShelfTitle id="sg-recent-video" title={compact?'Video highlights':'More videos'} count={compact?featuredVideos.length:videos.length} to={compact?'/media/videos':undefined} linkLabel={`Browse all ${featuredVideos.length} videos`}/>}
   <VideoCards videos={videos} onSelect={select}/>
  </section>
  <section className="sg-media-shelf" id="short-clips" aria-labelledby="short-clips-title">
   <MediaShelfTitle id="short-clips-title" title="Short clips" count={current?clips.length:OFFICIAL_CLIPS.length} to={compact?'/media/videos#short-clips':undefined} linkLabel={`See all ${OFFICIAL_CLIPS.length} clips`}/>
   <VideoCards videos={clips} onSelect={select} clips/>
   {!compact&&<p className="collection-download"><Ext href={MEDIA_ARCHIVES.clips} id="media-official-clip-zip">Clip collection ZIP at Rockstar</Ext></p>}
  </section>
  {!compact&&<div className="still-gallery-sources"><Ext href={OFFICIAL_VIDEO_PAGE} id="media-official-rockstar">Rockstar’s official media</Ext><Ext href={PS} id="media-official-playstation">PlayStation media</Ext></div>}
 </>;
}
function LegacyVideos(){
 const [current,select]=useState(null);
 return <>
  <div className="media-gallery" data-testid="official-video-grid">{OFFICIAL_VIDEOS.map(video=><button type="button" key={video.id} aria-label={'Play '+video.title} onClick={()=>select(video)}>
   <img {...videoCover(video,'(max-width: 700px) 90vw, 32vw')} alt="" loading="lazy"/><span>{video.title} · {video.duration}<ArrowUpRight size={17} aria-hidden="true"/></span>
  </button>)}</div>
  <Dialog open={!!current} onOpenChange={open=>!open&&select(null)}>
   <DialogContent className="companion-dialog media-lightbox glass-lightbox" data-testid="official-video-player">
    {current&&<><DialogTitle>{current.title}</DialogTitle><DialogDescription>Published by Rockstar Games.</DialogDescription>
     <iframe className="media-video-frame" title={current.title} src={'https://www.youtube-nocookie.com/embed/'+current.id+'?autoplay=0'} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>
     <Ext href={current.url||'https://www.youtube.com/watch?v='+current.id} id="official-video-fallback">Open the publisher’s video</Ext></>}
   </DialogContent>
  </Dialog>
 </>;
}

function GalleryShare({image,scope}) {
 const [status,setStatus]=useState('');
 const location=useLocation();
 const direct=new URL(window.location.href);
 const galleryPath=location.pathname==='/media/artwork'?'/media/artwork':'/media/screenshots';
 direct.pathname=window.location.pathname.slice(0,window.location.pathname.lastIndexOf(location.pathname))+galleryPath;
 direct.search='';
 direct.hash='';
 direct.searchParams.set('image',image);
 if(scope!=='all')direct.searchParams.set('collection',scope);
 const copy=async()=>{
  try {await navigator.clipboard.writeText(direct.href);setStatus('Link copied');}
  catch {setStatus('manual');}
 };
 return <div className="collection-share">
  <button type="button" className="btn btn-ghost" onClick={copy}><Copy size={15} aria-hidden="true"/> Share image</button>
  {status==='manual'?<label>Share link<input value={direct.href} readOnly onFocus={event=>event.currentTarget.select()}/></label>:<span role="status">{status}</span>}
 </div>;
}
function GalleryThumbs({keys,active,onSelect,canShow}) {
 const ref=useRef(null);
 useEffect(()=>{
  const strip=ref.current, cell=strip?.querySelector('[aria-current=true]');
  if(strip&&cell){
   const box=strip.getBoundingClientRect(), selected=cell.getBoundingClientRect();
   if(selected.left<box.left||selected.right>box.right)strip.scrollLeft+=selected.left-box.left-(box.width-selected.width)/2;
  }
 },[active]);
 return <div ref={ref} className="collection-thumbs" aria-label="Gallery thumbnails" role="group">
  {keys.map((key,i)=><button type="button" key={key} aria-current={key===active?'true':undefined} aria-label={canShow(key)?itemFor(key).title:`Hidden image ${i+1}`} onClick={()=>onSelect(key)}>
   {canShow(key)?<img {...mediaImage(key,'80px')} alt="" loading="lazy"/>:<Eye size={16} aria-hidden="true"/>}
  </button>)}
 </div>;
}

export function MediaPage({ page }) {
 const tab=page.mediaTab||'artwork';
 const overview=SIGNAL&&page.path==='/media';
 const launchGallery=SIGNAL&&tab==='screenshots';
 const gallery=SIGNAL&&tab!=='videos';
 const spoilerAllowed=useStore().spoilers;
 const [params,setParams]=useSearchParams();
 const [legacyActive,setLegacyActive]=useState(null);
 const [revealed,setRevealed]=useState(()=>new Set());
 const opener=useRef(null), fallback=useRef(null);
 const printFormat=params.get('format')==='print';
 const requestedScope=params.get('collection');
 const validScope=MEDIA_COLLECTIONS.some(([id])=>id===requestedScope)?requestedScope:null;
 const requestedImage=params.get('image');
 const scope=launchGallery?(validScope||'all'):'all';
 const keys=launchGallery?galleryKeys(scope):tab==='artwork'?FEATURED_STILLS:Object.keys(OFFICIAL_STILLS);
 const shown=overview?keys.slice(0,3):keys;
 const activeKey=gallery?(keys.includes(requestedImage)?requestedImage:null):legacyActive;
 const canShow=key=>!itemFor(key)?.spoiler||spoilerAllowed||revealed.has(key);
 const selectImage=key=>{
  if(!gallery){setLegacyActive(key);return;}
  setParams(current=>{const next=new URLSearchParams(current);if(key)next.set('image',key);else next.delete('image');return next;},{replace:true,preventScrollReset:true});
 };
 const setScope=id=>setParams(current=>{
  const next=new URLSearchParams(current);next.delete('image');
  if(id==='all')next.delete('collection');else next.set('collection',id);
  return next;
 },{replace:true,preventScrollReset:true});
 const browse=offset=>{
  const i=keys.indexOf(activeKey);
  if(i>=0&&keys.length>1)selectImage(keys[(i+offset+keys.length)%keys.length]);
 };
 const arrows=event=>{
  if(event.defaultPrevented||event.altKey||event.metaKey||event.ctrlKey||event.shiftKey||event.target.matches('input,textarea'))return;
  if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
  event.preventDefault();browse(event.key==='ArrowLeft'?-1:1);
 };
 const paintTile=(key,feature=false)=>{
  const item=itemFor(key), safe=canShow(key);
  return <button key={key} type="button" data-testid={safe?`gallery-open-${key}`:undefined} onClick={event=>{opener.current=event.currentTarget;selectImage(key);}}>
   {safe?<img {...mediaImage(key,feature?"(max-width: 700px) 90vw, 76vw":"(max-width: 700px) 48vw, 29vw")} alt={item.alt} loading={feature?"eager":"lazy"}/>:<span className="collection-spoiler-art"><Eye size={23} aria-hidden="true"/> Hidden image</span>}
   {feature&&safe?<span className="sg-gallery-feature-copy"><small>THE LEONIDA IMAGE ARCHIVE</small><strong>{item.title}</strong><b>Open the gallery <ArrowUpRight size={17} aria-hidden="true"/></b></span>:<span>{safe?item.title:'Spoiler protected'}<ArrowUpRight size={17} aria-hidden="true"/></span>}
  </button>;
 };
 const shotsScope=scope==='all'?Object.keys(MEDIA_DECKS):[scope];
 const archive=archiveUrl(scope);
 return <section className={SIGNAL?'sg-media-library':undefined} data-testid="media-page">
  {SIGNAL&&<SignalMediaTabs/>}
  {overview&&<><h1 className="sr-only">{page.title}</h1><SignalMediaLead/>
    <section className="sg-media-shelf" aria-label="Recent videos"><OfficialVideos compact/></section>
    <MediaShelfTitle id="sg-recent-stills" title="From the gallery" count={galleryKeys('all').length} to="/media/screenshots" linkLabel="Browse all screenshots"/>
  </>}
  {gallery&&tab==='artwork'&&!overview&&<ArtworkFormatExplorer key={printFormat?'print':'browse'} startPrint={printFormat}/>}
  {tab==='videos'?(SIGNAL?<OfficialVideos/>:<LegacyVideos/>):<>
   {launchGallery?<div className="collection-gallery">
    <div className="collection-toolbar-title">
     <h2 tabIndex="-1" ref={fallback}>Browse the archive <span className="collection-count">{shown.length}</span></h2>
     {archive&&<p className="collection-download"><Ext href={archive} id="media-official-screenshot-zip">{scope==='ultimate'?'Ultimate Edition screenshots ZIP':scope==='vintage'?'Vintage Vice City screenshots ZIP':'Full screenshots ZIP at Rockstar'}</Ext></p>}
    </div>
    <div className="collection-filters" role="group" aria-label="Screenshot collections">
     {MEDIA_COLLECTIONS.map(([id,label])=><button type="button" key={id} aria-pressed={scope===id} onClick={()=>setScope(id)}>{label} <small>{galleryKeys(id).length}</small></button>)}
    </div>
    {scope==='all'&&<div className="media-gallery sg-launch-grid">{paintTile('hero',true)}</div>}
    {shotsScope.map(id=>{
     const rows=MEDIA_DECKS[id].filter(([key])=>scope!=='all'||key!=='hero');
     const grouped=[...new Set(rows.map(([,subject])=>subject))];
     return <section className="collection-deck" key={id} aria-labelledby={`collection-${id}`}>
      <MediaShelfTitle id={`collection-${id}`} title={MEDIA_COLLECTIONS.find(([key])=>key===id)[1]} count={rows.length}/>
      {grouped.map(subject=><section className="collection-subdeck" key={subject} aria-label={subject}>
        <h3>{subject}</h3><div className="media-gallery">{rows.filter(([,name])=>name===subject).map(([key])=>paintTile(key))}</div>
       </section>)}
     </section>;
    })}
   </div>:<div className="media-gallery">{shown.map(key=>paintTile(key))}</div>}
   {!overview&&<div className="still-gallery-sources"><p>Official Grand Theft Auto VI promotional screenshots. Images © Rockstar Games.</p>
    <Ext href={ROCKSTAR_SCREENSHOTS} id="media-official-rockstar">Rockstar screenshot gallery</Ext>
    <Ext href={ARTWORK} id="media-official-artwork">Official artwork downloads</Ext>
    <Ext href={PS} id="media-official-playstation">PlayStation media</Ext>
   </div>}
  </>}
  {tab!=='videos'&&<Dialog open={!!activeKey} onOpenChange={value=>!value&&selectImage(null)}>
   <DialogContent className={`companion-dialog media-lightbox glass-lightbox ${SIGNAL?'sg-media-inspector sg-still-inspector collection-inspector':''}`} data-testid="media-lightbox"
    onKeyDown={SIGNAL?arrows:undefined} onOpenAutoFocus={SIGNAL?focusMediaClose:undefined}
    onCloseAutoFocus={SIGNAL?event=>returnToMediaCard(event,opener,fallback):undefined}>
    {activeKey&&(()=>{
     const item=itemFor(activeKey), safe=canShow(activeKey), name=safe?item.title:'Spoiler-protected image';
     const title=<><DialogTitle>{name}</DialogTitle><DialogDescription>{safe?'Official GTA VI screenshot © Rockstar Games.':'The image is hidden until you choose to reveal it.'}</DialogDescription></>;
     const art=safe?<img {...mediaImage(activeKey,"(max-height: 520px) and (min-width: 590px) 65vw, (max-width: 700px) 94vw, 820px")} alt={item.alt}/>:<button type="button" className="btn btn-ghost" onClick={()=>setRevealed(prev=>new Set([...prev,activeKey]))}>Reveal this image</button>;
     if(!SIGNAL)return <>{title}{art}</>;
     return <>
      <header className="sg-inspector-heading">{title}</header>
      <figure className="sg-inspector-stage">{art}</figure>
      <footer className="sg-inspector-tools collection-inspector-tools">
       <div className="collection-inspector-nav">
        <span className="sg-inspector-count" aria-hidden="true">{String(keys.indexOf(activeKey)+1).padStart(2,'0')} / {String(keys.length).padStart(2,'0')}</span>
        <span className="sr-only" aria-live="polite" aria-atomic="true">{name}. Image {keys.indexOf(activeKey)+1} of {keys.length}.</span>
        {keys.length>1&&<div className="sg-inspector-pager">
         <button data-testid="gallery-previous" type="button" className="btn btn-ghost" onClick={()=>browse(-1)}><ChevronLeft size={17} aria-hidden="true"/> Previous</button>
         <button data-testid="gallery-next" type="button" className="btn btn-peach" onClick={()=>browse(1)}>Next <ChevronRight size={17} aria-hidden="true"/></button>
        </div>}
       </div>
       <GalleryThumbs keys={keys} active={activeKey} onSelect={selectImage} canShow={canShow}/>
       {safe&&<div className="collection-inspector-links">
        <GalleryShare key={activeKey} image={activeKey} scope={scope}/>
        {item.links?.map(([to,label])=><Link className="collection-subject-link" to={to} key={to}>{label} <ArrowUpRight size={14} aria-hidden="true"/></Link>)}
       </div>}
      </footer>
     </>;
    })()}
    {!SIGNAL&&<div className="dialog-actions">
     <button data-testid="gallery-previous" type="button" className="btn btn-ghost" onClick={()=>browse(-1)}>Previous</button>
     <button data-testid="gallery-next" type="button" className="btn btn-peach" onClick={()=>browse(1)}>Next</button>
    </div>}
   </DialogContent>
  </Dialog>}
 </section>;
}
