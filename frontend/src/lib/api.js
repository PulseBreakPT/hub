import { useEffect, useState } from "react";
import axios from "axios";
import { staticApi } from "./staticApi";
import { createReadPool } from "./requestPool.mjs";

const staticMode = process.env.REACT_APP_STATIC_CATALOGUE === "true";
export const catalogueUrl = staticMode ? `${process.env.PUBLIC_URL}/entries.json` : `${process.env.REACT_APP_BACKEND_URL || ""}/api/entries`;
export const api = staticMode ? staticApi : axios.create({ baseURL: `${process.env.REACT_APP_BACKEND_URL || ""}/api` });
const reads=createReadPool(path=>api.get(path).then(response=>response.data));
const idle={ data:null, loading:false, error:null };
const waiting={ data:null, loading:true, error:null };
const ready=data=>({ data, loading:false, error:null });

export function useApi(path) {
  const [result,setResult]=useState(null);
  useEffect(() => {
    if(!path||reads.has(path))return;
    let alive=true;
    reads.get(path).then(data=>{
      if(alive)setResult({path,state:ready(data)});
    },error=>{
      if(alive)setResult({path,state:{data:null,loading:false,error}});
    });
    return ()=>{alive=false;};
  },[path]);
  if(!path)return idle;
  if(reads.has(path))return ready(reads.peek(path));
  return result?.path===path?result.state:waiting;
}

export const CAT_ROUTES = {
  personagens: '/characters', 'veiculos-armas': '/garage', missoes: '/missions', propriedades: '/properties',
  vestuario: '/style', gangues: '/gangs', fauna: '/wildlife', colecionaveis: '/collectibles', trofeus: '/trophies',
  guias: '/guides', noticias: '/news', mapa: '/locations', locations:'/locations', collectibles:'/collectibles', 'story-missions':'/missions/all', 'side-missions':'/side-missions', challenges:'/challenges', radio: '/radio',
};
export { LABELS as CAT_LABEL } from './site';
export const entryPath = e => e.path || `${CAT_ROUTES[e.category] || '/' + e.category}/${e.slug}`;
export const formatDate = d => d ? new Date(d + 'T12:00:00').toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Undated';
