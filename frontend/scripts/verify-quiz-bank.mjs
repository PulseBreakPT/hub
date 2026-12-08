import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {questions,quarantinedQuestions} from '../src/quiz/questions/bank.mjs';
const statsURL=new URL('../src/quiz/questions/stats.json',import.meta.url);
const knownDifficulties=new Set(['Easy','Medium','Hard','Expert','Legendary']);
const norm=value=>value.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const seenIds=new Set(),seenPrompts=new Set(),sources=new Set(),categories=new Set();
const counts={total:0,withoutSpoilers:0,tf:0,mcq:0};
for(const item of questions){
 const {id,type,prompt,options,answer,source,explanation,difficulty,spoiler,category}=item;
 assert.match(id,/^[a-z0-9][a-z0-9-]*$/);
 assert(!seenIds.has(id),'Duplicate ID: '+id);seenIds.add(id);
 const normalized=norm(prompt);
 assert(normalized.length>12&&!seenPrompts.has(normalized),'Empty or duplicated question: '+id);seenPrompts.add(normalized);
 assert(type==='tf'||type==='mcq',id);
 assert(options.length===(type==='tf'?2:4),id);
 assert(options.every(x=>typeof x==='string'&&x.trim()===x&&x.length>0),id);
 assert(new Set(options.map(norm)).size===options.length,'Duplicate answer choice: '+id);
 assert(Number.isInteger(answer)&&answer>=0&&answer<options.length,id);
 if(type==='mcq'){
  const correctLength=options[answer].length;
  const maxDistractor=Math.max(...options.filter((_,index)=>index!==answer).map(value=>value.length));
  assert(!(correctLength>maxDistractor*1.65&&correctLength-maxDistractor>10),'Obvious length cue: '+id);
 }
 if(type==='tf')assert.deepEqual(options,['True','False'],id);
 assert(explanation.trim().length>=20,id);
 assert(knownDifficulties.has(difficulty)&&category.trim()&&typeof spoiler==='boolean',id);
 const u=new URL(source.url);
 assert(u.protocol==='https:'&&u.hostname.split('.').slice(-2).join('.')==='rockstargames.com'
  &&!u.username&&!u.password&&u.pathname.length>1, 'Non-Rockstar source: '+id);
 assert(source.evidence.trim().length>=15,id);
 assert.match(source.checked,/^\d{4}-\d{2}-\d{2}$/);
 assert(Number.isFinite(Date.parse(source.checked)),id);
 sources.add(u.origin+u.pathname);categories.add(category);
 counts.total++;counts[type]++;if(!spoiler)counts.withoutSpoilers++;
}
assert(counts.tf>=300&&counts.mcq>=300,JSON.stringify({error:'Release bank is below the requested threshold',counts,quarantinedQuestions}));
const encoded=JSON.stringify(counts,null,2)+'\n';
if(process.argv.includes('--write-stats'))writeFileSync(statsURL,encoded);
else assert.equal(readFileSync(statsURL,'utf8'),encoded,'Homepage count does not match the quiz bank');
console.log(JSON.stringify({...counts,sources:sources.size,categories:[...categories]}));
