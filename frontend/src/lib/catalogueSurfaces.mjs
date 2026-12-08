// Presentation only. Direct URLs, saved IDs, underlying scope and record data do not change.
const missionPaths=new Set(['/missions/all','/side-missions','/strangers-and-freaks']);
const missionCategories=new Set(['story-missions','side-missions','strangers-and-freaks','encounters']);
export const isMissionIndex=path=>missionPaths.has(path);
export const missionChapter=e=>{
 const chapter=Number(e.chapter)||Number(e.sub_group?.match(/chapter\s+(\d+)/i)?.[1]);
 return chapter>0?`Chapter ${chapter}`:'Other story entries';
};
export const COLLECTION_FAMILIES=['/collectibles/cards/sets','/collectibles/cards','/collectibles/waink','/collectibles/stunts','/collectibles/reading','/collectibles/flamingos','/collectibles/meditation','/collectibles/diving','/collectibles/discovered-styles','/collectibles/playlists','/collectibles/stashes','/collectibles/ahol','/collectibles/murals'];

const collectionLists=new Set([
 '/collectibles','/collectibles/cards','/collectibles/stashes','/collectibles/waink','/collectibles/stunts','/collectibles/reading',
 '/collectibles/flamingos','/collectibles/meditation','/collectibles/diving','/collectibles/discovered-styles','/collectibles/playlists','/collectibles/ahol','/collectibles/murals',
]);
const groupedCatalogues=new Set(['/locations/official-map','/locations/parks','/locations/hotels','/characters','/gangs','/properties','/activities','/wildlife','/brands','/style/brands','/style/stores','/shops']);
const characterOrder=['Protagonists','Main cast','Supporting cast','Minor characters','Full cast'];
const factionOrder=['Gangs with tracked operations','Law enforcement','Government agencies','Emergency services','Story crews'];
const propertyOrder=['Purchasable garages','Unlockable garages','Safehouses','Bonus garages'];
const activityOrder=['Overview','Sports','Racing','Video games','Water','Air','Wildlife'];
const posterOrder=['North and inland','Vice City and Vice-Dale','Mariana and the Keys'];
const parkOrder=['Protected landscapes','Local parks','Tennis and sports grounds'];
const lodgingOrder=['Named places','Unnamed buildings','Nearby references'];
const shopOrder=['Style stores','Physical branches'];
export function featuredSections(path,rows,view) {
 if(!groupedCatalogues.has(path))return null;
 const priority=path==='/locations/official-map'?posterOrder:path==='/locations/parks'?parkOrder:path==='/locations/hotels'?lodgingOrder:path==='/characters'?characterOrder:path==='/gangs'?factionOrder:path==='/properties'?propertyOrder:path==='/activities'?activityOrder:path==='/shops'?shopOrder:[];
 const groups=new Map();
 for(const e of rows){
  const subtype=e.facts?.find(([k])=>k==='Store type')?.[1];
  const label=path==='/locations/official-map'?e.poster_grid?.section:path==='/locations/parks'?e.parks_kind:path==='/locations/hotels'?e.lodging_kind:path==='/gangs'&&Number.isInteger(e.gang_standard_operations)?factionOrder[0]:path==='/style/stores'?subtype||'Other style stores':path==='/shops'?(e.category==='locations'?shopOrder[1]:shopOrder[0]):e.sub_group||'Other records';
  if(!groups.has(label))groups.set(label,[]);
  groups.get(label).push(e);
 }
 const rank=label=>priority.includes(label)?priority.indexOf(label):priority.length;
 return [...groups].sort(([a],[b])=>rank(a)-rank(b)||a.localeCompare(b)).map(([label,rows])=>({label,rows,mode:view}));
}
const fieldLists=new Set(['/activities/racing','/activities/minigames','/robberies']);
const studyLists=new Set(['/wildlife/study','/wildlife/fishing','/wildlife/hunting','/wildlife/target-decks']);
const editorialCollections=new Set(['/guides','/news','/reviews','/news/community','/news/guides','/news/industry']);
const referenceLists=new Set(['/patches','/fixes','/sales','/news/rumours','/news/industry']);
const thumbnailLists=new Set(['/shops','/style/stores','/style/brands','/brands','/properties','/secrets','/easter-eggs','/garage/free-cars']);
const locationLists=new Set(['/locations','/locations/vice-dale','/locations/mariana']);
const twoColumnRoots=['/vehicles','/weapons','/characters','/wildlife'];
export const twoColumnCatalogue=path=>twoColumnRoots.some(root=>path===root||path.startsWith(root+'/'))
 || ['/garage/free-cars','/garage/collections'].includes(path);
export const textOnlyIndex=path=>['/guides','/tools','/cheats','/news/guides'].includes(path)
 || path==='/collectibles'||path.startsWith('/collectibles/');
export function catalogueView(path) {
 if(path==='/guides'||path==='/news/guides')return {view:'list',lock:true,format:'editorial'};
 if(textOnlyIndex(path))return {view:'list',lock:true,format:'checklist'};
 if(twoColumnCatalogue(path))return {view:'grid',lock:true,format:'grid',columns:2};

 if(isMissionIndex(path)||path==='/encounters'||collectionLists.has(path)||fieldLists.has(path)||studyLists.has(path)||['/vehicles/scans','/weapons/standard-issue','/trophies','/challenges','/garage/collections'].includes(path))return {view:'list',lock:true,format:'checklist'};
 if(['/locations/official-map','/locations/parks','/locations/hotels','/activities/fitness','/style/tattoos','/style/clothing-branches','/shops/atms','/style/accessory-shops','/shops/street-food-and-drinks','/style/appearance-shops','/shops/convenience','/shops/dining','/shops/vehicle-services','/shops/ev-chargers','/locations/transport','/locations/transport/bus-stops','/locations/transport/parking-rentals','/locations/transport/aviation','/locations/transport/waterfront','/locations/transport/bridges-tunnels'].includes(path)||referenceLists.has(path)||thumbnailLists.has(path)||locationLists.has(path))return {view:'list',lock:true,format:path==='/patches'?'timeline':'list'};
 return null;
}
export const activityHasGuide=e=>!!(e.fitness_crosslink||e.sub_group==='Overview'||e.racing_kind==='Venue and access'||e.minigame_kind==='Video games'||e.items?.length);
const hasPracticalDetail=e=>!!(e.items?.length||e.facts?.some(([key])=>/trigger|how to|steps|unlock|eligib|walkthrough/i.test(key)));
function resolveRecordSurface(path,e,view) {
 if(path==='/encounters'||e.category==='encounters')return {media:'none',action:'inline'};
 if(isMissionIndex(path)||missionCategories.has(e.category))return {media:'none',action:'static'};
 if(e.category==='trofeus'||path==='/trophies')return {media:'none',action:'inline'};
 if(e.category==='challenges'||path==='/challenges')return {media:'none',action:hasPracticalDetail(e)?'guide':'inline'};
 if(path==='/gangs')return {media:'initials',action:'detail'};
 if(path==='/activities/fitness')return {media:'none',action:'map',inlineDetails:true};
 if(path==='/style/clothing-branches')return e.dossier_subject_still?{media:'verified',action:'detail',mapShortcut:true}:{media:'none',action:'map'};
 if(path==='/locations/official-map')return {media:'none',action:'detail',posterGrid:true};
 if(path==='/locations/parks')return !e.source_map||e.parks_kind==='Protected landscapes'||e.slug==='tennis-stadium'?{media:'verified',action:'detail',mapShortcut:true}:{media:'none',action:'map'};
 if(path==='/locations/hotels')return e.lodging_kind==='Named places'?{media:'verified',action:'detail',mapShortcut:true}:{media:'none',action:'map'};
 if(path==='/shops/atms')return {media:'none',action:'map'};
 if(path==='/style/accessory-shops')return {media:'none',action:'map'};
 if(path==='/style/appearance-shops')return e.appearance_ultimate?{media:'verified',action:'detail',mapShortcut:true}:{media:'none',action:'map'};
 if(path==='/shops/street-food-and-drinks')return e.dossier_subject_still?{media:'verified',action:'detail',mapShortcut:true}:{media:'none',action:'map'};
 if(locationLists.has(path)){
  if(e.category==='mapa')return {media:'context',action:'detail'};
  if(e.category==='districts')return {media:view==='grid'?'verified':'none',action:'detail'};
  if(e.verified_landmark_preview&&e.dossier_subject_still)return {media:'verified',action:'detail',mapShortcut:true};
  return {media:'none',action:'map'};
 }
 if(['/shops/convenience','/shops/dining','/shops/vehicle-services','/shops/ev-chargers','/locations/transport','/locations/transport/bus-stops','/locations/transport/parking-rentals','/locations/transport/aviation','/locations/transport/waterfront','/locations/transport/bridges-tunnels'].includes(path))return {media:'none',action:'map'};
 if(thumbnailLists.has(path)){
  if(path==='/properties')return {media:'verified',action:'detail',mapShortcut:true};
  if(e.category==='brands')return {media:'verified',action:e.sub_group==='Automotive'||e.facts?.some(([k])=>k==='Named Hub map pins')?'detail':'static'};
  if(path==='/shops'||path==='/style/stores')return ['style-stores','propriedades','brands'].includes(e.category)?{media:'verified',action:'detail'}:{media:'none',action:'map'};
  if(path==='/secrets'||path==='/easter-eggs')return {media:'verified',action:e.items?.length||e.facts?.some(([k])=>/trigger|how to|steps|unlock/i.test(k))?'detail':'inline'};
  return {media:'verified',action:'detail'};
 }
 if(path==='/activities'){
  const guide=activityHasGuide(e);
  return {media:guide?'verified':'none',action:guide?'detail':e.source_map?'map':'inline'};
 }
 if(fieldLists.has(path)){
  const guide=e.category==='robberies'&&!e.robbery_set||e.category==='activities'&&(e.racing_kind==='Venue and access'||e.minigame_kind==='Video games'||!e.racing_kind&&!e.minigame_kind);
  return {media:'none',action:guide?'detail':'inline'};
 }
 if(collectionLists.has(path)){
  const isSet=e.card_set_total||e.diving_kind==='Kenton sets';
  const mapFirst=['/collectibles/stashes','/collectibles/ahol','/collectibles/murals','/collectibles/meditation','/collectibles/discovered-styles','/collectibles/flamingos','/collectibles/stunts'].includes(path);
  return isSet?{media:'none',action:'detail'}:mapFirst&&e.source_map?{media:'none',action:'map',inlineDetails:true}:{media:'none',action:'inline'};
 }
 // These references have dedicated articles even when their data lives outside items/facts.
 if(path==='/patches'||path==='/fixes')return {media:'none',action:'detail'};
 if(referenceLists.has(path))return {media:editorialCollections.has(path)?'verified':'none',action:editorialCollections.has(path)||hasPracticalDetail(e)?'detail':'inline'};
 if(studyLists.has(path))return {media:['/wildlife/study','/wildlife/fishing'].includes(path)?'verified':'none',action:e.source_map&&!e.study_species&&!e.fish_species?'map':'detail'};
 if(path==='/vehicles/scans'||path==='/weapons/standard-issue'||path==='/garage/collections')return {media:'none',action:'detail'};
 if(path.startsWith('/wildlife'))return {media:view==='list'?'none':'verified',action:'detail'};
 if(path==='/style/tattoos')return {media:'verified',action:'inline'};
 if(path.startsWith('/style/')){
  const editorial=['Tattoos','Hairstyles','Appearance'].includes(e.sub_group);
  const detailed=e.category==='outfits'||e.items?.length||e.facts?.some(([k])=>/price|how to|unlock|variant/i.test(k));
  return {media:view==='list'?'none':'verified',action:editorial||detailed?'detail':'inline'};
 }
 if(path==='/checklist')return {media:'none',action:e.category==='collectibles'&&!e.card_set_total&&e.diving_kind!=='Kenton sets'?'inline':'detail'};
 return {media:editorialCollections.has(path)?'context':'verified',action:'detail'};
}

export function recordSurface(path,e,view) {
 const result=resolveRecordSurface(path,e,view);
 return textOnlyIndex(path)?{...result,media:'none'}:result;
}

const trustedMapHosts=new Set(['gtatown.com','www.gtatown.com','gtabase.com','www.gtabase.com']);
export function markerUrl(e) {
 if(e.gang_reference_map){
  try{const u=new URL(e.gang_reference_map);if(u.protocol==='https:'&&trustedMapHosts.has(u.hostname)&&/\/map\/?$/.test(u.pathname))return u.href;}catch{}
 }
 const record=e.source_map;
 if(!record?.url||!Number.isFinite(Number(record.x))||!Number.isFinite(Number(record.y))||record.x===''||record.y==='')return null;
 try{
  const source=new URL(record.url);
  const pin=source.pathname.match(/^\/locations\/([a-z0-9][a-z0-9-]*)$/)?.[1];
  if(source.protocol==='https:'&&['gtatown.com','www.gtatown.com'].includes(source.hostname)&&pin
       &&(e.source_id===pin||(!e.source_id&&e.sources?.includes(record.url))))return 'https://gtatown.com/map?m='+encodeURIComponent(pin);
  if(source.protocol==='https:'&&['gtabase.com','www.gtabase.com'].includes(source.hostname)&&/\/map\/?$/.test(source.pathname))return source.href;
 }catch{}
 return null;
}
export function inlineFacts(e) {
 const allow=/^(how to|unlock|finding|where|local landmark|game target|reported price|purchase price|vehicle registration slots|property type|stock family|100%|setting|area in walkthrough|scan$|location|region|area$|county$|chapter$|platform|gamerscore|grade|planning note|reported membership|requirement|quick win|missable|hidden|console|what it unlocks|use after discovery|required|medal|target|reward|venue|game|playlist|guide slot|reference slot|map scope|separate vault)/i;
 return (e.facts||[]).filter(row=>Array.isArray(row)&&typeof row[0]==='string'&&allow.test(row[0])&&typeof row[1]==='string').slice(0,8);
}
