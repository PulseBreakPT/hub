import QuizSpotlight from '../components/QuizSpotlight';
import DecryptedText from '../components/premium/DecryptedText';
import { useSurfaceMotion } from '../components/premium/surfaceMotion';
import { Item,ItemContent,ItemTitle,ItemDescription,ItemMedia,ItemActions } from '../components/ui/item';
import BlurText from '../components/premium/BlurText';
import { NumberTicker } from '../components/premium/NumberTicker';
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChevronDown, Map as MapIcon, CheckCircle2, CarFront, BookOpen, Shirt, Newspaper, Users } from "lucide-react";
import { useApi, formatDate, entryPath } from "../lib/api";
import { stillProps } from "../lib/images";
import { computeProgress, useStore } from "../lib/store";
import { Skeleton, Bar } from "../components/kit";
import { ContentNotice, DataError } from '../components/Directory';
import { SIDEBAR_NAV, LABELS } from '../lib/site';
import { buildMenuCounts } from '../lib/menuCounts.mjs';
import { homeFeeds } from '../lib/homeFeed.mjs';
import cheats from '../data/cheats.json';

const SCENES = [
  { image: 'hero', region: 'vice-city', name: 'Vice City', line: 'The city is only the beginning.', position: '52% 55%' },
  { image: 'map', region: 'leonida-keys', name: 'Leonida Keys', line: 'Discover the islands and waterways.', position: '52% 47%' },
  { image: 'west-coast', region: 'port-gellhorn', name: 'Port Gellhorn', line: 'Every road leads somewhere.', position: '54% 48%' },
  { image: 'grassrivers', region: 'grassrivers', name: 'Grassrivers', line: 'Explore Leonida beyond the skyline.', position: '50% 48%' },
];

const MAIN_LINKS = [
  { to:'/map', label:'Map', group:'Explore', description:'Locations and exploration', icon:MapIcon },
  { to:'/progress', label:'Progress', group:'Progress', description:'Checklists and collectibles', icon:CheckCircle2 },
  { to:'/garage', label:'Garage', group:'Garage', description:'Vehicles and weapons', icon:CarFront },
  { to:'/story', label:'Story', group:'Story', description:'Missions, characters and gangs', icon:Users },
  { to:'/style', label:'Style', group:'Style', description:'Clothing, stores and brands', icon:Shirt },
  { to:'/guides', label:'Guides', group:'Guides', description:'Cheats, money and tools', icon:BookOpen },
  { to:'/news', label:'News', group:'News', description:'News and updates', icon:Newspaper },
];
const QUICK_LINKS = [
  {to:'/vehicles',title:'Vehicles',image:'car',note:'Browse the garage'},
  {to:'/weapons',title:'Weapons',image:'weapons',note:'Explore the arsenal'},
  {to:'/cheats',title:'Cheats',image:'guide',note:'PS5 and Xbox'},
  {to:'/collectibles',title:'Collectibles',image:'boat',note:'Track discoveries'},
];

function FieldIndex({ entries, state }) {
 const {groupCounts}=useMemo(()=>buildMenuCounts(SIDEBAR_NAV,entries,state,cheats),[entries,state]);
 return <nav className="field-index home-main-menu" aria-labelledby="field-index-title" data-testid="home-main-menu">
  <div className="field-index-heading"><h2 id="field-index-title"><DecryptedText text="Explore Leonida"/></h2><Link to="/sitemap">All pages <ArrowUpRight size={14}/></Link></div>
  <div className="field-index-links rb-animated-list">{MAIN_LINKS.map(({to,label,group,description,icon:Icon})=>{
   const count=groupCounts.get(group);
   return <Item asChild key={to}><Link to={to} data-testid={'home-menu-'+label.toLowerCase()}>
    <ItemMedia><Icon size={20} aria-hidden="true"/></ItemMedia>
    <ItemContent><ItemTitle><strong>{label}</strong></ItemTitle><ItemDescription>{description}</ItemDescription></ItemContent>
    <ItemActions>{Number.isInteger(count)&&<small className="home-menu-count" aria-label={count.toLocaleString('en-US')+' records in '+group}>{count.toLocaleString('en-US')}</small>}<ArrowUpRight size={16} aria-hidden="true"/></ItemActions>
   </Link></Item>;
  })}</div>
 </nav>;
}

function Hero() {
  const [selected, setSelected] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const [visited, setVisited] = useState([0]);
  const scene = SCENES[loaded];
  function select(index) {
    setSelected(index);
    setVisited(previous => previous.includes(index) ? previous : [...previous, index]);
  }
  useEffect(() => {
    if (visited.includes(selected)) {
      const image = document.getElementById(`opening-scene-${selected}`);
      if (image?.complete && image.naturalWidth) setLoaded(selected);
    }
  }, [selected, visited]);
  return (
    <section className="hub-film-hero glass-hero" data-testid="home-hero" aria-label="Explore Leonida">
      <div className="hub-film-backdrop" aria-hidden="true">
        {visited.map(index => {
          const item = SCENES[index];
          return <img key={item.image} id={`opening-scene-${index}`} className={index === loaded ? "is-current" : ""}
            {...stillProps(item.image, "(min-width: 1360px) 860px, (min-width: 960px) 65vw, (max-width: 640px) 760px, 100vw")} alt="" style={{ objectPosition: item.position }}
            fetchPriority={index === 0 ? "high" : "auto"}
            onLoad={() => { if (selected === index) setLoaded(index); }}
            onError={() => {
              if (index !== loaded) setVisited(previous => previous.filter(value => value !== index));
              if (selected === index) setSelected(loaded);
            }} />;
        })}
      </div>
      <div className="hub-film-shade" aria-hidden="true" />
      <p className="hub-film-kicker" data-testid="hero-eyebrow">Leonida <span/> Regional atlas</p>
      <div className="hub-film-content">
        <div className="hub-film-story" aria-live="polite" aria-busy={selected !== loaded}>
          <h1 data-testid="hero-title"><BlurText key={scene.name} text={scene.name}/></h1>
          <p data-testid="hero-description">{scene.line}</p>
        </div>
        <Link to={`/map?region=${scene.region}`} className="hub-film-cta rb-cta" data-testid="hero-map-btn">Open the map <ArrowUpRight size={18}/></Link>
      </div>
      <div className="hub-film-footer">
        <div className="hub-film-chapters" role="group" aria-label="Choose a region">
          {SCENES.map((item, index) => (
            <button key={item.image} type="button" className="hub-film-region" aria-pressed={index === loaded} onClick={() => select(index)}>
              <img {...stillProps(item.image, "(min-width: 960px) 180px, 110px")} alt="" width="160" height="48" loading="lazy" fetchPriority="low" />
              <span>{item.name}</span>
            </button>
          ))}
        </div>
        <div className="hub-film-caption">
          <a className="hub-film-credit" href="https://www.rockstargames.com/VI/media/screenshots" target="_blank" rel="noreferrer">Screenshots © Rockstar Games</a>
          <a href="#field-index-title" className="hub-film-scroll" aria-label="Explore the companion" data-testid="hero-explore-btn"><ChevronDown size={16}/></a>
        </div>
      </div>
    </section>
  );
}

function SectionHead({ title, to, cta = "View all", testid }) {
 return <div className="home-section-head"><h2 data-testid={testid+'-title'}>{title}</h2>
  {to&&<Link to={to} data-testid={testid+'-link'}>{cta}<ArrowUpRight size={15}/></Link>}</div>;
}
function HomeSection({id,title,to,cta,children}) {
 return <section className="home-editorial-section" data-testid={id}><SectionHead title={title} to={to} cta={cta} testid={id}/>{children}</section>;
}
function QuickLinks(){
 return <div className="home-editorial-grid home-jump-grid">{QUICK_LINKS.map(({to,title,image,note})=>
  <Link to={to} key={to} className="home-editorial-tile rb-glare" data-rb-surface="spotlight" data-testid={'home-jump-'+to.slice(1)}>
   <div className="home-tile-media"><img {...stillProps(image,"(max-width: 700px) 48vw, 25vw")} alt="" loading="lazy"/></div>
   <div className="home-tile-label"><small>{note}</small><span>{title}</span><ArrowUpRight size={17} aria-hidden="true"/></div>
  </Link>
 )}</div>;
}
function ProgressPanel({ progress, ready }) {
 return <section id="home-progress" className="home-progress-panel home-progress-compact" data-rb-surface="spotlight" data-testid="featured-progress-card">
  <div className="home-progress-info"><h2>100% Completion</h2><p>Your personal companion progress</p></div>
  <div className="home-progress-meter">
   <div><strong data-testid="home-progress-value">{ready?<NumberTicker value={progress} suffix="%"/>:"—"}</strong><span>Complete</span></div>
   <Bar pct={progress} tone="var(--pink)"/>
  </div>
  <Link to="/progress" className="home-progress-link" aria-label="Track progress">Track progress <ArrowRight size={18}/></Link>
 </section>;
}
function Feed({rows,loading,error,news=false}){
 if(loading)return <div className="home-feed-loading" aria-label="Loading records"><Skeleton className="h-12"/><Skeleton className="h-12"/></div>;
 if(error)return <p className="home-empty">Catalogue unavailable.</p>;
 if(!rows.length)return <p className="home-empty">No dated entries available yet.</p>;
 return <ul className="home-feed">{rows.map(({entry:e,date})=><li key={e.slug}><Item asChild><Link to={entryPath(e)} data-testid={(news?'news-card-':'home-recent-')+e.slug}>
  <ItemContent><ItemTitle>{e.title}</ItemTitle><ItemDescription>{news?'News':LABELS[e.category]||e.category}</ItemDescription></ItemContent>
  <ItemActions><time dateTime={date}>{formatDate(date)}</time><ArrowUpRight size={16} aria-hidden="true"/></ItemActions>
 </Link></Item></li>)}</ul>;
}

export default function Home() {
 useEffect(()=>{document.title='Leonida Companion · Unofficial GTA VI Guide';},[]);
 const surfaceRef=useSurfaceMotion();
 const all=useApi('/entries');
 const st=useStore();
 const progress=all.data?computeProgress(all.data,st).overall:0;
 const {news,recent,recentTitle,recentDescription}=useMemo(()=>homeFeeds(all.data),[all.data]);
 return <div ref={surfaceRef} className="home-page home-editorial home-compact" data-testid="home-page">
  <div className="home-opening"><Hero/><FieldIndex entries={all.data} state={st}/></div>
  <div className="vi-wrap home-editorial-body">
   {all.error&&<DataError/>}
   <ProgressPanel progress={progress} ready={Boolean(all.data)}/>
   <HomeSection id="home-jump" title="Jump in"><QuickLinks/></HomeSection>
   <QuizSpotlight/>
   <div className="home-feed-columns">
    <HomeSection id="home-updates" title="Latest news" to="/news"><Feed rows={news} loading={all.loading} error={all.error} news/></HomeSection>
    <HomeSection id="home-recent" title={recentTitle}><p className="home-feed-description">{recentDescription}</p><Feed rows={recent} loading={all.loading} error={all.error}/></HomeSection>
   </div>
   <div className="home-source-note"><ContentNotice/></div>
  </div>
 </div>;
}
