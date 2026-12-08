import {useEffect,useRef} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight,BookOpen} from 'lucide-react';
import {PAGE_BY_PATH} from '../lib/site';

export const catalogueRailLabels={
 '/weapons':'Weapon classes','/characters':'Cast groups','/gangs':'Groups','/missions/all':'Chapters',
 '/side-missions':'Chapters','/shops':'Shop types','/style/stores':'Store types','/style/clothes':'Clothing types',
 '/properties':'Property groups','/locations':'Location types','/secrets':'Secret types','/activities':'Activity types',
 '/brands':'Brand categories','/challenges':'Challenge groups','/trophies':'Trophy groups','/wildlife':'Animal groups',
};
export function FacetRail({label,rows,keyOf,active,onChange,options=[]}) {
 const ref=useRef(null);
 const counts=new Map();
 for(const entry of rows){
  const k=keyOf(entry);
  if(k&&k!=='All')counts.set(k,(counts.get(k)||0)+1);
 }
 const offered=options.length?new Set(options):null;
 const ranked=[...counts].filter(([key])=>!offered||offered.has(key)).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
 const choices=ranked.slice(0,5);
 if(active!=='All'&&ranked.some(([key])=>key===active)&&!choices.some(([key])=>key===active))choices.push(ranked.find(([key])=>key===active));
 useEffect(()=>{
  const list=ref.current,button=list?.querySelector('[aria-pressed=true]');
  if(!button||!list)return;
  const outer=list.getBoundingClientRect(),inner=button.getBoundingClientRect();
  if(inner.left<outer.left||inner.right>outer.right)list.scrollLeft+=inner.left-outer.left-(outer.width-inner.width)/2;
 },[active]);
 if(choices.length<2)return null;
 return <section className="facet-rail" data-testid="catalogue-quick-filters">
  <h2>{label}</h2><div ref={ref} className="facet-rail-scroll" role="group" aria-label={label}>
   {[['All',rows.length],...choices].map(([value,count])=><button type="button" key={value} aria-pressed={value===active} onClick={()=>onChange(value)}>
    {value}<span aria-label={`${count} catalogue records`}>{count}</span>
   </button>)}
  </div>
 </section>;
}
const links={
 '/characters':[['/cast','Voice cast'],['/missions','Story chapters'],['/gangs','Factions']],
 '/activities':[['/activities/racing?group=Unique+races','Racing'],['/activities/racing?group=Drone+time+trials','Drone time trials'],['/activities/shooting-range','Shooting range'],['/activities/minigames?group=Pool+opponents','Pool'],['/activities/minigames?group=Mini+golf','Mini golf'],['/activities/minigames?group=Video+games','Video games'],['/activities/minigames?group=Basketball+hoops','Basketball hoops'],['/activities/fitness','Gyms and fitness'],['/wildlife/fishing','Fishing'],['/collectibles/meditation','Meditation']],
 '/properties':[['/garage/free-cars','Free cars'],['/garage/collections','Vehicle collections'],['/locations/transport/parking-rentals','Parking and rentals']],
 '/secrets':[['/easter-eggs','Easter eggs'],['/collectibles/stashes','Hidden stashes'],['/collectibles','Collectible trackers']],
};
export function CatalogueRoutes({path}) {
 const items=links[path]?.filter(([to])=>PAGE_BY_PATH[to.split('?')[0]]);
 if(!items?.length)return null;
 return <section className="route-shortcuts" data-testid="catalogue-browse-links">
  <h2>{path==='/characters'?'Explore the cast':path==='/activities'?'Find an activity':'Explore related sections'}</h2>
  <ul>{items.map(([to,label])=><li key={to}><Link to={to}><BookOpen size={16} aria-hidden="true"/><span>{label}</span><ArrowUpRight size={14} aria-hidden="true"/></Link></li>)}</ul>
 </section>;
}
