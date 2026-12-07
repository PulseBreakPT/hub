import { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Check, Search, X } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { entryPath } from '../lib/api';
import { normalize } from '../lib/searchRank.mjs';
import './cardSetChecklist.css';

const sectionId='dossier-card-members';
const cardFact=(entry,key)=>entry.facts?.find(([name])=>name===key)?.[1];
const scope=(params)=>({
 card:(params.get('card')||'').slice(0,90),
 remaining:params.get('remaining')==='1'
});

export function CardSetReturn({ card, deck }) {
 const {state}=useLocation();
 if(!deck?.card_set_detailed||!deck.card_members?.includes(card.slug))return null;
 const from=state?.cardChecklist;
 if(from?.deck!==deck.slug||from?.card!==card.slug)return null;
 const p=new URLSearchParams();
 if(typeof from.query==='string'&&from.query)p.set('card',from.query.slice(0,90));
 if(from.remaining===true)p.set('remaining','1');
 const search=p.toString();
 return <Link className="btn btn-ghost card-checklist-back" data-testid="card-checklist-back"
  to={{pathname:entryPath(deck),search:search?'?'+search:'',hash:'#'+sectionId}}
  state={{focusCard:{deck:deck.slug,slug:card.slug}}}>
  <ArrowLeft size={16} aria-hidden="true"/>Back to card checklist
 </Link>;
}

export default function CardSetChecklist({ deck, cards, checks, toggleCheck }) {
 const {state,key,pathname,search,hash}=useLocation(),navigate=useNavigate();
 const params=new URLSearchParams(search);
 const input=useRef(null), links=useRef(new Map());
 const {card,remaining}=scope(params);
 const rows=cards.map(entry=>({entry,
  name:cardFact(entry,'Variant in progress')||entry.title,
  slot:Number(cardFact(entry,'In-game card number'))||deck.card_members.indexOf(entry.slug)+1,
  done:!!checks[entry.slug]
 }));
 const found=rows.filter(row=>row.done).length;
 const clean=card.trim(), numeric=clean.match(/^(?:#\s*)?(\d+)$/);
 const words=normalize(clean).split(' ').filter(Boolean);
 const visible=rows.filter(row=>{
  if(remaining&&row.done)return false;
  if(numeric)return row.slot===Number(numeric[1]);
  const text=normalize(row.name+' '+row.entry.title);
  return words.every(word=>text.includes(word));
 });
 const update=patch=>{
  const next={card,remaining,...patch};
  if(next.card)params.set('card',next.card);else params.delete('card');
  if(next.remaining)params.set('remaining','1');else params.delete('remaining');
  navigate({pathname,search:params.toString(),hash},{replace:true});
 };
 useEffect(()=>{
  const focus=state?.focusCard;
  if(focus?.deck!==deck.slug)return;
  (links.current.get(focus.slug)||input.current)?.focus({preventScroll:true});
 },[deck.slug,key,state]);

 const mark=(row)=>{
  if(remaining&&!row.done)input.current?.focus({preventScroll:true});
  toggleCheck(row.entry.slug);
 };

 return <section className="dossier-section card-checklist" data-testid="card-members" id={sectionId}
  tabIndex={-1} aria-labelledby="card-checklist-title">
  <header className="card-checklist-heading"><h2 id="card-checklist-title">Cards in this set</h2>
   <p className="card-checklist-count" aria-live="polite">{found} / {deck.card_set_total} collected</p>
  </header>
  <div className="card-checklist-controls">
   <div className="card-checklist-field">
    <label htmlFor="card-checklist-search">Find a card by name or game number</label>
    <div className="card-checklist-input">
     <Search size={16} aria-hidden="true"/>
     <Input id="card-checklist-search" ref={input} type="search" maxLength={90} autoComplete="off"
      value={card} placeholder="e.g. #17 or Purple" onChange={event=>update({card:event.target.value})}/>
     {card&&<Button size="icon" variant="ghost" type="button" aria-label="Clear card search"
      onClick={()=>{update({card:''});input.current?.focus({preventScroll:true});}}><X aria-hidden="true"/></Button>}
    </div>
   </div>
   <Button variant={remaining?'secondary':'outline'} type="button" aria-pressed={remaining}
    onClick={()=>update({remaining:!remaining})}>Uncollected only</Button>
  </div>
  <p className="card-checklist-status" role="status">{visible.length} {visible.length===1?'card':'cards'} shown{remaining?' · uncollected only':''}</p>
  {!visible.length&&<p className="card-checklist-empty">{clean?'No cards match this search. Try another name or game number.':'All visible cards in this set are marked collected.'}</p>}
  {!!visible.length&&<ul className="card-checklist-list">{visible.map(row=><li key={row.entry.slug}>
   <span className="card-checklist-slot" aria-label={'Game card '+row.slot}>{String(row.slot).padStart(2,'0')}</span>
   <Link to={entryPath(row.entry)} ref={node=>{if(node)links.current.set(row.entry.slug,node);else links.current.delete(row.entry.slug);}}
    state={{cardChecklist:{deck:deck.slug,card:row.entry.slug,query:card,remaining}}}>
    {row.name}<ArrowUpRight size={14} aria-hidden="true"/>
   </Link>
   <button type="button" className={`check-pill ${row.done?'checked':''}`} data-testid={`card-variant-${row.entry.slug}`}
    aria-pressed={row.done} aria-label={(row.done?'Collected: ':'Mark collected: ')+row.name} onClick={()=>mark(row)}>
    {row.done&&<Check size={14} aria-hidden="true"/>}{row.done?'Collected':'Mark collected'}
   </button>
  </li>)}</ul>}
 </section>;
}
