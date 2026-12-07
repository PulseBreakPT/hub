// Return context belongs to browser history, not saved profile data.
const appPath=/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\/?$/i;
let restoreFocus=null,restoreScroll=null,lastFallbackKey=null;
const cleanPath=value=>typeof value==='string'&&appPath.test(value)?value.replace(/\/$/,''):null;

export function dossierNavigationState(location,page,entryPath,slug,index,scrollY) {
 const from=cleanPath(location.pathname), target=cleanPath(entryPath);
 if(!from||!target||from===target||page?.type!=='catalogue'||typeof location.key!=='string')return undefined;
 return {dossierReturn:{from,target,slug,search:location.search,historyKey:location.key,index:Number.isInteger(index)?index:null,
   scrollY:Number.isFinite(scrollY)&&scrollY>=0?scrollY:0}};
}

export function validDossierReturn(location,knownPages) {
 const origin=location.state?.dossierReturn;
 if(!origin||!cleanPath(origin.from)||typeof knownPages[origin.from]!=='object'||knownPages[origin.from].type!=='catalogue')return null;
 if(!cleanPath(origin.target)||origin.target!==cleanPath(location.pathname)||origin.from===origin.target)return null;
 if(typeof origin.slug!=='string'||!/^[a-z0-9-]+$/i.test(origin.slug)||typeof origin.historyKey!=='string')return null;
 if(typeof origin.search!=='string'||(origin.search!==''&&!origin.search.startsWith('?')))return null;
 return origin;
}

export function followDossierState(location,knownPages,entryPath) {
 const origin=validDossierReturn(location,knownPages), target=cleanPath(entryPath);
 if(!origin||!target||target===origin.target||target===origin.from||Object.hasOwn(knownPages,target))return undefined;
 return {dossierReturn:{...origin,target}};
}

export function dossierHistoryDistance(from,index) {
 if(!Number.isInteger(from.index)||!Number.isInteger(index))return null;
 const n=index-from.index;
 return n>=1&&n<=16?n:null;
}

export function requestResultFocus(origin) {
 const result={key:origin.historyKey,path:origin.from};
 restoreFocus={...result,slug:origin.slug};
 restoreScroll=Number.isFinite(origin.scrollY)&&origin.scrollY>=0?{...result,y:origin.scrollY}:null;
}
export function takeResultScroll(key,pathname) {
 if(restoreScroll?.key!==key||restoreScroll.path!==cleanPath(pathname))return undefined;
 const {y}=restoreScroll;
 restoreScroll=null;
 return y;
}
export function claimResultFocus(location,slug) {
 if(location.state?.restoreDossierFocus===slug&&location.key!==lastFallbackKey){
  lastFallbackKey=location.key;
  return true;
 }
 if(restoreFocus?.slug!==slug||restoreFocus.key!==location.key||restoreFocus.path!==cleanPath(location.pathname))return false;
 restoreFocus=null;
 return true;
}
