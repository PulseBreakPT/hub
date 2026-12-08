import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, AudioLines, BookOpen, CarFront, Crosshair, Compass, Flag, Grid2X2, Heart, Map, Menu, Search, UserRound, X } from 'lucide-react';
import { computeProgress, useStore } from '../lib/store';
import { entryPath, formatDate, useApi } from '../lib/api';
import { homeFeeds } from '../lib/homeFeed.mjs';
import { still, stillProps } from '../lib/images';
import { SIDEBAR_NAV } from '../lib/site';

const editorial=[
 ['/map','Mapa','Territórios, pontos de interesse e marcadores.',Map,'map'],
 ['/vehicles','Garagem','Modelos, variantes e comparações.',CarFront,'car'],
 ['/characters','Personagens','Histórias e ligações em Leonida.',UserRound,'duo'],
 ['/missions','Missões','A história, capítulo a capítulo.',Flag,'guide'],
 ['/weapons','Armas','Equipamento e variantes.',Crosshair,'weapons'],
 ['/radio','Rádio','Estações, faixas e artistas.',AudioLines,'music'],
 ['/guides','Guias','Respostas para o próximo passo.',BookOpen,'west-coast'],
 ['/progress','Progresso','O teu registo, guardado no dispositivo.',Compass,'property']
];
const scenes=[['grassrivers','Grassrivers'],['hero','Vice City','vice-city'],['map','Leonida Keys','leonida-keys'],['west-coast','Port Gellhorn','port-gellhorn']];
const regions=[
 ['/locations/vice-city','Vice City','vice-city'],
 ['/locations/leonida-keys','Leonida Keys','map'],
 ['/locations/grassrivers','Grassrivers','grassrivers'],
];
const labels={Explore:'Território',Story:'História',Garage:'Garagem',Progress:'Progresso',Guides:'Guias',Style:'Estilo',News:'Notícias',Media:'Media',You:'Perfil'};
const photo=(key,sizes,props={})=><img {...stillProps(key,sizes)} alt={still(key).alt} {...props}/>;
const credit='https://www.rockstargames.com/VI/media/screenshots';
function Mark(){return <span className="sg-mark" aria-hidden="true"><span/>H<span/></span>;}
const nav=[
 ['/','Início',Compass],['/map','Mapa',Map],['/sitemap','Índice',Grid2X2],['/progress','Registo',Flag],
];
export function SignalChrome({onSearch,open,setOpen}){
 const {pathname}=useLocation();const st=useStore();const [group,setGroup]=useState(null);
 const close=()=>setOpen(false);
 const openMenu=()=>{setGroup(null);setOpen(true);};
 return <>
 <Link className="sg-sunset-banner" to="/news">GRAND THEFT AUTO VI <span>·</span> GUIA NÃO OFICIAL</Link>
 <header className="sg-header" data-testid="signal-header">
  <Link to="/" className="sg-brand" aria-label="Hub, início"><Mark/><span><strong>HUB<span>.</span></strong><small>LEONIDA COMPANION</small></span></Link>
  <nav className="sg-top-nav" aria-label="Navegação principal">{editorial.slice(0,4).map(([to,label])=><NavLink key={to} to={to}>{label}</NavLink>)}</nav>
  <div className="sg-top-actions">
   <Link to="/favorites" className="sg-control sg-top-fav" aria-label="Favoritos"><Heart size={20}/></Link>
   <button type="button" className="sg-control sg-search" data-testid="search-open-btn" aria-label="Pesquisar" onClick={onSearch}><Search size={20}/><span>Pesquisar</span><kbd>Ctrl K</kbd></button>
   <button type="button" className="sg-control sg-menu-button" onClick={openMenu} aria-label="Abrir diretório" aria-haspopup="dialog" aria-expanded={open}><Menu size={23}/></button>
  </div>
 </header>
 <nav className="sg-dock" aria-label="Atalhos no telemóvel">{nav.map(([to,label,Icon])=><NavLink to={to} key={to} end={to==='/'}><Icon size={20}/><span>{label}</span></NavLink>)}
  <button type="button" data-testid="signal-menu-mobile" onClick={openMenu} aria-haspopup="dialog" aria-expanded={open}><Menu size={20}/><span>Mais</span></button>
 </nav>
 <Dialog.Root open={open} onOpenChange={setOpen}><Dialog.Portal>
  <Dialog.Overlay className="sg-veil"/>
  <Dialog.Content id="site-menu" className="sg-menu" data-testid="signal-menu" onCloseAutoFocus={event=>{
   event.preventDefault();
   const active=document.activeElement;
   requestAnimationFrame(()=>{if(!document.querySelector('[role=dialog][data-state=open]')&&!document.activeElement?.closest('main')){
     const dock=document.querySelector('[data-testid=signal-menu-mobile]');
     (active?.closest?.('main')?null:dock?.getClientRects().length?dock:document.querySelector('.sg-menu-button'))?.focus({preventScroll:true});
   }});
  }}>
   <div className="sg-menu-head"><div><p className="sg-label">HUB / GRAND THEFT AUTO VI</p><Dialog.Title>Menu</Dialog.Title></div><Dialog.Close asChild><button type="button" className="sg-control" aria-label="Fechar menu"><X size={25}/></button></Dialog.Close></div>
   <Dialog.Description className="sr-only">Acesso às secções e preferências do Hub.</Dialog.Description>
   <div className="sg-menu-body">
    <div className="sg-menu-quick"><button type="button" onClick={onSearch}><Search size={18}/> Pesquisar</button><Link to="/sitemap" onClick={close}>Índice completo <ArrowUpRight size={17}/></Link><Link to="/workspace" onClick={close}>Perfil <UserRound size={17}/></Link><Link to="/favorites" onClick={close}>Favoritos <Heart size={17}/></Link></div>
    <Link to="/" className="sg-menu-home" onClick={close}>Início</Link>
    {SIDEBAR_NAV.filter(x=>x.children?.length).map(item=><section className="sg-menu-group" key={item.label}>
     <button type="button" aria-expanded={group===item.label} onClick={()=>setGroup(group===item.label?null:item.label)}>{labels[item.label]||item.label} <span>{group===item.label?'−':'›'}</span></button>
     {group===item.label&&<ul>{item.children.map(link=><li key={link.to}><Link to={link.to} onClick={close} aria-current={pathname===link.to?'page':undefined}>{link.label}<ArrowUpRight size={15}/></Link></li>)}</ul>}
    </section>)}
    <details className="sg-settings"><summary>Preferências</summary><div>
     <button type="button" aria-pressed={st.spoilers} data-testid="spoiler-toggle" onClick={()=>st.update('spoilers',!st.spoilers)}>Spoilers {st.spoilers?'visíveis':'ocultos'}</button>
     <button type="button" aria-pressed={st.motion==='off'} onClick={()=>st.update('motion',st.motion==='off'?'on':'off')}>Reduzir movimento</button>
     {['ps5','xbox','pc'].map(value=><button type="button" key={value} aria-pressed={(st.platform||'ps5')===value} onClick={()=>st.update('platform',value)}>{value.toUpperCase()}</button>)}
    </div></details>
   </div>
  </Dialog.Content>
 </Dialog.Portal></Dialog.Root>
 </>;
}
function SignalBulletin({all,st}){
 const {news,recent}=useMemo(()=>homeFeeds(all.data),[all.data]);
 const progress=all.data?computeProgress(all.data,st).overall:null;
 return <section className="sg-bulletin" aria-label="Registo e informação recente">
  <div className="sg-bulletin-grid">
   <div className="sg-log"><p className="sg-label">GUARDADO NESTE DISPOSITIVO</p><h2>O teu registo.</h2><strong>{progress===null?'—':progress+'%'}</strong><p>Progresso no checklist do Hub.</p><Link to="/progress">Ver progresso <ArrowUpRight size={17}/></Link></div>
   {[[news,'Últimas notícias','/news'],[recent,'Adições ao arquivo','/sitemap']].map(([rows,title,to])=><div className="sg-dispatch" key={to}><div><h2>{title}</h2><Link to={to} aria-label={title}><ArrowUpRight size={21}/></Link></div>
    {all.error?<p role="status">O arquivo não está disponível. Tenta novamente mais tarde.</p>:all.loading?<p role="status">A carregar…</p>:rows.length?<ul>{rows.map(({entry,date})=><li key={entry.slug}><Link to={entryPath(entry)}>{entry.title}<time dateTime={date}>{formatDate(date)}</time></Link></li>)}</ul>:<p>Não há registos com data.</p>}
   </div>)}
  </div>
  <div className="sg-next"><Link to="/cheats">Cheats para consola <ArrowUpRight size={19}/></Link><Link to="/collectibles">Colecionáveis <ArrowUpRight size={19}/></Link><Link to="/style">Estilo <ArrowUpRight size={19}/></Link><Link to="/methodology">Como verificamos as fontes <ArrowUpRight size={19}/></Link></div>
 </section>;
}
export function SignalHome(){
 const [active,setActive]=useState(0);
 const [key,name,region]=scenes[active];
 const all=useApi('/entries');
 const st=useStore();
 useEffect(()=>{document.title='HUB · Leonida Field Manual | GTA VI';},[]);
 return <div className="sg-home" data-testid="signal-home">
  <section className="sg-hero" aria-labelledby="sg-title">
   <div className="sg-cover-copy">
    <p className="sg-label">GRAND THEFT AUTO VI / COMPANION</p>
    <h1 id="sg-title">Bem-vindo a Leonida.</h1>
   </div>
   <figure className="sg-cover-photo">
    <div className="sg-cover-mosaic" aria-label="Fotografias de GTA VI">
     {[['a',active?key:'map'],['b','duo'],['c','boat'],['d','crew'],['e','car'],['f','grassrivers'],['g','hero'],['h','style']].map(([tile,art])=><div key={tile} className={'sg-plate sg-plate-'+tile}>{photo(art,'(max-width: 720px) 57vw, 40vw',tile==='b'?{fetchPriority:'high'}:{})}</div>)}
    </div>
    <div className="sg-cover-brand" aria-label="HUB Leonida"><strong>HUB<span>.</span></strong><small>LEONIDA</small></div>
    <figcaption><a href={credit}>Imagens © Rockstar Games</a></figcaption>
   </figure>
   <div className="sg-cover-actions">
    <p>Mapas, fichas e progresso para a tua próxima sessão.</p>
    <Link to={active?"/map?region="+(region||key):"/map"} className="sg-emphasis">Explorar o mapa <ArrowUpRight size={20}/></Link>
    <a className="sg-cover-scroll" href="#sg-index-title" aria-label="Descer até aos atalhos"><ArrowDown size={25}/></a>
   </div>
  </section>
  <div className="sg-scene-switch" aria-label="Escolher imagem da região" role="group">{scenes.map(([,label],i)=><button type="button" aria-pressed={i===active} onClick={()=>setActive(i)} key={label}>{label}</button>)}</div>
  <section className="sg-index" aria-labelledby="sg-index-title">
   <div className="sg-section-bar"><div><p className="sg-label">ARQUIVO DE LEONIDA</p><h2 id="sg-index-title">Por onde queres começar?</h2></div><Link to="/sitemap">Ver índice <ArrowUpRight size={19}/></Link></div>
   <div className="sg-index-grid">{editorial.map(([to,title,desc,Icon])=><Link className="sg-index-link" key={to} to={to}><Icon size={23} strokeWidth={1.7}/><span><strong>{title}</strong><small>{desc}</small></span><ArrowUpRight size={17}/></Link>)}</div>
  </section>
  <section className="sg-regions" aria-label="Regiões em destaque">
   <div className="sg-section-bar"><div><p className="sg-label">ATLAS</p><h2>De costa a costa.</h2></div><Link to="/locations">Ver locais <ArrowRight size={20}/></Link></div>
   <div className="sg-region-grid">{regions.map(([to,title,art])=><Link to={to} key={to}><figure>{photo(art,'(max-width: 700px) 86vw, 30vw',{loading:'lazy'})}</figure><strong>{title}</strong><ArrowDownRight size={23}/></Link>)}</div>
  </section>
  <SignalBulletin {...{all,st}}/>
 </div>;
}
export function SignalFooter(){
 return <footer className="sg-footer"><div><Link to="/" className="sg-brand"><Mark/><span><strong>HUB<span>.</span></strong><small>LEONIDA COMPANION</small></span></Link><p>Guia independente. Não afiliado à Rockstar Games.</p></div><nav aria-label="Informação do site"><Link to="/about">Sobre</Link><Link to="/methodology">Metodologia</Link><Link to="/corrections">Correções</Link><Link to="/contact">Contacto</Link><Link to="/sitemap">Índice</Link><Link to="/privacy">Privacidade</Link><Link to="/terms">Termos</Link><Link to="/editorial-policy">Política editorial</Link><Link to="/credits">Créditos</Link><a href={credit}>Imagens © Rockstar Games</a></nav></footer>;
}
