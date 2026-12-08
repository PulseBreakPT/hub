import { CANONICAL_PAGES, SIDEBAR_NAV, pageLabel } from './site.js';
import { buildMenuCounts } from './menuCounts.mjs';

const directoryPriority=[
 ['Explore','Map','/map','hero','Places & discoveries'],
 ['Progress','Progress','/progress','property','Checklists & trophies'],
 ['Garage','Garage','/garage','car','Vehicles & weapons'],
 ['Story','Story','/story','duo','Missions & characters'],
 ['Guides','Guides','/guides','guide','Walkthroughs & tools'],
 ['Style','Style','/style','style','Clothes & looks'],
 ['Media','Media',null,'duo','Videos, shots & news'],
 ['News','News',null,'west-coast','Updates & dispatches'],
 ['You','Your Hub',null,'property','Saved items'],
 ['About','About',null,'map','Credits & sources'],
];
const firstInSection={
 Explore:['/map','/map/3d','/locations','/properties','/shops','/activities','/wildlife','/locations/transport','/secrets'],
 Progress:['/progress','/progress/100-percent','/checklist','/trophies','/collectibles','/challenges'],
 Garage:['/vehicles','/weapons','/garage/compare','/garage/free-cars','/garage/builds','/garage/collections','/vehicles/scans'],
 Story:['/missions','/characters','/side-missions','/strangers-and-freaks','/encounters','/gangs','/robberies','/radio'],
 Guides:['/guides','/cheats','/tools','/quiz','/money','/answers','/editions'],
 Style:['/style/clothes','/style/outfits','/style/stores','/style/hair-and-beauty','/style/tattoos'],
};
export const directoryGroups=directoryPriority.map(([key,label,to,art,note])=>{
 const priority=SIDEBAR_NAV.find(item=>item.label===key)?.children||[];
 const known=new Set(priority.map(link=>link.to));
 const rest=CANONICAL_PAGES.filter(page=>page.group===key&&!['/','/sitemap'].includes(page.path)&&!known.has(page.path));
 const items=[...priority,...rest.map(page=>({to:page.path,label:pageLabel(page)}))];
 const front=new globalThis.Map((firstInSection[key]||[]).map((path,i)=>[path,i]));
 return {key,label,to,art,note,children:items.sort((a,b)=>(front.get(a.to)??Infinity)-(front.get(b.to)??Infinity))};
});
export const rootKeys=['Explore','Progress','Garage','Story','Guides','Media'];
export const nestedKeys={Guides:['Style'],Media:['News']};
export const directoryByKey=new Map(directoryGroups.map(item=>[item.key,item]));
const utilityPaths=new Set(['/map','/map/3d','/favorites','/notes','/pins','/garage/builds','/style/creators']);
const directoryCountNav=directoryGroups.map(item=>({
 label:item.key,
 children:[...item.children,...(nestedKeys[item.key]||[]).flatMap(key=>directoryByKey.get(key).children)]
  .filter(link=>!utilityPaths.has(link.to)),
}));
export function directoryCounts(entries,spoilers,cheats) {
 const visible=Array.isArray(entries)?entries.filter(entry=>spoilers||!entry.spoiler):null;
 const {pageCounts,groupCounts}=buildMenuCounts(directoryCountNav,visible,{spoilers},cheats);
 // Category sections such as the news overview report their own nested total.
 const hubs={Explore:'/explore',Progress:'/progress',Garage:'/garage',Story:'/story',Guides:'/guides',Style:'/style',Media:'/media',News:'/news'};
 for(const [key,path] of Object.entries(hubs)){
  if(groupCounts.has(key)&&!pageCounts.has(path))pageCounts.set(path,groupCounts.get(key));
 }
 return {pages:Object.fromEntries(pageCounts),groups:Object.fromEntries(groupCounts)};
}
