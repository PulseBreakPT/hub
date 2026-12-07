import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const KEY = "leonida-companion-v1";
const Ctx = createContext(null);
const initial = { favorites: [], checks: {}, counts: {}, motion: "on", spoilers: false, platform: "ps5", notes: [], pins: [], builds: [], outfits: [], tiers: {}, loadout: [], wardrobe: [], money: { balance: 0, goal: 10000, earnings: 1000 } };

export function validateBackup(data) {
  if (!data || data.version !== 1 || !data.save || typeof data.save !== 'object' || Array.isArray(data.save)) throw new Error('This is not a Leonida Companion backup.');
  const next = { ...initial, ...data.save };
  for (const key of ['favorites','loadout','wardrobe']) if (!Array.isArray(next[key]) || next[key].some(x => typeof x !== 'string')) throw new Error('Invalid saved list.');
  for (const key of ['notes','pins','builds','outfits']) if (!Array.isArray(next[key]) || next[key].length > 5000 || next[key].some(x => !x || typeof x.id !== 'string' || typeof x.title !== 'string' || (x.body !== undefined && typeof x.body !== 'string') || (key === 'pins' && (![x.x,x.y].every(n => Number.isFinite(n) && n >= 0 && n <= 100))))) throw new Error('Invalid saved records.');
  for (const key of ['checks','counts','tiers','money']) if (!next[key] || typeof next[key] !== 'object' || Array.isArray(next[key])) throw new Error('Invalid saved progress.');
  if (Object.values(next.checks).some(x => typeof x !== 'boolean') || Object.values(next.counts).some(x => !Number.isFinite(x) || x < 0) || Object.values(next.tiers).some(x => !['S','A','B','C','D',''].includes(x)) || ['balance','goal','earnings'].some(k => !Number.isFinite(next.money[k]) || next.money[k] < 0)) throw new Error('Invalid saved values.');
  if (!['on','off'].includes(next.motion) || typeof next.spoilers !== 'boolean' || !['ps5','xbox','pc'].includes(next.platform)) throw new Error('Invalid preferences.');
  return Object.fromEntries(Object.keys(initial).map(k => [k,next[k]]));
}

function load() {
  try { return { ...initial, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return initial; }
}

export function StoreProvider({ children }) {
  const [s, set] = useState(load);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)); setStorageError(false); } catch { setStorageError(true); } }, [s]);
  useEffect(() => { document.documentElement.dataset.motion = s.motion; }, [s.motion]);

  const toggleFav = useCallback((slug) => set((p) => ({ ...p, favorites: p.favorites.includes(slug) ? p.favorites.filter((x) => x !== slug) : [...p.favorites, slug] })), []);
  const toggleCheck = useCallback((k) => set((p) => { const c = { ...p.checks }; if (c[k]) delete c[k]; else c[k] = true; return { ...p, checks: c }; }), []);
  const setCount = useCallback((slug, n) => set((p) => ({ ...p, counts: { ...p.counts, [slug]: Math.max(0, n) } })), []);
  const setMotion = useCallback((m) => set((p) => ({ ...p, motion: m })), []);
  const reset = useCallback(() => set((p) => ({ ...p, checks: {}, counts: {} })), []);
  const update = useCallback((key, value) => set(p => ({ ...p, [key]: typeof value === 'function' ? value(p[key]) : value })), []);
  const saveItem = useCallback((key, item) => set(p => ({ ...p, [key]: p[key].some(x => x.id === item.id) ? p[key].map(x => x.id === item.id ? item : x) : [...p[key], { ...item, id: item.id || crypto.randomUUID() }] })), []);
  const removeItem = useCallback((key, id) => set(p => ({ ...p, [key]: p[key].filter(x => x.id !== id) })), []);
  const restore = useCallback((data) => {
    set(validateBackup(data));
  }, []);
  const backup = useCallback(() => JSON.stringify({ version: 1, savedAt: new Date().toISOString(), save: s }, null, 2), [s]);

  const value = useMemo(() => ({ ...s, storageError, toggleFav, toggleCheck, setCount, setMotion, reset, update, saveItem, removeItem, restore, backup }), [s, storageError, toggleFav, toggleCheck, setCount, setMotion, reset, update, saveItem, removeItem, restore, backup]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);

export const PROGRESS_GROUPS=[['missoes','Story chapters',['missoes']],['trofeus','Trophies',['trofeus']],['mapa','Places & wildlife',['mapa','wildlife']],['side-missions','Side stories',['side-missions','story-missions']],['collectibles','Discoveries',['collectibles','secrets']]];

export function computeProgress(entries, st) {
 const tracks=PROGRESS_GROUPS.map(([key,label,categories])=>{
  const list=entries.filter(e=>categories.includes(e.category));
  return {key,label,done:list.reduce((n,e)=>n+(e.total>0?Math.min(e.total,st.counts[e.slug]||0):(st.checks[e.slug]?1:0)),0),total:list.reduce((n,e)=>n+(e.total>0?e.total:1),0)};
 }).filter(t=>t.total>0);
 return {tracks,overall:tracks.length?Math.round(tracks.reduce((n,t)=>n+t.done/t.total,0)/tracks.length*1000)/10:0};
}
