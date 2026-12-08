import {useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight, MapPin, Search} from 'lucide-react';
import {normalize} from '../lib/searchRank.mjs';
import {fullCardSetMarked,meditationKey} from '../lib/completionProgress.mjs';
import {Input} from './ui/input';

export const trackerRoute=path=>[
 '/collectibles/cards','/collectibles/cards/sets','/collectibles/flamingos','/collectibles/reading',
 '/collectibles/waink','/collectibles/stunts','/collectibles/diving','/collectibles/discovered-styles','/collectibles/meditation',
 '/activities/minigames','/challenges',
].includes(path);
export function trackerCanMark(page,entry){
 return (!page.stuntCatalogue||!!entry.stunt_counted)&&(!page.minigameCatalogue||['Basketball hoops','Pool opponents','Mini golf','Video games'].includes(entry.minigame_kind));
}
export function trackerComplete(page,entry,checks){
 if(page.cardSetsCatalogue)return fullCardSetMarked(entry,checks);
 if(page.meditationCatalogue)return !!entry.meditation_slots?.length&&entry.meditation_slots.every(slot=>checks[meditationKey(entry,slot)]);
 return !!checks[entry.slug];
}
export function TrackerActions({rows,completed,value,onChange,hasMap,countsLabel}) {
 return <section className="tracker-actions" aria-label="Local checklist filters" data-testid="tracker-actions">
  <div className="tracker-actions-copy"><strong>{completed} / {rows.length} marked</strong><small>{countsLabel}</small></div>
  <div className="tracker-filters" role="group" aria-label="Completion">
   {[['All','All'],['todo','To do'],['done','Done']].map(([key,label])=><button type="button" aria-pressed={key===value} key={key} onClick={()=>onChange(key)}>{label}</button>)}
  </div>
  {hasMap&&<Link className="btn btn-ghost" to="/map"><MapPin size={16}/> Open Hub map <ArrowUpRight size={14}/></Link>}
 </section>;
}
export function ControlsFinder({sections}) {
 const [query,setQuery]=useState('');
 const tokens=normalize(query).split(' ').filter(Boolean);
 const result=sections.map(([title,text],i)=>({title,text,i})).filter(({title,text})=>tokens.every(t=>normalize(title+' '+text).includes(t)));
 return <>
  <div className="control-finder" data-testid="controls-finder"><label><Search size={16} aria-hidden="true"/><Input type="search" aria-label="Search controller settings" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Layout, sticks, triggers…"/></label>
   <span role="status">{result.length} of {sections.length} topics</span><a href="#dossier-objectives">Hub shortcuts <ArrowUpRight size={14} aria-hidden="true"/></a>
  </div>
  {result.map(({title,text,i})=><div key={i} className="setup-guide-chapter"><h3>{title}</h3><p>{text}</p></div>)}
  {!result.length&&<p>No controller settings match that search. <button className="btn btn-ghost" onClick={()=>setQuery('')}>Clear search</button></p>}
 </>;
}
