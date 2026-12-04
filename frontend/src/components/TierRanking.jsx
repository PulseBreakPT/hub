import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SiteSelectField } from './SiteSelect';
import { useStore } from '../lib/store';
import { entryPath } from '../lib/api';
import { TIERS,isGear,purposes,rankGear,rankPosition,rankedPool } from '../lib/tierRanking.mjs';
import './tierRanking.css';

export function TierBadge({e,purpose='Overall'}){
 if(!isGear(e))return null;
 const r=rankGear(e,purpose);
 return <span className="hub-rank-badge" data-tier={r.tier} title={r.confidence+' confidence · '+Math.round(r.coverage*100)+'% weighted coverage'}>{r.tier}{r.score!==null?' · '+r.score+'/100':''}{r.provisional?' · Prov.':''}</span>;
}
export function TierPanel({e,entries}){
 const st=useStore(),r=rankGear(e),position=rankPosition(e,entries.filter(x=>!x.spoiler||st.spoilers));
 return <section className="hub-rank-panel" aria-label="Performance ranking" data-testid="gear-tier-panel">
  <h2>Performance ranking</h2><TierBadge e={e}/>
  <p>{r.confidence} confidence · {Math.round(r.coverage*100)}% weighted data coverage · {r.profile} profile{position?' · #'+position.position+' of '+position.total+' ranked in class':''}.</p>
  <p>{r.score===null?'Insufficient source-backed metrics for a defensible score.':(r.provisional?'Provisional: ':'')+'Weighted mean of available in-game ratings, normalized to 100. Missing values are excluded, never scored as zero.'} {r.source&&<a href={r.source} target="_blank" rel="noreferrer">Source evidence</a>}</p>
  <div className="hub-rank-contexts">{purposes(e.kind).slice(1).map(p=>{const result=rankGear(e,p);return result.applicable?<div className="hub-rank-context" key={p}><span>{p}</span><TierBadge e={e} purpose={p}/></div>:null;})}</div>
  <p>Strengths (7+/10): {r.strengths.join(', ')||'None documented at this threshold'}. Limitations (below 4/10): {r.weaknesses.join(', ')||'None documented at this threshold'}.</p>
  <details><summary>Scoring method and available evidence</summary>{r.metrics.map(m=><p key={m.name}>{m.name}: {m.status==='unknown'?'Unknown':m.raw+' ('+m.normalization+', '+m.status+')'} · weight {m.weight}%</p>)}<p>Ratings are source-reported game values, not independently measured results. Braking, armor, storage, price efficiency, reload, recoil and TTK are not inferred from unrelated ratings. Protection uses strength as a limited proxy, not verified armor.</p></details>
  <Link className="hub-rank-link" to={'/tier-lists/'+e.kind}>Explore rankings</Link>
 </section>;
}
export function AutomaticTierList({kind,entries,classFilter}){
 const [purpose,setPurpose]=useState('Overall'),[tier,setTier]=useState('All'),[group,setGroup]=useState('All'),[q,setQ]=useState(''),[limit,setLimit]=useState(48);
 const st=useStore();
 const pool=rankedPool(entries.filter(e=>!e.spoiler||st.spoilers),kind,purpose).filter(e=>!classFilter||String(e.sub_group||'').toLowerCase()===classFilter||({'sports':['sports cars','sport cars'],'off-road':['off-road vehicles'],'motorcycle':['bikes'],'boat':['watercraft']}[classFilter]||[]).includes(String(e.sub_group||'').toLowerCase()));
 const groups=['All',...[...new Set(pool.map(e=>e.sub_group).filter(Boolean))].sort()];
 const shown=pool.filter(e=>(tier==='All'||rankGear(e,purpose).tier===tier)&&(group==='All'||e.sub_group===group)&&String(e.title).toLowerCase().includes(q.toLowerCase()));
 const change=fn=>v=>{fn(v);setLimit(48);};
 return <section className="hub-rank-panel" data-testid="automatic-tier-list"><h2>Automatic performance tiers</h2><p>Source-backed in-game ratings; provisional scores are marked. Purpose scores are editorial formulas, not independent testing.</p>
 <div className="hub-rank-controls"><SiteSelectField label="Purpose" value={purpose} options={purposes(kind)} onValueChange={change(setPurpose)}/><SiteSelectField label="Tier" value={tier} options={['All',...TIERS]} onValueChange={change(setTier)}/><SiteSelectField label="Class" value={group} options={groups} onValueChange={change(setGroup)}/><label className="field">Search<input value={q} onChange={event=>change(setQ)(event.target.value)}/></label></div>
 <p role="status">{shown.length} of {pool.length} records · ordered by score, coverage and name</p>
 <ol className="hub-rank-list">{shown.slice(0,limit).map(e=><li key={e.slug}><Link to={entryPath(e)}><span>{e.title} · {e.sub_group}</span><TierBadge e={e} purpose={purpose}/></Link></li>)}</ol>
 {!shown.length&&<p>No records match these filters.</p>}{shown.length>limit&&<button className="btn btn-ghost" onClick={()=>setLimit(n=>n+48)}>Show more</button>}
 </section>;
}
