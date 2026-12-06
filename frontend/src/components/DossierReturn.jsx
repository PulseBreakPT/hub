import { useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PAGE_BY_PATH } from '../lib/site';
import { dossierHistoryDistance, requestResultFocus, validDossierReturn } from '../lib/dossierReturn.mjs';

export default function DossierReturn() {
 const location=useLocation(),navigate=useNavigate(),last=useRef(null);
 const given=validDossierReturn(location,PAGE_BY_PATH);
 if(given)last.current=given;
 const origin=last.current;
 if(!origin||origin.target!==location.pathname.replace(/\/$/,''))return null;
 const back=()=>{
  const delta=dossierHistoryDistance(origin,window.history.state?.idx);
  if(delta){
   requestResultFocus(origin);
   navigate(-delta);
  }else{
   navigate(origin.from+origin.search,{replace:true,state:{restoreDossierScroll:origin.scrollY,restoreDossierFocus:origin.slug}});
  }
 };
 return <button type="button" className="btn btn-ghost" data-testid="dossier-back-to-results" onClick={back}>
  <ArrowLeft size={16} aria-hidden="true"/>Back to results
 </button>;
}
