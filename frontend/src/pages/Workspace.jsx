import { rankedPool, rankGear, compareRanks } from '../lib/tierRanking.mjs';
import { WeaponPhoto } from '../components/WeaponMedia';
import { matchesRankingClass, isPublicRecord } from '../lib/pageArchitecture.mjs';
import { useRouteViewState } from '../hooks/useFrontendPolicy';
import { TierBadge, AutomaticTierList } from '../components/TierRanking';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogCancel, AlertDialogAction } from '../components/ui/alert-dialog';
import { Input } from '../components/ui/input';
import { Field,FieldLabel,FieldError } from '../components/ui/field';
import { Table,TableHeader,TableBody,TableRow,TableHead,TableCell } from '../components/ui/table';
import { Textarea } from '../components/ui/textarea';
import { Separator } from '../components/ui/separator';
import { AutosizeTextarea } from '../components/premium/AutosizeTextarea';
import { SiteSelectField, SiteSelect } from '../components/SiteSelect';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Plus, Pencil, Trash2, ArrowUpRight, Download, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '../lib/store';
import { entryPath } from '../lib/api';
import { VehiclePhoto } from '../components/VehicleMedia';
import { SafeTitle, ContentNotice, EntryCard } from '../components/Directory';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';

export function downloadText(name, content, type='application/json') {
 const url=URL.createObjectURL(new Blob([content],{type})); const a=document.createElement('a'); a.href=url; a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function ConfirmDialog({ open, onClose, onConfirm, title, description }) {
 return <AlertDialog open={open} onOpenChange={v=>!v&&onClose()}><AlertDialogContent className="companion-dialog" data-testid="confirm-dialog"><AlertDialogHeader><AlertDialogTitle>{title}</AlertDialogTitle><AlertDialogDescription>{description}</AlertDialogDescription></AlertDialogHeader><div className="dialog-actions"><AlertDialogCancel data-testid="confirm-cancel" className="btn btn-ghost">Cancel</AlertDialogCancel><AlertDialogAction data-testid="confirm-accept" className="btn btn-pink" onClick={onConfirm}>Confirm</AlertDialogAction></div></AlertDialogContent></AlertDialog>;
}

export function RecordsWorkspace({ type, entries }) {
 const st=useStore(); const [params]=useSearchParams();
 const key=type==='builds'?'builds':type==='outfits'?'outfits':'notes';
 const empty={title:'',body:'',entry:params.get('entry')||'',character:'Lucia',vehicle:entries.some(e=>e.slug===params.get('vehicle')&&e.kind==='vehicles'&&(!e.spoiler||st.spoilers))?params.get('vehicle'):''};
 const [draft,setDraft]=useState(empty),[editing,setEditing]=useState(false),[remove,setRemove]=useState(null),[q,setQ]=useState('');
 const records=st[key].filter(x=>`${x.title} ${x.body}`.toLowerCase().includes(q.toLowerCase()));
 const patch=(k,v)=>setDraft(d=>({...d,[k]:v}));
 const save=e=>{e.preventDefault();if(!draft.title.trim())return;st.saveItem(key,{...draft,title:draft.title.trim(),updatedAt:new Date().toISOString()});setDraft(empty);setEditing(false);toast.success('Saved on this device');};
 return <div className="workspace-layout" data-testid={`${key}-workspace`}>
  <section className="workspace-editor"><div className="section-heading"><h2>{editing?'Edit your '+key.slice(0,-1):key==='outfits'?'Create a look':key==='builds'?'Plan a build':'Write a field note'}</h2><Pencil size={17}/></div>
   <form onSubmit={save} className="workspace-form">
    <Field><FieldLabel htmlFor="record-title-input">Title</FieldLabel><Input id="record-title-input" required maxLength={120} data-testid="record-title" value={draft.title} onChange={e=>patch('title',e.target.value)} placeholder={key==='notes'?'Something worth remembering…':'Give your plan a name…'}/></Field>
    {key==='outfits'&&<SiteSelectField searchable label="Character" testId="record-character" value={draft.character} onValueChange={v=>patch('character',v)} options={['Lucia','Jason','Both']}/>}
    {key==='builds'&&<SiteSelectField searchable label="Base vehicle" testId="record-vehicle" value={draft.vehicle} onValueChange={v=>patch('vehicle',v)} options={[{value:'',label:'Choose a vehicle'},...entries.filter(e=>e.kind==='vehicles'&&(!e.spoiler||st.spoilers)).map(e=>({value:e.slug,label:e.title}))]}/>}
    {key==='notes'&&<SiteSelectField searchable label="Linked dossier (optional)" testId="record-entry" value={draft.entry} onValueChange={v=>patch('entry',v)} options={[{value:'',label:'No linked entry'},...entries.map(e=>({value:e.slug,label:e.spoiler&&!st.spoilers?'Hidden story entry':e.title}))]}/>}
    <label className="field">{key==='outfits'?'Pieces, colours and inspiration':key==='builds'?'Modifications and plans':'Your note'}<AutosizeTextarea minHeight={140} maxHeight={360} rows={7} maxLength={6000} data-testid="record-body" value={draft.body} onChange={e=>patch('body',e.target.value)} placeholder="Keep your own observations here…"/></label>
    <div className="form-actions"><button type="submit" className="btn btn-peach" data-testid="record-save"><Plus size={16}/>{editing?'Save changes':'Save locally'}</button>{editing&&<button type="button" data-testid="record-cancel-edit" className="btn btn-ghost" onClick={()=>{setDraft(empty);setEditing(false);}}>Cancel edit</button>}</div><p className="local-caption">Private, browser-only storage. Nothing is published or sent.</p>
   </form>
  </section>
  <section><div className="section-heading"><h2>Your {key}</h2><span data-testid="record-count">{st[key].length} saved</span></div><label className="field mb-6">Find a saved record<Input data-testid="records-search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search your titles and notes…"/></label>
   {!records.length&&<div className="empty-directory" data-testid="records-empty"><h2>{q?'No matching records.':'Start your own story.'}</h2><p>{q?'Try a different search.':'Your first saved record will appear here. It will still be here when you return in this browser.'}</p></div>}
   <div className="saved-records">{records.map(r=>{const linked=entries.find(e=>e.slug===(r.entry||r.vehicle));return <article className="saved-record" key={r.id} data-testid={`saved-record-${r.id}`}><div className="entry-topline"><span>{r.character&&key==='outfits'?r.character:'SAVED LOCALLY'}</span><div className="record-actions"><button aria-label={`Edit ${r.title}`} data-testid={`record-edit-${r.id}`} onClick={()=>{setDraft({...empty,...r});setEditing(true);}}><Pencil size={16}/></button><button aria-label={`Delete ${r.title}`} data-testid={`record-delete-${r.id}`} onClick={()=>setRemove(r.id)}><Trash2 size={16}/></button></div></div><h3>{r.title}</h3><p>{r.body}</p>{linked&&<Link to={entryPath(linked)} data-testid={`record-linked-${r.id}`}><SafeTitle e={linked}/><ArrowUpRight size={14}/></Link>}</article>})}</div>
  </section><ConfirmDialog open={!!remove} onClose={()=>setRemove(null)} title="Delete this saved record?" description="Only this record will be removed. This cannot be undone." onConfirm={()=>{st.removeItem(key,remove);if(draft.id===remove){setDraft(empty);setEditing(false);}setRemove(null);}}/>
 </div>;
}

export function CompareTool({ entries }) {
 const [params,setParams]=useSearchParams(); const kind=params.get('kind')==='weapons'?'weapons':'vehicles';
 const st=useStore();const pool=entries.filter(e=>e.kind===kind&&isPublicRecord(e,st.spoilers)); const max=kind==='weapons'?2:4;
 const ids=[...new Set((params.get('ids')||'').split(',').filter(id=>pool.some(e=>e.slug===id)))].slice(0,max);
 const selected=ids.map(id=>pool.find(e=>e.slug===id));
 const update=(newIds,newKind=kind)=>setParams({kind:newKind,...(newIds.length?{ids:newIds.join(',')}: {})});
 const [pick,setPick]=useState(''); const statKeys=[...new Set(selected.flatMap(e=>Object.keys(e.stats||{})))];
 const copy=async()=>{try{await navigator.clipboard.writeText(window.location.href);toast.success('Comparison link copied');}catch{toast.error('Copy the URL from your address bar.');}};
 return <section data-testid="compare-tool"><div className="tool-toolbar"><div className="seg">{['vehicles','weapons'].map(k=><button key={k} data-testid={`compare-kind-${k}`} data-active={kind===k} onClick={()=>{update([],k);setPick('');}}>{k}</button>)}</div><button className="btn btn-ghost" onClick={copy} data-testid="compare-share"><Copy size={15}/>Share comparison</button></div>
  <div className="compare-picker"><SiteSelectField searchable label={`Add a ${kind==='vehicles'?'vehicle':'weapon'} (${selected.length}/${max})`} testId="compare-select" value={pick} onValueChange={setPick} disabled={ids.length===max} options={[{value:'',label:'Choose a record'},...pool.filter(e=>!ids.includes(e.slug)).map(e=>({value:e.slug,label:e.title}))]}/><button className="btn btn-peach" disabled={!pick||ids.length===max} data-testid="compare-add" onClick={()=>{update([...ids,pick]);setPick('');}}><Plus size={16}/>Add to comparison</button></div>
  {!selected.length?<div className="empty-directory" data-testid="compare-empty"><h2>Find your perfect match.</h2><p>Choose your first record above. Compare source-reported specifications without filling gaps with guesses.</p></div>:<div className="comparison-scroll"><Table className="comparison-table" data-testid="comparison-table"><TableHeader><TableRow><TableHead>THE DETAILS</TableHead>{selected.map(e=><TableHead key={e.slug}>{e.kind==='vehicles'?<VehiclePhoto e={e} compact/>:<WeaponPhoto e={e} compact/>}<Link to={entryPath(e)} data-testid={`compare-detail-${e.slug}`}>{e.title}</Link><TierBadge e={e}/><button data-testid={`compare-remove-${e.slug}`} onClick={()=>update(ids.filter(id=>id!==e.slug))}>Remove</button></TableHead>)}</TableRow></TableHeader><TableBody>{['Category','Manufacturer',...statKeys,'Evidence'].map(field=><TableRow key={field}><TableHead>{field}</TableHead>{selected.map(e=><TableCell key={e.slug} data-testid={`compare-value-${e.slug}-${field.toLowerCase().replace(/[^a-z0-9]+/g,'-')}`}>{field==='Category'?e.sub_group:field==='Manufacturer'?e.manufacturer||'Not documented':field==='Evidence'?e.verified==='official'?'Official source':'Community database':e.stats?.[field]??'Not documented'}</TableCell>)}</TableRow>)}</TableBody></Table></div>}<ContentNotice text="Ratings are attributed to the linked community databases. They are not measured speeds, damage values or independent testing by this companion."/>
 </section>;
}

export function TierTool({ page, entries }) {
 const st=useStore();const [topic,setTopic]=useRouteViewState('tier:topic',page.topic||'vehicles');const [q,setQ]=useRouteViewState('tier:q','');const [limit,setLimit]=useRouteViewState('tier:limit',48);
 let pool=entries.filter(e=>isPublicRecord(e,st.spoilers)&&(topic==='characters'?e.category==='personagens':e.kind===topic)&&matchesRankingClass(e,page.classFilter));
 const visible=pool.filter(e=>e.title.toLowerCase().includes(q.toLowerCase()));
 const setTier=(slug,tier)=>st.update('tiers',p=>({...p,[slug]:tier}));
 return <section data-testid="tier-tool">{topic!=='characters'&&<AutomaticTierList key={topic} kind={topic} entries={entries} classFilter={page.classFilter}/>}<div className="tool-toolbar">{!page.topic&&<SiteSelectField label="Rank a collection" testId="tier-topic" value={topic} onValueChange={setTopic} options={['vehicles','weapons','characters']}/>}<p className="muted">Personal opinions. Saved automatically on this device.</p></div><div className="tier-board">{['S','A','B','C','D'].map(t=><div className={`tier-row tier-${t}`} key={t} data-testid={`tier-row-${t}`}><strong>{t}</strong><div>{pool.filter(e=>st.tiers[e.slug]===t).map(e=><span className="ranked-entry" key={e.slug}>{e.title}<button aria-label={`Unrank ${e.title}`} data-testid={`tier-remove-${e.slug}`} onClick={()=>setTier(e.slug,'')}>×</button></span>)}</div></div>)}</div><label className="field">Search records<input type="search" value={q} onChange={e=>{setQ(e.target.value);setLimit(48);}}/></label><div className="ranking-pool">{visible.slice(0,limit).map(e=><div key={e.slug} className="rank-option"><span>{e.title}</span><SiteSelect label={`Rank ${e.title}`} value={st.tiers[e.slug]||''} testId={`tier-select-${e.slug}`} onValueChange={value=>setTier(e.slug,value)} options={[{value:'',label:'Unranked'},'S','A','B','C','D']}/></div>)}</div>{visible.length>limit&&<button className="btn btn-ghost sss-more" onClick={()=>setLimit(n=>n+48)}>Show more</button>}{!pool.length&&<p className="empty-directory" data-testid="tier-empty">No sourced records for this class are in the current catalogue. Choose another collection above.</p>}</section>;
}

export function CollectionTool({ type, entries }) {
 const st=useStore(),key=type==='loadout'?'loadout':'wardrobe';const [query,setQuery]=useState(''),[onlySelected,setOnlySelected]=useState(false),[limit,setLimit]=useState(48);const list=entries.filter(e=>isPublicRecord(e,st.spoilers)&&(key==='loadout'?e.kind==='weapons':['style','vestuario'].includes(e.category)&&e.sub_group==='Clothing'));const visible=list.filter(e=>(!onlySelected||st[key].includes(e.slug))&&e.title.toLowerCase().includes(query.toLowerCase()));
 const toggle=slug=>{if(!st[key].includes(slug)&&key==='loadout'&&st[key].length>=4){toast.error('Your personal loadout has four slots. Remove an item first.');return;}st.update(key,a=>a.includes(slug)?a.filter(s=>s!==slug):[...a,slug]);};
 return <section data-testid={`${key}-tool`}><div className="collection-summary"><h2>{key==='loadout'?'Your personal loadout':'Your collected looks'}</h2><strong data-testid="collection-count">{st[key].filter(s=>list.some(e=>e.slug===s)).length}{key==='loadout'?'/4':''} selected</strong></div><div className="catalogue-toolbar"><label className="field search-field">Search collection<Input type="search" value={query} onChange={event=>{setQuery(event.target.value);setLimit(48);}}/></label><button className="btn btn-ghost" type="button" aria-pressed={onlySelected} onClick={()=>{setOnlySelected(v=>!v);setLimit(48);}}>{onlySelected?"Show all":"Selected only"}</button></div><div className="entry-collection">{visible.slice(0,limit).map(e=><div key={e.slug}><EntryCard e={e} compact showAttributes/><button className={`btn collection-button ${st[key].includes(e.slug)?'btn-lime':'btn-ghost'}`} data-testid={`collection-toggle-${e.slug}`} aria-pressed={st[key].includes(e.slug)} onClick={()=>toggle(e.slug)}><Check size={16}/>{st[key].includes(e.slug)?'Added to your list':'Add to your list'}</button></div>)}</div>{!visible.length&&<p className="empty-directory">No matching records.</p>}{visible.length>limit&&<button className="btn btn-ghost sss-more" onClick={()=>setLimit(n=>n+48)}>Show more</button>}<ContentNotice text="This is a personal planning list, not a connection to your game inventory or a claim about inventory limits."/></section>;
}
export function MoneyTool() {
 const st=useStore();const {balance,goal,earnings}=st.money;const remaining=Math.max(0,goal-balance);const sessions=earnings>0?Math.ceil(remaining/earnings):null;
 return <section className="money-planner" data-testid="money-tool"><div><h2>Set your target.</h2><p className="muted">Use your own in-game amounts. No real money moves.</p>{[['balance','Current balance'],['goal','Savings goal'],['earnings','Estimated earnings per session']].map(([key,label])=><label className="field" key={key}>{label}<Input data-testid={`money-${key}`} type="number" min="0" max="1000000000000" value={st.money[key]} onChange={e=>st.update('money',{...st.money,[key]:Math.max(0,Math.min(1000000000000,Number(e.target.value)||0))})}/></label>)}</div><div className="money-result"><span>YOUR PLAN</span><strong data-testid="money-remaining">${remaining.toLocaleString('en-US')}</strong><p>still to your goal</p><Separator/><h3 data-testid="money-sessions">{remaining===0?'Goal reached':sessions===null?'Enter positive earnings':`${sessions.toLocaleString('en-US')} session${sessions===1?'':'s'}`}</h3><p>An estimate based only on your inputs. Earnings are not guaranteed.</p></div></section>;
}
export function CarFinder({ entries }) {
 const st=useStore();const [purpose,setPurpose]=useState('Road driving'),[limit,setLimit]=useState(24);
 const profiles={'Road driving':{rank:'Overall',classFilter:null},'Racing':{rank:'Racing'},'Escape':{rank:'Escape'},'Off-road':{rank:'Off-road'},'Two wheels':{rank:'Overall',classFilter:'motorcycle'},'On the water':{rank:'Overall',classFilter:'boat'},'Transport':{rank:'Transport'},'Protection (strength proxy)':{rank:'Protection'}};
 const profile=profiles[purpose];
 const pool=rankedPool(entries.filter(e=>isPublicRecord(e,st.spoilers)&&matchesRankingClass(e,profile.classFilter)), 'vehicles', profile.rank).filter(e=>rankGear(e,profile.rank).applicable);
 const rows=pool.filter(e=>rankGear(e,profile.rank).score!==null).sort((a,b)=>compareRanks(a,b,profile.rank));
 return <section><SiteSelectField className="max-w-sm" label="What is your plan?" testId="car-purpose" value={purpose} onValueChange={v=>{setPurpose(v);setLimit(24);}} options={Object.keys(profiles)}/><p className="muted my-6">Ranked using source-reported ratings and the shared Tier engine. {rows.length} scored candidates; {pool.length-rows.length} lack sufficient evidence. Strength is not verified armor.</p><div className="entry-collection">{rows.slice(0,limit).map(e=><EntryCard key={e.slug} e={e} compact showAttributes rankPurpose={profile.rank}/>)}</div>{!rows.length&&<p className="empty-directory">No sufficiently documented vehicle matches this purpose.</p>}{rows.length>limit&&<button className="btn btn-ghost sss-more" onClick={()=>setLimit(n=>n+24)}>Show more</button>}<ContentNotice/></section>;
}
export function BackupTools() {
 const st=useStore();const [text,setText]=useState(''),[open,setOpen]=useState(false),[error,setError]=useState('');
 return <section className="backup-panel" data-testid="backup-tools"><div><h2>Keep a copy of your discoveries.</h2><p>Export your local save before switching browsers. To restore, paste the contents of a companion JSON backup below.</p><button className="btn btn-peach" data-testid="backup-export" onClick={()=>downloadText('leonida-companion-backup.json',st.backup())}><Download size={16}/>Export your save</button></div><div><label className="field">Paste a backup<Textarea data-testid="backup-input" value={text} onChange={e=>{setText(e.target.value);setError('');}} maxLength={2000000} rows={4} placeholder='{"version": 1, "save": …}'/></label>{error&&<FieldError data-testid="backup-error">{error}</FieldError>}<button disabled={!text.trim()} className="btn btn-ghost mt-3" data-testid="backup-restore" onClick={()=>setOpen(true)}>Restore backup</button></div><ConfirmDialog open={open} onClose={()=>setOpen(false)} title="Replace this device's save?" description="The backup replaces your current progress, notes, pins, favorites and plans. Export first if you want to keep them." onConfirm={()=>{try{st.restore(JSON.parse(text));setText('');toast.success('Backup restored');}catch(e){setError(e.message);}setOpen(false);}}/></section>;
}
