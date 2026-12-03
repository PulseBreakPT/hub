import { NumberTicker } from '../components/premium/NumberTicker';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useStore, computeProgress } from '../lib/store';
import { PAGE_BY_PATH, canonicalPath } from '../lib/site';
import { recentVisits, clearVisits } from '../lib/recentVisits';
import { entryPath } from '../lib/api';
import { SafeTitle } from '../components/Directory';
export default function PersonalDashboard({entries}){
 const st=useStore();const [recent,setRecent]=useState(recentVisits);
 const progress=computeProgress(entries,st).overall;
 const stats=[['Progress',progress+'%','/progress'],['Favorites',st.favorites.length,'/favorites'],['Notes',st.notes.length,'/notes'],['Waypoints',st.pins.length,'/pins'],['Garage builds',st.builds.length,'/garage/builds'],['Outfits',st.outfits.length,'/style/creators']];
 const records=new Map(entries.map(e=>[entryPath(e),e]));
 const visits=recent.map(canonicalPath).filter((p,i,a)=>a.indexOf(p)===i).map(path=>({path,page:PAGE_BY_PATH[path],entry:records.get(path)})).filter(r=>r.page||r.entry).slice(0,8);
 return <section className="sss-personal" data-testid="personal-dashboard"><div className="sss-dashboard-grid">{stats.map(([label,value,to])=><Link className="saved-record" key={to} to={to}><small>{label}</small><strong><NumberTicker value={label==='Progress'?progress:value} suffix={label==='Progress'?'%':''}/></strong><ArrowUpRight size={17}/></Link>)}</div>
 <div className="section-heading"><h2>Continue exploring</h2>{visits.length>0&&<button type="button" className="btn btn-ghost" onClick={()=>{clearVisits();setRecent([]);}}>Clear history</button>}</div>
 {visits.map(({path,page,entry})=><Link key={path} to={path} className="text-link-row">{entry?<SafeTitle e={entry}/>:page.title}<ArrowUpRight size={16}/></Link>)}
 {!visits.length&&<p className="muted">Visited pages will appear here. Your history stays on this device.</p>}
 <Link to="/checklist" className="btn btn-peach sss-more">Open your checklist</Link></section>;
}
