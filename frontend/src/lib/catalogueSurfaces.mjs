// Presentation only. Direct URLs, saved IDs, underlying scope and record data do not change.
const missionPaths=new Set(['/missions/all','/side-missions','/strangers-and-freaks','/encounters']);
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
const fieldLists=new Set(['/activities/racing','/activities/minigames','/robberies']);
const studyLists=new Set(['/wildlife/study','/wildlife/fishing','/wildlife/hunting','/wildlife/target-decks']);
const referenceLists=new Set(['/patches','/fixes','/sales','/news/rumours','/news/industry']);
const thumbnailLists=new Set(['/shops','/style/stores','/style/brands','/brands','/secrets','/easter-eggs','/garage/free-cars']);
const locationLists=new Set(['/locations','/locations/vice-dale','/locations/mariana']);
export function catalogueView(path) {
 if(isMissionIndex(path)||collectionLists.has(path)||fieldLists.has(path)||studyLists.has(path)||['/vehicles/scans','/weapons/standard-issue','/trophies','/challenges','/garage/collections'].includes(path))return {view:'list',lock:true,format:'checklist'};
 if(['/shops/convenience','/shops/dining','/shops/vehicle-services','/locations/transport','/locations/transport/bus-stops'].includes(path)||referenceLists.has(path)||thumbnailLists.has(path)||locationLists.has(path))return {view:'list',lock:true,format:path==='/patches'?'timeline':'list'};
 return null;
}
export function recordSurface(path,e,view) {
 if(isMissionIndex(path)||missionCategories.has(e.category))return {media:'none',action:'static'};
 if(e.category==='trofeus'||path==='/trophies')return {media:'none',action:'inline'};
 if(e.category==='challenges'||path==='/challenges')return {media:'none',action:'guide'};
 if(path==='/gangs')return {media:'initials',action:'detail'};
 if(locationLists.has(path)){
  if(e.category==='mapa')return {media:'context',action:'detail'};
  return {media:'none',action:e.category==='districts'?'detail':'map'};
 }
 if(['/shops/convenience','/shops/dining','/shops/vehicle-services','/locations/transport','/locations/transport/bus-stops'].includes(path))return {media:'none',action:'map'};
 if(thumbnailLists.has(path)){
  if(path==='/shops'||path==='/style/stores')return {media:'verified',action:e.category==='style-stores'||e.category==='propriedades'?'detail':'map'};
  if(path==='/secrets'||path==='/easter-eggs')return {media:'verified',action:e.items?.length||e.facts?.some(([k])=>/trigger|how to|steps|unlock/i.test(k))?'detail':'inline'};
  return {media:'verified',action:'detail'};
 }
 if(fieldLists.has(path)){
  const guide=e.category==='robberies'&&!e.robbery_set||e.category==='activities'&&(e.racing_kind==='Venue and access'||e.minigame_kind==='Video games'||!e.racing_kind&&!e.minigame_kind);
  return {media:'none',action:guide?'detail':'inline'};
 }
 if(collectionLists.has(path)){
  const isSet=e.card_set_total||e.diving_kind==='Kenton sets';
  return {media:'none',action:isSet?'detail':'inline'};
 }
 if(studyLists.has(path)||path==='/vehicles/scans'||path==='/weapons/standard-issue'||referenceLists.has(path)||path==='/garage/collections')return {media:'none',action:'detail'};
 if(path.startsWith('/wildlife'))return {media:view==='list'?'none':'verified',action:'detail'};
 if(path.startsWith('/style/')){
  const editorial=['Tattoos','Hairstyles','Appearance'].includes(e.sub_group);
  const detailed=e.category==='outfits'||e.items?.length||e.facts?.some(([k])=>/price|how to|unlock|variant/i.test(k));
  return {media:view==='list'?'none':'verified',action:editorial||detailed?'detail':'inline'};
 }
 if(path==='/checklist')return {media:'none',action:e.category==='collectibles'&&!e.card_set_total&&e.diving_kind!=='Kenton sets'?'inline':'detail'};
 return {media:view==='list'?'verified':'context',action:'detail'};
}

const trustedMapHosts=new Set(['gtatown.com','www.gtatown.com','gtabase.com','www.gtabase.com']);
export function markerUrl(e) {
 if(e.gang_reference_map){
  try{const u=new URL(e.gang_reference_map);if(u.protocol==='https:'&&trustedMapHosts.has(u.hostname)&&/\/map\/?$/.test(u.pathname))return u.href;}catch{}
 }
 const record=e.source_map;
 if(!record?.url||!e.source_id||!Number.isFinite(Number(record.x))||!Number.isFinite(Number(record.y))||record.x===''||record.y==='')return null;
 try{
  const source=new URL(record.url);
  if(source.protocol==='https:'&&['gtatown.com','www.gtatown.com'].includes(source.hostname)&&source.pathname===`/locations/${e.source_id}`)return 'https://gtatown.com/map?m='+encodeURIComponent(e.source_id);
  if(source.protocol==='https:'&&['gtabase.com','www.gtabase.com'].includes(source.hostname)&&/\/map\/?$/.test(source.pathname))return source.href;
 }catch{}
 return null;
}
export function inlineFacts(e) {
 const allow=/^(how to|unlock|finding|where|local landmark|game target|100%|setting|area in walkthrough|scan$|location|region|area$|county$|chapter$|platform|gamerscore|grade|missable|hidden|console|what it unlocks|use after discovery|required|medal|target|reward|venue|game|playlist|guide slot|reference slot|map scope|separate vault)/i;
 return (e.facts||[]).filter(row=>Array.isArray(row)&&typeof row[0]==='string'&&allow.test(row[0])&&typeof row[1]==='string').slice(0,8);
}
