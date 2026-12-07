import { Breadcrumb } from './kit';
import DossierReturn from './DossierReturn';
export default function GuideHeading({crumbs,title,description,media,credit,meta,children,testId,catalogueReturn=false,summaryId='page-description'}){
 return <header className={'cr-page-heading'+(media?' cr-page-heading-art':'')} data-testid={testId}>
  {media&&<figure className="cr-heading-image">{media}{credit&&<figcaption>{credit}</figcaption>}</figure>}
  <div className="cr-heading-content"><div className="cr-crumbs"><Breadcrumb items={crumbs}/>{catalogueReturn&&<DossierReturn/>}</div>{meta&&<div className="cr-heading-meta">{meta}</div>}<h1 data-testid="page-title">{title}</h1>{description&&<p data-testid={summaryId}>{description}</p>}{children}</div>
 </header>;
}
