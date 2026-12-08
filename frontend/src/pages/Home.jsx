import { useEffect, useMemo, useState } from 'react';
import BlurText from '../components/premium/BlurText';
import DecryptedText from '../components/premium/DecryptedText';
import { Link } from 'react-router-dom';
import { MapPin, CarFront, Crosshair, Users, Flag, Trophy, Gem, Radio, ChevronRight, ArrowRight, BookOpen, Shirt, Newspaper } from 'lucide-react';
import { useApi, entryPath, formatDate } from '../lib/api';
import { stillProps, recordStill } from '../lib/images';
import { useStore, computeProgress } from '../lib/store';
import { homeFeeds } from '../lib/homeFeed.mjs';
import { ContentNotice, DataError } from '../components/Directory';
import { LABELS, SIDEBAR_NAV } from '../lib/site';
import { buildMenuCounts } from '../lib/menuCounts.mjs';
import cheats from '../data/cheats.json';

const shortcuts=[
 ['/map','Map',MapPin,'#ff77b0'],['/vehicles','Vehicles',CarFront,'#75e0cc'],['/weapons','Weapons',Crosshair,'#9cc7ff'],['/characters','Characters',Users,'#bbaeff'],
 ['/missions','Missions',Flag,'#c9bbff'],['/trophies','Trophies',Trophy,'#ffcf83'],['/collectibles','Collectibles',Gem,'#76cef4'],['/radio','Radio',Radio,'#ff8fd0']
];
const scenes=[['hero','vice-city','Vice City'],['map','leonida-keys','Leonida Keys'],['west-coast','port-gellhorn','Port Gellhorn'],['grassrivers','grassrivers','Grassrivers']];
const sections=[['/explore','Explore','Explore',MapPin],['/story','Story','Story',Users],['/garage','Garage','Garage',CarFront],['/style','Style','Style',Shirt],['/guides','Guides','Guides',BookOpen],['/progress','Progress','Progress',Trophy],['/news','News','News',Newspaper]];
function Feed({rows,loading,error,news=false}){
 if(loading)return <div role="status" className="cr-skeleton">Loading catalogue…</div>;
 if(error)return <p role="status">Catalogue unavailable.</p>;
 if(!rows.length)return <p>No dated entries available.</p>;
 return <div className="cr-feed">{rows.map(({entry:e,date})=><Link className="cr-news-row" to={entryPath(e)} key={e.slug} data-testid={(news?'news-card-':'home-recent-')+e.slug}><img {...stillProps(recordStill(e),'150px')} alt="" loading="lazy"/><div><strong>{e.title}</strong><small>{LABELS[e.category]||e.category} · {formatDate(date)}</small></div><ChevronRight size={18}/></Link>)}</div>;
}
export default function Home(){
 const all=useApi('/entries'),state=useStore(),[scene,setScene]=useState(0);
 const [image,region,regionName]=scenes[scene];
 const {news,recent,recentTitle,recentDescription}=useMemo(()=>homeFeeds(all.data),[all.data]);
 const {groupCounts}=useMemo(()=>buildMenuCounts(SIDEBAR_NAV,all.data,state,cheats),[all.data,state]);
 const progress=all.data?computeProgress(all.data,state).overall:null;
 useEffect(()=>{document.title='Leonida Companion · Unofficial GTA VI Guide';},[]);
 return <div className="cr-home" data-testid="home-page">
  <section className="cr-opening" data-testid="home-hero">
   <img className="cr-opening-art" {...stillProps(image,'(max-width: 700px) 100vw, 65vw')} alt="" fetchPriority="high"/>
   <div className="cr-opening-shade"/>
   <div className="cr-opening-content">
    <div className="cr-wordmark" aria-label="GTA VI Companion"><strong>GTA <em>VI</em></strong><span>COMPANION</span></div>
    <div><h1 data-testid="hero-title"><BlurText text="Explore Leonida"/></h1><p data-testid="hero-description">Your complete independent GTA VI companion.</p></div>
    <Link className="cr-hero-cta" to={'/map?region='+region} data-testid="hero-map-btn">Explore {regionName}<ArrowRight size={19}/></Link>
    <div className="cr-scene-tabs" role="group" aria-label="Choose a region">{scenes.map((s,i)=><button key={s[1]} type="button" aria-pressed={i===scene} onClick={()=>setScene(i)}>{s[2]}</button>)}</div>
    <a className="cr-credit" href="https://www.rockstargames.com/VI/media/screenshots" target="_blank" rel="noreferrer">Artwork © Rockstar Games</a>
   </div>
  </section>
  <div className="cr-home-body">
   <nav className="cr-shortcuts" data-testid="home-jump" aria-label="Quick access">{shortcuts.map(([to,label,Icon,tone])=><Link to={to} key={to} style={{'--shortcut-tone':tone}} data-testid={'home-jump-'+to.slice(1)}><Icon size={25} strokeWidth={1.8}/><span>{label}</span></Link>)}</nav>
   <Link to="/map" className="cr-feature"><img {...stillProps('duo','(max-width: 700px) 100vw, 45vw')} alt="" loading="lazy"/><span><strong>Discover Leonida</strong><small>Locations, activities and discoveries.</small></span><i><ChevronRight size={22}/></i></Link>
   <section className="cr-progress" data-testid="featured-progress-card"><div className="cr-progress-ring" style={{'--progress':(progress||0)+'%'}}><strong data-testid="home-progress-value">{progress===null?'—':progress+'%'}</strong></div><div><h2>Personal progress</h2><p>Track your own discoveries.</p></div><Link to="/progress" aria-label="Track progress"><ChevronRight size={22}/></Link></section>
   {all.error&&<DataError/>}
   <div className="cr-feed-columns"><section data-testid="home-updates"><div className="cr-section-title"><h2>Latest news</h2><Link to="/news">View all <ChevronRight size={15}/></Link></div><Feed rows={news} loading={all.loading} error={all.error} news/></section>
   <section data-testid="home-recent"><div className="cr-section-title"><h2>{recentTitle}</h2></div><p>{recentDescription}</p><Feed rows={recent} loading={all.loading} error={all.error}/></section></div>
   <section data-testid="home-main-menu"><div className="cr-section-title"><h2 id="field-index-title"><DecryptedText text="All sections"/></h2><Link to="/sitemap">All pages <ChevronRight size={15}/></Link></div><nav className="cr-section-links">{sections.map(([to,label,group,Icon])=><Link to={to} key={to} data-testid={'home-menu-'+label.toLowerCase()}><Icon size={20}/><span>{label}</span>{Number.isInteger(groupCounts.get(group))&&<small>{groupCounts.get(group).toLocaleString('en-US')}</small>}<ChevronRight size={16}/></Link>)}</nav></section>
   <ContentNotice/>
  </div>
 </div>;
}
