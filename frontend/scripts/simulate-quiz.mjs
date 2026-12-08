import assert from 'node:assert/strict';
import {questions} from '../src/quiz/questions/bank.mjs';
import {createSession,currentQuestion,advanceSession,submitAnswer,skipQuestion,armQuestion,
 remainingMs,pauseSession,resumeSession,modeAvailability,summarizeSession,defaultProfile,recordResult,
 loadQuizState,saveQuizState,canResume,playerRecommendation} from '../src/quiz/engine.mjs';
import {knowledgeFromStorage,learnAnswers,observeQuestion,chooseAdaptive} from '../src/quiz/adaptive.mjs';

const total=Number(process.argv[2]||10000);
assert(Number.isInteger(total)&&total>=1&&total<=100000);
const clock=Date.UTC(2026,11,8);
const random=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;};
const levels=['Easy','Medium','Hard','Expert','Legendary'];
const baseKnowledge=knowledgeFromStorage(null);
const publicQuestions=questions.filter(q=>!q.spoiler);
const qById=new Map(questions.map(q=>[q.id,q]));
const mixed=['quick','quick','quick','standard','daily','survival','category','custom','custom','practice','review','legendary','quick','quick','quick','marathon50','marathon100'];
const speech=publicQuestions.find(q=>q.difficulty==='Medium');
const shown=observeQuestion(baseKnowledge,speech.id,'sample',clock);
assert.equal(observeQuestion(shown,speech.id,'sample',clock+100),shown);
const wrong={id:speech.id,category:speech.category,difficulty:speech.difficulty,correct:false,elapsedMs:2500,streak:0};
const trained=learnAnswers(shown,[wrong],'sample',clock).knowledge;
assert(trained.seen[speech.id].due>clock);
const recStart=playerRecommendation({knowledge:baseKnowledge},speech.category);
const strong=levels.map((difficulty)=>({...wrong,difficulty,correct:true}));
const smart=learnAnswers(baseKnowledge,[...strong,...strong,...strong,...strong],'training',clock).knowledge;
assert(levels.indexOf(playerRecommendation({knowledge:smart},speech.category))>levels.indexOf(recStart));
assert(playerRecommendation({knowledge:learnAnswers(smart,Array.from({length:16},()=>wrong),'later',clock+15).knowledge},speech.category)!==playerRecommendation({knowledge:smart},speech.category));
const runModes={},positions={tf:[0,0],mcq:[0,0,0,0]},ranksByMode={};
let freshAdaptive=0;
const stateStore={value:'',getItem:()=>stateStore.value,setItem:(_,value)=>{stateStore.value=value;}};
const seen=new Set(), totals={answered:0,correct:0,timeouts:0,skips:0,pauses:0,restores:0,spoilers:0,engineErrors:0};
let profile=defaultProfile();
for(let i=0;i<total;i++){
 const mode=i%89===0?'master':mixed[i%mixed.length];
 const rng=random(i+19);
 let now=clock+i*1000001;
 const spoilerAllowed=i%11===1;
 const category=publicQuestions[i%publicQuestions.length].category;
 const conf={mode,category,spoilers:spoilerAllowed,untimed:i%5===1,deferClock:i%4===0,
  targetCount:['custom','practice'].includes(mode)?8:undefined,
  reviewIds:mode==='review'?publicQuestions.slice(i%470,i%470+6).map(q=>q.id):undefined,profile};
 const m=modeAvailability(questions,conf);
 assert(m.enabled,mode);
 let session=createSession(questions,conf,{now,random:rng});
 assert.equal(session.order.length,m.count);
 assert.equal(new Set(session.order).size,m.count);
 if(!spoilerAllowed||mode==='daily')assert(session.order.every(id=>!qById.get(id).spoiler));
 const originalPlan=new Set(session.order),answered=new Set();
 let answerCount=0;
 while(session.phase!=='complete'){
  const q=currentQuestion(questions,session);
  assert(q);
  assert(!answered.has(q.id),'Repeated served question');
  if(!spoilerAllowed||mode==='daily')assert.equal(q.spoiler,false);
  answered.add(q.id);seen.add(q.id);
  if(!originalPlan.has(q.id)){assert(session.adaptive);freshAdaptive++;}
  positions[q.type][q.answer]++;
  const grades=ranksByMode[mode]??=Array(5).fill(0);
  grades[levels.indexOf(q.difficulty)]++;
  if(!session.clockArmed){
   assert.equal(remainingMs(session,now),null);
   assert.equal(submitAnswer(questions,session,q.answer,now),session);
   session=armQuestion(questions,session,++now,q.id);
   assert.equal(armQuestion(questions,session,now+100,q.id),session);
  }
  if(i%29===0&&answerCount===0){
   const initial=remainingMs(session,now);
   session=pauseSession(session,now);now+=20000;
   assert.equal(remainingMs(session,now),initial);
   assert.equal(submitAnswer(questions,session,q.answer,now),session);
   assert(saveQuizState(stateStore,{session,profile:defaultProfile()}));
   session=loadQuizState(stateStore).session;
   assert(canResume(questions,session,{spoilers:spoilerAllowed}));
   assert(!canResume(questions,{...session,score:session.score+1},{spoilers:spoilerAllowed}));
   session=resumeSession(session,now);
   assert.equal(remainingMs(session,now),initial);
   totals.pauses++;totals.restores++;
  }
  const action=rng();
  if(action<.06&&!session.untimed){
   now=session.deadline;
   session=submitAnswer(questions,session,q.answer,now);
   assert(session.answers.at(-1).timedOut);
   totals.timeouts++;
  } else if(action<.1) {
   session=skipQuestion(questions,session,++now);
   assert(session.answers.at(-1).skipped);
   totals.skips++;
  } else {
   const selection=action<.76?q.answer:(q.answer+1)%q.options.length;
   session=submitAnswer(questions,session,selection,++now);
   assert.equal(session.answers.at(-1).correct,selection===q.answer);
  }
  assert.equal(session.phase,'feedback');
  assert.equal(submitAnswer(questions,session,q.answer,now),session);
  totals.answered++; totals.correct+=Number(session.answers.at(-1).correct); totals.spoilers+=Number(q.spoiler);
  session=advanceSession(questions,session,++now,profile);
  answerCount++;
 }
 const result=summarizeSession(questions,session);
 assert(result&&result.total===answerCount);
 assert.equal(result.score,result.answers.reduce((n,a)=>n+a.score,0));
 assert(result.percentage>=0&&result.percentage<=100);
 if(mode==='survival')assert(session.errors===3||answerCount===m.count);
 if(i%37===0){
  profile=recordResult(profile,result);
  const old=profile.xp;
  profile=recordResult(profile,result);
  assert.equal(profile.xp,old);
 }
 runModes[mode]=(runModes[mode]||0)+1;
 if((i+1)%1000===0)console.error(`${i+1}/${total} completed sessions`);
}
assert.equal(seen.size,questions.length);
assert(Object.keys(runModes).length>=11);
assert(totals.timeouts>0&&totals.skips>0&&totals.restores>0&&freshAdaptive>0);
for(const counts of Object.values(positions)){
 const expected=counts.reduce((sum,n)=>sum+n,0)/counts.length;
 assert(counts.every(n=>Math.abs(n-expected)/expected<.05),'Positional distribution skew exceeded 5%');
}
console.log(JSON.stringify({sessions:total,questionBank:questions.length,uniqueSeen:seen.size,runModes,positions,ranksByMode,freshAdaptive,...totals},null,2));
