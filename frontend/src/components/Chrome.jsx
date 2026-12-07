import { HubGlass } from "@/components/HubGlass";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { still, stillProps } from "../lib/images";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Dialog, DialogPortal, DialogTitle } from "./ui/dialog";
import { X, Search, ChevronRight, ArrowLeft, Globe, UserRound, Eye, EyeOff, Map as MapIcon, CheckCircle2, Crosshair, CarFront, Flag } from "lucide-react";
import { useStore, computeProgress } from "../lib/store";
import { useApi } from "../lib/api";
import { buildMenuCounts } from "../lib/menuCounts.mjs";
import cheats from "../data/cheats.json";
import "./fullscreenMenu.css";
import { navigationContext, playerDockTab } from "../lib/navigationContext.mjs";
import { PAGES, SIDEBAR_NAV, pathId, PAGE_BY_PATH, canonicalPath } from '../lib/site';

export const Logo = () => (
  <span className="hub-editorial-name">Leonida <span>Independent fan guide</span></span>
);

const Palm = ({ className }) => (
  <svg className={className} viewBox="0 0 200 120" aria-hidden="true" fill="currentColor">
    <path d="M100 120 C98 90 96 70 92 55 C80 50 60 52 40 62 C55 45 75 40 90 44 C80 30 60 22 35 24 C60 12 85 18 98 35 C100 20 110 8 130 2 C118 15 112 28 108 40 C125 30 150 30 172 42 C150 42 128 46 112 52 C130 58 148 72 158 92 C140 76 122 64 106 58 C108 75 108 95 110 120 Z" />
  </svg>
);

export const PromoBanner = () => (
  <Link to="/news" className="sunset relative block overflow-hidden h-14 sm:h-12" data-testid="promo-banner">
    <Palm className="absolute -left-6 -bottom-6 w-40 text-[#7d4a8f]/60" />
    <Palm className="absolute -right-8 -top-4 w-44 text-[#7d4a8f]/55 scale-x-[-1]" />
    <svg className="absolute right-[24%] top-2 w-8 text-[#5b3767]/70" viewBox="0 0 40 16" fill="currentColor" aria-hidden="true"><path d="M0 10 C10 4 16 6 20 9 C25 4 32 2 40 3 C33 6 27 9 22 12 C17 10 9 9 0 10Z" /></svg>
    <span className="relative h-full flex flex-col sm:flex-row items-center justify-center sm:gap-3 text-[#5b3767] text-[11px] sm:text-xs eyebrow font-extrabold">
      <span>Grand Theft Auto VI</span><span className="hidden sm:inline">·</span><span>Explore Leonida</span>
    </span>
  </Link>
);

// One shared header for every route, including individual dossiers.
export function Header({ onSearch, compact=false, menuOpen:open, setMenuOpen:setOpen }) {
  const trigger = useRef(null);
  const bubble = useRef(null);
  const { spoilers, update } = useStore();
  const loc = useLocation();
  const context = navigationContext(canonicalPath(loc.pathname.replace(/\/$/,'')||'/'), PAGES);
  useEffect(() => setOpen(false), [loc.pathname,setOpen]);
  const restoreFocus=()=>{if(!document.querySelector('.hub-fullscreen-search[data-state="open"]'))(compact?bubble.current:trigger.current)?.focus({preventScroll:true});};
  useEffect(()=>{
   if(!open&&compact&&trigger.current?.closest("header")?.contains(document.activeElement))bubble.current?.focus({preventScroll:true});
   if(!open&&!compact&&document.activeElement===bubble.current)trigger.current?.focus({preventScroll:true});
  },[compact,open]);
  return (
    <>
      <header className="site-header unified-header" data-testid="site-header" data-glass-host="" data-hub-liquid="chrome">
        <HubGlass kind="chrome" />
        <div className="header-inner">
          <div className="unified-identity">
            <Link to="/" aria-label="Leonida Companion home" data-testid="logo-link"><span className="brand-lockup"><span className="brand-monogram" aria-hidden="true">VI</span><span className="guide-wordmark">Leonida<small>Companion</small></span></span></Link>
            <Link className="unified-header-context" to={context.to} data-testid="header-context">{context.label}</Link>
          </div>
          <nav className="header-sections" aria-label="Main sections">
            {['Explore','Story','Garage','Media'].map(label => <Link key={label} to={hubPaths[label]} aria-current={context.label === label ? 'location' : undefined}>{label}</Link>)}
          </nav>
          <div className="header-actions">
            <button type="button" className="header-icon unified-spoilers" data-testid="header-spoilers" aria-label="Toggle spoilers" aria-pressed={spoilers} onClick={()=>update("spoilers",!spoilers)}>{spoilers?<Eye size={21}/>:<EyeOff size={21}/>}<small>{spoilers?"On":"Off"}</small></button>
            <button type="button" onClick={onSearch} className="header-icon header-search" aria-keyshortcuts="Control+K Meta+K" aria-label="Search" data-testid="search-open-btn"><Search size={20} /><span>Search</span></button>
            <Link to="/workspace" className="header-icon" aria-label="Your profile" data-testid="header-profile"><UserRound size={22}/></Link>
            <button type="button" ref={trigger} className="header-icon menu-trigger" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} aria-controls="site-menu" data-testid="menu-open-btn"><span /><span /></button>
          </div>
        </div>
      </header>
      <button ref={bubble} type="button" data-glass-host="" data-hub-liquid="chrome" className="hub-menu-bubble" aria-label="Open navigation menu" aria-expanded={open} aria-controls="site-menu" data-testid="menu-bubble" onClick={()=>setOpen(true)}><HubGlass kind="chrome" /><span className="hub-bubble-lines" aria-hidden="true"><i/><i/></span></button>
      <FullMenu open={open} onClose={() => setOpen(false)} restoreFocus={restoreFocus} onSearch={onSearch} />
    </>
  );
}

const formatCount = new Intl.NumberFormat("en-US");
const hubPaths={Explore:'/explore',Story:'/story',Garage:'/garage',Style:'/style',Progress:'/progress',Guides:'/guides',News:'/news',Media:'/media',You:'/workspace'};
const menuLabel = n => n.to==='/map'?'Open the map':n.to==='/map/3d'?'3D map':n.label;

function FullMenu({ open, onClose, restoreFocus, onSearch }) {
  const { pathname } = useLocation();
  const st = useStore();
  const { motion: mo, setMotion, spoilers, update, platform } = st;
  const [sub, setSub] = useState(null);
  const scroll = useRef(null);
  const heading = useRef(null);
  const { data: entries, loading, error } = useApi(open?'/entries':null);
  const {pageCounts,groupCounts}=useMemo(()=>open ? buildMenuCounts(SIDEBAR_NAV,entries,st,cheats) : {pageCounts:new Map(),groupCounts:new Map()},[open,entries,st]);
  const progress=open&&Array.isArray(entries)?computeProgress(entries,st).overall:null;
  const current=pathname.replace(/\/$/,'')||'/';
  const hub=sub&&hubPaths[sub.label];
  const artwork=PAGE_BY_PATH[hub]?.image || 'duo';
  const items=sub?sub.children.filter(n=>n.to!==hub):SIDEBAR_NAV;
  useEffect(() => { if (!open) setSub(null); }, [open]);
  useEffect(() => {
    if(!open)return;
    scroll.current?.scrollTo({top:0,behavior:'instant'});
    if(sub)heading.current?.focus({preventScroll:true});
  }, [sub,open]);
  const isActive=n=>n.to?current===n.to||n.to!=='/'&&current.startsWith(n.to+'/'):n.children?.some(isActive);
  const switchMotion=()=>setMotion(mo==='on'?'off':'on');
  const labelCount=(n,count)=><span className="menu-link-copy"><span className="menu-label">{menuLabel(n)}</span>{Number.isInteger(count)&&<span className="menu-record-count" aria-label={formatCount.format(count)+' records'} data-testid={'menu-count-'+(n.to?pathId(n.to):n.label.toLowerCase())}>{formatCount.format(count)}</span>}</span>;
  return (
    <Dialog open={open} onOpenChange={value=>{if(!value)onClose();}}>
      <DialogPortal>
        <DialogPrimitive.Overlay className="menu-backdrop" data-testid="menu-backdrop" />
        <DialogPrimitive.Content id="site-menu" className="full-menu hub-fullscreen-menu" data-rb-motion={mo} aria-describedby={undefined} onCloseAutoFocus={e=>{e.preventDefault();restoreFocus();}} data-testid="full-menu">
          <DialogTitle className="sr-only">Leonida Companion navigation</DialogTitle>
          <div className="menu-shell">
            <div className="menu-top">
              <div className="menu-identity">
                {sub?<><button ref={heading} onClick={()=>setSub(null)} className="menu-back" data-testid="menu-back-btn"><ArrowLeft size={20}/>Back</button><span className="menu-divider"/><span className="menu-context">{sub.label}</span></>:<><Link to="/" onClick={onClose} className="menu-brand" aria-label="Leonida home"><span className="brand-monogram" aria-hidden="true">VI</span></Link><span className="menu-divider"/><span className="menu-context">Leonida Companion</span></>}
              </div>
              <div className="menu-top-actions"><button type="button" className="menu-close menu-search-shortcut" aria-label="Search" data-testid="menu-search-shortcut" onClick={onSearch}><Search size={22}/></button><button onClick={onClose} className="menu-close" aria-label="Close menu" data-testid="menu-close-btn"><X size={25} strokeWidth={2}/></button></div>
            </div>
            <div className="menu-directory"><div className="menu-scroll" ref={scroll}>
              <nav aria-label={sub?sub.label+' sections':'All sections'}>
                <ul className="menu-links rb-staggered-menu" key={sub?.label||'root'}>
                  {hub&&<li><Link to={hub} onClick={onClose} className="menu-link menu-overview" data-testid={'menu-link-'+hub.slice(1)}>{labelCount({to:hub,label:sub.label==='Explore'?'Explore all':sub.label+' overview'},pageCounts.get(hub))}</Link></li>}
                  {items.map((n,index)=>{
                    const active=isActive(n);
                    const count=n.children?groupCounts.get(n.label):pageCounts.get(n.to);
                    return <li key={n.to||n.label} style={{"--rb-order":Math.min(index+1,7)}}>
                      {n.children?<button onClick={()=>setSub(n)} className={'menu-link '+(active?'active':'')} data-testid={'menu-group-'+n.label.toLowerCase()}>{labelCount(n,count)}<ChevronRight className="menu-chevron" size={23}/></button>:<Link to={n.to} onClick={onClose} className={'menu-link '+(active?'active':'')} aria-current={current===n.to?'page':undefined} data-testid={'menu-link-'+(n.to==='/'?'home':n.to.slice(1))}>{labelCount(n,count)}</Link>}
                    </li>;
                  })}
                </ul>
              </nav>
              <div className="menu-count-note" role="status">{error?'Catalogue counts unavailable':loading?'Loading catalogue counts…':'Counts reflect records available in this companion.'}</div>
            </div>
            <figure className="menu-art">
              <picture><source media="(min-width: 900px) and (min-height: 580px)" srcSet={stillProps(artwork).srcSet} sizes="33vw"/><img alt="" src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="/></picture>
              <figcaption>{still(artwork).title}<span>© Rockstar Games</span></figcaption>
            </figure></div>
            <div className="menu-bottom">
              <Link to="/progress" onClick={onClose} className="menu-profile" data-testid="menu-profile">
                <span className="menu-avatar"><UserRound size={23}/></span>
                <span className="menu-profile-copy"><strong>You</strong><small>Local save · {platform==='xbox'?'Xbox':platform==='pc'?'PC':'PS5'}</small></span>
                <strong className="menu-percent" aria-label="Personal companion progress">{progress===null?'—':progress+'%'}</strong>
              </Link>
              <div className="menu-settings">
                <span className="menu-language" data-testid="menu-language"><Globe size={17}/>English</span>
                <div className="menu-platforms" role="group" aria-label="Preferred platform">
                  {[['ps5','PS5'],['xbox','Xbox'],['pc','PC']].map(([value,label])=><button key={value} type="button" className="menu-platform" aria-pressed={(platform||'ps5')===value} onClick={()=>update('platform',value)}>{label}</button>)}
                </div>
                <button onClick={()=>update('spoilers',!spoilers)} role="switch" aria-checked={spoilers} aria-pressed={spoilers} className="menu-switch menu-spoilers" data-testid="spoiler-toggle"><span className="menu-switch-track" aria-hidden="true"/><span>Spoilers</span></button>
                <button onClick={switchMotion} role="switch" aria-checked={mo==='on'} aria-pressed={mo==='off'} className="menu-switch menu-motion" data-testid="motion-toggle"><span className="menu-switch-track" aria-hidden="true"/><span>Motion</span></button>
              </div>
              <p className="menu-disclaimer" data-testid="menu-disclaimer">Independent fan guide · Not affiliated with Rockstar Games or Take-Two Interactive.</p>
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}

const TABS = [
 {to:'/map',label:'Map',icon:MapIcon},
 {to:'/vehicles',label:'Vehicles',icon:CarFront},
 {to:'/weapons',label:'Weapons',icon:Crosshair},
 {to:'/missions',label:'Missions',icon:Flag},
 {to:'/progress',label:'Progress',icon:CheckCircle2}
];
export const MobileTabBar = () => {
 const {motion: preference}=useStore();
 const reduced=useReducedMotion();
 const animated=preference!=='off'&&!reduced;
 const {pathname}=useLocation();
 const path=canonicalPath(pathname.replace(/\/$/,'')||'/');
 const selected=playerDockTab(path,PAGES);
 return <nav className="mobile-dock unified-dock" aria-label="Player shortcuts" data-testid="mobile-tab-bar">
  <div data-glass-host="" data-hub-liquid="chrome"><HubGlass kind="chrome" />{TABS.map(({to,label,icon:Icon})=>{
   const active=selected===to;
   return <Link key={to} to={to} className={active?'active':''} aria-current={path===to?'page':active?'location':undefined} data-testid={'tab-'+label.toLowerCase()}>{active&&animated&&<motion.span aria-hidden="true" className="hub-dock-indicator" layoutId="hub-dock-indicator" initial={false} transition={{type:'spring',stiffness:460,damping:39,mass:.7}}/>}<Icon size={24} strokeWidth={2.25} aria-hidden="true"/><span className="dock-label">{label}</span></Link>;
  })}</div>
 </nav>;
};

export const Footer = () => (
  <footer className="relative mt-8 border-t border-white/5 bg-[#121124] pb-24 lg:pb-6" data-testid="site-footer">
    <div className="max-w-[1400px] mx-auto px-5 sm:px-6 lg:px-10 pt-6 grid gap-5 md:grid-cols-[1.2fr_2fr]">
      <div>
        <Logo />
        <p className="mt-3 text-sm text-white/60 max-w-sm leading-relaxed">Your independent field guide to Grand Theft Auto VI. Official GTA VI screenshots, clear sources and a place for your own discoveries.</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
        {PAGES.filter(p => ['/explore','/garage','/story','/style','/progress','/guides','/news','/sitemap','/about','/contact','/editorial-policy','/methodology','/corrections','/credits','/press','/privacy','/terms','/developers/api'].includes(p.path)).map((p) => (
          <Link key={p.path} to={p.path} className="text-white/70 hover:text-[var(--pink)] transition-colors capitalize" data-testid={`footer-link-${pathId(p.path)}`}>{p.path.slice(1).replace(/-/g,' ')}</Link>
        ))}
      </div>
    </div>
    <div className="max-w-[1400px] mx-auto px-5 sm:px-6 lg:px-10 mt-6 pt-3 border-t border-white/5 text-xs text-white/40 leading-relaxed" data-testid="disclaimer">
      <a className="official-still-credit" href="https://www.rockstargames.com/VI/media/screenshots" target="_blank" rel="noreferrer">Editorial GTA VI screenshots © Rockstar Games.</a>{' '}
      Leonida Companion is an independent fan project. Not affiliated with, sponsored by or approved by Rockstar Games or Take-Two Interactive. Grand Theft Auto and related marks belong to their respective owners. Community reports are attributed and are not official confirmation.
    </div>
  </footer>
);
