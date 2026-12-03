import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Dialog, DialogPortal, DialogTitle } from "./ui/dialog";
import { X, Search, Heart, ChevronRight, ArrowLeft, Globe, UserRound, Eye, EyeOff, Map, CheckCircle2, Shirt, CarFront, BookOpen } from "lucide-react";
import { useStore, computeProgress } from "../lib/store";
import { useApi } from "../lib/api";
import { buildMenuCounts } from "../lib/menuCounts.mjs";
import cheats from "../data/cheats.json";
import "./fullscreenMenu.css";
import { hudTone } from '../lib/hudPalette.mjs';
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

const QUICK_NAV = [{to:'/explore',label:'Explore'},{to:'/garage',label:'Garage'},{to:'/story',label:'Story'},{to:'/style',label:'Style'}];

const weaponDetailPath=path=>{const p=canonicalPath(path.replace(/\/$/,'')||'/');return /^\/weapons\/[^/]+$/.test(p)&&!PAGE_BY_PATH[p];};

export function Header({ onSearch }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const { favorites, spoilers, update } = useStore();
  const loc = useLocation();
  const weaponDetail=weaponDetailPath(loc.pathname);
  useEffect(() => setOpen(false), [loc.pathname]);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <>
      <header className={`site-header ${scrolled ? "is-scrolled" : ""} ${weaponDetail?"weapon-detail-header":""}`} data-testid="site-header">
        <div className="header-inner">
          <Link to="/" aria-label="Home" data-testid="logo-link"><span className="brand-lockup"><span className="brand-monogram" aria-hidden="true">VI</span></span></Link>
          {weaponDetail&&<Link className="wd-header-context" to="/garage">Garage</Link>}
          <nav className="desktop-nav" aria-label="Main navigation">
            {QUICK_NAV.map((n) => <NavLink key={n.to} data-hud-tone={hudTone(n.to)} to={n.to} className={({ isActive }) => isActive ? "active" : ""} data-testid={`nav-${n.to.slice(1)}`}>{n.label}</NavLink>)}
          </nav>
          <div className="header-actions">
            {weaponDetail&&<button className="header-icon wd-header-spoilers" aria-label="Toggle spoilers" aria-pressed={spoilers} onClick={()=>update("spoilers",!spoilers)}>{spoilers?<Eye size={21}/>:<EyeOff size={21}/>}<small>{spoilers?"On":"Off"}</small></button>}
            <button onClick={onSearch} className="header-icon" aria-label="Search" data-testid="search-open-btn"><Search size={20} /></button>
            <Link to="/favorites" className="header-icon header-favorites" aria-label={`Favorites: ${favorites.length}`} data-testid="header-favorites-link">
              <Heart size={20} />{favorites.length > 0 && <span className="favorite-count" data-testid="header-favorites-count">{favorites.length}</span>}
            </Link>
            {weaponDetail&&<Link to="/workspace" className="header-icon wd-header-profile" aria-label="Your profile"><UserRound size={21}/></Link>}
            <Link to="/progress" className="btn btn-pink header-progress" data-testid="header-progress-btn">Progress</Link>
            <button ref={trigger} className="header-icon menu-trigger" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} aria-controls="site-menu" data-testid="menu-open-btn"><span /><span /></button>
          </div>
        </div>
      </header>
      <FullMenu open={open} onClose={() => setOpen(false)} trigger={trigger} />
    </>
  );
}

const formatCount = new Intl.NumberFormat("en-US");
const hubPaths={Explore:'/explore',Story:'/story',Garage:'/garage',Style:'/style',Progress:'/progress',Guides:'/guides',News:'/news',Media:'/media',You:'/workspace'};
const menuLabel = n => n.to==='/map'?'Open the map':n.to==='/map/3d'?'3D map':n.label;

function FullMenu({ open, onClose, trigger }) {
  const { pathname } = useLocation();
  const st = useStore();
  const { motion: mo, setMotion, spoilers, update, platform } = st;
  const [sub, setSub] = useState(null);
  const scroll = useRef(null);
  const heading = useRef(null);
  const { data: entries, loading, error } = useApi(open?'/entries':null);
  const {pageCounts,groupCounts}=useMemo(()=>buildMenuCounts(SIDEBAR_NAV,entries,st,cheats),[entries,st]);
  const progress=Array.isArray(entries)?computeProgress(entries,st).overall:null;
  const current=pathname.replace(/\/$/,'')||'/';
  const hub=sub&&hubPaths[sub.label];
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
        <DialogPrimitive.Content id="site-menu" className="full-menu hub-fullscreen-menu" aria-describedby={undefined} onCloseAutoFocus={e=>{e.preventDefault();trigger.current?.focus();}} data-testid="full-menu">
          <DialogTitle className="sr-only">Leonida Companion navigation</DialogTitle>
          <div className="menu-shell">
            <div className="menu-top">
              <div className="menu-identity">
                {sub?<><button ref={heading} onClick={()=>setSub(null)} className="menu-back" data-testid="menu-back-btn"><ArrowLeft size={20}/>Back</button><span className="menu-divider"/><span className="menu-context" data-hud-tone={hudTone("/"+sub.label.toLowerCase(),sub.label)}>{sub.label}</span></>:<><Link to="/" onClick={onClose} className="menu-brand" aria-label="Leonida home"><span className="brand-monogram" aria-hidden="true">VI</span></Link><span className="menu-divider"/><span className="menu-context">Leonida Companion</span></>}
              </div>
              <button onClick={onClose} className="menu-close" aria-label="Close menu" data-testid="menu-close-btn"><X size={25} strokeWidth={2}/></button>
            </div>
            <div className="menu-scroll" ref={scroll}>
              <nav aria-label={sub?sub.label+' sections':'All sections'}>
                <ul className="menu-links" key={sub?.label||'root'}>
                  {hub&&<li><Link data-hud-tone={hudTone(hub,sub.label)} to={hub} onClick={onClose} className="menu-link menu-overview" data-testid={'menu-link-'+hub.slice(1)}>{labelCount({to:hub,label:sub.label==='Explore'?'Explore all':sub.label+' overview'},pageCounts.get(hub))}</Link></li>}
                  {items.map((n,i)=>{
                    const active=isActive(n);
                    const count=n.children?groupCounts.get(n.label):pageCounts.get(n.to);
                    return <motion.li key={n.to||n.label} initial={mo==='off'?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:mo==='off'?0:0.18,delay:mo==='off'?0:Math.min(i,8)*0.018}}>
                      {n.children?<button data-hud-tone={hudTone(n.to||"/"+n.label.toLowerCase(),n.label)} onClick={()=>setSub(n)} className={'menu-link '+(active?'active':'')} data-testid={'menu-group-'+n.label.toLowerCase()}>{labelCount(n,count)}<ChevronRight className="menu-chevron" size={23}/></button>:<Link data-hud-tone={hudTone(n.to,PAGE_BY_PATH[n.to]?.group)} to={n.to} onClick={onClose} className={'menu-link '+(active?'active':'')} aria-current={current===n.to?'page':undefined} data-testid={'menu-link-'+(n.to==='/'?'home':n.to.slice(1))}>{labelCount(n,count)}</Link>}
                    </motion.li>;
                  })}
                </ul>
              </nav>
              <div className="menu-count-note" role="status">{error?'Catalogue counts unavailable':loading?'Loading catalogue counts…':'Counts reflect records available in this companion.'}</div>
            </div>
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
  { to: '/', label: 'Home' }, { to: '/map', label: 'Map' }, { to: '/checklist', label: 'Checklist' },
  { to: '/notes', label: 'Notes' }, { to: '/favorites', label: 'Saved' },
];

const WEAPON_TABS=[{to:'/map',label:'Map',icon:Map},{to:'/progress',label:'Progress',icon:CheckCircle2},{to:'/style',label:'Style',icon:Shirt},{to:'/garage',label:'Garage',icon:CarFront},{to:'/guides',label:'Guides',icon:BookOpen}];
export const MobileTabBar = () => {
 const {pathname}=useLocation();
 if(weaponDetailPath(pathname))return <nav className="mobile-dock wd-dock" aria-label="Shortcuts" data-testid="mobile-tab-bar"><div>{WEAPON_TABS.map(({to,label,icon:Icon})=><Link key={to} data-hud-tone={hudTone(to)} to={to} className={label==='Garage'?'active':''} data-testid={'tab-'+label.toLowerCase()}><Icon size={20}/><span>{label}</span></Link>)}</div></nav>;
 return <nav className="mobile-dock" aria-label="Shortcuts" data-testid="mobile-tab-bar">
    <div>{TABS.map(({to,label})=><NavLink key={to} data-hud-tone={hudTone(to)} to={to} end={to==='/'} className={({isActive})=>isActive?'active':''} data-testid={'tab-'+label.toLowerCase()}>{label}</NavLink>)}</div>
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
