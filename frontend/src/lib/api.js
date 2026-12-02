import { useEffect, useState } from "react";
import axios from "axios";

export const api = axios.create({ baseURL: `${process.env.REACT_APP_BACKEND_URL}/api` });
const cache = new Map();

export function useApi(path) {
  const [state, setState] = useState(() => ({ data: cache.get(path), loading: !cache.has(path), error: null }));
  useEffect(() => {
    if (!path) return;
    let alive = true;
    if (cache.has(path)) { setState({ data: cache.get(path), loading: false, error: null }); return; }
    setState((s) => ({ ...s, loading: true }));
    api.get(path)
      .then((r) => { cache.set(path, r.data); if (alive) setState({ data: r.data, loading: false, error: null }); })
      .catch((e) => alive && setState({ data: null, loading: false, error: e }));
    return () => { alive = false; };
  }, [path]);
  return state;
}

export const CAT_ROUTES = {
  personagens: "/personagens", "veiculos-armas": "/veiculos-armas", missoes: "/missoes", propriedades: "/propriedades",
  vestuario: "/vestuario", gangues: "/gangues", fauna: "/fauna", colecionaveis: "/colecionaveis", trofeus: "/trofeus",
  guias: "/guias", noticias: "/noticias", mapa: "/mapa",
};
export const CAT_LABEL = {
  personagens: "Personagens", "veiculos-armas": "Veículos e Armas", missoes: "Missões", propriedades: "Propriedades",
  vestuario: "Vestuário", gangues: "Gangues", fauna: "Fauna", colecionaveis: "Colecionáveis", trofeus: "Troféus",
  guias: "Guias e Cheats", noticias: "Notícias", mapa: "Mapa",
};
export const entryPath = (e) => `${CAT_ROUTES[e.category] || "/"}/${e.slug}`;

export const formatDate = (d) => new Date(d + "T12:00:00").toLocaleDateString("pt-PT", { day: "numeric", month: "long", year: "numeric" });
