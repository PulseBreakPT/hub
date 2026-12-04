import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { PAGE_BY_PATH, pageLabel } from '../lib/site';
import { relatedRoutes } from '../lib/pageArchitecture.mjs';
import './pageContext.css';
export function PageContext({page}){
 const links=relatedRoutes(page.path).map(path=>PAGE_BY_PATH[path]).filter(Boolean);
 if(!links.length)return null;
 return <aside className="hub-context" aria-label="Related pages"><h2>Explore next</h2><div className="hub-context-links">{links.map(p=><Link key={p.path} to={p.path}><span>{pageLabel(p)}</span><ArrowUpRight size={15}/></Link>)}</div></aside>;
}
export function FacetShortcuts({label,values,current,onChange}){
 if(values.length<2)return null;
 return <div className="hub-facet-shortcuts"><span>{label}</span><div role="group" aria-label={label}>{values.map(v=><button type="button" key={v} aria-pressed={current===v} onClick={()=>onChange(v)}>{v}</button>)}</div></div>;
}