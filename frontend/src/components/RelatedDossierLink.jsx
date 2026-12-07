import { Link, useLocation } from 'react-router-dom';
import { PAGE_BY_PATH } from '../lib/site';
import { followDossierState } from '../lib/dossierReturn.mjs';

// Preserve the original result, not the related card being opened.
export default function RelatedDossierLink({ to, ...props }) {
 const location=useLocation();
 return <Link {...props} to={to} state={followDossierState(location,PAGE_BY_PATH,to)}/>;
}
