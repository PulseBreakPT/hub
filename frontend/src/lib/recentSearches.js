// Search history stays local and is independent of progress and visited pages.
const KEY='leonida-search-history-v1';
export function recentSearches(){
 try{const rows=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(rows)?rows.filter(x=>typeof x==='string'&&x.trim().length>=2&&x.length<=80).slice(0,8):[];}catch{return [];}
}
export function rememberSearch(value){
 const q=String(value??'').trim().slice(0,80);
 if(q.length<2)return;
 try{localStorage.setItem(KEY,JSON.stringify([q,...recentSearches().filter(x=>x.toLowerCase()!==q.toLowerCase())].slice(0,8)));}catch{}
}
export function clearSearches(){try{localStorage.removeItem(KEY);}catch{}}
