import { Link } from 'react-router-dom';
import { ArrowUpRight, Check } from 'lucide-react';
import { entryPath } from '../lib/api';
import { useStore } from '../lib/store';
import './rangeMedals.css';

export function RangeMedals({sections,resolveReferences}) {
 const {checks,toggleCheck}=useStore();
 const key=(id,difficulty)=>'range-gold:'+id+':'+difficulty.toLowerCase();
 const totals=sections.map(venue=>({
  ...venue,
  done:venue.courses.reduce((n,course)=>n+course.difficulties.filter(d=>checks[key(course.id,d)]).length,0),
 }));
 return <section className="dossier-section range-medals" id="range-medals" tabIndex={-1} aria-labelledby="range-medals-title" data-testid="range-medals">
  <h2 id="range-medals-title">Story Mode gold medal checklist</h2>
  <div className="range-medals-progress" role="status">{totals.reduce((n,x)=>n+x.done,0)} / 42 gold medals marked</div>
  <p>Mark each difficulty after the game awards gold. These marks stay on this device; they do not read your GTA VI save or change your existing manual 100% total.</p>
  {totals.map(venue=>{
   const site=resolveReferences([venue.slug])[0];
   return <details className="dossier-factcard range-venue" key={venue.slug} open>
    <summary><span>{venue.title}</span><strong>{venue.done} / {venue.golds}</strong></summary>
    {site&&<Link className="text-link-row" to={entryPath(site)}>Open venue map reference <ArrowUpRight size={14} aria-hidden="true"/></Link>}
    <ul className="range-course-list">{venue.courses.map(course=>{
     const pin=course.slug?resolveReferences([course.slug])[0]:null;
     return <li key={course.id}>
      <div className="range-course-name"><strong>{course.title}</strong>{pin&&<Link to={entryPath(pin)} aria-label={course.title+' map reference'} className="range-course-map">Map pin <ArrowUpRight size={12} aria-hidden="true"/></Link>}</div>
      <div className="range-course-buttons">{course.difficulties.map(d=>{
       const id=key(course.id,d), checked=!!checks[id];
       return <button key={id} type="button" className={'check-pill'+(checked?' checked':'')} aria-label={course.title+' · '+d+' gold'} aria-pressed={checked} data-testid={id} onClick={()=>toggleCheck(id)}>{checked&&<Check size={14} aria-hidden="true"/>}{d}</button>;
      })}</div>
     </li>;
    })}</ul>
   </details>;
  })}
 </section>;
}
