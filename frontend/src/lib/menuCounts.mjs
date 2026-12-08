// Full-screen navigation counts use the same published records and filters as the site.
import { PAGE_BY_PATH, selectEntries } from './site.js';
import { FEATURED_STILLS } from '../data/officialStills.mjs';

import { galleryKeys, mediaStill, OFFICIAL_CLIPS, OFFICIAL_VIDEOS, RELEASE_VIDEO } from '../pages/mediaCollection.mjs';
const CHECKLIST_CATEGORIES = new Set(['missoes','trofeus','mapa','wildlife','side-missions','story-missions','collectibles','secrets','challenges']);
const recordId = e => 'record:' + e.slug;
const ids = rows => new Set(rows.filter(e=>e.slug).map(recordId));
const personalIds = (kind, rows) => new Set((rows || []).map(x=>kind+':'+(typeof x==='string'?x:x.id)));

function pageRecords(path, entries, state, cheats) {
 const page=PAGE_BY_PATH[path];
 if(path==='/media/artwork') return new Set(FEATURED_STILLS.map(key=>'still:'+key));
 if(path==='/media/screenshots') return new Set(galleryKeys('all').filter(key=>state.spoilers||!mediaStill(key)?.spoiler).map(key=>'still:'+key));
 if(path==='/media/videos') return new Set([RELEASE_VIDEO,...OFFICIAL_VIDEOS,...OFFICIAL_CLIPS].map(({id})=>'video:'+id));
 if(path==='/cheats') return new Set(cheats.flatMap(g=>g.records.map((r,i)=>'cheat:'+g.id+':'+i)));
 if(path==='/favorites') return entries?new Set((state.favorites||[]).filter(slug=>entries.some(e=>e.slug===slug)).map(slug=>'record:'+slug)):null;
 if(path==='/notes') return personalIds('note',state.notes);
 if(path==='/pins') return personalIds('pin',state.pins);
 if(path==='/garage/builds') return personalIds('build',state.builds);
 if(path==='/style/creators') return personalIds('outfit',state.outfits);
 if(!entries) return null;
 if(path==='/map'||path==='/map/3d') return ids(entries.filter(e=>e.category==='mapa'));
 if(path==='/checklist') return ids(entries.filter(e=>CHECKLIST_CATEGORIES.has(e.category)));
 if(path==='/missions') return ids(entries.filter(e=>e.category==='story-missions'||e.category==='missoes'));
 if(path==='/cast') return ids(entries.filter(e=>e.category==='personagens'&&(state.spoilers||!e.spoiler)&&creditedActor(e)));
 if((page?.type==='catalogue'||page?.type==='answers')&&page.categories) {
  const rows=selectEntries(entries,page);
  return ids(rows.filter(e=>path!=='/characters'||state.spoilers||!e.spoiler));
 }
 return null;
}

function creditedActor(e) {
 const name=e.facts?.find(([key])=>String(key).toLowerCase()==='voice actor')?.[1];
 return typeof name==='string'&&name.trim()&&!/unknown|not documented|uncredited/i.test(name)?name:null;
}

// Child collections can overlap (e.g. vehicles and vehicle collections).
// Count their union, never sum overlapping page totals.
export function buildMenuCounts(nav, entries, state={}, cheats=[]) {
 const publicEntries=Array.isArray(entries)?entries.filter(e=>e.published!==false&&!e.retired):null;
 const pageCounts=new Map(),groupCounts=new Map();
 for(const group of nav) {
  if(!group.children)continue;
  const union=new Set();
  let hasCount=false;
  for(const item of group.children) {
   const records=pageRecords(item.to,publicEntries,state,cheats);
   if(records===null)continue;
   hasCount=true;
   records.forEach(id=>union.add(id));
   let count=records.size;
   if(item.to==='/cast'&&publicEntries)count=new Set(publicEntries.filter(e=>records.has(recordId(e))).map(creditedActor).filter(Boolean)).size;
   pageCounts.set(item.to,count);
  }
  if(publicEntries&&hasCount)groupCounts.set(group.label,union.size);
 }
 return {pageCounts,groupCounts};
}
