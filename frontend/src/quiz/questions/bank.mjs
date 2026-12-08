import {validateBank} from '../engine.mjs';
import {coreQuestions} from './rockstar-core.mjs';
import {patchQuestions} from './patches.mjs';
import {newswireQuestions} from './newswire.mjs';
import {revisedChoices} from './choiceReview.mjs';

const normalized=value=>String(value??'').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const byId=new Set(),byPrompt=new Set(),factIds=new Set(),verified=[],held=[];
for(const original of [...coreQuestions,...patchQuestions,...newswireQuestions]){
 const q=revisedChoices[original.id]?{...original,...revisedChoices[original.id]}:original;
 const prompt=normalized(q?.prompt);
 const fact=normalized(q?.source?.factId||[q?.source?.url,q?.source?.evidence,q?.explanation].join(' '));
 const invalid=validateBank([q]);
 if(invalid.length||byId.has(q.id)||byPrompt.has(prompt)||(fact&&factIds.has(fact))||q.source?.status==='quarantined'){
  held.push({id:q?.id??'unknown',reason:invalid[0]??'Duplicate evidence, duplicate prompt or editorial hold'});
  continue;
 }
 byId.add(q.id);byPrompt.add(prompt);if(fact)factIds.add(fact);
 verified.push(Object.freeze(q));
}
export const questions=Object.freeze(verified);
export const quarantinedQuestions=Object.freeze(held);
