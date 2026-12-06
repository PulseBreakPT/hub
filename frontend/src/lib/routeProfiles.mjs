// Presentation contracts, independent of catalogue data and saved progress.
export const REDIRECTS = Object.freeze({
 '/world':'/explore','/walkthrough':'/missions','/style/stores':'/shops',
 ...Object.fromEntries(Array.from({length:5},(_,i)=>[`/walkthrough/chapter-${i+1}`,`/missions/chapter-${i+1}`])),
});
export const HUB_DESTINATIONS = {
 '/explore':['/map','/locations','/properties','/shops','/activities','/wildlife','/secrets','/easter-eggs'],
 '/garage':['/vehicles','/vehicles/scans','/weapons','/garage/compare','/garage/free-cars','/garage/collections','/garage/best-car-for','/garage/builds','/weapons/loadout'],
 '/story':['/missions','/characters','/side-missions','/strangers-and-freaks','/encounters','/robberies','/gangs','/cast','/radio','/brands'],
 '/style':['/collectibles/discovered-styles','/style/clothes','/style/outfits','/shops','/style/hair-and-beauty','/style/brands','/style/wardrobe','/style/create','/style/challenges'],
 '/style/hair-and-beauty':['/collectibles/discovered-styles','/style/hairstyles','/style/tattoos'],
 '/tier-lists':['/tier-lists/vehicles','/tier-lists/weapons','/tier-lists/characters'],
 '/tools':['/garage/compare','/weapons/loadout','/money','/tier-lists','/notes','/pins','/cheats','/guides','/answers'],
 '/workspace':['/favorites','/notes','/pins','/garage/builds','/style/creators','/progress','/checklist','/search'],
};
const LIST = new Set(['/locations','/locations/vice-dale','/locations/mariana','/collectibles','/collectibles/cards','/missions/all','/gangs','/cast','/side-missions','/encounters','/collectibles/stashes','/patches','/fixes','/news/guides','/news/industry','/news/rumours']);
const CHECK = new Set(['/collectibles/flamingos','/collectibles/discovered-styles','/collectibles/playlists','/vehicles/scans','/trophies','/challenges','/wildlife/target-decks','/garage/collections']);
const EDITORIAL = new Set(['/news','/reviews','/news/community','/guides']);
const DENSE = new Set(['/style/clothes','/style/hairstyles','/style/tattoos']);
const GEAR = new Set(['/characters','/vehicles','/weapons']);
export function routeProfile(page) {
 const path=page.path;
 if(REDIRECTS[path])return {format:'redirect',target:REDIRECTS[path]};
 if(HUB_DESTINATIONS[path]&&page.type==='hub')return {format:'hub',compact:path==='/workspace'||path==='/tools'};
 if(page.type==='catalogue'){
  if(CHECK.has(path))return {format:'checklist',view:'list',locked:true,compact:true,columns:1};
  if(LIST.has(path))return {format:path==='/patches'?'timeline':'list',view:'list',locked:true,compact:true,columns:1};
  if(path==='/garage/free-cars')return {format:'list',view:'list',locked:true,compact:true,columns:1};
  if(EDITORIAL.has(path))return {format:'editorial',view:'grid',locked:false,compact:true,columns:3};
  return {format:'grid',view:'grid',locked:false,compact:true,columns:DENSE.has(path)?5:GEAR.has(path)?4:3};
 }
 const formats={hub:'hub',dashboard:'dashboard',cast:'list',chapter:'dossier',chapters:'list',map:'map',progress:'dashboard','game-completion':'checklist',checklist:'checklist',favorites:'grid',notes:'workspace',pins:'list',search:'list',sitemap:'list',compare:'table',builds:'workspace',loadout:'workspace',wardrobe:'checklist',outfits:'workspace','style-challenge':'editorial',tiers:'ranking','car-finder':'workspace',money:'calculator',answers:'accordion',editions:'table',status:'dashboard',media:'gallery',info:'document',contact:'form',cheats:'list'};
 return {format:formats[page.type]||'document',compact:!['hub','media'].includes(page.type)};
}
export const uniqueRecords = rows => [...new Map(rows.filter(e=>e.slug).map(e=>[e.slug,e])).values()];
export function factValue(entry,label) {return entry.facts?.find(([k])=>String(k).toLowerCase()===label.toLowerCase())?.[1];}
export function documentedFree(entry) {
 return entry.vehicle_free_spawn===true || (entry.vehicle_locations||[]).some(p=>!p.spoiler&&/\b(?:free of charge|for free|at no cost|free vehicle)\b/i.test(p.description||'')) ||
 ['Price','Purchase price','Cost'].some(k=>/^\$?0(?:\.00)?$/.test(String(factValue(entry,k)??'').trim()));
}
export const sectionFor = page => page.path.startsWith('/media') ? 'Media' : page.group;
