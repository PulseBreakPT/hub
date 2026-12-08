import { SIGNAL } from '../signal/mode';
import { SignalSourceImage } from '../signal/Signal';
import * as EditionTabs from '@radix-ui/react-tabs';
import EditionExtras from './EditionExtras';
import { useRouteViewState } from '../hooks/useFrontendPolicy';
import { catalogueUrl } from "../lib/api";
import { useState } from 'react';
import { useStore } from '../lib/store';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, ChevronDown, Download, ExternalLink, Check } from 'lucide-react';
import { entryPath } from '../lib/api';
import { Counter } from '../components/kit';
import { SafeTitle, ContentNotice } from '../components/Directory';
import { downloadText } from './Workspace';
const RS='https://www.rockstargames.com/VI';
const PS='https://www.playstation.com/en-us/games/grand-theft-auto-vi/';
const STATUS='https://support.rockstargames.com/servicestatus';
const Ext=({href,children,id})=><a href={href} target="_blank" rel="noopener noreferrer" className="external-link" data-testid={id}>{children}<ExternalLink size={14}/></a>;

export function ChaptersPage({ entries }) {
 const {checks}=useStore();
 const chapters=entries.filter(e=>e.category==='missoes'&&e.published&&!e.retired).sort((a,b)=>a.chapter-b.chapter);
 const main=new Map();
 for(const entry of entries){
  if(entry.category!=='story-missions'||entry.mission_kind!=='Story mission'||!entry.published||entry.retired)continue;
  const n=Number(entry.chapter);
  if(!Number.isInteger(n))continue;
  const previous=main.get(n)||[0,0];
  main.set(n,[previous[0]+Number(!!checks[entry.slug]),previous[1]+1]);
 }
 return <div className="chapter-directory" data-testid="chapters-page">
  <aside><span className="eyebrow">THE STORY JOURNAL</span><strong>{String(chapters.length).padStart(2,'0')}</strong>
   <p>Chapters in the source walkthrough. Your counters are saved on this device.</p>
   <ContentNotice text="Chapter names and counts are attributed to GTA Town's walkthrough, reviewed December 3, 2026."/>
  </aside>
  <div className="chapter-records glass-chapter-timeline">
   <Link className="btn btn-ghost" to="/missions/all">Browse all missions and story tasks <ArrowUpRight size={16}/></Link>
   <nav className="chapter-jump" aria-label="Story mission checklists by chapter" data-testid="chapter-checklist-index">
    <h2>Story mission checklists</h2><p>Open the checklist for a chapter. These totals count individual mission marks, not the manual chapter counters below.</p>
    <ul>{chapters.map(e=>{const [done,total]=main.get(e.chapter)||[0,0];return <li key={e.slug}><Link to={'/missions/all?group='+encodeURIComponent('Chapter '+e.chapter)}><span>Chapter {e.chapter}</span><small>{done}/{total} marked</small><ArrowUpRight size={15} aria-hidden="true"/></Link></li>;})}</ul>
   </nav>
   {chapters.map(e=><article key={e.slug} className="chapter-record" data-testid={`chapter-${e.chapter}`}>
    <div><span className="chapter-number glass-chapter-step">{String(e.chapter).padStart(2,'0')}</span>
     <Link to={`/missions/chapter-${e.chapter}`} data-testid={`chapter-open-${e.chapter}`}><SafeTitle e={e}/><ArrowUpRight size={20}/></Link><p>{e.total} source-listed missions</p></div>
    <Counter slug={e.slug} total={e.total}/>
   </article>)}
  </div>
 </div>;
}
export function AnswersPage({ entries }) {
 const [q,setQ]=useRouteViewState('answers:q','');const answers=entries.filter(e=>e.category==='answers'&&e.title.toLowerCase().includes(q.toLowerCase()));
 return <section className="answers-panel"><label className="field">Find an answer<input data-testid="answers-search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Progress, map, sources…"/></label>{answers.map(e=><details className="editorial-accordion" key={e.slug} data-testid={`answer-${e.slug}`}><summary data-testid={`answer-toggle-${e.slug}`}>{e.title}<ChevronDown size={18}/></summary><div><p>{e.summary}</p>{(e.items?.length>0||e.facts?.length>0)&&<Link to={entryPath(e)} data-testid={`answer-detail-${e.slug}`}>Read the full guide <ArrowUpRight size={14}/></Link>}</div></details>)}{!answers.length&&<p data-testid="answers-empty" className="empty-directory">No answer matches. Try another term.</p>}</section>;
}

const INFO={
 '/about':[
  ['An independent field guide','Leonida Companion is a fan-made reference website for Grand Theft Auto VI. It brings together source-linked character and place profiles, attributed community databases and private planning tools. It is not an official Rockstar Games or Take-Two product.'],
  ['Built for a second screen','Browse a dossier, compare vehicles, track personal progress or leave a note for your next session. All personal records stay in this browser. The public catalogue is served by this website, not read from your console or game save.'],
  ['An international audience','Navigation, editorial text and interface labels are in English. Currency values keep the market and source context in which they were observed.']
 ],
 '/editorial-policy':[
  ['Primary sources first','Official character and region descriptions are attributed to Rockstar. Platform, accessibility and edition information is attributed to the official PlayStation product page where available.'],
  ['Community reporting is labelled','GTA Town and GTABase records are secondary sources. Their names, categories and rating scales are attributed, not presented as measurements made by this site or as official confirmation. A source link is not a guarantee of accuracy.'],
  ['No fabricated completeness','We do not invent missing stats, prices, map coordinates, mission objectives, review scores or patch versions. A section may explain the evidence that is available and what is still missing instead of publishing a fictional list.'],
  ['Corrections and spoilers','Story entries are hidden by default. Corrections can be prepared through the Corrections page. The draft tool does not send a message or create a public submission.']
 ],
 '/methodology':[
  ['1 / Identify the source','We distinguish official publisher or platform pages from independent community databases. Each published game record includes source links and a review date. Original guides explain the companion itself.'],
  ['2 / Preserve the context','Database ratings stay on the source scale. Prices are labelled with their market or reported range. A navigation count is not treated as a complete verified game list.'],
  ['3 / Leave gaps visible','Missing values read “Not documented,” not zero. The region atlas is a schematic grid, not an exact game map. A perspective transform is not represented as 3D terrain.'],
  ['4 / Keep records traceable','Unverified records from an earlier catalogue are withdrawn from public listings, while saved references remain accessible with a withdrawal notice. Review date: December 3, 2026. This is a manually curated snapshot, not live synchronization.']
 ],
 '/credits':[
  ['The game','Grand Theft Auto, Rockstar Games and associated trademarks belong to their respective owners. This fan project does not claim ownership, affiliation, sponsorship or endorsement.'],
  ['Research references','Rockstar Games and PlayStation provide primary material. GTA Town and GTABase informed the companion information architecture and provide attributed secondary game references. Text is summarized rather than copied wholesale.'],
  ['Visuals and interface','Editorial covers and gallery stills are from Rockstar Games’ official GTA VI screenshot gallery. Individual vehicle and character photos keep their own credits. Interface icons use Lucide; fonts include Barlow Condensed, Plus Jakarta Sans and Yellowtail.']
 ],
 '/press':[
  ['Project description','Leonida Companion is an independent, English-language GTA VI reference and planning website. It combines source-linked dossiers with a local-first player workspace.'],
  ['What it offers','Searchable directories, comparison tables, a spoiler-aware story journal, a personal checklist, notes, waypoints, wardrobe lists, tier rankings and a savings calculator.'],
  ['What it is not','Not an official Rockstar service, not a game-save editor and not a live telemetry provider. The region atlas uses an approximate waypoint grid over a decorative screenshot. No press contact or business affiliation is invented.']
 ],
 '/privacy':[
  ['Your personal workspace','Favorites, notes, waypoints, checklists, rankings, outfits, builds, recent page history and preferences are stored in localStorage in your browser. They are not sent to the catalogue API. Clear recent page history from My Hub. Anyone using the same browser profile can see them. Do not store passwords or sensitive personal information in notes.'],
  ['Public content and external requests','The browser requests the public catalogue from this site, official editorial stills served by this site, separately attributed external catalogue images and fonts from Google Fonts. Hosting-platform scripts may provide preview diagnostics or analytics. External links open third-party websites with their own privacy policies.'],
  ['Your control','Delete individual notes or pins in their workspace, reset checklist progress, or export a backup. Clearing this website’s browser storage removes local records. Importing a backup replaces the local save after confirmation.']
 ],
 '/terms':[
  ['Unofficial information','The companion is offered as a fan reference and personal planning tool. Community sources may contain errors or become outdated. Check official sources for purchases, releases, account support and service status.'],
  ['No transactions or account services','There are no purchases, account credentials, public submissions or game modifications on this website. A savings calculator works only with numbers you enter.'],
  ['Respectful use','Do not use the project to misrepresent affiliation, redistribute assets without permission, share private information or claim that an unofficial code or modification is endorsed.']
 ],
 '/creators':[
  ['A reference desk, not a licensed asset pack','The media page shows a curated selection of official GTA VI screenshots and links to Rockstar Games for media downloads. It does not grant a license to Rockstar footage, music, logos or third-party assets.'],
  ['Keep your source trail','Cite the actual publisher or database, retain publication dates and identify screenshots or artwork correctly. A fan interpretation should not be labelled as official content.'],
  ['Build a production notebook','Use private notes for topics, links and shot plans. The site does not upload or publish creator content and does not invent creator rankings.']
 ],
 '/creators/guide':[
  ['Plan the story','Outline the claim, the supporting source and what your audience should learn. Use the Notes workspace to keep your script and references together.'],
  ['Protect the first playthrough','Keep late-story names and outcomes out of titles and thumbnails. Clearly mark spoilers before discussing mission events.'],
  ['Respect rights and context','Use media only where you have permission or another valid legal basis. Do not imply publisher endorsement, remove attribution or turn community speculation into a confirmed headline.'],
  ['Check before publishing','Open every linked source, verify your platform and game version, and correct errors visibly rather than quietly repeating them.']
 ],
 '/developers/api':[
  ['Read-only public catalogue','GET /api/entries returns published records. Optional category, region and kind parameters filter the result. GET /api/entries/{slug} resolves a dossier, including archived references.'],
  ['Search and navigation','GET /api/search?q=lucia searches up to 80 characters. GET /api/categories returns catalogue hubs and counts. GET /api/regions returns the six illustrated regions.'],
  ['Saved references','POST /api/entries/batch with {"slugs":["jason-duval"]} retrieves saved references. It does not store favorites or personal information. All user workspace state remains in the browser.']
 ]
};
export function InfoPage({ page }) {
 const sections=INFO[page.path]||[];
 return <article className="info-layout" data-testid="info-page"><aside><span className="eyebrow">LEONIDA COMPANION</span><p>Independent. International.<br/>Clear about its sources.</p><Link to="/editorial-policy" data-testid="info-editorial-link">Editorial policy →</Link><Link to="/corrections" data-testid="info-corrections-link">Prepare a correction →</Link></aside><div>{sections.map(([title,text],i)=><section key={title} data-testid={`info-section-${i}`}><span className="info-number">0{i+1}</span><h2>{title}</h2><p>{text}</p></section>)}{page.path==='/press'&&<button className="btn btn-peach" data-testid="press-download" onClick={()=>downloadText('leonida-companion-press-notes.txt',sections.map(x=>x.join('\n')).join('\n\n'),'text/plain')}><Download size={16}/>Download project notes</button>}{page.path==='/developers/api'&&<Ext href={catalogueUrl} id="open-public-api">Open the public catalogue JSON</Ext>}<div className="source-reference-list"><h2>Source desk</h2><Ext href={RS} id="info-rockstar">Rockstar Games / Grand Theft Auto VI</Ext><Ext href={PS} id="info-playstation">PlayStation / GTA VI product information</Ext><Ext href="https://gtatown.com" id="info-gtatown">GTA Town / Community reference</Ext><Ext href="https://www.gtabase.com/gta-6/vehicles" id="info-gtabase">GTABase / Vehicle reference</Ext></div></div></article>;
}
export function ContactPage({ page }) {
 const [params]=useSearchParams();const [form,setForm]=useState({name:'',page:params.get('page')||'',subject:page.path==='/corrections'?'Content correction':'General enquiry',message:'',source:''});const [ready,setReady]=useState(false);
 const change=(key,value)=>{setReady(false);setForm(p=>({...p,[key]:value}));};
 const text=Object.entries(form).map(([k,v])=>`${k.toUpperCase()}: ${v}`).join('\n\n');
 return <section className="contact-layout"><div><h2>A clear message starts here.</h2><p>This page prepares a draft on your device. No message is sent, no inbox is connected and no personal details are uploaded.</p><p>For account, purchase or game support, contact Rockstar through its official support website instead.</p><Ext href="https://support.rockstargames.com" id="contact-official-support">Rockstar Support</Ext></div><form className="workspace-form" onSubmit={e=>{e.preventDefault();setReady(true);}}>{[['name','Your name (optional)'],['subject','Subject'],['page','Related page'],['source','Supporting source URL (optional)']].map(([k,label])=><label className="field" key={k}>{label}<input data-testid={`contact-${k}`} value={form[k]} maxLength={500} required={k==='subject'} type={k==='source'?'url':'text'} onChange={e=>change(k,e.target.value)}/></label>)}<label className="field">Message<textarea data-testid="contact-message" required maxLength={6000} rows={6} value={form.message} onChange={e=>change('message',e.target.value)} placeholder="Describe the issue and the evidence…"/></label><button type="submit" className="btn btn-peach" data-testid="contact-prepare">Prepare draft</button>{ready&&<div className="draft-ready" role="status" data-testid="contact-confirmation"><Check size={18}/><p>Your draft is ready. Nothing has been sent.</p><button type="button" className="btn btn-ghost" data-testid="contact-download" onClick={()=>downloadText('leonida-message-draft.txt',text,'text/plain')}>Download draft</button></div>}</form></section>;
}
export function StatusPage({ page }) {
 const copy=page.statusKind==='pc'?['PC availability','The checked Rockstar page lists PlayStation 5 and Xbox Series X|S. This companion does not have a primary-source PC release date or minimum requirements to publish.','What not to assume','A retailer listing, an estimate or a console specification is not an official PC release announcement.']:page.statusKind==='online'?['Online information','The checked PlayStation page describes single-player offline play. That listing should not be expanded into an unsupported GTA VI Online release or feature claim.','Use the official channels','The status of GTA Online and the status of a GTA VI multiplayer service are different questions. Check the exact service named on Rockstar’s support page.']:['No live monitoring here','This page is a doorway to the official service-status source. It does not poll servers, display invented uptime or claim that any service is online.','Before troubleshooting','Check the relevant service, your platform network and any official incident notes. Never share account passwords with a third-party troubleshooting website.'];
 return <article className="status-layout" data-testid="status-page"><div className="status-callout"><span className="status-dot"/><strong data-testid="status-value">{page.statusKind==='status'?'Not monitored by this site':'Primary-source reference'}</strong><p>Last source review: December 3, 2026</p></div><div>{[0,2].map(i=><section key={i}><h2>{copy[i]}</h2><p>{copy[i+1]}</p></section>)}<Ext href={page.statusKind==='status'?STATUS:RS} id="status-official-link">{page.statusKind==='status'?'Open Rockstar service status':'Read the official GTA VI page'}</Ext><Ext href={PS} id="status-platform-link">PlayStation product information</Ext></div></article>;
}
const editionBundles=[
 {key:'vintage',title:'Vintage Vice City Pack',label:'Digital extra',art:'ocean-view-hotel-rockstar',fallback:'duo',copy:'Browse the throwback looks, classic sedan and garage documented in this pack.'},
 {key:'ultimate',title:'Ultimate Edition Upgrade',label:'Edition upgrade',art:'ultimate-vice-style-rockstar',fallback:'property',copy:'See the vehicles, styles and other extras covered by the upgrade guide.'},
];
const editionChecks=[
 ['Game & platform','The official page describes GTA VI on PS5, single-player offline play, Remote Play support and DualSense features.'],
 ['Edition contents','Rockstar distinguishes the Ultimate Edition Upgrade from the launch pre-order pack. See the sourced bonus guides and verify eligibility with the official store.'],
 ['Your purchase checklist','Check your region, platform, edition contents, storage requirements, refund terms and parental controls on the official store. This companion does not process purchases.']
];
function EditionBonusGuides({entries}) {
 return <div className="edition-bonus-groups" data-testid="edition-bonus-guides">{editionBundles.map(({key,title,label})=>{
  const guides=entries.filter(e=>e.edition_bonus===key&&e.published&&!e.retired&&!e.spoiler);
  return guides.length>0&&<section className="dossier-factcard" key={key} aria-labelledby={`edition-guide-${key}`}>
   <p className="edition-bonus-label">{label}</p><h2 id={`edition-guide-${key}`}>{title}</h2>
   {guides.map(e=><Link className="text-link-row" key={e.slug} to={entryPath(e)}>{e.title}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}
  </section>;
 })}</div>;
}
export function EditionsPage({ entries=[] }) {
 const [params,setParams]=useSearchParams();
 const [edition,setEdition]=useRouteViewState('edition:choice','Standard');
 const panel=params.get('view')==='extras'||params.has('extra')?'extras':'editions';
 const bonus=entries.find(e=>e.slug===params.get('extra')&&e.edition_bonus&&e.published&&!e.retired&&!e.spoiler)?.slug;
 const group=editionBundles.find(e=>e.key===params.get('pack'))?.key;
 const setPanel=value=>setParams(previous=>{
  const next=new URLSearchParams(previous);next.delete('pack');next.delete('extra');
  if(value==='extras')next.set('view','extras');else next.delete('view');return next;
 },{replace:true});
 const showExtra=key=>setParams(previous=>{
  const next=new URLSearchParams(previous);next.set('view','extras');next.set('pack',key);next.delete('extra');return next;
 },{replace:true});
 const pickExtra=slug=>setParams(previous=>{
  const next=new URLSearchParams(previous);next.set('view','extras');next.delete('pack');
  if(slug)next.set('extra',slug);else next.delete('extra');return next;
 },{replace:true});
 const hrefFor=e=>`/editions?view=extras&extra=${encodeURIComponent(e.slug)}`;
 const practical=<>
  {SIGNAL&&<h2 className="sg-edition-subtitle">Compare the editions</h2>}
  <div className="edition-choices">{[['Standard','$79.99'],['Ultimate','$99.99']].map(([name,price])=><button type="button" key={name} className={`edition-choice ${edition===name?'selected':''}`} data-testid={`edition-${name.toLowerCase()}`} aria-pressed={edition===name} onClick={()=>setEdition(name)}><span>PLAYSTATION US STORE</span><strong>{name} Edition</strong><b>{price}<small> USD</small></b><p>Observed December 3, 2026</p></button>)}</div>
  <ContentNotice text="Prices are a dated observation of the US PlayStation page, not live quotes or prices for other countries. Taxes, availability and bundles may differ."/>
  {editionChecks.map(([title,text],i)=><details className="editorial-accordion" key={title}><summary data-testid={`edition-accordion-${i}`}>{title}<ChevronDown size={20} aria-hidden="true"/></summary><div><p>{text}</p></div></details>)}
  <div className="edition-bottom"><p data-testid="edition-selection">Selected: {edition} Edition · Review the official listing before buying</p><Ext href={PS} id="edition-official-store">View official edition information</Ext></div>
 </>;
 return <section className={`editions-panel ${SIGNAL?'sg-editions-reader':''}`} data-testid="editions-page">
  {SIGNAL?<EditionTabs.Root value={panel} onValueChange={setPanel} activationMode="manual">
   <EditionTabs.List className="sg-edition-tabs" aria-label="Edition information">
    <EditionTabs.Trigger value="editions">Editions</EditionTabs.Trigger><EditionTabs.Trigger value="extras">Extras</EditionTabs.Trigger>
   </EditionTabs.List>
   <EditionTabs.Content value="editions">
    <div className="sg-edition-feature-grid">{editionBundles.map(({key,title,label,art,fallback,copy})=>
     <button type="button" key={key} className="sg-feature-panel sg-edition-feature" data-edition-art={key} onClick={()=>showExtra(key)}>
      <SignalSourceImage subject={art} fallback={fallback} decorative sizes="(max-width: 700px) 92vw, 48vw" loading={key==='vintage'?'eager':'lazy'}/>
      <span><small>{label}</small><strong>{title}</strong><span>{copy}</span><b>Browse the extras <ArrowUpRight size={17} aria-hidden="true"/></b></span>
     </button>)}</div>
    {practical}
   </EditionTabs.Content>
   <EditionTabs.Content value="extras">
    <EditionExtras entries={entries} bundles={editionBundles} bonus={bonus} group={group} open={panel==='extras'} onPick={pickExtra} hrefFor={hrefFor}/>
   </EditionTabs.Content>
  </EditionTabs.Root>:<>{practical}<EditionBonusGuides entries={entries}/></>}
 </section>;
}

export { MediaPage } from './MediaCollection';

export function CastPage({ entries }) {
 const { spoilers }=useStore();
 const [q,setQ]=useRouteViewState('cast:q','');
 const actors=new Map();
 for(const e of entries){
  if(e.category!=='personagens'||e.spoiler&&!spoilers)continue;
  const name=e.facts?.find(([key])=>String(key).toLowerCase()==='voice actor')?.[1];
  if(typeof name!=='string'||!name.trim()||/unknown|not documented|uncredited/i.test(name))continue;
  if(!actors.has(name))actors.set(name,[]);
  if(!actors.get(name).some(x=>x.slug===e.slug))actors.get(name).push(e);
 }
 const rows=[...actors].filter(([name,roles])=>[name,...roles.map(e=>e.title)].join(' ').toLowerCase().includes(q.toLowerCase())).sort(([a],[b])=>a.localeCompare(b));
 return <section className="sss-cast" data-testid="cast-directory"><label className="field">Find a performer<input value={q} onChange={e=>setQ(e.target.value)} placeholder="Actor or character"/></label><p className="muted">{rows.length} credited performers</p>
  {rows.map(([name,roles])=><article className="saved-record" key={name}><h2>{name}</h2>{roles.map(e=><Link className="text-link-row" key={e.slug} to={entryPath(e)}><SafeTitle e={e}/><ArrowUpRight size={16}/></Link>)}</article>)}
  {!rows.length&&<p className="empty-directory">No documented performer matches this search.</p>}<ContentNotice text="Only credited performances recorded in the source-linked catalogue are shown."/></section>;
}
