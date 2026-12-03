// Dates of news, additions and checks have different meanings. Never infer an
// addition date from a record's position, original game date, or check date.
const dateOnly=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(value)&&Number.isFinite(Date.parse(value))?value.slice(0,10):null;
const unique=rows=>{
 const seen=new Set();
 return rows.filter(e=>{if(!e?.slug||seen.has(e.slug)||e.published===false||e.retired||e.spoiler)return false;seen.add(e.slug);return true;});
};
const newest=(rows,field,limit)=>rows.map(e=>({entry:e,date:field(e)})).filter(x=>x.date).sort((a,b)=>b.date.localeCompare(a.date)||String(a.entry.title).localeCompare(String(b.entry.title))||a.entry.slug.localeCompare(b.entry.slug)).slice(0,limit);
export function homeFeeds(entries=[]){
 const rows=unique(Array.isArray(entries)?entries:[]);
 const news=newest(rows.filter(e=>e.category==='noticias'),e=>dateOnly(e.date),4);
 const catalogue=rows.filter(e=>e.category!=='noticias');
 const added=newest(catalogue,e=>dateOnly(e.added_at)||dateOnly(e.created_at),5);
 const reviewed=newest(catalogue,e=>dateOnly(e.checked_at),5);
 return {news,recent:added.length?added:reviewed,recentTitle:added.length?'Recently added':'Recently reviewed',recentDescription:added.length?'Latest dated additions to the companion.':'Latest documented catalogue checks; not necessarily new entries.'};
}
