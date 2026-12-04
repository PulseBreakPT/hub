import { useEffect, useState } from "react";
import axios from "axios";
import { staticApi } from "./staticApi";

const staticMode = process.env.REACT_APP_STATIC_CATALOGUE === "true";
export const catalogueUrl = staticMode ? `${process.env.PUBLIC_URL}/entries.json` : `${process.env.REACT_APP_BACKEND_URL || ""}/api/entries`;
export const api = staticMode ? staticApi : axios.create({ baseURL: `${process.env.REACT_APP_BACKEND_URL || ""}/api` });
const cache = new Map();

export function useApi(path) {
  const [state, setState] = useState(() => ({ data: cache.get(path), loading: !cache.has(path), error: null }));
  useEffect(() => {
    if (!path) return;
    let alive = true;
    if (cache.has(path)) { setState({ data: cache.get(path), loading: false, error: null }); return; }
    setState({ data: null, loading: true, error: null });
    api.get(path)
      .then((r) => { cache.set(path, r.data); if (alive) setState({ data: r.data, loading: false, error: null }); })
      .catch((e) => alive && setState({ data: null, loading: false, error: e }));
    return () => { alive = false; };
  }, [path]);
  return state;
}

export const CAT_ROUTES = {
  personagens: '/characters', 'veiculos-armas': '/garage', missoes: '/missions', propriedades: '/properties',
  vestuario: '/style', gangues: '/gangs', fauna: '/wildlife', colecionaveis: '/collectibles', trofeus: '/trophies',
  guias: '/guides', noticias: '/news', mapa: '/locations', locations:'/locations', collectibles:'/collectibles', 'story-missions':'/missions/all', 'side-missions':'/side-missions', challenges:'/challenges', radio: '/radio',
};
export { LABELS as CAT_LABEL } from './site';
export const entryPath = e => e.path || `${CAT_ROUTES[e.category] || '/' + e.category}/${e.slug}`;
export const formatDate = d => d ? new Date(d + 'T12:00:00').toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Undated';
