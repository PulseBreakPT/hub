// Community map's documented native grid (2^8 tiles of 256 px).
// Each preview draws at most four licensed tiles at one zoom, centered on the imported pin.
export const MAP_TILES='https://tiles.gtatown.com';
export const MAP_LICENSE='https://creativecommons.org/licenses/by/4.0/';
export const MAP_ORIGINAL='https://map.gtadb.org';
export const MAP_CREDITS='https://gtatown.com/credits';
const zoom=7,tileWorld=512,count=2**zoom,width=512,height=288,world=tileWorld*count;
const real=value=>typeof value==='number'||typeof value==='string'&&value.trim()!==''?Number(value):NaN;

export function dossierMapPlan(source){
 if(source?.coordinate_system!=='GTA Town native map coordinates')return null;
 let sourceLink;
 try{
  sourceLink=new URL(source.url);
  if(sourceLink.protocol!=='https:'||!['gtatown.com','www.gtatown.com'].includes(sourceLink.hostname)||!/^\/locations\/[a-z\d][a-z\d-]+\/?$/i.test(sourceLink.pathname))return null;
 }catch{return null;}
 const x=real(source.x),y=real(source.y);
 if(![x,y].every(n=>Number.isFinite(n)&&n>=0&&n<world))return null;
 const x0=x-width/2,y0=y-height/2;
 const tiles=[];
 for(let ty=Math.floor(y0/tileWorld);ty<=Math.ceil((y0+height)/tileWorld)-1;ty++){
  for(let tx=Math.floor(x0/tileWorld);tx<=Math.ceil((x0+width)/tileWorld)-1;tx++){
   if(tx<0||ty<0||tx>=count||ty>=count)continue;
   tiles.push({src:`${MAP_TILES}/detailed/${zoom}/${ty}/${tx}.webp`,
    left:(tx*tileWorld-x0)/width*100,top:(ty*tileWorld-y0)/height*100});
  }
 }
 if(!tiles.length||tiles.length>4)return null;
 const sourceSlug=sourceLink.pathname.split('/').filter(Boolean).at(-1);
 return {tiles,source:sourceLink.href,map:'https://gtatown.com/map?m='+encodeURIComponent(sourceSlug)};
}
