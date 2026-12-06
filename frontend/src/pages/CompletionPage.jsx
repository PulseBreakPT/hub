import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check } from 'lucide-react';
import { Input } from '../components/ui/input';
import { PageHeading } from '../components/Directory';
import { useStore } from '../lib/store';
import { linkedCompletionCounts } from '../lib/completionProgress.mjs';

const sections=[['story','Story & tasks'],['exploration','Exploration & activities'],['discovery','Discovery']];
const manualKey=id=>'game-100:'+id;
function display(n,dollars){return dollars?'$'+n.toLocaleString('en-US'):n.toLocaleString('en-US');}
function CompletionGoal({entry,value,manualValue,setValue}) {
 const g=entry.completion_goal;
 const done=value>=g.goal;
 const automatic=g.mode==='linked';
 return <article className="dossier-factcard" aria-labelledby={'goal-title-'+g.id} data-testid={'game-goal-'+g.id}>
  <div className="entry-topline"><span>{automatic?'LINKED CHECKLIST':g.mode==='hybrid'?'CHECKLIST OR GAME TOTAL':'ENTER FROM GAME'}</span><strong aria-live="polite" data-testid={'game-count-'+g.id}>{display(value,g.dollars)} / {display(g.goal,g.dollars)}{done?' · Met':''}</strong></div>
  <h3 id={'goal-title-'+g.id}>{entry.title}</h3>
  <p>{entry.summary}</p>
  {!automatic&&(g.goal===1?
   <button type="button" className={'btn '+(done?'btn-lime':'btn-ghost')} aria-pressed={done} data-testid={'game-enter-'+g.id} onClick={()=>setValue(done?0:1)}><Check size={16}/>{done?'Confirmed':'Confirm in game'}</button>:
   <label className="field">{g.dollars?'GTA VI dollar total':'Count shown in game'}
    <Input aria-label={entry.title+': game total'} type="number" inputMode="numeric" min={0} max={g.total||9999999} step={1} value={manualValue||''} placeholder="0" data-testid={'game-enter-'+g.id} onChange={event=>{
     const x=event.target.valueAsNumber;
     setValue(Math.max(0,Math.min(g.total||9999999,Number.isFinite(x)?Math.trunc(x):0)));
    }}/>
   </label>)}
  <Link className="text-link-row" to={g.route}>{g.mode!=='manual'?'Open linked checklist':'Open related Hub page'} <ArrowUpRight size={16} aria-hidden="true"/></Link>
  <Link className="text-link-row" to={entry.path}>Open milestone fiche <ArrowUpRight size={16} aria-hidden="true"/></Link>
 </article>;
}
export default function CompletionPage({page,entries}) {
 const st=useStore();
 const goals=useMemo(()=>entries.filter(e=>e.completion_goal&&e.published!==false&&!e.retired).sort((a,b)=>a.order-b.order),[entries]);
 const linked=useMemo(()=>linkedCompletionCounts(entries,st.checks,st.spoilers),[entries,st.checks,st.spoilers]);
 const manual=g=>st.counts[manualKey(g.id)]||0;
 const value=g=>g.mode==='linked'?(linked[g.id]||0):g.mode==='hybrid'?Math.max(linked[g.id]||0,manual(g)):manual(g);
 const completed=goals.filter(e=>value(e.completion_goal)>=e.completion_goal.goal).length;
 return <div data-testid="game-completion-page"><PageHeading page={page} compact/><div className="directory-body">
   <section className="dossier-factcard" aria-label="Local game milestone progress" data-testid="game-completion-status">
    <div className="entry-topline"><span>STORY MODE</span><strong aria-live="polite">{completed} / {goals.length} milestones met</strong></div>
    <p>{goals.filter(e=>e.completion_goal.mode!=='manual').length} milestones can use your existing Hub checklist marks. Enter game totals where needed. Neither this panel nor the personal progress average reads your game save.</p>
    <p>After the credits, check <strong>Progress → Stats → 100% Completion</strong> in GTA VI. Earlier progress still counts.</p>
    <nav aria-label="Jump to game milestones">{sections.map(([key,label])=><a key={key} className="text-link-row" href={'#completion-'+key}>{label} <ArrowUpRight size={16} aria-hidden="true"/></a>)}</nav>
    <Link className="text-link-row" to="/guides/requisitos-100">How the Hub and in-game trackers differ <ArrowUpRight size={16} aria-hidden="true"/></Link>
   </section>
   {sections.map(([key,label])=>{
    const group=goals.filter(e=>e.completion_goal.section===label);
    return <section className="dossier-section" key={key} id={'completion-'+key} aria-labelledby={'completion-heading-'+key}>
     <h2 id={'completion-heading-'+key}>{label} <small> · {group.length}</small></h2>
     <div className="entry-collection list-view">
      {group.map(e=><CompletionGoal key={e.slug} entry={e} value={value(e.completion_goal)} manualValue={manual(e.completion_goal)} setValue={n=>st.setCount(manualKey(e.completion_goal.id),n)}/>)}
     </div>
    </section>;
   })}
 </div></div>;
}
