import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { useApi, CAT_ROUTES } from "../lib/api";
import { computeProgress, useStore } from "../lib/store";
import { Bar, Breadcrumb, Reveal, Skeleton } from "../components/kit";

function Ring({ pct }) {
  const r = 88, c = 2 * Math.PI * r;
  return (
    <div className="relative w-56 h-56 md:w-64 md:h-64">
      <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
        <defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stopColor="#f5e7a0" /><stop offset="1" stopColor="#f4a3c4" /></linearGradient></defs>
        <circle cx="100" cy="100" r={r} stroke="rgba(255,255,255,.08)" strokeWidth="14" fill="none" />
        <motion.circle cx="100" cy="100" r={r} stroke="url(#rg)" strokeWidth="14" fill="none" strokeLinecap="round" strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c - (c * pct) / 100 }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-7xl font-black leading-none" data-testid="overall-progress">{pct}%</span>
        <span className="eyebrow text-[10px] text-white/55 mt-1">Pessoal</span>
      </div>
    </div>
  );
}

export default function ProgressPage() {
  const all = useApi("/entries");
  const st = useStore();
  const [confirm, setConfirm] = useState(false);
  const p = all.data ? computeProgress(all.data, st) : null;
  return (
    <div className="max-w-[1400px] mx-auto px-5 sm:px-6 lg:px-10 pt-10 md:pt-14" data-testid="progress-page">
      <Breadcrumb items={[{ label: "Início", to: "/" }, { label: "Progressão" }]} />
      <div className="mt-8 grid lg:grid-cols-[auto_1fr] gap-12 lg:gap-20 items-center">
        <Reveal className="flex justify-center">{p ? <Ring pct={p.overall} /> : <Skeleton className="w-64 h-64 !rounded-full" />}</Reveal>
        <div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--pink)]">Rumo aos 100%</h1>
          <p className="mt-3 text-base md:text-lg font-semibold text-[var(--cream)]">O troféu A Long Road pede 100% de conclusão.</p>
          <p className="mt-4 text-white/70 max-w-xl">Esta percentagem é a média das tuas listas neste dispositivo — não é a percentagem oficial do jogo. Para os 100% bastam 100/125 flamingos, 15/18 coleções de cartas e 300/397 acrobacias.</p>
        </div>
      </div>
      <div className="mt-16 grid sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {p?.tracks.map((t, i) => (
          <Reveal key={t.key} delay={i * 0.05}>
            <Link to={CAT_ROUTES[t.key]} className="card-glass p-6 block h-full" data-testid={`track-${t.key}`}>
              <p className="eyebrow text-[10px] text-white/55">{t.label}</p>
              <p className="mt-3 font-display text-5xl font-black leading-none">{t.done}<span className="text-white/35 text-2xl">/{t.total}</span></p>
              <div className="mt-5"><Bar pct={(t.done / t.total) * 100} tone={i % 2 ? "var(--cream)" : "var(--pink)"} /></div>
            </Link>
          </Reveal>
        ))}
      </div>
      <div className="mt-12 flex flex-wrap items-center gap-3">
        {!confirm ? <button onClick={() => setConfirm(true)} className="btn btn-ghost" data-testid="reset-progress-btn"><RotateCcw size={16} />Repor progresso</button> : (
          <>
            <span className="text-sm text-white/75">Apagar todo o progresso e favoritos deste dispositivo?</span>
            <button onClick={() => { st.reset(); setConfirm(false); }} className="btn btn-pink" data-testid="reset-confirm-btn">Sim, repor</button>
            <button onClick={() => setConfirm(false)} className="btn btn-ghost !py-2" data-testid="reset-cancel-btn">Cancelar</button>
          </>
        )}
      </div>
    </div>
  );
}
