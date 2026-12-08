import { useRouteViewState } from '../hooks/useFrontendPolicy';
import { AutomaticTierList } from '../components/TierRanking';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogCancel, AlertDialogAction } from '../components/ui/alert-dialog';
import { Input } from '../components/ui/input';
import { Field,FieldLabel,FieldError } from '../components/ui/field';
import ComparisonMatrix from '../components/ComparisonMatrix';
import { Textarea } from '../components/ui/textarea';
import { Separator } from '../components/ui/separator';
import { AutosizeTextarea } from '../components/premium/AutosizeTextarea';
import { fold, SiteSelectField, SiteSelect } from '../components/SiteSelect';
import { useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, Plus, Pencil, Trash2, ArrowUpRight, Download, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../lib/store';
import { entryPath } from '../lib/api';
import { vehicleBudget } from '../lib/vehicleBudget.mjs';
import { ContentNotice, EntryCard } from '../components/Directory';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import './recordsWorkspace.css';

export function downloadText(name, content, type='application/json') {
 const url=URL.createObjectURL(new Blob([content],{type})); const a=document.createElement('a'); a.href=url; a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function ConfirmDialog({ open, onClose, onConfirm, title, description }) {
 const origin=useRef(null);
 return <AlertDialog open={open} onOpenChange={v=>!v&&onClose()}><AlertDialogContent className="companion-dialog" data-testid="confirm-dialog"
  onOpenAutoFocus={()=>{origin.current=document.activeElement;}}
  onCloseAutoFocus={event=>{
   event.preventDefault();
   const opener=origin.current;
   origin.current=null;
   const target=opener instanceof HTMLElement&&opener!==document.body&&opener.isConnected&&!opener.matches(':disabled')
    ? opener : document.querySelector('[data-testid="hub-page-frame"]');
   target?.focus({preventScroll:true});
  }}><AlertDialogHeader><AlertDialogTitle>{title}</AlertDialogTitle><AlertDialogDescription>{description}</AlertDialogDescription></AlertDialogHeader><div className="dialog-actions"><AlertDialogCancel data-testid="confirm-cancel" className="btn btn-ghost">Cancel</AlertDialogCancel><AlertDialogAction data-testid="confirm-accept" className="btn btn-pink" onClick={onConfirm}>Confirm</AlertDialogAction></div></AlertDialogContent></AlertDialog>;
}

const RECORD_COPY={
 notes:{title:'Saved notes',create:'New note',item:'note',body:'Your note',empty:'Capture a clue, a favourite spot or your next move.'},
 builds:{title:'Saved builds',create:'New build',item:'build',body:'Modifications and plans',empty:'Keep vehicle ideas together before you head to the garage.'},
 outfits:{title:'Saved outfits',create:'New outfit',item:'outfit',body:'Pieces, colours and inspiration',empty:'Save the pieces and colours you want to try next.'},
};
const RECORD_LIMIT=24;

export function RecordsWorkspace({ type, entries }) {
 const st=useStore(),[params]=useSearchParams();
 const key=type==='builds'?'builds':type==='outfits'?'outfits':'notes',copy=RECORD_COPY[key];
 const bySlug=useMemo(()=>new Map(entries.map(e=>[e.slug,e])),[entries]);
 const mayShow=e=>e&&e.published&&!e.retired&&(!e.spoiler||st.spoilers);
 const requestedEntry=bySlug.get(params.get('entry')),requestedVehicle=bySlug.get(params.get('vehicle'));
 const fresh={title:'',body:'',entry:key==='notes'&&mayShow(requestedEntry)?requestedEntry.slug:'',character:'Lucia',
  vehicle:key==='builds'&&mayShow(requestedVehicle)&&requestedVehicle.kind==='vehicles'?requestedVehicle.slug:''};
 const [draft,setDraft]=useState(fresh),[open,setOpen]=useState(Boolean(fresh.entry||fresh.vehicle));
 const [dirty,setDirty]=useState(false),[remove,setRemove]=useState(null),[q,setQ]=useState(''),[limit,setLimit]=useState(RECORD_LIMIT);
 const trigger=useRef(null),backTo=useRef(null),titleInput=useRef(null);
 const terms=fold(q).trim().split(/\s+/).filter(Boolean);
 const records=st[key].filter(record=>{
  const linked=bySlug.get(record.entry||record.vehicle);
  const text=fold([record.title,record.body,mayShow(linked)?linked.title:''].join(' '));
  return terms.every(term=>text.includes(term));
 }).sort((a,b)=>(Date.parse(b.updatedAt)||0)-(Date.parse(a.updatedAt)||0));
 const pickOptions=useMemo(()=>entries.filter(e=>e.published&&!e.retired&&(!e.spoiler||st.spoilers)),[entries,st.spoilers]);
 const linkedOptions=(field,baseLabel,pool)=>[{value:'',label:baseLabel},...(draft[field]&&!pool.some(e=>e.slug===draft[field])?[{value:draft[field],label:'Keep existing link'}]:[]),...pool.map(e=>({value:e.slug,label:e.title}))];
 const begin=(e,record)=>{
  backTo.current=e.currentTarget;
  if(dirty&&record&&record.id!==draft.id)toast.info('Save or discard this draft before editing another record.');
  if(!dirty)setDraft(record?{...fresh,...record}:fresh);
  setOpen(true);
 };
 const patch=(k,v)=>{setDraft(d=>({...d,[k]:v}));setDirty(true);};
 const discard=()=>{setDraft(fresh);setDirty(false);setOpen(false);};
 const save=e=>{
  e.preventDefault();if(!draft.title.trim())return;
  st.saveItem(key,{...draft,title:draft.title.trim(),updatedAt:new Date().toISOString()});
  if(!draft.id){setQ('');setLimit(RECORD_LIMIT);}
  discard();toast.success('Saved on this device');
 };
 return <section className="records-workspace" data-testid={`${key}-workspace`}>
  <div className="workspace-list-bar">
   <div><h2>{copy.title}</h2><p data-testid="record-count">{st[key].length} saved on this device</p></div>
   <button ref={trigger} type="button" className="btn btn-peach" data-testid="record-new" onClick={e=>begin(e)}><Plus size={16} aria-hidden="true"/>{dirty?'Resume draft':copy.create}</button>
  </div>
  {st[key].length>0&&<div className="workspace-find">
   <Field><FieldLabel htmlFor="saved-record-search">Find a saved {copy.item}</FieldLabel><Input id="saved-record-search" type="search" data-testid="records-search" value={q} onChange={e=>{setQ(e.target.value);setLimit(RECORD_LIMIT);}} placeholder="Search title, text or linked entry…"/></Field>
   <p role="status">{q.trim()?`${records.length} ${records.length===1?'match':'matches'}`:records.length>limit?`Showing ${limit} of ${records.length}`:''}</p>
  </div>}
  {!records.length&&<div className="empty-directory" data-testid="records-empty"><h3>{q.trim()?'No matching records':'Nothing saved yet'}</h3><p>{q.trim()?'Try part of a title, a word in your text or the name of a linked entry.':copy.empty}</p></div>}
  <div className="saved-records">
   {records.slice(0,limit).map(r=>{
    const linked=bySlug.get(r.entry||r.vehicle);
    return <article className="saved-record" key={r.id} data-testid={`saved-record-${r.id}`}>
     <div className="entry-topline"><span>{r.character&&key==='outfits'?r.character:'PRIVATE RECORD'}</span><div className="record-actions">
      <button type="button" aria-label={`Edit ${r.title}`} data-testid={`record-edit-${r.id}`} onClick={e=>begin(e,r)}><Pencil size={16} aria-hidden="true"/></button>
      <button type="button" aria-label={`Delete ${r.title}`} data-testid={`record-delete-${r.id}`} onClick={()=>setRemove(r.id)}><Trash2 size={16} aria-hidden="true"/></button>
     </div></div>
     <h3>{r.title}</h3>{r.body&&<p>{r.body}</p>}
     {mayShow(linked)?<Link to={entryPath(linked)} data-testid={`record-linked-${r.id}`}>{linked.title}<ArrowUpRight size={14} aria-hidden="true"/></Link>:linked?.spoiler&&<p className="workspace-hidden-link">Linked story entry is hidden.</p>}
    </article>;
   })}
  </div>
  {records.length>limit&&<button type="button" className="btn btn-ghost sss-more" onClick={()=>setLimit(n=>n+RECORD_LIMIT)}>Show more saved {key}</button>}
  <Dialog open={open} onOpenChange={setOpen}>
   {open&&<DialogContent className="companion-dialog workspace-dialog" data-testid="record-composer"
    onOpenAutoFocus={e=>{e.preventDefault();if(matchMedia('(pointer:fine)').matches)titleInput.current?.focus();else document.getElementById('record-dialog-title')?.focus();}}
    onCloseAutoFocus={e=>{e.preventDefault();const node=backTo.current?.isConnected?backTo.current:trigger.current;node?.focus({preventScroll:true});}}
    onInteractOutside={e=>e.preventDefault()}>
    <DialogHeader><DialogTitle id="record-dialog-title" tabIndex={-1}>{draft.id?`Edit ${copy.item}`:copy.create}</DialogTitle><DialogDescription>Private to this browser. Nothing is published or sent.</DialogDescription></DialogHeader>
    <form onSubmit={save} className="workspace-form">
     <Field><FieldLabel htmlFor="record-title-input">Title</FieldLabel><Input ref={titleInput} id="record-title-input" required maxLength={120} data-testid="record-title" value={draft.title} onChange={e=>patch('title',e.target.value)} placeholder={key==='notes'?'Something worth remembering…':'Give your plan a name…'}/></Field>
     {key==='outfits'&&<SiteSelectField searchable label="Character" testId="record-character" value={draft.character} onValueChange={v=>patch('character',v)} options={['Lucia','Jason','Both']}/>}
     {key==='builds'&&<SiteSelectField searchable label="Base vehicle" testId="record-vehicle" value={draft.vehicle} onValueChange={v=>patch('vehicle',v)} options={linkedOptions('vehicle','No base vehicle',pickOptions.filter(e=>e.kind==='vehicles'))}/>}
     {key==='notes'&&<SiteSelectField searchable label="Linked dossier (optional)" testId="record-entry" value={draft.entry} onValueChange={v=>patch('entry',v)} options={linkedOptions('entry','No linked entry',pickOptions)}/>}
     <label className="field">{copy.body}<AutosizeTextarea minHeight={112} maxHeight={300} rows={5} maxLength={6000} data-testid="record-body" value={draft.body} onChange={e=>patch('body',e.target.value)} placeholder="Keep your own observations here…"/></label>
     <div className="form-actions"><button type="submit" className="btn btn-peach" data-testid="record-save"><Check size={16} aria-hidden="true"/>{draft.id?'Save changes':'Save locally'}</button><button type="button" data-testid="record-cancel-edit" className="btn btn-ghost" onClick={discard}>{dirty?'Discard draft':'Cancel'}</button></div>
    </form>
   </DialogContent>}
  </Dialog>
  <ConfirmDialog open={!!remove} onClose={()=>setRemove(null)} title="Delete this saved record?" description="Only this record will be removed. This cannot be undone." onConfirm={()=>{st.removeItem(key,remove);if(draft.id===remove)discard();setRemove(null);requestAnimationFrame(()=>trigger.current?.focus({preventScroll:true}));}}/>
 </section>;
}

export function CompareTool({ entries }) {
 const [params,setParams]=useSearchParams(); const kind=params.get('kind')==='weapons'?'weapons':'vehicles';
 const st=useStore(),location=useLocation(),navigate=useNavigate();
 const pool=entries.filter(e=>e.kind===kind&&(!e.spoiler||st.spoilers)); const max=kind==='weapons'?2:4;
 const ids=[...new Set((params.get('ids')||'').split(',').filter(id=>pool.some(e=>e.slug===id)))].slice(0,max);
 const selected=ids.map(id=>pool.find(e=>e.slug===id));
 const update=(newIds,newKind=kind)=>setParams({kind:newKind,...(newIds.length?{ids:newIds.join(',')}: {})},{replace:!!location.state?.fromCatalogueSelection,state:location.state});
 const [pick,setPick]=useState('');
 const copy=async()=>{try{await navigator.clipboard.writeText(window.location.href);toast.success('Comparison link copied');}catch{toast.error('Copy the URL from your address bar.');}};
 return <section data-testid="compare-tool">{location.state?.fromCatalogueSelection===true&&<button type="button" className="btn btn-ghost" data-testid="compare-back-to-catalogue" onClick={()=>navigate(-1)}><ArrowLeft size={16} aria-hidden="true"/>Back to filtered catalogue</button>}<div className="tool-toolbar"><div className="seg">{['vehicles','weapons'].map(k=><button key={k} data-testid={`compare-kind-${k}`} data-active={kind===k} aria-pressed={kind===k} onClick={()=>{if(k!==kind){update([],k);setPick('');}}}>{k}</button>)}</div><div className="compare-selection-actions">{ids.length>0&&<button type="button" className="btn btn-ghost" data-testid="compare-clear" onClick={()=>{update([]);setPick('');}}>Clear selection</button>}<button className="btn btn-ghost" onClick={copy} data-testid="compare-share"><Copy size={15}/>Share comparison</button></div></div>
  <div className="compare-picker"><SiteSelectField searchable label={`Add a ${kind==='vehicles'?'vehicle':'weapon'} (${selected.length}/${max})`} testId="compare-select" value={pick} onValueChange={setPick} disabled={ids.length===max} options={[{value:'',label:'Choose a record'},...pool.filter(e=>!ids.includes(e.slug)).map(e=>({value:e.slug,label:e.title}))]}/><button className="btn btn-peach" disabled={!pick||ids.length===max} data-testid="compare-add" onClick={()=>{update([...ids,pick]);setPick('');}}><Plus size={16}/>Add to comparison</button></div>
  {!selected.length?<div className="empty-directory" data-testid="compare-empty"><h2>Find your perfect match.</h2><p>Choose your first record above. Compare source-reported specifications without filling gaps with guesses.</p></div>:<ComparisonMatrix entries={selected} kind={kind} onRemove={slug=>update(ids.filter(id=>id!==slug))}/>}<ContentNotice text="Ratings are attributed to the linked community databases. They are not measured speeds, damage values or independent testing by this companion."/>
 </section>;
}

export function TierTool({ page, entries }) {
 const st=useStore();const [topic,setTopic]=useRouteViewState('tier:topic',page.topic||'vehicles');const [q,setQ]=useRouteViewState('tier:q','');const [limit,setLimit]=useRouteViewState('tier:limit',48);
 let pool=entries.filter(e=>(!e.spoiler||st.spoilers)&&(topic==='characters'?e.category==='personagens':e.kind===topic));
 if(page.classFilter)pool=pool.filter(e=>(String(e.sub_group||'').toLowerCase()===page.classFilter||({'sports':['sports cars','sport cars'],'off-road':['off-road vehicles'],'motorcycle':['bikes'],'boat':['watercraft']}[page.classFilter]||[]).includes(e.sub_group.toLowerCase())));
 const visible=pool.filter(e=>e.title.toLowerCase().includes(q.toLowerCase()));
 const setTier=(slug,tier)=>st.update('tiers',p=>({...p,[slug]:tier}));
 return <section data-testid="tier-tool">{topic!=='characters'&&<AutomaticTierList key={topic} kind={topic} entries={entries} classFilter={page.classFilter}/>}<div className="tool-toolbar">{!page.topic&&<SiteSelectField label="Rank a collection" testId="tier-topic" value={topic} onValueChange={setTopic} options={['vehicles','weapons','characters']}/>}<p className="muted">Personal opinions. Saved automatically on this device.</p></div><div className="tier-board">{['S','A','B','C','D'].map(t=><div className={`tier-row tier-${t}`} key={t} data-testid={`tier-row-${t}`}><strong>{t}</strong><div>{pool.filter(e=>st.tiers[e.slug]===t).map(e=><span className="ranked-entry" key={e.slug}>{e.title}<button aria-label={`Unrank ${e.title}`} data-testid={`tier-remove-${e.slug}`} onClick={()=>setTier(e.slug,'')}>×</button></span>)}</div></div>)}</div><label className="field">Search records<input type="search" value={q} onChange={e=>{setQ(e.target.value);setLimit(48);}}/></label><div className="ranking-pool">{visible.slice(0,limit).map(e=><div key={e.slug} className="rank-option"><span>{e.title}</span><SiteSelect label={`Rank ${e.title}`} value={st.tiers[e.slug]||''} testId={`tier-select-${e.slug}`} onValueChange={value=>setTier(e.slug,value)} options={[{value:'',label:'Unranked'},'S','A','B','C','D']}/></div>)}</div>{visible.length>limit&&<button className="btn btn-ghost sss-more" onClick={()=>setLimit(n=>n+48)}>Show more</button>}{!pool.length&&<p className="empty-directory" data-testid="tier-empty">No sourced records for this class are in the current catalogue. Choose another collection above.</p>}</section>;
}

export function CollectionTool({ type, entries }) {
 const st=useStore(),key=type==='loadout'?'loadout':'wardrobe';
 const list=entries.filter(e=>key==='loadout'?e.kind==='weapons':e.category==='style'&&e.sub_group==='Clothing');
 const selected=[...new Set(st[key])].map(id=>list.find(e=>e.slug===id)).filter(Boolean);
 const isLoadout=key==='loadout';
 const toggle=slug=>{if(!st[key].includes(slug)&&isLoadout&&st[key].length>=4){toast.error('Your personal loadout has four slots. Remove an item first.');return;}st.update(key,a=>a.includes(slug)?a.filter(s=>s!==slug):[...a,slug]);};
 return <section data-testid={`${key}-tool`}>
  <div className="collection-summary"><h2>{isLoadout?'Your personal loadout':'Your collected looks'}</h2><strong data-testid="collection-count">{selected.length}{isLoadout?'/4':''} selected</strong></div>
  {isLoadout&&<section className="private-loadout-summary" data-testid="loadout-selection" aria-label="Private loadout selection">
   {selected.length?<ul>{selected.map((e,i)=><li key={e.slug}><span className="loadout-slot">{i+1}</span><span>{e.spoiler&&!st.spoilers?'Story entry hidden':e.title}</span><button type="button" className="btn btn-ghost" aria-label={`Remove selected item ${i+1}`} onClick={()=>toggle(e.slug)}>Remove</button></li>)}</ul>:<p>No items selected. Pick a weapon from the catalogue below.</p>}
   <a className="btn btn-ghost" href="#loadout-catalogue">Browse weapons <ArrowUpRight size={15}/></a>
  </section>}
  <div className="entry-collection" id={isLoadout?'loadout-catalogue':undefined} tabIndex={isLoadout?-1:undefined}>{list.map(e=><div key={e.slug}><EntryCard e={e}/><button className={`btn collection-button ${st[key].includes(e.slug)?'btn-lime':'btn-ghost'}`} data-testid={`collection-toggle-${e.slug}`} aria-pressed={st[key].includes(e.slug)} onClick={()=>toggle(e.slug)}><Check size={16}/>{st[key].includes(e.slug)?'Added to your list':'Add to your list'}</button></div>)}</div>
  <ContentNotice text="This is a personal planning list, not a connection to your game inventory or a claim about inventory limits."/>
 </section>;
}
function SavingsPlanner() {
 const st=useStore();const {balance,goal,earnings}=st.money;const remaining=Math.max(0,goal-balance);const sessions=earnings>0?Math.ceil(remaining/earnings):null;
 return <section className="money-planner" data-testid="money-tool"><div><h2>Set your target.</h2><p className="muted">Use your own in-game amounts. No real money moves.</p>{[['balance','Current balance'],['goal','Savings goal'],['earnings','Estimated earnings per session']].map(([key,label])=><label className="field" key={key}>{label}<Input data-testid={`money-${key}`} type="number" min="0" max="1000000000000" value={st.money[key]} onChange={e=>st.update('money',{...st.money,[key]:Math.max(0,Math.min(1000000000000,Number(e.target.value)||0))})}/></label>)}</div><div className="money-result"><span>YOUR PLAN</span><strong data-testid="money-remaining">${remaining.toLocaleString('en-US')}</strong><p>still to your goal</p><Separator/><h3 data-testid="money-sessions">{remaining===0?'Goal reached':sessions===null?'Enter positive earnings':`${sessions.toLocaleString('en-US')} session${sessions===1?'':'s'}`}</h3><p>An estimate based only on your inputs. Earnings are not guaranteed.</p></div></section>;
}
const budgetCurrency=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:0});
function VehicleSwapBudget() {
 const {money}=useStore();
 const [values,setValues]=useState({purchase:'',fees:'',sale:''});
 const quote=vehicleBudget(values,money.balance);
 const fields=[
  ['purchase','Replacement price','Enter the amount shown in your game. Use 0 if the vehicle is free.'],
  ['fees','Registration and other fees','Optional. Leave blank if you are not including fees.'],
  ['sale','Expected sale proceeds','Optional. Only include money you expect to receive from the current vehicle.'],
 ];
 return <section className="money-planner" data-testid="vehicle-budget-tool">
  <div className="vehicle-budget-inputs">
   <h2>Plan a vehicle swap.</h2>
   <p className="muted">Use your own in-game amounts. This tool does not estimate resale values or check registration eligibility.</p>
   {fields.map(([key,label,help])=><div key={key} className="field">
    <label htmlFor={`swap-${key}`}>{label}</label>
    <Input id={`swap-${key}`} type="text" inputMode="decimal" maxLength={16} aria-describedby={`swap-help-${key}`}
     value={values[key]} onChange={event=>setValues(previous=>({...previous,[key]:event.target.value}))}/>
    <small id={`swap-help-${key}`} className="muted">{help}</small>
   </div>)}
  </div>
  <div className="money-result vehicle-budget-result">
   <div role="status" aria-atomic="true" data-testid="swap-result">
    <span>SWAP ESTIMATE</span>
    {quote.state==='ready'?<>
     <strong>{budgetCurrency.format(Math.abs(quote.net))}</strong>
     <p>{quote.net<0?'cash left from sale after the swap':quote.net===0?'net cost: none':'net cost after sale'}</p>
     <dl>
      <div><dt>Replacement and fees</dt><dd>{budgetCurrency.format(quote.outlay)}</dd></div>
      <div><dt>Sale proceeds</dt><dd>{budgetCurrency.format(quote.proceeds)}</dd></div>
      <div><dt>Current balance from Savings</dt><dd>{budgetCurrency.format(quote.balance)}</dd></div>
      <div><dt>Still to set aside</dt><dd>{budgetCurrency.format(quote.shortfall)}</dd></div>
     </dl>
    </>:<p>{quote.state==='invalid'?'Use non-negative numbers with up to two decimal places.':'Enter a replacement price to see your estimate.'}</p>}
   </div>
   <Link to="/garage/compare" className="btn btn-ghost">Compare vehicles <ArrowUpRight size={16} aria-hidden="true"/></Link>
  </div>
 </section>;
}
export function MoneyTool() {
 const [search]=useSearchParams();
 const swap=search.get('view')==='swap';
 return <div className="money-workspace">
  <nav aria-label="Budget tools" className="money-views">
   <Link className={`btn ${swap?'btn-ghost':'btn-peach'}`} to="/money" aria-current={swap?undefined:'page'}>Savings</Link>
   <Link className={`btn ${swap?'btn-peach':'btn-ghost'}`} to="/money?view=swap" aria-current={swap?'page':undefined}>Vehicle swap</Link>
  </nav>
  <div hidden={swap}><SavingsPlanner/></div>
  <div hidden={!swap}><VehicleSwapBudget/></div>
 </div>;
}
export function CarFinder({ entries }) {
 const [purpose,setPurpose]=useState('Road driving');const classes={'Road driving':['Sports','Super','Muscle','Sports Cars','Sport Cars','Supercars','Muscle Cars'],'Off-road':['Off-road','Off-Road Vehicles'],'Two wheels':['Motorcycle','Bikes'],'On the water':['Boat','Watercraft']};
 return <section><SiteSelectField className="max-w-sm" label="What is your plan?" testId="car-purpose" value={purpose} onValueChange={setPurpose} options={Object.keys(classes)}/><p className="muted my-6">Class-based matches, not tested recommendations or performance rankings.</p><div className="entry-collection">{entries.filter(e=>e.kind==='vehicles'&&classes[purpose].includes(e.sub_group)).map(e=><EntryCard key={e.slug} e={e}/>)}</div></section>;
}
export function BackupTools() {
 const st=useStore();const [text,setText]=useState(''),[open,setOpen]=useState(false),[error,setError]=useState('');
 return <section className="backup-panel" data-testid="backup-tools"><div><h2>Keep a copy of your discoveries.</h2><p>Export your local save before switching browsers. To restore, paste the contents of a companion JSON backup below.</p><button className="btn btn-peach" data-testid="backup-export" onClick={()=>downloadText('leonida-companion-backup.json',st.backup())}><Download size={16}/>Export your save</button></div><div><label className="field">Paste a backup<Textarea data-testid="backup-input" value={text} onChange={e=>{setText(e.target.value);setError('');}} maxLength={2000000} rows={4} placeholder='{"version": 1, "save": …}'/></label>{error&&<FieldError data-testid="backup-error">{error}</FieldError>}<button disabled={!text.trim()} className="btn btn-ghost mt-3" data-testid="backup-restore" onClick={()=>setOpen(true)}>Restore backup</button></div><ConfirmDialog open={open} onClose={()=>setOpen(false)} title="Replace this device's save?" description="The backup replaces your current progress, notes, pins, favorites and plans. Export first if you want to keep them." onConfirm={()=>{try{st.restore(JSON.parse(text));setText('');toast.success('Backup restored');}catch(e){setError(e.message);}setOpen(false);}}/></section>;
}
