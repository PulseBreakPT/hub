import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, AudioLines, BookOpen, CarFront, Crosshair, Compass, Flag, Grid2X2, Heart, Map, Menu, Search, UserRound, X } from 'lucide-react';
import { computeProgress, useStore } from '../lib/store';
import { entryPath, formatDate, useApi } from '../lib/api';
import { homeFeeds } from '../lib/homeFeed.mjs';
import { still, stillProps } from '../lib/images';
import { officialSubject } from '../lib/officialSubject.mjs';
import { SIDEBAR_NAV } from '../lib/site';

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
const scenes=[['grassrivers','Grassrivers'],['hero','Vice City','vice-city'],['map','Leonida Keys','leonida-keys'],['west-coast','Port Gellhorn','port-gellhorn']];
const regions=[
 ['/locations/vice-city','Vice City','vice-city'],
 ['/locations/leonida-keys','Leonida Keys','map'],
 ['/locations/grassrivers','Grassrivers','grassrivers'],
];
const labels={You:'Profile'};
const photo=(key,sizes,props={})=><img {...stillProps(key,sizes)} alt={still(key).alt} {...props}/>;
const credit='https://www.rockstargames.com/VI/media/screenshots';
function Mark(){return <span className="sg-mark" aria-hidden="true"><span/>H<span/></span>;}
const nav=[
 ['/','Home',Compass],['/map','Map',Map],['/sitemap','Index',Grid2X2],['/progress','Progress',Flag],
];
export function SignalChrome({onSearch,open,setOpen}){
 const {pathname}=useLocation();const st=useStore();const [group,setGroup]=useState(null);
 const close=()=>setOpen(false);
 const openMenu=()=>{setGroup(null);setOpen(true);};
 return <>
 <Link className="sg-sunset-banner" to="/news">GRAND THEFT AUTO VI <span>·</span> UNOFFICIAL COMPANION</Link>
 <header className="sg-header" data-testid="signal-header">
  <Link to="/" className="sg-brand" aria-label="Hub home"><Mark/><span><strong>HUB<span>.</span></strong><small>LEONIDA COMPANION</small></span></Link>
  <nav className="sg-top-nav" aria-label="Primary navigation">{editorial.slice(0,4).map(([to,label])=><NavLink key={to} to={to}>{label}</NavLink>)}</nav>
  <div className="sg-top-actions">
   <Link to="/favorites" className="sg-control sg-top-fav" aria-label="Favorites"><Heart size={20}/></Link>
   <button type="button" className="sg-control sg-search" data-testid="search-open-btn" aria-label="Search" onClick={onSearch}><Search size={20}/><span>Search</span><kbd>Ctrl K</kbd></button>
   <button type="button" className="sg-control sg-menu-button" onClick={openMenu} aria-label="Open directory" aria-haspopup="dialog" aria-expanded={open}><Menu size={23}/></button>
  </div>
 </header>
 <nav className="sg-dock" aria-label="Mobile shortcuts">{nav.map(([to,label,Icon])=><NavLink to={to} key={to} end={to==='/'}><Icon size={20}/><span>{label}</span></NavLink>)}
  <button type="button" data-testid="signal-menu-mobile" onClick={openMenu} aria-haspopup="dialog" aria-expanded={open}><Menu size={20}/><span>More</span></button>
 </nav>
 <Dialog.Root open={open} onOpenChange={setOpen}><Dialog.Portal>
  <Dialog.Overlay className="sg-veil"/>
  <Dialog.Content id="site-menu" className="sg-menu" data-testid="signal-menu" onCloseAutoFocus={event=>{
   event.preventDefault();
   const active=document.activeElement;
   requestAnimationFrame(()=>{if(!document.querySelector('[role=dialog][data-state=open]')&&!document.activeElement?.closest('main')){
     const dock=document.querySelector('[data-testid=signal-menu-mobile]');
     (active?.closest?.('main')?null:dock?.getClientRects().length?dock:document.querySelector('.sg-menu-button'))?.focus({preventScroll:true});
   }});
  }}>
   <div className="sg-menu-head"><div><p className="sg-label">HUB / GRAND THEFT AUTO VI</p><Dialog.Title>Menu</Dialog.Title></div><Dialog.Close asChild><button type="button" className="sg-control" aria-label="Close menu"><X size={25}/></button></Dialog.Close></div>
   <Dialog.Description className="sr-only">Browse Hub sections and preferences.</Dialog.Description>
   <div className="sg-menu-body">
    <div className="sg-menu-quick"><button type="button" onClick={onSearch}><Search size={18}/> Search</button><Link to="/sitemap" onClick={close}>Full index <ArrowUpRight size={17}/></Link><Link to="/workspace" onClick={close}>Profile <UserRound size={17}/></Link><Link to="/favorites" onClick={close}>Favorites <Heart size={17}/></Link></div>
    <Link to="/" className="sg-menu-home" onClick={close}>Home</Link>
    {SIDEBAR_NAV.filter(x=>x.children?.length).map(item=><section className="sg-menu-group" key={item.label}>
     <button type="button" aria-expanded={group===item.label} onClick={()=>setGroup(group===item.label?null:item.label)}>{labels[item.label]||item.label} <span>{group===item.label?'−':'›'}</span></button>
     {group===item.label&&<ul>{item.children.map(link=><li key={link.to}><Link to={link.to} onClick={close} aria-current={pathname===link.to?'page':undefined}>{link.label}<ArrowUpRight size={15}/></Link></li>)}</ul>}
    </section>)}
    <details className="sg-settings"><summary>Preferences</summary><div>
     <button type="button" aria-pressed={st.spoilers} data-testid="spoiler-toggle" onClick={()=>st.update('spoilers',!st.spoilers)}>Spoilers {st.spoilers?'shown':'hidden'}</button>
     <button type="button" aria-pressed={st.motion==='off'} onClick={()=>st.update('motion',st.motion==='off'?'on':'off')}>Reduce motion</button>
     {['ps5','xbox','pc'].map(value=><button type="button" key={value} aria-pressed={(st.platform||'ps5')===value} onClick={()=>st.update('platform',value)}>{value.toUpperCase()}</button>)}
    </div></details>
   </div>
  </Dialog.Content>
 </Dialog.Portal></Dialog.Root>
 </>;
}
function SignalBulletin({all,st}){
 const {news,recent}=useMemo(()=>homeFeeds(all.data),[all.data]);
 const progress=all.data?computeProgress(all.data,st).overall:null;
 return <section className="sg-bulletin" aria-label="Progress and recent updates">
  <div className="sg-bulletin-grid">
   <div className="sg-log"><p className="sg-label">SAVED ON THIS DEVICE</p><h2>Your field log.</h2><strong>{progress===null?'—':progress+'%'}</strong><p>Your progress in the Hub checklist.</p><Link to="/progress">View progress <ArrowUpRight size={17}/></Link></div>
   {[[news,'Latest news','/news'],[recent,'Recent additions','/sitemap']].map(([rows,title,to])=><div className="sg-dispatch" key={to}><div><h2>{title}</h2><Link to={to} aria-label={title}><ArrowUpRight size={21}/></Link></div>
    {all.error?<p role="status">The archive is unavailable. Try again later.</p>:all.loading?<p role="status">Loading…</p>:rows.length?<ul>{rows.map(({entry,date})=><li key={entry.slug}><Link to={entryPath(entry)}>{entry.title}<time dateTime={date}>{formatDate(date)}</time></Link></li>)}</ul>:<p>No dated entries are available.</p>}
   </div>)}
  </div>
  <div className="sg-next"><Link to="/cheats">Console cheats <ArrowUpRight size={19}/></Link><Link to="/collectibles">Collectibles <ArrowUpRight size={19}/></Link><Link to="/style">Style <ArrowUpRight size={19}/></Link><Link to="/methodology">How we verify sources <ArrowUpRight size={19}/></Link></div>
 </section>;
}
export function SignalHome(){
 const [active,setActive]=useState(0);
 const [key,,region]=scenes[active];
 const all=useApi('/entries');
 const st=useStore();
 useEffect(()=>{document.title='HUB · Leonida Companion | GTA VI';},[]);
 return <div className="sg-home" data-testid="signal-home">
  <section className="sg-hero" aria-labelledby="sg-title">
   <div className="sg-cover-copy">
    <p className="sg-label">GRAND THEFT AUTO VI / COMPANION</p>
    <h1 id="sg-title">Welcome to Leonida.</h1>
   </div>
   <figure className="sg-cover-photo">
    <div className="sg-cover-mosaic" aria-label="GTA VI screenshots">
     {[['a',active?key:'map'],['b','duo'],['c','boat'],['d','crew'],['e','car'],['f','grassrivers'],['g','hero'],['h','style']].map(([tile,art])=><div key={tile} className={'sg-plate sg-plate-'+tile}>{photo(art,'(max-width: 720px) 57vw, 40vw',tile==='b'?{fetchPriority:'high'}:{})}</div>)}
    </div>
    <div className="sg-cover-brand" aria-label="HUB Leonida"><strong>HUB<span>.</span></strong><small>LEONIDA</small></div>
    <figcaption><a href={credit}>Images © Rockstar Games</a></figcaption>
   </figure>
   <div className="sg-cover-actions">
    <p>Maps, stories and progress for your next session.</p>
    <Link to={active?"/map?region="+(region||key):"/map"} className="sg-emphasis">Explore the map <ArrowUpRight size={20}/></Link>
    <a className="sg-cover-scroll" href="#sg-index-title" aria-label="Scroll to the quick links"><ArrowDown size={25}/></a>
   </div>
  </section>
  <div className="sg-scene-switch" aria-label="Choose a regional image" role="group">{scenes.map(([,label],i)=><button type="button" aria-pressed={i===active} onClick={()=>setActive(i)} key={label}>{label}</button>)}</div>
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
export function SignalFooter(){
 return <footer className="sg-footer"><div><Link to="/" className="sg-brand"><Mark/><span><strong>HUB<span>.</span></strong><small>LEONIDA COMPANION</small></span></Link><p>Independent fan guide, not affiliated with Rockstar Games.</p><Link className="sg-footer-news" to="/news">Follow the latest Hub news <ArrowUpRight size={16}/></Link></div><nav aria-label="Site information"><Link to="/about">About</Link><Link to="/methodology">Methodology</Link><Link to="/corrections">Corrections</Link><Link to="/contact">Contact</Link><Link to="/sitemap">Index</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/editorial-policy">Editorial policy</Link><Link to="/credits">Credits</Link><a href={credit}>Images © Rockstar Games</a></nav></footer>;
}

export function SignalMediaLead(){
 const poster=officialSubject({dossier_subject_still:'official-leonida-map-poster'},'(max-width: 700px) 90vw, 45vw');
 return <section className="sg-media-lead" aria-label="Featured media">
  <Link to="/locations/official-map" className="sg-feature-panel">
   <img {...poster.props} alt={poster.alt} loading="eager"/>
   <span><small>ARTWORK / ROCKSTAR GAMES</small><strong>Leonida map poster</strong><span>Find a place on the printable map, or open the official artwork.</span><b>Explore the map index <ArrowUpRight size={17}/></b></span>
  </Link>
  <nav aria-label="Media collections">
   {[[ '/media','Featured'],['/media/videos','Videos'],['/media/screenshots','Screenshots'],['/media/artwork','Artwork']].map(([to,label])=><NavLink to={to} end key={to}>{label}</NavLink>)}
  </nav>
 </section>;
}
export function SignalMusicLead(){
 return <section className="sg-pulse" aria-label="Music highlights">
  {photo('music','(max-width: 700px) 90vw, 70vw',{loading:'eager'})}
  <div><p className="sg-label">RADIO, SOUNDTRACK &amp; SCORE</p><h2>The sound of Leonida.</h2><p>Browse stations, credited tracks and the official releases.</p>
   <div><Link to="/radio/gta-vi-the-album">The album <ArrowUpRight size={16}/></Link><Link to="/radio/original-score-justice">Original score <ArrowUpRight size={16}/></Link></div>
  </div>
 </section>;
}
