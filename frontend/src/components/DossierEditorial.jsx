import { ArrowUpRight } from 'lucide-react';

function Emphasis({ text }) {
 return text.split(/(\*\*[^*]+\*\*)/).map((part,i)=>
  part.startsWith('**')&&part.endsWith('**')?<strong key={i}>{part.slice(2,-2)}</strong>:part);
}

export default function DossierEditorial({ article, recording, hideLede }) {
 return <div className="radio-story-copy" data-testid="dossier-editorial">
  {!hideLede&&<p className="dossier-summary" data-testid="entry-summary"><Emphasis text={article.lede}/></p>}
  {article.sections.map(([heading,paragraph])=><section className="dossier-section" key={heading}>
   <h2>{heading}</h2><p><Emphasis text={paragraph}/></p>
   {recording&&<a className="text-link-row" href={recording} target="_blank" rel="noreferrer">Watch this recorded run <ArrowUpRight size={16} aria-hidden="true"/></a>}
  </section>)}
 </div>;
}
