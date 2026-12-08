import { Progress } from './ui/progress';
import { Skeleton as UISkeleton } from './ui/skeleton';
import { ButtonGroup } from './ui/button-group';
import { Empty as UIEmpty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyContent } from './ui/empty';
import { Button } from './ui/button';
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
  <nav aria-label="Breadcrumb" className="guide-crumbs" data-testid="breadcrumb">
    <ol>{items.map((item, index) => <li key={item.to || index}>
      {item.to ? <Link to={item.to} data-testid={`breadcrumb-link-${index}`}>{item.label}</Link> : <span>{item.label}</span>}
    </li>)}</ol>
  </nav>
);

export const FavButton = ({ slug, className = "", size = 18 }) => {
  const { favorites, toggleFav, motion: preference } = useStore();
  const reduced = useReducedMotion();
  const on = favorites.includes(slug);
  return (
    <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFav(slug); }}
      aria-pressed={on} aria-label={on ? "Remove from favorites" : "Add to favorites"}
      className={`btn-circle ${on ? "!bg-[var(--pink)] text-[#1c1b33]" : "text-white"} ${className}`} data-testid={`fav-btn-${slug}`}>
      <motion.span key={String(on)} initial={preference==="off"||reduced?false:{scale:.88}} animate={{scale:1}} transition={preference==="off"||reduced?{duration:0}:{type:"spring",stiffness:420,damping:26}}>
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
        <ButtonGroup aria-label="Adjust count">
          <Button variant="ghost" size="icon" type="button" className="btn-circle" aria-label="Decrease" onClick={(e) => { e.preventDefault(); setCount(slug, n - 1); }} data-testid={`counter-minus-${slug}`}><Minus size={16} /></Button>
          <Button variant="default" size="icon" type="button" className="btn-circle !bg-[var(--pink)] text-[#1c1b33]" aria-label="Increase" onClick={(e) => { e.preventDefault(); setCount(slug, Math.min(cap, n + 1)); }} data-testid={`counter-plus-${slug}`}><Plus size={16} /></Button>
        </ButtonGroup>
      </div>
      <Bar pct={pct} testid={`counter-bar-${slug}`} />
      {required ? <p className="text-xs text-white/60">Source-reported target: <b className="text-[var(--cream)]">{required}</b></p> : required === 0 ? <p className="text-xs text-white/60">Not included in your completion average</p> : null}
    </div>
  );
};

export const Bar = ({ pct, tone = "var(--pink)", testid='progress-bar', label='Completion progress' }) => <Progress aria-label={label} data-testid={testid} value={Number.isFinite(pct)?Math.min(100,Math.max(0,Math.round(pct))):0} tone={tone} className="h-1.5 bg-white/10"/>;

export const VerifiedTag = ({ v, testid = 'verified-tag' }) => (
  <span className={`content-label ${v === 'example' ? 'is-example' : ''}`} data-testid={testid}>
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

export const Skeleton = ({ className = "" }) => <UISkeleton aria-hidden="true" className={`guide-skeleton ${className}`} />;

export const Empty = ({title,text,cta}) => <UIEmpty className="card-glass p-6" data-testid="empty-state"><EmptyHeader><EmptyTitle className="uppercase">{title}</EmptyTitle><EmptyDescription>{text}</EmptyDescription></EmptyHeader>{cta&&<EmptyContent>{cta}</EmptyContent>}</UIEmpty>;
