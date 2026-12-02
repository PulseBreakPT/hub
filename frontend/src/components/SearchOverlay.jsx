import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X, ArrowUpRight } from "lucide-react";
import { api, entryPath, CAT_LABEL } from "../lib/api";
import { img } from "../lib/images";

export function useSearch(q) {
  const [res, setRes] = useState([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (q.trim().length < 2) { setRes([]); return; }
    setLoading(true);
    const t = setTimeout(() => api.get("/search", { params: { q } }).then((r) => setRes(r.data)).finally(() => setLoading(false)), 220);
    return () => clearTimeout(t);
  }, [q]);
  return { res, loading };
}

export const ResultRow = ({ e, onClick, i }) => (
  <Link to={entryPath(e)} onClick={onClick} className="flex items-center gap-4 p-3 rounded-2xl hover:bg-white/5 transition-colors group" data-testid={`search-result-${e.slug}`}>
    <img src={img(e.image)} alt="" loading="lazy" className="w-14 h-14 rounded-xl object-cover" />
    <div className="min-w-0 flex-1">
      <p className="text-[11px] eyebrow !tracking-[0.2em] text-[var(--pink)]">{CAT_LABEL[e.category]}</p>
      <p className="font-semibold truncate">{e.title}</p>
      <p className="text-sm text-white/55 truncate">{e.subtitle}</p>
    </div>
    <ArrowUpRight size={18} className="text-white/40 group-hover:text-white transition-colors" />
  </Link>
);

const SUGGEST = ["Lucia", "Vice City", "Cheetah", "Kingfishers", "flamingos", "Platina", "cheat"];

export function SearchOverlay({ open, onClose }) {
  const [q, setQ] = useState("");
  const { res, loading } = useSearch(q);
  const ref = useRef(null);
  const nav = useNavigate();
  useEffect(() => { if (open) { setTimeout(() => ref.current?.focus(), 50); } else setQ(""); }, [open]);
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[65] flex items-start justify-center p-3 sm:p-6 sm:pt-[10vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} data-testid="search-overlay">
          <div className="absolute inset-0 bg-[#0d0c1a]/75 backdrop-blur-md" onClick={onClose} />
          <motion.div role="dialog" aria-modal="true" aria-label="Pesquisa" className="relative w-full max-w-2xl rounded-3xl bg-[#1f1d3a] border border-white/10 shadow-2xl overflow-hidden"
            initial={{ y: -20, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: -10, opacity: 0 }}>
            <form onSubmit={(e) => { e.preventDefault(); if (q.trim()) { nav(`/pesquisa?q=${encodeURIComponent(q)}`); onClose(); } }} className="flex items-center gap-3 px-5 h-16 border-b border-white/10">
              <Search size={20} className="text-[var(--pink)]" />
              <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Pesquisar personagens, veículos, troféus…" className="flex-1 bg-transparent outline-none text-lg placeholder:text-white/35" data-testid="search-input" aria-label="Pesquisar" />
              <button type="button" onClick={onClose} className="btn-circle !w-9 !h-9" aria-label="Fechar pesquisa" data-testid="search-close-btn"><X size={16} /></button>
            </form>
            <div className="max-h-[60vh] overflow-y-auto p-2">
              {q.trim().length < 2 ? (
                <div className="p-4">
                  <p className="eyebrow text-[11px] text-white/45 mb-3">Sugestões</p>
                  <div className="flex flex-wrap gap-2">{SUGGEST.map((s) => <button key={s} onClick={() => setQ(s)} className="btn btn-ghost !py-2 !px-4 text-sm" data-testid={`search-suggest-${s.toLowerCase().replace(/\s+/g, "-")}`}>{s}</button>)}</div>
                </div>
              ) : loading && !res.length ? <p className="p-6 text-white/50">A pesquisar…</p>
                : res.length ? res.slice(0, 12).map((e, i) => <ResultRow key={e.slug} e={e} i={i} onClick={onClose} />)
                : <p className="p-6 text-white/60" data-testid="search-no-results">Sem resultados para “{q}”.</p>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
