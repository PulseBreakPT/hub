const LEVELS=['Easy','Medium','Hard','Expert','Legendary'];
const MAX_ITEMS=2400;
const MINUTE=60000;
const DAY=1440*MINUTE;
const maxTime=8640000000000000;
const safeKey=k=>typeof k==='string'&&k.length>0&&k.length<=160&&!['constructor','prototype','__proto__'].includes(k);
const int=(n,max=1000000)=>Number.isFinite(n)?Math.min(max,Math.max(0,Math.floor(n))):0;
const timestamp=n=>int(n,maxTime);
const own=(o,k)=>o&&Object.hasOwn(o,k)?o[k]:undefined;
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const clean=s=>String(s??'').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const tokens=(s)=>(' '+clean(s)+' ');
const notGeneric=s=>s.length>=8&&!['true','false','chapter 1','chapter 2','chapter 3','chapter 4','chapter 5'].includes(s);
const retentionGap=(misses)=> Math.min(24*60/2,30*2**Math.min(4,Math.max(0,misses-1)))*MINUTE;

export function knowledgeFromStorage(src) {
 const result={seen:{},ranks:{},byCategory:{}};
 if(!src||typeof src!=='object')return result;
 for(const [id,value] of Object.entries(src.seen??{}).slice(0,MAX_ITEMS)) {
  if(!safeKey(id)||!value||typeof value!=='object')continue;
  const item={
   shown:int(value.shown),tries:int(value.tries),correct:int(value.correct),
   misses:int(value.misses),lastShown:timestamp(value.lastShown),lastAnswer:timestamp(value.lastAnswer),due:timestamp(value.due),
   lastRun:safeKey(value.lastRun)?value.lastRun:'',awardGiven:value.awardGiven===true,lastCorrect:typeof value.lastCorrect==='boolean'?value.lastCorrect:null,
  };
  if(item.correct>item.tries||item.misses>item.tries)continue;
  result.seen[id]=item;
 }
 for(const level of LEVELS){
  const n=own(src.ranks,level);
  if(n)result.ranks[level]={tries:int(n.tries),correct:Math.min(int(n.tries),int(n.correct))};
 }
 for(const [category,n] of Object.entries(src.byCategory??{}).slice(0,128)){
  if(safeKey(category)&&n&&typeof n==='object')
   result.byCategory[category]={tries:int(n.tries),correct:Math.min(int(n.tries),int(n.correct)),elapsed:int(n.elapsed,Number.MAX_SAFE_INTEGER),
    recent:Array.isArray(n.recent)?n.recent.filter(x=>typeof x==='boolean').slice(-16):[]};
 }
 return result;
}

const baseline=()=>({shown:0,tries:0,correct:0,misses:0,lastShown:0,lastAnswer:0,due:0,lastRun:'',awardGiven:false,lastCorrect:null});
export function observeQuestion(knowledge,id,run,now) {
 if(!safeKey(id)||!safeKey(run)||!Number.isFinite(now))return knowledge;
 const old=own(knowledge.seen,id)||baseline();
 if(old.lastRun===run)return knowledge;
 const seen={...knowledge.seen,[id]:{...old,shown:old.shown+1,lastShown:timestamp(now),lastRun:run}};
 const keys=Object.keys(seen);
 if(keys.length>MAX_ITEMS) {
  keys.sort((a,b)=>seen[a].lastShown-seen[b].lastShown);
  for(const key of keys.slice(0,keys.length-MAX_ITEMS))delete seen[key];
 }
 return {...knowledge,seen};
}

export function learnAnswers(knowledge,answers,run,now,{awardXP=true}={}) {
 let next=knowledge;
 let awardCount=0,xp=0;
 for(const a of answers){
  if(!safeKey(a?.id)||!safeKey(a?.category)||!LEVELS.includes(a.difficulty)||typeof a.correct!=='boolean')continue;
  next=observeQuestion(next,a.id,run,now);
  const old=own(next.seen,a.id)||baseline();
  const firstOnThisFact=awardXP&&a.correct&&!old.awardGiven;
  if(firstOnThisFact){awardCount++;xp+=8*(LEVELS.indexOf(a.difficulty)+1)+Math.min(int(a.streak),10);}
  const misses=old.misses+Number(!a.correct);
  const due=now+(a.correct?DAY*Math.min(14,2**Math.min(4,old.correct)):retentionGap(misses));
  const oldRank=own(next.ranks,a.difficulty)||{tries:0,correct:0};
  const oldCat=own(next.byCategory,a.category)||{tries:0,correct:0,elapsed:0,recent:[]};
  const recent=[...oldCat.recent,a.correct].slice(-16);
  next={...next,
   seen:{...next.seen,[a.id]:{...old,tries:old.tries+1,correct:old.correct+Number(a.correct),misses,
    lastAnswer:timestamp(now),lastCorrect:a.correct,awardGiven:old.awardGiven||firstOnThisFact,due:timestamp(due)}},
   ranks:{...next.ranks,[a.difficulty]:{tries:oldRank.tries+1,correct:oldRank.correct+Number(a.correct)}},
   byCategory:{...next.byCategory,[a.category]:{tries:oldCat.tries+1,correct:oldCat.correct+Number(a.correct),
    elapsed:oldCat.elapsed+int(a.elapsedMs,30*MINUTE),recent}},
  };
 }
 return {knowledge:next,xp,awardCount};
}

export function recommendation(knowledge={byCategory:{},ranks:{}},category,priorAnswers=[]){
 const cat=own(knowledge.byCategory,category);
 let rank=0;
 for(const [i,level] of LEVELS.entries()){
  const data=own(knowledge.ranks,level);
  if(data?.tries>=4&&data.correct/data.tries>=.72)rank=i;
 }
 // One level higher is investigated, but a small sample never leaps multiple bands.
 let desired=Math.min(LEVELS.length-1,rank+1);
 if(cat?.recent?.length>=4){
  const accuracy=cat.recent.filter(Boolean).length/cat.recent.length;
  if(accuracy<.45)desired--;
 }
 const recent=priorAnswers.slice(-6);
 if(recent.length>=3){
  const accuracy=recent.filter(a=>a.correct).length/recent.length;
  if(accuracy>=.83)desired++;
  else if(accuracy<.45)desired--;
 }
 return LEVELS[clamp(desired,0,4)];
}

const clueCache=new WeakMap();
function clueWords(q){
 if(!Object.isFrozen(q))return {answer:clean(q.options?.[q.answer]),clue:tokens(q.explanation)};
 let item=clueCache.get(q);
 if(!item){item={answer:clean(q.options?.[q.answer]),clue:tokens(q.explanation)};clueCache.set(q,item);}
 return item;
}
export function announcesAnswer(previous,next){
 if(!previous||!next)return false;
 const {answer}=clueWords(next);
 if(!notGeneric(answer))return false;
 return clueWords(previous).clue.includes(' '+answer+' ');
}

function priority(question,knowledge,now,prior){
 const item=own(knowledge.seen,question.id);
 const desired=LEVELS.indexOf(recommendation(knowledge,question.category,prior));
 const distance=Math.abs(desired-LEVELS.indexOf(question.difficulty));
 const difficult=Math.pow(.61,distance);
 let recency=6;
 if(item?.lastCorrect===false&&item.due<=now)recency=4.5;
 else if(item?.shown)recency=item.lastShown+30*MINUTE>now?.08:!item.tries?5:item.due<=now?1.4:.38;
 const category=own(knowledge.byCategory,question.category);
 const weakness=category?.tries>=4?1+(1-category.correct/category.tries)*.6:1;
 return Math.max(.001,difficult*recency*weakness);
}

export function chooseAdaptive(questions,{count,knowledge,now,random,prior=[],last=null}){
 const k=knowledge??knowledgeFromStorage(null);
 const remaining=questions.slice();
 const usedByCategory=Object.create(null),picked=[];
 const weights=new Map(remaining.map(q=>[q.id,priority(q,k,now,prior)]));
 while(picked.length<count&&remaining.length){
  const min=remaining.reduce((v,q)=>Math.min(v,usedByCategory[q.category]??0),Infinity);
  const cleanIndices=remaining.map((q,i)=>({i,q})).filter(({q})=>(usedByCategory[q.category]??0)===min);
  const constrained=cleanIndices.filter(({q})=>!announcesAnswer(picked.at(-1)??last,q));
  const candidates=constrained.length?constrained:cleanIndices;
  const tagged=candidates.map(({q,i})=>({i,w:weights.get(q.id)}));
  const sum=tagged.reduce((s,x)=>s+x.w,0);
  let split=clamp(random(),0,.999999999)*sum;
  const winner=tagged.find(({w})=>(split-=w)<0)??tagged.at(-1);
  const [pickedItem]=remaining.splice(winner.i,1);
  usedByCategory[pickedItem.category]=(usedByCategory[pickedItem.category]??0)+1;
  picked.push(pickedItem);
 }
 return picked;
}
