import {useEffect,useMemo,useRef} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight,BookOpen,CheckCircle2} from 'lucide-react';
import {COLLECTION_FAMILIES} from '../lib/catalogueSurfaces.mjs';
import {PAGE_BY_PATH,selectEntries} from '../lib/site';
import {stillProps} from '../lib/images';
import {formatDate} from '../lib/api';
import {useStore} from '../lib/store';
import './routeFamilies.css';

const groups=[
 [['/news','All news'],['/patches','Updates'],['/fixes','Fixes'],['/news/community','Community'],['/news/industry','Industry'],['/news/rumours','Rumours'],['/news/guides','Guide updates']],
 [['/progress','Progress'],['/progress/100-percent','100% checklist'],['/checklist','All objectives'],['/collectibles','Collectibles'],['/wildlife','Animals'],['/trophies','Trophies'],['/challenges','Challenges']],
 [['/style','Style'],['/style/outfits','Outfits'],['/style/clothes','Clothing'],['/style/hair-and-beauty','Hair & beauty'],['/style/stores','Stores'],['/style/brands','Brands']],
 [['/garage','Garage'],['/vehicles','Vehicles'],['/weapons','Weapons'],['/garage/free-cars','Free cars'],['/garage/collections','Collections'],['/garage/compare','Compare']],
 [['/explore','Explore'],['/map','Map'],['/locations','Locations'],['/shops','Shops'],['/properties','Properties'],['/activities','Activities'],['/secrets','Secrets']],
 [['/guides','Guides'],['/story','Story'],['/missions','Missions'],['/side-missions','Side missions'],['/characters','Characters'],['/gangs','Gangs'],['/radio','Radio'],['/cheats','Cheats'],['/tools','Tools'],['/answers','Answers']],
];
export function RouteFamilyNav({path}) {
 const matches=to=>path===to||path.startsWith(to+'/');
 const items=groups.find(items=>items.some(([to])=>matches(to)))?.filter(([to])=>PAGE_BY_PATH[to]);
 const scroll=useRef(null);
 const current=items?.map(([to])=>to).filter(matches).sort((a,b)=>b.length-a.length)[0];
 useEffect(()=>{
  const list=scroll.current, a=list?.querySelector('[aria-current]');
  if(list&&a&&list.scrollWidth>list.clientWidth){
   const b=list.getBoundingClientRect(), r=a.getBoundingClientRect();
   if(r.right>b.right||r.left<b.left)list.scrollLeft+=r.left-b.left-(b.width-r.width)/2;
  }
 },[current]);
 if(!items?.length)return null;
 return <nav className="route-family" aria-label="Related sections" data-testid="route-family-nav"><ul ref={scroll}>
  {items.map(([to,label])=><li key={to}><Link to={to} aria-current={to===current?(to===path?'page':'location'):undefined}>{label}</Link></li>)}
 </ul></nav>;
}

export const GARAGE_INDEX=[
 ['Browse equipment',['/vehicles','/weapons','/weapons/standard-issue','/weapons/verified-variants']],
 ['Find and collect',['/garage/free-cars','/garage/collections','/vehicles/scans']],
 ['Compare and build',['/garage/compare','/garage/best-car-for','/garage/builds','/weapons/loadout','/money']],
 ['Vehicle services',['/shops/vehicle-services','/shops/ev-chargers']],
];
export const STORY_INDEX=[
 ['Play the story',['/missions','/side-missions','/encounters','/strangers-and-freaks']],
 ['Meet the cast',['/characters','/cast','/gangs']],
 ['Explore the story world',['/robberies','/radio','/brands']],
];
export function GuideFirstSteps({entries}) {
 const {spoilers}=useStore();
 const records=['beginners-guide','how-to-save','controls','best-settings'].map(id=>entries.find(e=>e.slug===id&&e.published&&!e.retired&&(spoilers||!e.spoiler))).filter(Boolean);
 if(!records.length)return null;
 return <section className="route-shortcuts" data-testid="guide-start-here"><h2>Start here</h2><ul>
  {records.map(e=><li key={e.slug}><Link to={e.path}><BookOpen size={17} aria-hidden="true"/><span>{e.title}</span><ArrowUpRight size={15} aria-hidden="true"/></Link></li>)}
 </ul></section>;
}
export function CollectionSetIndex({entries}) {
 const {spoilers}=useStore();
 const sets=useMemo(()=>COLLECTION_FAMILIES.map(path=>PAGE_BY_PATH[path]).filter(Boolean)
  .map(page=>({page,total:selectEntries(entries,page).filter(e=>e.published&&!e.retired&&(spoilers||!e.spoiler)).length}))
  .filter(x=>x.total>0),[entries,spoilers]);
 return <section className="route-shortcuts" data-testid="collection-set-index"><h2>Browse collection trackers</h2><ul>
  {sets.map(({page,total})=><li key={page.path}><Link to={page.path}><CheckCircle2 size={17} aria-hidden="true"/><span>{page.title}</span><small aria-label={`${total} Hub records`}>{total}</small><ArrowUpRight size={15} aria-hidden="true"/></Link></li>)}
 </ul><p>Counts are catalogue records, not in-game completion totals.</p></section>;
}

export function NewsLead({entry}) {
 return <article className="news-index-lead" data-testid="news-index-lead">
  <Link to={entry.path}>
   <img {...stillProps(entry.image,'(max-width: 720px) 100vw, 55vw')} alt="" loading="lazy" decoding="async"/>
   <span><small>Latest in News · <time dateTime={entry.date.slice(0,10)}>{formatDate(entry.date.slice(0,10))}</time></small>
    <strong>{entry.title}</strong></span><ArrowUpRight size={19} aria-hidden="true"/>
  </Link>
 </article>;
}
