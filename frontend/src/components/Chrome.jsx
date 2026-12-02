import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Search, Heart, ChevronRight, ChevronDown, Globe, Home, Map, Trophy, Swords } from "lucide-react";
import { useStore } from "../lib/store";

export const Logo = ({ small }) => (
  <span className="inline-flex items-center gap-3" aria-label="Leonida Companion">
    <svg width={small ? 30 : 36} height={small ? 30 : 36} viewBox="0 0 40 40" aria-hidden="true">
      <defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f5e7a0" /><stop offset=".55" stopColor="#f4a3c4" /><stop offset="1" stopColor="#b98be0" /></linearGradient></defs>
      <circle cx="20" cy="20" r="18" fill="url(#lg)" />
      <rect x="2" y="24" width="36" height="2.4" fill="#1c1b33" /><rect x="2" y="29" width="36" height="2" fill="#1c1b33" /><rect x="2" y="33.5" width="36" height="1.6" fill="#1c1b33" />
      <path d="M21 25 C21 18 22 13 24 9" stroke="#1c1b33" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M24 9 C19 8 15 10 13 13 M24 9 C28 6 32 7 34 10 M24 9 C23 5 20 3 17 4 M24 9 C29 10 31 13 31 16" stroke="#1c1b33" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
    {!small && <span className="hidden sm:flex items-center gap-3"><span className="w-px h-5 bg-white/30" /><span className="font-semibold text-[15px] tracking-tight">Leonida Companion</span></span>}
  </span>
);

const Palm = ({ className }) => (
  <svg className={className} viewBox="0 0 200 120" aria-hidden="true" fill="currentColor">
    <path d="M100 120 C98 90 96 70 92 55 C80 50 60 52 40 62 C55 45 75 40 90 44 C80 30 60 22 35 24 C60 12 85 18 98 35 C100 20 110 8 130 2 C118 15 112 28 108 40 C125 30 150 30 172 42 C150 42 128 46 112 52 C130 58 148 72 158 92 C140 76 122 64 106 58 C108 75 108 95 110 120 Z" />
  </svg>
);

export const PromoBanner = () => (
  <Link to="/noticias/lancamento-gta-vi" className="sunset relative block overflow-hidden h-14 sm:h-12" data-testid="promo-banner">
    <Palm className="absolute -left-6 -bottom-6 w-40 text-[#7d4a8f]/60" />
    <Palm className="absolute -right-8 -top-4 w-44 text-[#7d4a8f]/55 scale-x-[-1]" />
    <svg className="absolute right-[24%] top-2 w-8 text-[#5b3767]/70" viewBox="0 0 40 16" fill="currentColor" aria-hidden="true"><path d="M0 10 C10 4 16 6 20 9 C25 4 32 2 40 3 C33 6 27 9 22 12 C17 10 9 9 0 10Z" /></svg>
    <span className="relative h-full flex flex-col sm:flex-row items-center justify-center sm:gap-3 text-[#5b3767] text-[11px] sm:text-xs eyebrow font-extrabold">
      <span>Grand Theft Auto VI</span><span className="hidden sm:inline">·</span><span>Já disponível</span>
    </span>
  </Link>
);

const NAV = [
  { to: "/", label: "Início" },
  { to: "/personagens", label: "Personagens" },
  { to: "/veiculos-armas", label: "Veículos e Armas" },
  { to: "/mapa", label: "Mapa" },
  { to: "/missoes", label: "Missões" },
  { label: "Leonida", children: [
    { to: "/propriedades", label: "Propriedades" }, { to: "/vestuario", label: "Vestuário" }, { to: "/gangues", label: "Gangues" },
    { to: "/fauna", label: "Fauna" }, { to: "/colecionaveis", label: "Colecionáveis" },
  ] },
  { label: "Conclusão", children: [{ to: "/trofeus", label: "Troféus" }, { to: "/progresso", label: "Progressão 100%" }, { to: "/favoritos", label: "Favoritos e checklists" }] },
  { to: "/guias", label: "Guias e Cheats" },
  { to: "/noticias", label: "Notícias" },
];

export function Header({ onSearch }) {
  const [open, setOpen] = useState(false);
  const { favorites } = useStore();
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  return (
    <>
      <header className="sticky top-0 z-50 bg-[#0d0c1a]/90 backdrop-blur-xl border-b border-white/5" data-testid="site-header">
        <div className="max-w-[1400px] mx-auto h-16 md:h-[72px] px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
          <button className="lg:hidden btn-circle !bg-transparent" onClick={() => setOpen(true)} aria-label="Abrir menu" data-testid="menu-open-btn"><Menu size={22} /></button>
          <Link to="/" className="lg:mr-4 absolute left-1/2 -translate-x-1/2 lg:static lg:translate-x-0" data-testid="logo-link"><Logo /></Link>
          <nav className="hidden lg:flex items-center gap-1 flex-1" aria-label="Principal">
            {NAV.slice(1, 5).map((n) => (
              <NavLink key={n.to} to={n.to} className={({ isActive }) => `px-3 py-2 rounded-full text-sm font-semibold transition-colors ${isActive ? "text-[var(--cream)]" : "text-white/80 hover:text-white"}`} data-testid={`nav-${n.to.slice(1)}`}>{n.label}</NavLink>
            ))}
            <button onClick={() => setOpen(true)} className="px-3 py-2 rounded-full text-sm font-semibold text-white/80 hover:text-white flex items-center gap-1" data-testid="nav-more">Mais <ChevronDown size={15} /></button>
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={onSearch} className="btn-circle !bg-transparent hover:!bg-white/10 lg:!w-auto lg:!px-4 lg:gap-2 lg:!bg-white/5" aria-label="Pesquisar" data-testid="search-open-btn">
              <Search size={18} /><span className="hidden lg:inline text-sm text-white/60">Pesquisar</span><kbd className="hidden lg:inline font-mono text-[10px] text-white/40 border border-white/15 rounded px-1">Ctrl K</kbd>
            </button>
            <Link to="/favoritos" className="hidden sm:inline-flex btn-circle !bg-transparent hover:!bg-white/10 relative" aria-label="Favoritos" data-testid="header-favorites-link">
              <Heart size={18} />{favorites.length > 0 && <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[var(--pink)] text-[#1c1b33] text-[10px] font-bold flex items-center justify-center">{favorites.length}</span>}
            </Link>
            <Link to="/progresso" className="btn btn-pink text-sm hidden sm:inline-flex" data-testid="header-progress-btn">Progresso</Link>
          </div>
        </div>
      </header>
      <FullMenu open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function FullMenu({ open, onClose }) {
  const { pathname } = useLocation();
  const { motion: mo, setMotion } = useStore();
  const [sub, setSub] = useState(null);
  useEffect(() => { if (!open) setSub(null); }, [open]);
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const items = sub ? sub.children : NAV;
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[60]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} data-testid="full-menu">
          <div className="absolute inset-0 bg-gradient-to-b from-[#2b1b3a]/80 to-[#4a2a55]/80 backdrop-blur-sm" onClick={onClose} />
          <motion.aside role="dialog" aria-modal="true" aria-label="Menu" className="absolute right-0 top-0 h-full w-[85%] sm:w-[520px] bg-gradient-to-b from-[#1c1b33] to-[#14132a] px-8 sm:px-12 pt-8 pb-10 overflow-y-auto"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 260, damping: 32 }}>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 sm:gap-6 text-white/90 font-semibold text-sm sm:text-base whitespace-nowrap">
                <span className="flex items-center gap-2"><Globe size={18} />PT</span>
                <button onClick={() => setMotion(mo === "on" ? "off" : "on")} className="flex items-center gap-1.5 hover:text-[var(--cream)] transition-colors" data-testid="motion-toggle">
                  Movimento {mo === "on" ? "" : "reduzido"}<span className={`ml-1 w-8 h-[18px] rounded-full p-0.5 flex transition-colors ${mo === "on" ? "bg-[var(--pink)] justify-end" : "bg-white/20 justify-start"}`}><span className="w-3.5 h-3.5 rounded-full bg-white" /></span>
                </button>
              </div>
              <button onClick={onClose} className="w-14 h-14 rounded-full bg-[#2e2c55] text-[#a5b4fc] flex items-center justify-center hover:bg-[#3a3768] transition-colors" aria-label="Fechar menu" data-testid="menu-close-btn"><X size={24} strokeWidth={3} /></button>
            </div>
            <div className="mt-8 flex items-center gap-3 text-white/90">
              {sub ? <button onClick={() => setSub(null)} className="font-semibold text-[var(--pink)] flex items-center gap-1" data-testid="menu-back-btn"><ChevronRight className="rotate-180" size={18} />Voltar</button>
                : <><Logo small /><span className="w-px h-5 bg-white/30" /><span className="font-semibold">Grand Theft Auto VI · Companion</span></>}
            </div>
            <ul className="mt-10 space-y-1" key={sub ? sub.label : "root"}>
              {items.map((n, i) => {
                const active = n.to && (n.to === "/" ? pathname === "/" : pathname.startsWith(n.to));
                return (
                  <motion.li key={n.label} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.04 }}>
                    {n.children ? (
                      <button onClick={() => setSub(n)} className="w-full flex items-center justify-between font-display font-bold uppercase text-[44px] sm:text-[52px] leading-[1.15] text-[var(--lav)] hover:text-white transition-colors" data-testid={`menu-group-${n.label.toLowerCase()}`}>
                        {n.label}<ChevronRight size={30} />
                      </button>
                    ) : (
                      <Link to={n.to} onClick={onClose} className={`block font-display font-bold uppercase text-[44px] sm:text-[52px] leading-[1.15] transition-colors ${active ? "text-[var(--cream)]" : "text-[var(--lav)] hover:text-white"}`} data-testid={`menu-link-${n.to === "/" ? "home" : n.to.slice(1)}`}>{n.label}</Link>
                    )}
                  </motion.li>
                );
              })}
            </ul>
            <p className="mt-14 text-xs text-white/40 leading-relaxed max-w-sm">Companion não oficial criado por fãs. Sem afiliação à Rockstar Games ou à Take-Two Interactive.</p>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const TABS = [
  { to: "/", label: "Início", icon: Home }, { to: "/mapa", label: "Mapa", icon: Map }, { to: "/missoes", label: "Missões", icon: Swords },
  { to: "/trofeus", label: "Troféus", icon: Trophy }, { to: "/favoritos", label: "Favoritos", icon: Heart },
];

export const MobileTabBar = () => (
  <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 px-3 pb-3 pt-6 bg-gradient-to-t from-[#14132a] via-[#14132a]/85 to-transparent pointer-events-none" aria-label="Atalhos" data-testid="mobile-tab-bar">
    <div className="pointer-events-auto mx-auto max-w-md flex items-center justify-between gap-1 rounded-full bg-[#24223f]/95 backdrop-blur-xl p-1.5 shadow-2xl border border-white/5">
      {TABS.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `flex-1 flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 py-2 rounded-full text-[11px] sm:text-sm font-semibold transition-colors ${isActive ? "bg-white text-[#1c1b33]" : "text-white/85"}`} data-testid={`tab-${label.toLowerCase()}`}>
          <Icon size={17} />{label}
        </NavLink>
      ))}
    </div>
  </nav>
);

export const Footer = () => (
  <footer className="relative mt-24 border-t border-white/5 bg-[#121124] pb-28 lg:pb-12" data-testid="site-footer">
    <div className="max-w-[1400px] mx-auto px-5 sm:px-6 lg:px-10 pt-14 grid gap-10 md:grid-cols-[1.2fr_2fr]">
      <div>
        <Logo />
        <p className="mt-5 text-sm text-white/60 max-w-sm leading-relaxed">Guia de referência para Grand Theft Auto VI. Cada ficha indica a sua fonte: oficial ou da comunidade.</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 text-sm">
        {NAV.flatMap((n) => n.children || [n]).filter((n) => n.to !== "/").map((n) => (
          <Link key={n.to} to={n.to} className="text-white/70 hover:text-[var(--pink)] transition-colors" data-testid={`footer-link-${n.to.slice(1)}`}>{n.label}</Link>
        ))}
      </div>
    </div>
    <div className="max-w-[1400px] mx-auto px-5 sm:px-6 lg:px-10 mt-12 pt-6 border-t border-white/5 text-xs text-white/40 leading-relaxed" data-testid="disclaimer">
      Leonida Companion é um projeto não oficial de fãs. Não é afiliado, patrocinado nem aprovado pela Rockstar Games ou pela Take-Two Interactive. Grand Theft Auto e marcas relacionadas pertencem aos respetivos proprietários. Ilustrações originais.
    </div>
  </footer>
);
