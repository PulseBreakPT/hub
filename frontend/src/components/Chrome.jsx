import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Dialog, DialogPortal, DialogTitle } from "./ui/dialog";
import { X, Search, Heart, ChevronRight, ChevronDown, Globe } from "lucide-react";
import { useStore } from "../lib/store";
import { PAGES, GROUPS, pathId } from '../lib/site';

export const Logo = ({ small }) => (
  <span className="brand-lockup" aria-label="Leonida Companion, unofficial fan project">
    <span className="brand-monogram" aria-hidden="true">VI</span>
    {!small && <span className="brand-name">Leonida<span>Unofficial companion</span></span>}
  </span>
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

const NAV = [
  { to: '/', label: 'Home' },
  ...GROUPS.map(label => ({ label, children: PAGES.filter(p => p.group === label && p.path.split('/').length < 4).map(p => ({ to: p.path, label: p.path === '/explore' ? 'Explore hub' : p.path === '/garage' ? 'Garage hub' : p.path === '/story' ? 'Story hub' : p.path === '/style' ? 'Style hub' : p.path.split('/').pop().replace(/-/g, ' ') })) })),
  { to: '/sitemap', label: 'All pages' },
];
const QUICK_NAV = [{to:'/explore',label:'Explore'},{to:'/garage',label:'Garage'},{to:'/story',label:'Story'},{to:'/style',label:'Style'}];

export function Header({ onSearch }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);
  const { favorites } = useStore();
  const loc = useLocation();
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
      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`} data-testid="site-header">
        <div className="header-inner">
          <Link to="/" data-testid="logo-link"><Logo /></Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {QUICK_NAV.map((n) => <NavLink key={n.to} to={n.to} className={({ isActive }) => isActive ? "active" : ""} data-testid={`nav-${n.to.slice(1)}`}>{n.label}</NavLink>)}
          </nav>
          <div className="header-actions">
            <button onClick={onSearch} className="header-icon" aria-label="Search" data-testid="search-open-btn"><Search size={20} /></button>
            <Link to="/favorites" className="header-icon header-favorites" aria-label={`Favorites: ${favorites.length}`} data-testid="header-favorites-link">
              <Heart size={20} />{favorites.length > 0 && <span className="favorite-count" data-testid="header-favorites-count">{favorites.length}</span>}
            </Link>
            <Link to="/progress" className="btn btn-pink header-progress" data-testid="header-progress-btn">Progress</Link>
            <button ref={trigger} className="header-icon menu-trigger" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} aria-controls="site-menu" data-testid="menu-open-btn"><span /><span /></button>
          </div>
        </div>
      </header>
      <FullMenu open={open} onClose={() => setOpen(false)} trigger={trigger} />
    </>
  );
}

function FullMenu({ open, onClose, trigger }) {
  const { pathname } = useLocation();
  const { motion: mo, setMotion, spoilers, update } = useStore();
  const [sub, setSub] = useState(null);
  useEffect(() => { if (!open) setSub(null); }, [open]);
  const items = sub ? sub.children : NAV;
  return (
    <Dialog open={open} onOpenChange={(value) => { if (!value) onClose(); }}>
      <DialogPortal>
        <DialogPrimitive.Overlay className="menu-backdrop" data-testid="menu-backdrop" />
        <DialogPrimitive.Content id="site-menu" className="full-menu" aria-describedby={undefined} onCloseAutoFocus={(e) => { e.preventDefault(); trigger.current?.focus(); }} data-testid="full-menu">
          <DialogTitle className="sr-only">Leonida Companion navigation</DialogTitle>
          <div className="menu-settings">
            <span className="menu-language" data-testid="menu-language"><Globe size={17} />English</span>
            <button onClick={() => setMotion(mo === "on" ? "off" : "on")} aria-pressed={mo === "off"} className="menu-motion" data-testid="motion-toggle">{mo === "on" ? "Motion on" : "Motion off"}<ChevronDown size={17} /></button>
            <button onClick={onClose} className="menu-close" aria-label="Close menu" data-testid="menu-close-btn"><X size={27} strokeWidth={2.5} /></button>
          </div>
          <button onClick={() => update('spoilers', !spoilers)} aria-pressed={spoilers} className="menu-spoilers" data-testid="spoiler-toggle">Spoilers {spoilers ? 'on' : 'off'}</button>
          <div className="menu-identity">
            {sub ? <button onClick={() => setSub(null)} className="menu-back" data-testid="menu-back-btn"><ChevronRight className="rotate-180" size={18} />Back</button>
              : <><Logo small /><span className="menu-divider" /><span>Grand Theft Auto VI<small>Unofficial companion</small></span></>}
          </div>
          <nav aria-label="All sections">
            <ul className="menu-links" key={sub?.label || "root"}>
              {items.map((n, i) => {
                const active = n.to && (n.to === "/" ? pathname === "/" : pathname.startsWith(n.to));
                return (
                  <motion.li key={n.label} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: mo === "off" ? 0 : i * 0.025 }}>
                    {n.children ? <button onClick={() => setSub(n)} className="menu-link" data-testid={`menu-group-${n.label.toLowerCase()}`}>{n.label}<ChevronRight size={26} /></button>
                      : <Link to={n.to} onClick={onClose} className={`menu-link ${active ? "active" : ""}`} aria-current={active ? "page" : undefined} data-testid={`menu-link-${n.to === "/" ? "home" : n.to.slice(1)}`}>{n.label}</Link>}
                  </motion.li>
                );
              })}
            </ul>
          </nav>
          <p className="menu-disclaimer" data-testid="menu-disclaimer">Independent fan project. Not affiliated with Rockstar Games or Take-Two Interactive.</p>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}

const TABS = [
  { to: '/', label: 'Home' }, { to: '/map', label: 'Map' }, { to: '/checklist', label: 'Checklist' },
  { to: '/notes', label: 'Notes' }, { to: '/favorites', label: 'Saved' },
];

export const MobileTabBar = () => (
  <nav className="mobile-dock" aria-label="Shortcuts" data-testid="mobile-tab-bar">
    <div>
      {TABS.map(({ to, label }) => (
        <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => isActive ? "active" : ""} data-testid={`tab-${label.toLowerCase()}`}>{label}</NavLink>
      ))}
    </div>
  </nav>
);

export const Footer = () => (
  <footer className="relative mt-24 border-t border-white/5 bg-[#121124] pb-28 lg:pb-12" data-testid="site-footer">
    <div className="max-w-[1400px] mx-auto px-5 sm:px-6 lg:px-10 pt-14 grid gap-10 md:grid-cols-[1.2fr_2fr]">
      <div>
        <Logo />
        <p className="mt-5 text-sm text-white/60 max-w-sm leading-relaxed">Your independent field guide to Grand Theft Auto VI. Original artwork, clear sources and a place for your own discoveries.</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 text-sm">
        {PAGES.filter(p => ['/explore','/garage','/story','/style','/progress','/guides','/news','/sitemap','/about','/contact','/editorial-policy','/methodology','/corrections','/credits','/press','/privacy','/terms','/developers/api'].includes(p.path)).map((p) => (
          <Link key={p.path} to={p.path} className="text-white/70 hover:text-[var(--pink)] transition-colors capitalize" data-testid={`footer-link-${pathId(p.path)}`}>{p.path.slice(1).replace(/-/g,' ')}</Link>
        ))}
      </div>
    </div>
    <div className="max-w-[1400px] mx-auto px-5 sm:px-6 lg:px-10 mt-12 pt-6 border-t border-white/5 text-xs text-white/40 leading-relaxed" data-testid="disclaimer">
      Leonida Companion is an independent fan project. Not affiliated with, sponsored by or approved by Rockstar Games or Take-Two Interactive. Grand Theft Auto and related marks belong to their respective owners. Original companion illustrations. Community reports are attributed and are not official confirmation.
    </div>
  </footer>
);
