import {validateBank} from '../engine.mjs';
import {coreQuestions} from './rockstar-core.mjs';
import {patchQuestions} from './patches.mjs';
import {newswireQuestions} from './newswire.mjs';
import {revisedChoices} from './choiceReview.mjs';

const normalized=value=>String(value??'').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const byId=new Set(),byPrompt=new Set(),factIds=new Set(),verified=[],held=[];
const sourceStatusOk=source=>source?.status==null||source.status==='verified';
for(const original of [...coreQuestions,...patchQuestions,...newswireQuestions]){
 const q=revisedChoices[original.id]?{...original,...revisedChoices[original.id]}:original;
 const prompt=normalized(q?.prompt);
 const fact=normalized(q?.source?.factId||[q?.source?.url,q?.source?.evidence,q?.explanation].join(' '));
 const invalid=validateBank([q]);
 const hold=invalid[0]??(!sourceStatusOk(q?.source)?'Official evidence needs editorial review':
  byId.has(q.id)?'Duplicate identifier':byPrompt.has(prompt)?'Duplicate normalized prompt':
  fact&&factIds.has(fact)?'Duplicate fact or evidence':null);
 if(hold){
  held.push({id:q?.id??'unknown',reason:hold});
  continue;
 }
 byId.add(q.id);byPrompt.add(prompt);if(fact)factIds.add(fact);
 verified.push(Object.freeze(q));
}
export const questions=Object.freeze(verified);
export const quarantinedQuestions=Object.freeze(held);
