// Separate local history; never changes the existing saved progress or backup schema.
const KEY='leonida-recent-v1';
export function recentVisits() {
 try { const rows=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(rows)?rows.filter(p=>typeof p==='string'&&p.startsWith('/')&&!p.startsWith('//')).slice(0,20):[]; } catch { return []; }
}
export function recordVisit(path) {
 if(!path||['/','/workspace','/search','/privacy','/contact','/corrections'].includes(path))return;
 try {localStorage.setItem(KEY,JSON.stringify([path,...recentVisits().filter(p=>p!==path)].slice(0,20)));}catch{}
}
export function clearVisits(){try{localStorage.removeItem(KEY);}catch{}}
