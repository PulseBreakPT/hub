import { useSearchParams, Link } from 'react-router-dom';
import { LayoutGrid, List, SlidersHorizontal, ArrowUpRight } from 'lucide-react';
import { PageHeading, SectionNav, ContentNotice, EntryCard } from '../components/Directory';
import { selectEntries, pathId } from '../lib/site';
import { useStore } from '../lib/store';

export default function Category({ page, entries }) {
 const [params,setParams]=useSearchParams(); const st=useStore();
 const q=params.get('q')||'', group=params.get('group')||'All', status=params.get('status')||'All', region=params.get('region')||'All', sort=params.get('sort')||'Featured', view=params.get('view')|| (page.layout==='editorial'||page.layout==='checklist'?'list':'grid');
 const update=(k,v)=>setParams(p=>{const n=new URLSearchParams(p);v&&v!=='All'?n.set(k,v):n.delete(k);return n;},{replace:true});
 const all=selectEntries(entries,page);
 const characterCatalogue=page.path==='/characters'||all.some(e=>e.category==='personagens')&&all.every(e=>e.category==='personagens');
 const base=characterCatalogue&&!st.spoilers?all.filter(e=>!e.spoiler):all;
 const groups=['All',...[...new Set(base.map(e=>e.sub_group).filter(Boolean))].sort()];
 const regions=['All',...new Set(base.map(e=>e.region).filter(Boolean))];
 let shown=base.filter(e=>(group==='All'||e.sub_group===group)&&(region==='All'||e.region===region)&&(status==='All'||(status==='Saved'?st.favorites.includes(e.slug):e.verified===status))&&`${e.spoiler&&!st.spoilers?'':e.title+' '+e.summary} ${e.subtitle}`.toLowerCase().includes(q.toLowerCase()));
 shown=[...shown].sort((a,b)=>sort==='A–Z'?a.title.localeCompare(b.title):sort==='Z–A'?b.title.localeCompare(a.title):sort==='Newest'?(b.date||'').localeCompare(a.date||''):sort==='Speed'?(b.stats?.['Speed rating / 10']??-1)-(a.stats?.['Speed rating / 10']??-1):sort==='Acceleration'?(b.stats?.['Acceleration rating / 10']??-1)-(a.stats?.['Acceleration rating / 10']??-1):a.order-b.order);
 const checkable=['trofeus','gangues','side-missions','challenges','collectibles','wildlife','secrets'].some(c=>page.categories?.includes(c))||page.layout==='checklist';
 return <div className={`catalogue-v2 ${page.layout==='editorial'?'editorial-catalogue':''} ${page.kind==='vehicles'?'vehicle-catalogue':''} ${characterCatalogue?'character-catalogue':''}`} data-testid={`category-page-${pathId(page.path)}`}>
  <PageHeading page={page}/><SectionNav page={page}/>
  <div className="directory-body">
   <div className="catalogue-toolbar">
    <label className="field search-field">Search this collection<input data-testid="catalogue-search" value={q} onChange={e=>update('q',e.target.value)} placeholder="Find a name, category or detail…"/></label>
    <label className="field">Sort by<select data-testid="catalogue-sort" value={sort} onChange={e=>update('sort',e.target.value)}>{['Featured','A–Z','Z–A','Newest',...(page.kind==='vehicles'?['Speed','Acceleration']:[])].map(s=><option key={s}>{s}</option>)}</select></label>
    <div className="view-switch" aria-label="Display mode"><button data-testid="catalogue-grid" aria-label="Grid view" aria-pressed={view==='grid'} onClick={()=>update('view','grid')}><LayoutGrid size={18}/></button><button data-testid="catalogue-list" aria-label="List view" aria-pressed={view==='list'} onClick={()=>update('view','list')}><List size={18}/></button></div>
   </div>
   <div className="catalogue-layout"><aside className="catalogue-filters" data-testid="catalogue-filters"><h2><SlidersHorizontal size={15}/> Narrow it down</h2>
    <label className="field">Category<select data-testid="catalogue-group" value={group} onChange={e=>update('group',e.target.value)}>{groups.map(g=><option key={g}>{g}</option>)}</select></label>
    <label className="field">Source<select data-testid="catalogue-status" value={status} onChange={e=>update('status',e.target.value)}><option>All</option><option value="official">Official sources</option><option value="community">Community sources</option><option value="editorial">Companion guides</option><option>Saved</option></select></label>
    {regions.length>1&&<label className="field">Region<select data-testid="catalogue-region" value={region} onChange={e=>update('region',e.target.value)}>{regions.map(r=><option key={r} value={r}>{r.replace(/-/g,' ')}</option>)}</select></label>}
    <button className="reset-filters" data-testid="catalogue-reset" onClick={()=>setParams({})}>Reset filters</button>
    {(page.kind==='vehicles'||page.kind==='weapons')&&<Link to={`/garage/compare?kind=${page.kind}`} className="btn btn-peach" data-testid="catalogue-compare">Compare <ArrowUpRight size={15}/></Link>}
    <p>Last source review<br/><strong>December 3, 2026</strong><br/>Not a live game database.</p>
   </aside><section><div className="result-heading"><span data-testid="catalogue-count">{shown.length} of {base.length} records{characterCatalogue&&!st.spoilers&&all.length>base.length?` · ${all.length-base.length} story characters hidden`:''}</span><span>YOUR FIELD GUIDE</span></div>
    {shown.length?<div className={`entry-collection ${view==='list'?'list-view':''} ${page.kind==='vehicles'&&view!=='list'?'vehicle-grid':''} ${characterCatalogue&&view!=='list'?'character-grid':''}`}>{shown.map(e=><EntryCard e={e} key={e.slug} list={view==='list'} checkable={checkable}/>)}</div>:<div className="empty-directory" data-testid="catalogue-empty"><h2>{base.length?'No records match these filters.':'What the checked sources establish'}</h2><p>{base.length?'Try another term or reset your filters.':'Detailed records are not available in the material checked for this section. We do not replace missing evidence with invented entries. Read the methodology and explore related source-backed pages above.'}</p><button onClick={()=>setParams({})} data-testid="catalogue-empty-reset" className="btn btn-ghost">Reset filters</button><Link to="/methodology" data-testid="catalogue-methodology" className="btn btn-peach">Read our source policy</Link></div>}
   </section></div>{base.some(e=>e.vehicle_source||e.character_source)&&<p className="catalogue-attribution">Data: <a href="https://gtatown.com/" target="_blank" rel="noreferrer">GTA Town</a></p>}<ContentNotice/>
  </div>
 </div>;
}
