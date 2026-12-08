// Return context belongs to browser history, not saved profile data.
const appPath=/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\/?$/i;
let restoreFocus=null,lastFallbackKey=null;
const cleanPath=value=>typeof value==='string'&&appPath.test(value)?value.replace(/\/$/,''):null;
const isResultPage=(path,page)=>page?.type==='catalogue'||(path==='/search'&&page?.type==='search')||(path==='/checklist'&&page?.type==='checklist');

export function dossierNavigationState(location,page,entryPath,slug,index,scrollY) {
 const from=cleanPath(location.pathname), target=cleanPath(entryPath);
 if(!from||!target||from===target||!isResultPage(from,page)||typeof location.key!=='string')return undefined;
 return {dossierReturn:{from,target,slug,search:location.search,historyKey:location.key,index:Number.isInteger(index)?index:null,
   scrollY:Number.isFinite(scrollY)&&scrollY>=0?scrollY:0}};
}

export function overlayResultNavigationState(query,entryPath,slug) {
 const target=cleanPath(entryPath), term=query.trim().slice(0,80);
 if(!target||target==='/search'||term.length<2)return undefined;
 const search='?'+new URLSearchParams({q:term});
 return {dossierReturn:{from:'/search',target,slug,search,historyKey:'',index:null,scrollY:0,overlay:true}};
}

export function validDossierReturn(location,knownPages) {
 const origin=location.state?.dossierReturn;
 if(!origin||!cleanPath(origin.from)||!isResultPage(origin.from,knownPages[origin.from]))return null;
 if(origin.overlay===true&&(origin.from!=='/search'||origin.index!==null))return null;
 if(!cleanPath(origin.target)||origin.target!==cleanPath(location.pathname)||origin.from===origin.target)return null;
 if(typeof origin.slug!=='string'||!/^[a-z0-9-]+$/i.test(origin.slug)||typeof origin.historyKey!=='string')return null;
 if(typeof origin.search!=='string'||(origin.search!==''&&!origin.search.startsWith('?')))return null;
 return origin;
}

export function dossierHistoryDistance(from,index) {
 if(!Number.isInteger(from.index)||!Number.isInteger(index))return null;
 const n=index-from.index;
 return n>=1&&n<=16?n:null;
}

export function requestResultFocus(origin) {
 restoreFocus={key:origin.historyKey,path:origin.from,slug:origin.slug,top:origin.resultTop};
}
export function claimResultFocus(location,slug,onPosition) {
 if(location.state?.restoreDossierFocus===slug&&location.key!==lastFallbackKey){
  lastFallbackKey=location.key;
  onPosition?.(location.state.restoreDossierTop);
  return true;
 }
 if(restoreFocus?.slug!==slug||restoreFocus.key!==location.key||restoreFocus.path!==cleanPath(location.pathname))return false;
 const top=restoreFocus.top;
 restoreFocus=null;
 onPosition?.(top);
 return true;
}

export function missingChecklistResult(location, rendered) {
 const slug=location.state?.restoreDossierFocus
  ||(restoreFocus?.key===location.key&&restoreFocus.path==='/checklist'?restoreFocus.slug:null);
 if(cleanPath(location.pathname)!=='/checklist'||!slug||rendered.some(row=>row.slug===slug))return false;
 return claimResultFocus(location,slug);
}

export function restoreResultAnchor(row, previousTop) {
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(!row.isConnected||document.activeElement!==row)return;
  if(Number.isFinite(previousTop)&&previousTop>=0&&previousTop<window.innerHeight){
   window.scrollBy({top:row.getBoundingClientRect().top-previousTop,behavior:'instant'});
  }else if(row.getBoundingClientRect().bottom<0||row.getBoundingClientRect().top>=window.innerHeight){
   row.scrollIntoView({block:'center',behavior:'instant'});
  }
 }));
}
