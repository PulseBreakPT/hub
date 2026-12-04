// Search only published catalogue data; no speculative aliases or invented records.
export const normalize = value => String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const tokens = s => normalize(s).split(' ').filter(Boolean);
function oneEdit(a,b){
 if(Math.abs(a.length-b.length)>1)return false;
 if(a.length===b.length){
  const dif=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i])dif.push(i);
  return dif.length<=1||(dif.length===2&&dif[1]===dif[0]+1&&a[dif[0]]===b[dif[1]]&&a[dif[1]]===b[dif[0]]);
 }
 if(a.length>b.length)[a,b]=[b,a];
 let i=0,j=0,skip=0;
 while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;}else if(++skip>1)return false;else j++;}
 return true;
}
export function searchScore(query,title,secondary=''){
 const q=normalize(query),t=normalize(title),s=normalize(secondary);
 if(q.length<2)return 0;
 if(t===q)return 120;
 if(t.startsWith(q))return 105;
 if(t.includes(q))return 90;
 const words=tokens(q),names=tokens(t);
 if(words.every(w=>names.some(n=>n.startsWith(w))))return 82;
 if(words.every(w=>names.some(n=>n.startsWith(w)||(w.length>=4&&oneEdit(w,n)))))return 65;
 if(s.includes(q))return 40;
 if(words.every(w=>t.includes(w)||s.includes(w)))return 25;
 return 0;
}
export function ranked(rows,q,title,secondary){
 return rows.map(row=>({row,score:searchScore(q,title(row),secondary(row))})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||String(title(a.row)).localeCompare(String(title(b.row))));
}
export function recordGroup(e){
 if(e.kind==='vehicles')return 'Vehicles';
 if(e.kind==='weapons')return 'Weapons';
 return ({personagens:'Characters',mapa:'Locations',locations:'Locations',collectibles:'Collectibles',challenges:'Challenges','side-missions':'Side missions',gangues:'Gangs & factions',missoes:'Missions','story-missions':'Missions',fauna:'Wildlife',radio:'Radio',vestuario:'Style',propriedades:'Properties',colecionaveis:'Collectibles',trofeus:'Trophies',guias:'Guides',noticias:'News'})[e.category]||'Other records';
}
export const recordSearchText=e=>[e.subtitle,e.manufacturer,e.sub_group,e.region,e.summary,e.source_area,e.source_county,e.source_set,e.source_type,e.source_category,...(Array.isArray(e.items)?e.items:[])].filter(x=>typeof x==='string').join(' ');
