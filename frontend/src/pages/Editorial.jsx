import { useRouteViewState } from '../hooks/useFrontendPolicy';
import { catalogueUrl } from "../lib/api";
import { useRef, useState } from 'react';
import './mediaGallery.css';
import { useStore } from '../lib/store';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Download, ExternalLink, Check } from 'lucide-react';
import { still, stillProps } from '../lib/images';
import { FEATURED_STILLS, OFFICIAL_STILLS, ROCKSTAR_ARTWORK, ROCKSTAR_SCREENSHOTS, ROCKSTAR_VIDEOS } from '../data/officialStills.mjs';
import { entryPath } from '../lib/api';
import { Counter } from '../components/kit';
import { SafeTitle, ContentNotice } from '../components/Directory';
import { downloadText } from './Workspace';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '../components/ui/dialog';
const RS='https://www.rockstargames.com/VI';
const PS='https://www.playstation.com/en-us/games/grand-theft-auto-vi/';
const STATUS='https://support.rockstargames.com/servicestatus';
const Ext=({href,children,id})=><a href={href} target="_blank" rel="noopener noreferrer" className="external-link" data-testid={id}>{children}<ExternalLink size={14}/></a>;

export function ChaptersPage({ entries }) {
 return <div className="chapter-directory" data-testid="chapters-page"><aside><span className="eyebrow">THE STORY JOURNAL</span><strong>05</strong><p>Chapters in the source walkthrough. Your counters are saved on this device.</p><ContentNotice text="Chapter names and counts are attributed to GTA Town's walkthrough, reviewed December 3, 2026."/></aside><div className="chapter-records glass-chapter-timeline"><Link className="btn btn-ghost" to="/missions/all">Browse all missions and story tasks <ArrowUpRight size={16}/></Link>{entries.filter(e=>e.category==='missoes').sort((a,b)=>a.chapter-b.chapter).map(e=><article key={e.slug} className="chapter-record" data-testid={`chapter-${e.chapter}`}><div><span className="chapter-number glass-chapter-step">0{e.chapter}</span><Link to={`/missions/chapter-${e.chapter}`} data-testid={`chapter-open-${e.chapter}`}><SafeTitle e={e}/><ArrowUpRight size={20}/></Link><p>{e.total} source-listed missions</p></div><Counter slug={e.slug} total={e.total}/></article>)}</div></div>;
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
export function EditionsPage({ entries=[] }) {
 const [edition,setEdition]=useState('Standard');
 return <section className="editions-panel" data-testid="editions-page"><div className="edition-choices">{[['Standard','$79.99'],['Ultimate','$99.99']].map(([name,price])=><button key={name} className={`edition-choice ${edition===name?'selected':''}`} data-testid={`edition-${name.toLowerCase()}`} aria-pressed={edition===name} onClick={()=>setEdition(name)}><span>PLAYSTATION US STORE</span><strong>{name} Edition</strong><b>{price}<small> USD</small></b><p>Observed December 3, 2026</p></button>)}</div><ContentNotice text="Prices are a dated observation of the US PlayStation page, not live quotes or prices for other countries. Taxes, availability and bundles may differ."/>{[['Game & platform','The official page describes GTA VI on PS5, single-player offline play, Remote Play support and DualSense features.'],['Edition contents','Rockstar distinguishes the Ultimate Edition Upgrade from the launch pre-order pack. See the sourced bonus guides below; the dated PlayStation prices above are not an entitlement check.'],['Your purchase checklist','Check your region, platform, edition contents, storage requirements, refund terms and parental controls on the official store. This companion does not process purchases.']].map(([title,text],i)=><details className="editorial-accordion" key={title}><summary data-testid={`edition-accordion-${i}`}>{title}<ChevronDown size={20}/></summary><div><p>{text}</p></div></details>)}<div className="edition-bonus-groups" data-testid="edition-bonus-guides">{[['vintage','Vintage Vice City Pack'],['ultimate','Ultimate Edition Upgrade']].map(([key,title])=>{
  const guides=entries.filter(e=>e.edition_bonus===key&&e.published&&!e.retired);
  return guides.length>0&&<section className="dossier-factcard" key={key} aria-label={title}><h2>{title}</h2>
   {guides.map(e=><Link className="text-link-row" key={e.slug} to={entryPath(e)}>{e.title}<ArrowUpRight size={16} aria-hidden="true"/></Link>)}
  </section>;
 })}</div><div className="edition-bottom"><p data-testid="edition-selection">Selected: {edition} Edition · Review the official listing before buying</p><Ext href={PS} id="edition-official-store">View official edition information</Ext></div></section>;
}


const OFFICIAL_VIDEOS=[
 {id:'rz1B4B2yBZY',title:'Launch Trailer',art:'duo',duration:'Official trailer',url:'https://www.rockstargames.com/VI/launch-trailer'},
 {id:'tJbzMqJGH4k',title:'An Extended Look',art:'vice-city',duration:'26:48'},
 {id:'VQRLujxTm3c',title:'Trailer 2',art:'guide',duration:'2:47'},
 {id:'QdBZY2fkU-0',title:'Trailer 1',art:'hero',duration:'1:31'},
];
function OfficialVideos() {
 const [selected,setSelected]=useState(null);
 return <>
  <div className="still-gallery-sources"><p>Videos from Rockstar Games. Covers are official GTA VI artwork. The player loads only when you choose a video.</p>
   <Ext href={ROCKSTAR_VIDEOS} id="media-official-rockstar">Rockstar’s official media</Ext><Ext href={PS} id="media-official-playstation">PlayStation media</Ext>
  </div>
  <div className="media-gallery" data-testid="official-video-grid">{OFFICIAL_VIDEOS.map(video=><button type="button" key={video.id} aria-label={'Play '+video.title} onClick={()=>setSelected(video)}>
   <img {...stillProps(video.art,"(max-width: 700px) 48vw, 29vw")} alt="" loading="lazy"/><span>{video.title} · {video.duration}<ArrowUpRight size={17} aria-hidden="true"/></span>
  </button>)}</div>
  <Dialog open={selected!==null} onOpenChange={open=>!open&&setSelected(null)}>
   <DialogContent className="companion-dialog media-lightbox glass-lightbox" data-testid="official-video-player">
    {selected&&<><DialogTitle>{selected.title}</DialogTitle><DialogDescription>Official Rockstar Games video, delivered by YouTube.</DialogDescription>
     <iframe className="media-video-frame" title={selected.title} src={'https://www.youtube-nocookie.com/embed/'+selected.id} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>
     <Ext href={selected.url||'https://www.youtube.com/watch?v='+selected.id} id="official-video-fallback">Watch at the official source</Ext></>}
   </DialogContent>
  </Dialog>
 </>;
}

export function MediaPage({ page }) {
 const tab=page.mediaTab||'artwork';
 const keys=tab==='artwork'?FEATURED_STILLS:Object.keys(OFFICIAL_STILLS);
 const [active,setActive]=useState(null);
 const activeKey=active===null?null:keys[active];
 const opener=useRef(null);
 const move=(step)=>setActive(i=>i===null?null:(i+step+keys.length)%keys.length);
 const onGalleryKeyDown=(event)=>{
  if(event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
  if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
  event.preventDefault();
  move(event.key==='ArrowRight'?1:-1);
 };
 return <section data-testid="media-page">
  {tab==='videos'?<OfficialVideos/>:<>
   <div className="still-gallery-sources"><p>Official Grand Theft Auto VI promotional screenshots. Images © Rockstar Games.</p>
    <Ext href={ROCKSTAR_SCREENSHOTS} id="media-official-rockstar">Rockstar screenshot gallery</Ext>
    <Ext href={ROCKSTAR_ARTWORK} id="media-official-artwork">Official artwork downloads</Ext>
    <Ext href={PS} id="media-official-playstation">PlayStation media</Ext>
   </div>
   <div className="media-gallery">{keys.map((key,i)=><button key={key} type="button" data-testid={`gallery-open-${key}`} onClick={event=>{opener.current=event.currentTarget;setActive(i);}}>
    <img {...stillProps(key,"(max-width: 700px) 48vw, 29vw")} alt={still(key).alt} loading="lazy"/>
    <span>{still(key).title}<ArrowUpRight size={17} aria-hidden="true"/></span>
   </button>)}</div>
  </>}
  <Dialog open={active!==null} onOpenChange={v=>!v&&setActive(null)}>
   <DialogContent className="companion-dialog media-lightbox glass-lightbox screenshot-lightbox" data-testid="media-lightbox"
    onKeyDown={onGalleryKeyDown}
    onOpenAutoFocus={event=>{
     const close=event.currentTarget?.querySelector('[data-testid="media-lightbox-close"]');
     if(close){event.preventDefault();close.focus({preventScroll:true});}
    }}
    onCloseAutoFocus={event=>{
     if(opener.current?.isConnected){event.preventDefault();opener.current.focus({preventScroll:true});}
    }}>
    {activeKey&&<>
     <header className="screenshot-lightbox-heading">
      <span className="eyebrow">Official screenshot</span>
      <DialogTitle>{still(activeKey).title}</DialogTitle>
      <DialogDescription className="sr-only">Official GTA VI screenshot © Rockstar Games.</DialogDescription>
     </header>
     <figure className="screenshot-lightbox-stage">
      <img {...stillProps(activeKey,"(max-width: 700px) 94vw, 820px")} alt={still(activeKey).alt}/>
     </figure>
     <div className="screenshot-lightbox-controls">
      <button data-testid="gallery-previous" type="button" className="btn btn-ghost" aria-keyshortcuts="ArrowLeft" onClick={()=>move(-1)}>
       <ChevronLeft size={18} aria-hidden="true"/> Previous
      </button>
      <span className="screenshot-lightbox-count" aria-hidden="true">{active+1} / {keys.length}</span>
      <span className="sr-only" role="status">{`Image ${active+1} of ${keys.length}: ${still(activeKey).title}`}</span>
      <button data-testid="gallery-next" type="button" className="btn btn-ghost" aria-keyshortcuts="ArrowRight" onClick={()=>move(1)}>
       Next <ChevronRight size={18} aria-hidden="true"/>
      </button>
     </div>
    </>}
   </DialogContent>
  </Dialog>
 </section>;
}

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
