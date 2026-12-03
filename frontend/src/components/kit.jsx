import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Heart, Minus, Plus, Check, ShieldCheck, Users, ExternalLink } from "lucide-react";
import { useStore } from "../lib/store";

export function Reveal({ children, delay = 0, className = "", y = 24 }) {
  const { motion: setting } = useStore();
  const osReduced = useReducedMotion();
  const enabled = setting !== "off" && !osReduced;
  if (!enabled) return <div className={className}>{children}</div>;
  return <motion.div className={className} initial={{ opacity: 0.72, y: Math.min(y, 15) }}
    whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-24px" }}
    transition={{ duration: 0.43, delay: Math.min(delay, 0.14), ease: [0.2, 0.7, 0.3, 1] }}>
    {children}
  </motion.div>;
}

export const SectionTitle = ({ title, count, to, testid, className = "" }) => (
  <div className={`section-title flex items-center justify-between gap-4 ${className}`}>
    <div className="flex items-center gap-3">
      <h2 data-testid={`${testid}-title`}>{title}</h2>
      {count != null && <span className="badge-count" data-testid={`${testid}-count`}>{count}</span>}
    </div>
    {to && <Link to={to} className="btn-circle" aria-label={`View ${title}`} data-testid={`${testid}-link`}><ArrowRight size={18} /></Link>}
  </div>
);

export const Breadcrumb = ({ items }) => (
  <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-3 text-sm font-semibold text-white/90" data-testid="breadcrumb">
    {items.map((it, i) => (
      <span key={it.label} className="flex items-center gap-3">
        {i > 0 && <span className="text-white/40 text-xl font-light -mt-0.5">/</span>}
        {it.to ? <Link to={it.to} data-testid={`breadcrumb-link-${i}`} className="hover:text-[var(--pink)] transition-colors">{it.label}</Link> : <span className="text-white/60">{it.label}</span>}
      </span>
    ))}
  </nav>
);

export const FavButton = ({ slug, className = "", size = 18 }) => {
  const { favorites, toggleFav } = useStore();
  const on = favorites.includes(slug);
  return (
    <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFav(slug); }}
      aria-pressed={on} aria-label={on ? "Remove from favorites" : "Add to favorites"}
      className={`btn-circle hud-favorite ${className}`} data-testid={`fav-btn-${slug}`}>
      <motion.span key={String(on)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 18 }}>
        <Heart size={size} fill={on ? "currentColor" : "none"} />
      </motion.span>
    </button>
  );
};

export const CheckBox = ({ checked, onChange, label, testid }) => (
  <button type="button" role="checkbox" aria-checked={checked} aria-label={label} onClick={(e) => { e.preventDefault(); e.stopPropagation(); onChange(); }}
    className={`shrink-0 w-7 h-7 rounded-full border flex items-center justify-center transition-colors duration-200 ${checked ? "bg-[var(--lime)] border-[var(--lime)] text-[#1c1b33]" : "border-white/30 hover:border-[var(--pink)]"}`} data-testid={testid}>
    {checked && <Check size={15} strokeWidth={3} />}
  </button>
);

export const Counter = ({ slug, total, required }) => {
  const { counts, setCount } = useStore();
  const n = Math.min(total || 9999, counts[slug] || 0);
  const cap = total || 9999;
  const target = required || total;
  const pct = target ? Math.min(100, (n / target) * 100) : 0;
  return (
    <div className="space-y-3" data-testid={`counter-${slug}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="font-display text-4xl font-bold leading-none">
          <span data-testid={`counter-value-${slug}`}>{n}</span><span className="text-white/40 text-2xl"> / {total}</span>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="btn-circle" aria-label="Decrease" onClick={(e) => { e.preventDefault(); setCount(slug, n - 1); }} data-testid={`counter-minus-${slug}`}><Minus size={16} /></button>
          <button type="button" className="btn-circle !bg-[var(--pink)] text-[#1c1b33]" aria-label="Increase" onClick={(e) => { e.preventDefault(); setCount(slug, Math.min(cap, n + 1)); }} data-testid={`counter-plus-${slug}`}><Plus size={16} /></button>
        </div>
      </div>
      <Bar pct={pct} testid={`counter-bar-${slug}`} />
      {required ? <p className="text-xs text-white/60">Source-reported target: <b className="text-[var(--cream)]">{required}</b></p> : required === 0 ? <p className="text-xs text-white/60">Not included in your completion average</p> : null}
    </div>
  );
};

export const Bar = ({ pct, tone = pct >= 100 ? "var(--hud-lime)" : "var(--hud-yellow)", testid='progress-bar' }) => (
  <div data-testid={testid} role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} className="h-1.5 rounded-full bg-white/10 overflow-hidden">
    <motion.div className="h-full rounded-full" style={{ background: tone }} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} />
  </div>
);

export const VerifiedTag = ({ v, testid = 'verified-tag' }) => (
  <span data-source-status={v || "community"} className={`content-label ${v === 'example' ? 'is-example' : ''}`} data-testid={testid}>
    {v === 'official' ? <ShieldCheck size={12}/> : <Users size={12}/>}
    {v === 'official' ? 'Official source' : v === 'editorial' ? 'Companion guide' : v === 'archived' ? 'Archived record' : 'Community source'}
  </span>
);

export const Sources = ({ list }) => (
  <div className="mt-10 pt-6 border-t border-white/10" data-testid="sources">
    <p className="eyebrow text-[11px] text-white/50 mb-3">Sources</p>
    <ul className="space-y-2">
      {list.map((s, i) => (
        <li key={s}><a href={s} target="_blank" rel="noopener noreferrer" data-testid={`source-link-${i}`} className="inline-flex items-center gap-2 text-sm text-[var(--lav)] hover:text-[var(--pink)] break-all transition-colors">{new URL(s).hostname.replace("www.", "")}<ExternalLink size={13} /></a></li>
      ))}
    </ul>
  </div>
);

export const Seg = ({ options, value, onChange, testid }) => (
  <div className="seg max-w-full overflow-x-auto no-scrollbar" role="tablist" data-testid={testid}>
    {options.map((o) => (
      <button key={o} type="button" role="tab" aria-selected={value === o} data-active={value === o} onClick={() => onChange(o)} data-testid={`${testid}-${o.toLowerCase().replace(/\s+/g, "-")}`} className="text-sm md:text-base">{o}</button>
    ))}
  </div>
);

export const Skeleton = ({ className = "" }) => <div className={`animate-pulse rounded-2xl bg-white/5 ${className}`} />;

export const Empty = ({ title, text, cta }) => (
  <div className="card-glass p-10 text-center" data-testid="empty-state">
    <p className="font-display text-3xl font-bold uppercase text-[var(--lav)]">{title}</p>
    <p className="mt-2 text-white/70">{text}</p>
    {cta && <div className="mt-6">{cta}</div>}
  </div>
);
