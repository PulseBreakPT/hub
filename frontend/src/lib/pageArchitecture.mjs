// Explicit route groups; paths and persisted identifiers remain unchanged.
const groups=[
 ['Explore Leonida','/explore','/map','/map/3d','/locations','/locations/vice-dale','/locations/mariana'],
 ['Places & businesses','/properties','/shops','/activities'],
 ['Wildlife','/wildlife','/wildlife/birds','/wildlife/fishing','/wildlife/hunting','/wildlife/legendary','/wildlife/target-decks'],
 ['Discoveries','/secrets','/easter-eggs','/collectibles','/collectibles/cards','/collectibles/stashes'],
 ['Vehicles','/garage','/vehicles','/garage/free-cars','/garage/collections','/garage/best-car-for','/garage/builds'],
 ['Vehicle rankings','/tier-lists/vehicles','/vehicles/best/sports','/vehicles/best/off-road','/vehicles/best/motorcycle','/vehicles/best/boat'],
 ['Weapons','/weapons','/weapons/loadout','/weapons/best/firearm','/weapons/best/pistol','/weapons/best/revolver','/weapons/best/sniper','/weapons/best/melee','/tier-lists/weapons'],
 ['Compare & rank','/garage/compare','/tier-lists','/tier-lists/characters'],
 ['Story','/story','/missions','/missions/all',...Array.from({length:5},(_,i)=>'/missions/chapter-'+(i+1)),'/side-missions','/strangers-and-freaks','/encounters','/robberies'],
 ['People & culture','/characters','/cast','/gangs','/radio','/brands'],
 ['Appearance','/style','/style/clothes','/style/outfits','/style/hair-and-beauty','/style/hairstyles','/style/tattoos','/style/brands'],
 ['Personal style','/style/wardrobe','/style/create','/style/creators','/style/challenges'],
 ['Completion','/progress','/checklist','/trophies','/challenges'],
 ['Player tools','/tools','/guides','/cheats','/money','/answers','/editions'],
 ['News & updates','/news','/patches','/fixes','/reviews','/sales','/news/community','/news/industry','/news/guides','/news/rumours'],
 ['Platform & service','/online','/pc','/status'],
 ['Official media','/media','/media/artwork','/media/screenshots','/media/videos'],
 ['Creator resources','/creators','/creators/guide','/developers/api'],
 ['My Hub','/workspace','/favorites','/notes','/pins','/search','/sitemap'],
 ['Project & policies','/about','/contact','/editorial-policy','/methodology','/corrections','/credits','/press','/privacy','/terms']
];
export const ARCHITECTURE=Object.freeze(Object.fromEntries(groups.flatMap(([label,...paths])=>paths.map(path=>[path,{label,paths}]))));
export const HUB_SECTIONS={
 '/explore':[['Atlas & regions',['/map','/map/3d','/locations','/locations/vice-dale','/locations/mariana']],['Places & activities',['/properties','/shops','/activities']],['Wildlife & discoveries',['/wildlife','/secrets','/easter-eggs','/collectibles']]],
 '/garage':[['Browse the garage',['/vehicles','/weapons']],['Performance & selection',['/tier-lists/vehicles','/tier-lists/weapons','/garage/compare','/garage/best-car-for']],['Acquisition & planning',['/garage/free-cars','/garage/collections','/garage/builds','/weapons/loadout']]],
 '/story':[['Follow the story',['/missions','/missions/all','/side-missions','/strangers-and-freaks','/encounters','/robberies']],['People & organizations',['/characters','/gangs','/cast']],['Culture',['/radio','/brands']]],
 '/style':[['Browse appearance',['/style/clothes','/style/outfits','/shops','/style/hair-and-beauty','/style/brands']],['Create & collect',['/style/wardrobe','/style/create','/style/creators','/style/challenges']]],
 '/style/hair-and-beauty':[['Appearance reference',['/style/hairstyles','/style/tattoos']]],
 '/tier-lists':[['Source-backed performance',['/tier-lists/vehicles','/tier-lists/weapons']],['Personal preferences',['/tier-lists/characters']]],
 '/tools':[['Plan your session',['/garage/compare','/garage/best-car-for','/weapons/loadout','/money','/tier-lists']],['Research & keep track',['/notes','/pins','/cheats','/guides','/answers']]],
};
const overrides={
 '/vehicles':['/garage/compare','/tier-lists/vehicles','/garage/best-car-for','/garage/collections'],
 '/weapons':['/garage/compare','/tier-lists/weapons','/weapons/loadout'],
 '/garage/free-cars':['/vehicles','/map','/garage/collections'],
 '/map':['/map/3d','/locations','/pins'], '/map/3d':['/map','/locations','/pins'],
 '/characters':['/cast','/missions','/gangs'], '/cast':['/characters','/story'],
 '/missions':['/missions/all','/side-missions','/progress'], '/missions/all':['/missions','/side-missions','/checklist'],
 '/trophies':['/checklist','/progress','/challenges'], '/collectibles':['/map','/collectibles/cards','/collectibles/stashes','/progress'],
 '/style/clothes':['/style/wardrobe','/style/create','/style/outfits'], '/style/outfits':['/style/clothes','/style/create','/style/creators'],
 '/news':['/patches','/news/industry','/news/community','/news/rumours'],
 '/progress':['/checklist','/trophies','/collectibles','/workspace'],
 '/workspace':['/favorites','/notes','/pins','/progress'],
 '/cheats':['/guides','/answers'], '/privacy':['/progress','/terms'],
};
export function relatedRoutes(path){return (overrides[path]||ARCHITECTURE[path]?.paths||[]).filter(p=>p!==path).slice(0,4);}
const fact=(e,...labels)=>e.facts?.find(pair=>Array.isArray(pair)&&labels.some(label=>String(pair[0]).toLowerCase()===label.toLowerCase()))?.[1];
const val=x=>typeof x==='boolean'?(x?'Yes':'No'):typeof x==='number'&&Number.isFinite(x)?String(x):typeof x==='string'&&!/^(unknown|not documented|not available|n\/?a|—|-)$/i.test(x.trim())?x.trim():'';
const area=e=>e.source_area||fact(e,'Area','District');
const type=e=>e.source_type||fact(e,'Type','Location type','Property type','Business type');
const mission=[['chapter','Chapter',e=>fact(e,'Chapter')||e.chapter&&'Chapter '+e.chapter],['protagonist','Protagonist',e=>fact(e,'Protagonist','Playable character')],['missionType','Mission type',e=>fact(e,'Mission type')]];
const location=[['area','Area',area],['locationType','Location type',type]];
const appearance=[['brand','Brand',e=>fact(e,'Brand','Manufacturer')||e.manufacturer],['character','Character',e=>fact(e,'Character','Protagonist')]];
const wildlife=[['habitat','Habitat',e=>fact(e,'Habitat')],['species','Species',e=>fact(e,'Species','Animal type')]];
const collectibles=[['set','Collection',e=>e.source_set||fact(e,'Set','Collection')],['area','Area',area],['markerType','Type',type]];
const fields={
 '/characters':[['role','Role',e=>fact(e,'Role','Character type')],['performer','Performer',e=>fact(e,'Voice actor','Actor','Performer')]],
 '/weapons':[['maker','Manufacturer',e=>e.manufacturer||fact(e,'Manufacturer','Brand')],['edition','Edition',e=>fact(e,'Edition')],['slot','Slot',e=>fact(e,'Slot','Weapon slot')]],
 '/locations':location,'/locations/vice-dale':location,'/locations/mariana':location,'/properties':location,'/shops':location,'/activities':location,
 '/missions/all':mission,'/side-missions':mission,'/strangers-and-freaks':mission,'/encounters':mission,'/robberies':mission,
 '/wildlife':wildlife,'/wildlife/birds':wildlife,'/wildlife/fishing':wildlife,'/wildlife/hunting':wildlife,'/wildlife/legendary':wildlife,'/wildlife/target-decks':wildlife,
 '/collectibles':collectibles,'/collectibles/cards':collectibles,'/collectibles/stashes':collectibles,'/secrets':collectibles,'/easter-eggs':collectibles,
 '/style/clothes':appearance,'/style/outfits':appearance,'/style/hairstyles':appearance,'/style/tattoos':appearance,
 '/trophies':[['missable','Missable',e=>fact(e,'Missable')],['hidden','Hidden',e=>fact(e,'Hidden')]],
 '/challenges':[['missable','Missable',e=>fact(e,'Missable')],['quickWin','Quick win',e=>fact(e,'Quick win')]],
};
export function specializedFacets(path,rows,spoilers){
 return (fields[path]||[]).map(([key,label,read])=>{
  const value=e=>!spoilers&&e.spoiler?'':val(read(e));
  const options=[...new Set(rows.map(value).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
  return {key,label,value,options:['All',...options]};
 }).filter(f=>f.options.length>1);
}
export function completionState(e,st){return e.total>0?(st.counts[e.slug]||0)>=e.total:!!st.checks[e.slug];}
export function isPublicRecord(e,spoilers=false){return e&&e.slug&&e.published!==false&&!e.retired&&(spoilers||!e.spoiler);}
export function matchesRankingClass(e,filter){
 if(!filter)return true;
 const group=String(e.sub_group||'').trim().toLowerCase();
 const type=String(e.vehicle_type||fact(e,'Vehicle type')||'').toLowerCase();
 const name=group+' '+type;
 const patterns={sports:/\bsports?\b/, 'off-road':/off[ -]?road|\batv\b|\bquad\b/, motorcycle:/motorcycle|\bbikes?\b/,boat:/boat|watercraft|jet[ -]?ski/,pistol:/\bpistols?\b/,revolver:/\brevolvers?\b/,sniper:/sniper/,melee:/melee|unarmed/,firearm:/rifle|pistol|revolver|shotgun|smg|machine gun|submachine|firearm/};
 return patterns[filter]?patterns[filter].test(name):group===filter;
}