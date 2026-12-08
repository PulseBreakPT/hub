import { SIGNAL } from '../signal/mode';
import { lazy, useEffect } from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useApi } from '../lib/api';
import { canonicalPath, PAGE_BY_PATH, PAGES } from '../lib/site';
import { PageHeading, HubPage, DataError, DirectoryPage, PageLoading } from '../components/Directory';
import { useStore } from '../lib/store';
import Category from './Category';
import RadioPage from './RadioPage';
import VehicleCatalogue from './VehicleCatalogue';
import EntryDetail from './EntryDetail';

import ProgressPage, { Checklist } from './ProgressPage';
import CompletionPage from './CompletionPage';
import { FavoritesPage, SearchPage } from './Misc';
import { CompareTool, TierTool, CollectionTool, MoneyTool, CarFinder, RecordsWorkspace } from './Workspace';
import { InfoPage, ContactPage, StatusPage, EditionsPage, MediaPage, ChaptersPage, AnswersPage, CastPage } from './Editorial';
import NotFound from './NotFound';
import CheatsPage from './CheatsPage';
import PersonalDashboard from './PersonalDashboard';
import CreditsOrientation from './CreditsOrientation';

const QuizPage = lazy(() => import('./QuizPage'));
const loadMap = () => import('./MapPage');
const MapPage = lazy(loadMap);
const PinsPage = lazy(() => loadMap().then(module => ({ default: module.PinsPage })));

function EarlierRecord({ path, entries }) {
 const parts=path.split('/');const slug=path.startsWith('/locations/')&&parts.length>3?parts.slice(2).join('-'):parts.pop();const {data,error,loading}=useApi('/entries/'+encodeURIComponent(slug));
 if(loading)return <PageLoading/>;
 if(error)return error.response?.status===404?<NotFound/>:<DataError/>;
 if(!data)return <NotFound/>;
 const oldRouteAllowed=/^\/(archive|garage|missions|style|locations|characters|vehicles|weapons|properties|wildlife|trophies|guides|news|collectibles|gangs|radio)\//.test(path);
 if(!oldRouteAllowed&&data.path!==path)return <NotFound/>;
 if(!data.retired&&data.path!==path)return <Navigate to={data.path} replace/>;
 return <EntryDetail entry={data} entries={entries}/>;
}
function PageBody({ page, entries }) {
 switch(page.type) {
  case 'sitemap': return <DirectoryPage entries={entries}/>;
  case 'dashboard': return <PersonalDashboard entries={entries}/>;
  case 'cast': return <CastPage entries={entries}/>;
  case 'chapters': return <ChaptersPage entries={entries}/>;
  case 'checklist': return <Checklist entries={entries}/>;
  case 'favorites': return <FavoritesPage entries={entries}/>;
  case 'search': return <SearchPage/>;
  case 'notes': case 'builds': case 'outfits': return <RecordsWorkspace key={page.type} type={page.type} entries={entries}/>;
  case 'pins': return <PinsPage/>;
  case 'compare': return <CompareTool entries={entries}/>;
  case 'tiers': return <TierTool page={page} entries={entries}/>;
  case 'loadout': case 'wardrobe': return <CollectionTool type={page.type} entries={entries}/>;
  case 'money': return <MoneyTool/>;
  case 'car-finder': return <CarFinder entries={entries}/>;
  case 'answers': return <AnswersPage entries={entries}/>;
  case 'editions': return <EditionsPage entries={entries}/>;
  case 'status': return <StatusPage page={page}/>;
  case 'media': return <MediaPage page={page}/>;
  case 'info': return SIGNAL&&page.path==='/credits'?<CreditsOrientation entries={entries}/>:<InfoPage page={page}/>;
  case 'contact': return <ContactPage page={page}/>;
  case 'style-challenge': return <section className="style-prompt" data-testid="style-challenge"><span className="eyebrow">A PERSONAL CREATIVE PROMPT</span><h2>After the sunset.</h2><p>Build a look for an evening drive through Vice City. Pick pieces from the source-linked clothing directory, then save your own interpretation. This is an original companion prompt, not an official game challenge or a public voting contest.</p><Link to="/style/create" className="btn btn-peach" data-testid="challenge-create-look">Create your look</Link><Link to="/style/clothes" className="btn btn-ghost" data-testid="challenge-browse-clothes">Browse clothing</Link></section>;
  default: return <NotFound/>;
 }
}
// These route bodies and headings render without any catalogue records.
const independentPages = new Set(['hub','media','status','contact','cheats','style-challenge','money','quiz']);
export default function RoutePage() {
 const loc=useLocation();const path=canonicalPath(loc.pathname.replace(/\/$/,'')||'/');
 const page=PAGE_BY_PATH[path];
 const needsCatalogue=!page||(!independentPages.has(page.type)&&(page.type!=='info'||(SIGNAL&&path==='/credits')));
 const {data:entries,error,loading}=useApi(needsCatalogue?'/entries':null);const st=useStore();
 const entry=entries?.find(e=>e.path===path);
 useEffect(()=>{document.title=`${page?.title||((entry?.spoiler&&!st.spoilers)?'Story dossier':entry?.title)||'Explore'} · Leonida Companion`;},[page,entry,st.spoilers]);
 if(path!==loc.pathname)return <Navigate to={path+loc.search+loc.hash} replace/>;
 if(page?.type==='quiz')return <QuizPage/>;
 if(page?.type==='cheats')return <div data-testid="route-page-cheats"><PageHeading page={page} compact/><div className="directory-body"><CheatsPage/></div></div>;
 if(needsCatalogue&&error)return <DataError/>;
 if(needsCatalogue&&(loading||!entries))return <PageLoading/>;
 if(!page){if(entry)return <EntryDetail entry={entry} entries={entries}/>;const prefix=PAGES.some(p=>path.startsWith(p.path+'/'))||path.startsWith('/archive/');return prefix?<EarlierRecord path={path} entries={entries}/>:<NotFound/>;}
 if(page.type==='chapter'){const chapter=entries.find(e=>e.category==='missoes'&&e.chapter===page.chapter);return chapter?<EntryDetail entry={chapter} entries={entries}/>:<NotFound/>;}
 if(page.type==='hub')return <HubPage page={page}/>;
 if(page.path==='/radio')return <RadioPage page={page} entries={entries}/>;
 if(page.type==='catalogue'&&page.kind==='vehicles'&&!page.vehicleScans)return <VehicleCatalogue page={page} entries={entries}/>;
 if(page.type==='catalogue')return <Category page={page} entries={entries}/>;
 if(page.type==='map')return <MapPage page={page} entries={entries}/>;
 if(page.type==='game-completion')return <CompletionPage page={page} entries={entries}/>;
 if(page.type==='progress')return <ProgressPage page={page} entries={entries}/>;
 if(SIGNAL&&page.path==='/media')return <div className="directory-body sg-media-overview"><PageBody page={page} entries={entries}/></div>;
 if(SIGNAL&&page.path==='/media/videos')return <div className="directory-body sg-watch-page"><PageBody page={page} entries={entries}/></div>;
 const compact=page.presentation?.compact;
 return <div className={`sss-route sss-format-${page.presentation?.format||page.type}${SIGNAL&&page.path==='/credits'?' sg-credits-route':''}`} data-testid={`route-page-${page.type}`}><PageHeading page={page} compact={compact||SIGNAL&&page.path==='/credits'}/><div className="directory-body"><PageBody page={page} entries={entries}/></div></div>;
}
