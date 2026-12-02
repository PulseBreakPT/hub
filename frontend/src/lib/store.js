import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const KEY = "leonida-companion-v1";
const Ctx = createContext(null);
const initial = { favorites: [], checks: {}, counts: {}, motion: "on" };

function load() {
  try { return { ...initial, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return initial; }
}

export function StoreProvider({ children }) {
  const [s, set] = useState(load);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(s)); }, [s]);
  useEffect(() => { document.documentElement.dataset.motion = s.motion; }, [s.motion]);

  const toggleFav = useCallback((slug) => set((p) => ({ ...p, favorites: p.favorites.includes(slug) ? p.favorites.filter((x) => x !== slug) : [...p.favorites, slug] })), []);
  const toggleCheck = useCallback((k) => set((p) => { const c = { ...p.checks }; if (c[k]) delete c[k]; else c[k] = true; return { ...p, checks: c }; }), []);
  const setCount = useCallback((slug, n) => set((p) => ({ ...p, counts: { ...p.counts, [slug]: Math.max(0, n) } })), []);
  const setMotion = useCallback((m) => set((p) => ({ ...p, motion: m })), []);
  const reset = useCallback(() => set((p) => ({ ...initial, motion: p.motion })), []);

  const value = useMemo(() => ({ ...s, toggleFav, toggleCheck, setCount, setMotion, reset }), [s, toggleFav, toggleCheck, setCount, setMotion, reset]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);

const goal = (e) => (e.required ? e.required : e.total || 0);

export function computeProgress(entries, st) {
  const by = (c) => entries.filter((e) => e.category === c);
  const sumCount = (list, cap) => list.reduce((a, e) => a + Math.min(st.counts[e.slug] || 0, cap(e)), 0);
  const trackable = (list) => list.filter((e) => e.required !== 0 && goal(e) > 0);
  const tracks = [];
  const miss = by("missoes");
  tracks.push({ key: "missoes", label: "Missões principais", done: sumCount(miss, (e) => e.total), total: miss.reduce((a, e) => a + e.total, 0) });
  const gangs = by("gangues");
  tracks.push({ key: "gangues", label: "Operações de gangues", done: gangs.reduce((a, g) => a + g.items.filter((_, i) => st.checks[`${g.slug}:${i}`]).length, 0), total: gangs.reduce((a, g) => a + g.items.length, 0) });
  const troph = by("trofeus");
  tracks.push({ key: "trofeus", label: "Troféus", done: troph.filter((t) => st.checks[t.slug]).length, total: troph.length });
  const col = trackable(by("colecionaveis"));
  tracks.push({ key: "colecionaveis", label: "Colecionáveis", done: sumCount(col, goal), total: col.reduce((a, e) => a + goal(e), 0) });
  const fauna = trackable(by("fauna")).filter((e) => e.slug !== "compendio-fauna");
  tracks.push({ key: "fauna", label: "Fauna", done: sumCount(fauna, goal), total: fauna.reduce((a, e) => a + goal(e), 0) });
  const valid = tracks.filter((t) => t.total > 0);
  const overall = valid.length ? valid.reduce((a, t) => a + t.done / t.total, 0) / valid.length : 0;
  return { tracks, overall: Math.round(overall * 1000) / 10 };
}
