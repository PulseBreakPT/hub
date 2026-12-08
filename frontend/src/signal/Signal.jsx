import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowDown, ArrowDownRight, ArrowRight, ArrowUp, ArrowUpRight, AudioLines, ChevronRight, Globe, BookOpen, CarFront, Crosshair, Compass, Flag, Grid2X2, Heart, House, Map, Menu, Search, UserRound, X } from 'lucide-react';
import { computeProgress, useStore } from '../lib/store';
import { entryPath, formatDate, useApi } from '../lib/api';
import { homeFeeds } from '../lib/homeFeed.mjs';
import { still, stillProps } from '../lib/images';
import { officialSubject } from '../lib/officialSubject.mjs';
import { directoryByKey, directoryCounts, directoryGroups, nestedKeys, rootKeys } from '../lib/directoryMenu.mjs';
import cheats from '../data/cheats.json';

const editorial=[
 ['/map','Map','Regions, points of interest and your waypoints.',Map,'map'],
 ['/vehicles','Garage','Models, variants and comparisons.',CarFront,'car'],
 ['/characters','Characters','Stories and connections across Leonida.',UserRound,'duo'],
 ['/missions','Missions','The story, chapter by chapter.',Flag,'guide'],
 ['/weapons','Weapons','Equipment and variants.',Crosshair,'weapons'],
 ['/radio','Radio','Stations, tracks and artists.',AudioLines,'music'],
 ['/guides','Guides','Find your next step.',BookOpen,'west-coast'],
 ['/progress','Progress','Your progress, saved on this device.',Compass,'property']
];
const regions=[
 ['/locations/vice-city','Vice City','vice-city'],
 ['/locations/leonida-keys','Leonida Keys','map'],
 ['/locations/grassrivers','Grassrivers','grassrivers'],
];
const photo=(key,sizes,props={})=><img {...stillProps(key,sizes)} alt={still(key).alt} {...props}/>;
const credit='https://www.rockstargames.com/VI/media/screenshots';
const cover={
 desktop:"poster_full.0az_iud2g3y4j.jpg",
 portrait:"poster_full.02ig6s_80ei58.jpg",
 square:"poster_full.17aay~zardo52.jpg",
};
const officialImage=(file,width)=>`https://www.rockstargames.com/VI/_next/static/media/${file}?akim=1&imdensity=1&imwidth=${width}`;
const artset=(file)=>[360,640,1024,1440,1920].map(w=>officialImage(file,w)+' '+w+'w').join(', ');
export function SignalSourceImage({subject,sizes,fallback,decorative=false,className,loading='lazy'}) {
 const [failed,setFailed]=useState(false);
 const image=officialSubject({dossier_subject_still:subject},sizes);
 if(!image||failed)return fallback?photo(fallback,sizes,{className,loading,...(decorative?{alt:''}:{})}):null;
 return <img {...image.props} alt={decorative?'':image.alt} className={className} loading={loading} decoding="async" onError={()=>setFailed(true)}/>;
}
function BannerArt({right=false}){
 return <svg className={`sg-banner-art ${right?'sg-banner-art--right':''}`} viewBox="0 0 310 66" preserveAspectRatio="xMinYMid slice" aria-hidden="true">
  <path fill="currentColor" d="M-21 62Q45-5 111-13Q71 10 54 28Q100 4 175 2Q129 20 97 37Q171 25 245 51Q174 45 136 50Q196 53 239 77L44 77ZM24 69Q105 52 193 73L231 82H8Z"/>
  <path fill="currentColor" d="M201 24q16-10 42-9q-13 6-21 12l-22 8 6-7-8 1z" opacity=".66"/>
 </svg>;
}
function Mark(){return <span className="sg-mark" aria-hidden="true"><span/>H<span/></span>;}
export function SignalOverlayBrand({label}) {return <><Mark/><span>{label}</span></>;}
const nav=[
 ['/','Home',House],['/map','Map',Map],['/sitemap','Index',Grid2X2],['/progress','Progress',Flag],
];
const formatMenuCount=new Intl.NumberFormat('en-US');
const STATIC_MENU=process.env.REACT_APP_STATIC_CATALOGUE==='true';
function DirectoryCount({value}){
 return Number.isInteger(value)?<span className="sg-cinema-count" data-count={value}>{formatMenuCount.format(value)}<span className="sr-only"> items</span></span>:null;
}
export function SignalChrome({onSearch,open,setOpen}){
 const st=useStore();
 const [levels,setLevels]=useState([]), [preview,setPreview]=useState('Explore');
 const group=levels.at(-1);
 const opener=useRef(null), directoryOrigins=useRef([]), submenuBack=useRef(null), menuBody=useRef(null);
 const index=useApi(STATIC_MENU&&open?'/menu-counts':null);
 const records=useApi(!STATIC_MENU&&open?'/entries':null);
 const counts=useMemo(()=>!open?null:STATIC_MENU?index.data?.[st.spoilers?'full':'public']:
  records.data?directoryCounts(records.data,st.spoilers,cheats):null,[open,index.data,records.data,st.spoilers]);
 const active=directoryGroups.find(item=>item.key===group);
 const scene=active||directoryGroups.find(item=>item.key===preview)||directoryGroups[0];
 const openDirectorySection=(event,item,replace=false)=>{
  directoryOrigins.current=replace?[event.currentTarget]:[...directoryOrigins.current,event.currentTarget];
  setLevels(replace?[item.key]:[...levels,item.key]);setPreview(item.key);
  menuBody.current?.scrollTo({top:0});requestAnimationFrame(()=>submenuBack.current?.focus({preventScroll:true}));
 };
 const back=()=>{const origin=directoryOrigins.current.pop();setLevels(levels.slice(0,-1));menuBody.current?.scrollTo({top:0});requestAnimationFrame(()=>origin?.focus());};
 const close=()=>setOpen(false);
 const openMenu=event=>{opener.current=event.currentTarget;directoryOrigins.current=[];setLevels([]);setPreview('Explore');setOpen(true);};
 return <>
 <aside className="sg-banner-slot" aria-label="Companion news"><Link className="sg-sunset-banner" to="/news"><BannerArt/><span>GRAND THEFT AUTO VI <i>·</i> THE COMPANION</span><BannerArt right/></Link></aside>
 <header className="sg-header" data-testid="signal-header">
  <Link to="/" className="sg-brand"><Mark/><span><strong>HUB<span>.</span></strong><small>LEONIDA COMPANION</small><span className="sr-only">Hub home</span></span></Link>
  <nav className="sg-top-nav" aria-label="Primary navigation">{editorial.slice(0,4).map(([to,label])=><NavLink key={to} to={to}>{label}</NavLink>)}</nav>
  <div className="sg-top-actions">
   <Link to="/favorites" className="sg-control sg-top-fav" aria-label="Favorites"><Heart size={20}/></Link>
   <button type="button" className="sg-control sg-search" data-testid="search-open-btn" onClick={onSearch}><Search size={16} aria-hidden="true"/><span>Search</span><kbd aria-hidden="true">Ctrl K</kbd></button>
   <button type="button" className="sg-control sg-menu-button" onClick={openMenu} aria-label="Open directory" aria-haspopup="dialog" aria-expanded={open}><span className="sg-menu-glyph" aria-hidden="true"><i/><i/></span></button>
  </div>
 </header>
 <nav className="sg-dock sg-dock-unified" aria-label="Mobile shortcuts" data-testid="signal-mobile-dock">
  {nav.map(([to,label,Icon])=><NavLink to={to} key={to} end={to==='/'} aria-label={label}><Icon size={21} strokeWidth={2} aria-hidden="true"/></NavLink>)}
  <button type="button" aria-label="More" data-testid="signal-menu-mobile" onClick={openMenu} aria-haspopup="dialog" aria-expanded={open}><Menu size={21} strokeWidth={2} aria-hidden="true"/></button>
 </nav>
 <Dialog.Root open={open} onOpenChange={setOpen}><Dialog.Portal>
  <Dialog.Overlay className="sg-veil"/>
  <Dialog.Content id="site-menu" className="sg-menu sg-menu-cinematic" data-testid="signal-menu" onCloseAutoFocus={event=>{
   event.preventDefault();
   const active=document.activeElement;
   requestAnimationFrame(()=>{if(!document.querySelector('[role=dialog][data-state=open]')&&!document.activeElement?.closest('main')){
     const dock=document.querySelector('[data-testid=signal-menu-mobile]');
     const source=opener.current;
     (active?.closest?.('main')?null:source?.getClientRects().length?source:dock?.getClientRects().length?dock:document.querySelector('.sg-menu-button'))?.focus({preventScroll:true});
   }});
  }}>
   <Dialog.Title className="sr-only">Navigation menu</Dialog.Title>
   <Dialog.Description className="sr-only">Browse the Hub’s pages, subcategories and preferences.</Dialog.Description>
   <div className="sg-cinema-stage" aria-hidden="true">
    <picture><source media="(min-width: 980px)" sizes="60vw" srcSet={stillProps(scene.art,'60vw').srcSet}/><img src={`${process.env.PUBLIC_URL || ''}/gta-vi-stills/${still(scene.art).local[0].name}`} alt="" loading="lazy" decoding="async"/></picture>
    <div><small>LEONIDA COMPANION</small><strong>{scene.label}</strong><p>{scene.note}</p></div>
   </div>
   <div className="sg-cinema-drawer">
    <div className="sg-cinema-head">
     {active?<div className="sg-cinema-crumb"><button type="button" ref={submenuBack} onClick={back}><ArrowRight size={17} aria-hidden="true"/>Back</button><span>{active.label}</span></div>:
     <Link to="/" className="sg-cinema-brand" onClick={close} aria-label="Hub home"><SignalOverlayBrand label="Leonida Companion"/></Link>}
     <Dialog.Close asChild><button type="button" className="sg-control" aria-label="Close menu"><X size={25} aria-hidden="true"/></button></Dialog.Close>
    </div>
    <div className="sg-cinema-scroll" ref={menuBody}>
     <nav className="sg-cinema-primary" hidden={!!active} aria-label="Explore the Hub">
      {rootKeys.map(key=>directoryByKey.get(key)).map(item=><div key={item.key} className="sg-cinema-row" onPointerEnter={()=>setPreview(item.key)} onFocus={()=>setPreview(item.key)}>
       {item.to?<NavLink to={item.to} onClick={close} end><span className="sg-cinema-item-title"><strong>{item.label}</strong><DirectoryCount value={counts?.groups[item.key]}/></span><small>{item.note}</small></NavLink>:
        <button className="sg-cinema-row-full" type="button" aria-expanded={group===item.key} aria-controls={`sg-cinema-${item.key.toLowerCase()}`} onClick={event=>openDirectorySection(event,item)}><span className="sg-cinema-item-title"><strong>{item.label}</strong><DirectoryCount value={counts?.groups[item.key]}/></span><small>{item.note}</small><ChevronRight size={20} aria-hidden="true"/></button>}
       {item.to&&<button type="button" className="sg-cinema-next" aria-label={`Browse ${item.label} pages`} aria-expanded={group===item.key}
        aria-controls={`sg-cinema-${item.key.toLowerCase()}`} onClick={event=>openDirectorySection(event,item)}>
        <ChevronRight size={20} aria-hidden="true"/>
       </button>}
      </div>)}
     </nav>
     {directoryGroups.map(item=><nav key={item.key} hidden={group!==item.key} className="sg-cinema-sub"
      id={`sg-cinema-${item.key.toLowerCase()}`} aria-label={`${item.label} pages`}>
       {item.children.slice(0,3).map(link=><NavLink key={link.to} end to={link.to} onClick={close}><span className="sg-cinema-item-title"><span className="sg-cinema-sub-label">{link.label}</span><DirectoryCount value={counts?.pages[link.to]}/></span><ArrowUpRight size={17} aria-hidden="true"/></NavLink>)}
       {(nestedKeys[item.key]||[]).map(key=>{const target=directoryByKey.get(key);return <button key={key} type="button" className="sg-cinema-nested" aria-controls={`sg-cinema-${key.toLowerCase()}`} onClick={event=>openDirectorySection(event,target)}><span className="sg-cinema-item-title"><span className="sg-cinema-sub-label">{target.label}</span><DirectoryCount value={counts?.groups[key]}/></span><ChevronRight size={20} aria-hidden="true"/></button>;})}
       {item.children.slice(3).map(link=><NavLink key={link.to} end to={link.to} onClick={close}><span className="sg-cinema-item-title"><span className="sg-cinema-sub-label">{link.label}</span><DirectoryCount value={counts?.pages[link.to]}/></span><ArrowUpRight size={17} aria-hidden="true"/></NavLink>)}
     </nav>)}
    </div>
    <div className="sg-cinema-tools">
     <div className="sg-cinema-jumps">
      <button type="button" onClick={onSearch}><Search size={16} aria-hidden="true"/> Search</button>
      {['You','About'].map(key=><button type="button" key={key} aria-controls={`sg-cinema-${key.toLowerCase()}`} aria-expanded={group===key} onClick={event=>{if(group!==key)openDirectorySection(event,directoryByKey.get(key),true);}}>{directoryByKey.get(key).label}</button>)}
      <Link to="/sitemap" onClick={close}>Full index</Link>
     </div>
     <details className="sg-settings"><summary>Preferences</summary><div>
      <button type="button" aria-pressed={st.spoilers} data-testid="spoiler-toggle" onClick={()=>st.update('spoilers',!st.spoilers)}>Spoilers {st.spoilers?'shown':'hidden'}</button>
      <button type="button" aria-pressed={st.motion==='off'} onClick={()=>st.update('motion',st.motion==='off'?'on':'off')}>Reduce motion</button>
      {['ps5','xbox','pc'].map(value=><button type="button" key={value} aria-pressed={(st.platform||'ps5')===value} onClick={()=>st.update('platform',value)}>{value.toUpperCase()}</button>)}
     </div></details>
    </div>
   </div>
  </Dialog.Content>
 </Dialog.Portal></Dialog.Root>
 </>;
}
function SignalDispatch({rows,title,to,all}){
 const lead=to==='/news' && rows[0]?.entry.image ? rows[0] : null;
 const remainder=lead ? rows.slice(1) : rows;
 return <section className="sg-dispatch" aria-label={title} data-testid={to==='/news'?'home-updates':undefined}>
  <div><h2>{title}</h2><Link to={to} aria-label={title}><ArrowUpRight size={21} aria-hidden="true"/></Link></div>
  {all.error?<p role="status">The archive is unavailable. Try again later.</p>:all.loading?<p role="status">Loading…</p>:rows.length?<ul className={lead?'sg-dispatch-illustrated':undefined}>
   {lead&&<li><Link className="sg-dispatch-lead" to={entryPath(lead.entry)}>
    <img {...stillProps(lead.entry.image,'(max-width: 690px) 90vw, 35vw')} alt="" loading="lazy" decoding="async" />
    <span className="sg-dispatch-lead-text"><time dateTime={lead.date}>{formatDate(lead.date)}</time><strong>{lead.entry.title}</strong></span>
   </Link></li>}
   {remainder.map(({entry,date})=><li key={entry.slug}><Link to={entryPath(entry)}>{entry.title}<time dateTime={date}>{formatDate(date)}</time></Link></li>)}
  </ul>:<p>No dated entries are available.</p>}
 </section>;
}
function SignalBulletin({all,st}){
 const {news,recent}=useMemo(()=>homeFeeds(all.data),[all.data]);
 const progress=all.data?computeProgress(all.data,st).overall:null;
 return <section className="sg-bulletin" aria-label="Progress and recent updates">
  <div className="sg-bulletin-grid">
   <div className="sg-log"><p className="sg-label">SAVED ON THIS DEVICE</p><h2>Your field log.</h2><strong>{progress===null?'—':progress+'%'}</strong><p>Your progress in the Hub checklist.</p><Link to="/progress">View progress <ArrowUpRight size={17}/></Link></div>
   <SignalDispatch rows={news} title="Latest news" to="/news" all={all}/>
   <SignalDispatch rows={recent} title="Recent additions" to="/sitemap" all={all}/>
  </div>
  <div className="sg-next"><Link to="/cheats">Console cheats <ArrowUpRight size={19}/></Link><Link to="/collectibles">Collectibles <ArrowUpRight size={19}/></Link><Link to="/style">Style <ArrowUpRight size={19}/></Link><Link to="/methodology">How we verify sources <ArrowUpRight size={19}/></Link></div>
 </section>;
}
export function SignalHome(){
 const all=useApi('/entries');
 const st=useStore();
 const [coverUnavailable,setCoverUnavailable]=useState(false);
 useEffect(()=>{document.title='HUB · Leonida Companion | GTA VI';},[]);
 return <div className="sg-home" data-testid="signal-home">
  <section className="sg-hero sg-launch-cover" aria-labelledby="sg-title">
   <div className="sg-cover-copy">
    <h1 id="sg-title">Welcome to Leonida</h1>
    <p className="sg-label">Your unofficial GTA VI companion</p>
   </div>
   <figure className="sg-cover-photo">
    {coverUnavailable?photo('hero','(max-width: 700px) 90vw, 82vw', {fetchPriority:'high'}):<picture className="sg-official-cover">
     <source media="(max-width: 700px) and (max-aspect-ratio: 3/5)" srcSet={artset(cover.portrait)} sizes="78vw"/>
     <source media="(max-width: 700px) and (max-aspect-ratio: 1/1)" srcSet={artset(cover.square)} sizes="78vw"/>
     <img src={officialImage(cover.desktop,1024)} srcSet={artset(cover.desktop)} sizes="(max-width: 700px) 90vw, 82vw" alt="Official Grand Theft Auto VI cover art, featuring the cast, vehicles and scenes from Leonida" fetchPriority="high" onError={()=>setCoverUnavailable(true)}/>
    </picture>}
    <figcaption className="sr-only"><a href={credit}>{coverUnavailable?'Vice City gallery screenshot © Rockstar Games':'Official cover art © Rockstar Games'}</a></figcaption>
   </figure>
   <div className="sg-cover-actions">
    <p>Maps <b>·</b> Stories <b>·</b> Progress</p>
    <Link to="/map" className="sg-emphasis">Explore the map <ArrowUpRight size={18}/></Link>
    <a className="sg-cover-credit-link" href={credit}>{coverUnavailable?'Gallery screenshot © Rockstar Games':'Cover art © Rockstar Games'}</a>
    <a className="sg-cover-scroll" href="#sg-index-title" aria-label="Scroll to the quick links"><ArrowDown size={25}/></a>
   </div>
  </section>
  <section className="sg-index" aria-labelledby="sg-index-title">
   <div className="sg-section-bar"><div><p className="sg-label">LEONIDA ARCHIVE</p><h2 id="sg-index-title">Where will you go next?</h2></div><Link to="/sitemap">View index <ArrowUpRight size={19}/></Link></div>
   <div className="sg-index-grid">{editorial.map(([to,title,desc,Icon])=><Link className="sg-index-link" key={to} to={to}><Icon size={23} strokeWidth={1.7}/><span><strong>{title}</strong><small>{desc}</small></span><ArrowUpRight size={17}/></Link>)}</div>
  </section>
  <section className="sg-screenings" aria-label="Game media and editions">
   <Link to="/media/screenshots" className="sg-feature-panel">
    {photo('duo','(max-width: 700px) 90vw, 46vw',{loading:'lazy'})}
    <span><small>SCREENSHOTS</small><strong>The launch gallery</strong><span>Take a closer look at Vice City and the rest of the state.</span><b>View gallery <ArrowUpRight size={17}/></b></span>
   </Link>
   <Link to="/editions" className="sg-feature-panel">
    {photo('property','(max-width: 700px) 90vw, 46vw',{loading:'lazy'})}
    <span><small>EDITION GUIDE</small><strong>Choose your edition</strong><span>Compare the editions and look through the bonus content.</span><b>See editions <ArrowUpRight size={17}/></b></span>
   </Link>
  </section>
  <section className="sg-regions" aria-label="Featured regions">
   <div className="sg-section-bar"><div><p className="sg-label">ATLAS</p><h2>Coast to coast.</h2></div><Link to="/locations">View locations <ArrowRight size={20}/></Link></div>
   <div className="sg-region-grid">{regions.map(([to,title,art])=><Link to={to} key={to}><figure>{photo(art,'(max-width: 700px) 86vw, 30vw',{loading:'lazy'})}</figure><strong>{title}</strong><ArrowDownRight size={23}/></Link>)}</div>
  </section>
  <SignalBulletin {...{all,st}}/>
 </div>;
}
const footerSections=[
 {label:'The companion',links:[['/news','Dispatches'],['/about','About the Hub'],['/contact','Contact']]},
 {label:'Sources and trust',links:[['/methodology','How we verify'],['/credits','Credits'],['/corrections','Corrections']]},
];
export function SignalFooter(){
 const backToTop=()=>{
  const header=document.querySelector('[data-testid="signal-header"]');
  const first=header?.querySelector('a');
  window.scrollTo({top:0,behavior:'instant'});
  first?.focus({preventScroll:true});
 };
 return <footer className="sg-footer sg-footer-index sg-footer-refined" data-testid="signal-footer">
  <Link to="/sitemap" className="sg-footer-feature">
   <span><small>THE HUB DIRECTORY</small><strong>Find your next stop.</strong><span>Every guide, catalogue and tool in one index.</span></span>
   <span className="sg-footer-feature-arrow" aria-hidden="true"><ArrowUpRight size={24}/></span>
  </Link>
  <div className="sg-footer-brand">
   <Link to="/" className="sg-brand"><Mark/><span><strong>HUB<span>.</span></strong><small>LEONIDA COMPANION</small><span className="sr-only">Hub home</span></span></Link>
   <p>Independent fan guide, not affiliated with Rockstar Games.</p>
  </div>
  <div className="sg-footer-groups">{footerSections.map(({label,links})=><nav key={label} aria-label={label}>
   <h2>{label}</h2><ul>{links.map(([to,name])=><li key={to}><Link to={to}>{name}</Link></li>)}</ul>
  </nav>)}</div>
  <nav className="sg-footer-policies" aria-label="Site policies">
   <Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/editorial-policy">Editorial policy</Link>
  </nav>
  <div className="sg-footer-credit">
   <a href={credit}>Official GTA VI imagery: Rockstar Games <ArrowUpRight size={14} aria-hidden="true"/></a>
   <button type="button" onClick={backToTop}><ArrowUp size={16} aria-hidden="true"/> Back to top</button>
  </div>
 </footer>;
}

export function SignalMediaTabs(){
 return <nav className="sg-media-tabs" aria-label="Media collections">
  {[['/media','Overview'],['/media/videos','Videos'],['/media/screenshots','Screenshots'],['/media/artwork','Artwork']].map(([to,label])=><NavLink to={to} end key={to}>{label}</NavLink>)}
 </nav>;
}
export function SignalMediaLead(){
 const poster=officialSubject({dossier_subject_still:'official-leonida-map-poster'},'(max-width: 700px) 90vw, 45vw');
 return <section className="sg-media-lead" aria-label="Featured media">
  <Link to="/media/artwork?format=print#artwork-formats" className="sg-feature-panel">
   <img {...poster.props} alt={poster.alt} loading="eager"/>
   <span><small>ARTWORK / ROCKSTAR GAMES</small><strong>Leonida map poster</strong><span>Compare the official map and cover formats for printing.</span><b>Open print formats <ArrowUpRight size={17}/></b></span>
  </Link>
  <Link to="/media/screenshots" className="sg-feature-panel">
   {photo('duo','(max-width: 700px) 90vw, 45vw',{loading:'lazy'})}
   <span><small>OFFICIAL SCREENSHOTS</small><strong>From the launch gallery</strong><span>Explore the people and places of Leonida through official stills.</span><b>Browse screenshots <ArrowUpRight size={17} aria-hidden="true"/></b></span>
  </Link>
 </section>;
}
const showcases=[
 {title:'GTA VI: The Album',kind:'Soundtrack',tag:'Songs from across Leonida',to:'/radio/gta-vi-the-album',art:'gta-vi-album-deluxe-press-art'},
 {title:'Original score by Justice',kind:'Game score',tag:'The music written for the story',to:'/radio/original-score-justice',art:'justice-score-press-art'},
];
export function SignalMusicLead(){
 return <section className="sg-release-shelf" aria-labelledby="sg-releases-title">
  <h2 id="sg-releases-title">Records from Leonida</h2>
  <div className="sg-release-grid">{showcases.map(release=><article key={release.to} className="sg-release">
   <div className="sg-release-art">
    <strong aria-hidden="true">{release.title}</strong>
    <SignalSourceImage subject={release.art} sizes="(max-width: 700px) 90vw, 45vw"/>
   </div>
   <div className="sg-release-copy">
    <p className="sg-label">{release.kind}</p><h3>{release.title}</h3><p>{release.tag}</p>
    <Link className="sg-release-action" to={release.to}>Explore the release<ArrowUpRight size={16} aria-hidden="true"/></Link>
   </div>
  </article>)}</div>
 </section>;
}
