import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACHIEVEMENTS,DIFFICULTIES,STORAGE_KEY,advanceSession,armQuestion,availableQuestions,canResume,createSession,
  currentQuestion,defaultProfile,isOfficialSource,loadQuizState,modeAvailability,questionTimeMs,
  pauseSession,recordResult,remainingMs,resumeSession,saveQuizState,skipQuestion,submitAnswer,summarizeSession,validateBank,
} from './engine.mjs';

const fixtures=Array.from({length:120},(_,i)=>({
  id:'fixture-'+i,type:i%2?'mcq':'tf',prompt:'Test-only question '+i+'?',
  options:i%2?['Alpha','Beta','Gamma','Delta']:['True','False'],answer:i%2?3:1,
  explanation:'Synthetic fixture; not shipped as editorial data.',
  source:{url:'https://www.rockstargames.com/VI',evidence:'Fixture metadata only',checked:'2026-12-08'},
  category:i%3===0?'Story':'World',difficulty:DIFFICULTIES[i%5],spoiler:i%7===0,
}));
const at=Date.UTC(2026,11,8);
const play=(bank,session,answerChoice)=>{
  let state=session,now=at;
  while (state.phase!=='complete'){
    const q=currentQuestion(bank,state);
    const selection=answerChoice(q,state);
    state=submitAnswer(bank,state,selection,++now);
    assert.equal(state.phase,'feedback');
    state=advanceSession(bank,state,++now);
  }
  return state;
};
test('only official HTTPS sources, real review dates and valid unique items pass the metadata gate',()=>{
  assert.equal(isOfficialSource('https://support.rockstargames.com/VI'),true);
  for (const url of ['https://rockstargames.com.evil.test/VI','http://rockstargames.com/VI',
      'https://rockstargames.com@evil.test/VI','https://evil.test/?rockstargames.com',
      'https://rockstargames.com:1212/VI']) assert.equal(isOfficialSource(url),false,url);
  assert.deepEqual(validateBank(fixtures),[]);
  assert.equal(validateBank([...fixtures,fixtures[0]]).length,2);
  assert.match(validateBank([{...fixtures[0],source:{...fixtures[0].source,checked:'2026-02-31'}}])[0],/date/);
  assert.match(validateBank([{...fixtures[0],options:['yes','no']}])[0],/choices/);
});
test('all modes honor counts, category, difficulty, spoiler and review restrictions',()=>{
  const counts={quick:10,standard:25,marathon50:50,marathon100:100,category:10,
    survival:120,daily:10,legendary:24,practice:120,master:120,review:2};
  for (const [mode,count] of Object.entries(counts)) {
    const s=createSession(fixtures,{mode,category:'Story',spoilers:true,reviewIds:['fixture-1','fixture-2']},{now:at});
    assert.ok(s,mode);
    assert.equal(s.order.length,count,mode);
    const chosen=fixtures.filter(q=>s.order.includes(q.id));
    if (mode==='daily') assert.ok(chosen.every(q=>!q.spoiler));
    if (mode==='legendary') assert.ok(chosen.every(q=>q.difficulty==='Legendary'));
    if (mode==='category') assert.ok(chosen.every(q=>q.category==='Story'));
    if (mode==='practice'||mode==='review') assert.equal(s.untimed,true);
  }
  assert.equal(createSession(fixtures.slice(0,8),{mode:'quick'},{now:at}),null);
  assert.equal(createSession(fixtures,{mode:'category',category:'Unknown'},{now:at}),null);
  assert.deepEqual(modeAvailability(fixtures.slice(1,5),{mode:'standard'}),{
    available:4,required:25,count:0,enabled:false,
  });
  assert.equal(availableQuestions([...fixtures,fixtures[5]],{spoilers:true}).length,120);
});
test('answer positions are balanced separately across question formats and choices remain correct',()=>{
  const s=createSession(fixtures,{mode:'master',spoilers:true},{now:at,random:()=>0.42});
  assert.equal(new Set(s.order).size,120);
  const positionBySize={};
  for (let index=0;index<s.order.length;index++){
    const q=currentQuestion(fixtures,{...s,index});
    const original=fixtures.find(x=>x.id===q.id);
    assert.equal(q.options[q.answer],original.options[original.answer]);
    const freq=positionBySize[q.options.length] ||= Array(q.options.length).fill(0);
    freq[q.answer]++;
  }
  for(const counts of Object.values(positionBySize)) assert.ok(Math.max(...counts)-Math.min(...counts)<=1);
});
test('daily questions and option order are seeded by UTC date, not input ordering or spoilers preference',()=>{
  const a=createSession(fixtures,{mode:'daily',spoilers:true},{now:at+21000,random:()=>0.1});
  const b=createSession(fixtures.slice().reverse(),{mode:'daily',untimed:true},{now:at+48000,random:()=>0.9});
  assert.equal(a.date,'2026-12-08');
  assert.deepEqual(a.order,b.order);
  assert.deepEqual(a.optionOrders,b.optionOrders);
  assert.notDeepEqual(a.order,createSession(fixtures,{mode:'daily'},{now:at+86400000}).order);
});
test('timer budgets 180 words/minute plus difficulty and choice overhead; timed answer cannot sneak past deadline',()=>{
  const q={...fixtures[1],prompt:'One two three four five six',options:['a','b','c','d'],difficulty:'Hard'};
  assert.equal(questionTimeMs(q),21334);
  assert.deepEqual(DIFFICULTIES.map(difficulty=>questionTimeMs({...q,difficulty})-3334),[8000,13000,18000,23000,33000]);
  assert.ok(questionTimeMs({...q,difficulty:'Legendary'})>questionTimeMs(q));
  assert.ok(questionTimeMs({...q,prompt:q.prompt.repeat(8)})>questionTimeMs(q));
  const s=createSession(fixtures,{mode:'quick'},{now:at});
  assert.ok(remainingMs(s,at)>0);
  assert.equal(submitAnswer(fixtures,s,null,at),s);
  const late=submitAnswer(fixtures,s,currentQuestion(fixtures,s).answer,s.deadline);
  assert.equal(late.phase,'feedback');
  assert.equal(late.answers[0].timedOut,true);
  assert.equal(late.answers[0].correct,false);
  assert.equal(late.answers[0].elapsedMs,currentQuestion(fixtures,s).timerMs);
  assert.equal(submitAnswer(fixtures,late,0,s.deadline),late);
  const next=advanceSession(fixtures,late,s.deadline+2000);
  assert.equal(next.index,1);
  assert.ok(next.deadline>s.deadline);
});
test('untimed mode ignores deadline, scores without an artificial speed bonus and preserves history',()=>{
  const s=createSession(fixtures,{mode:'practice'},{now:at});
  const q=currentQuestion(fixtures,s);
  const later=submitAnswer(fixtures,s,q.answer,at+200000);
  assert.equal(remainingMs(later,at+200000),null);
  assert.equal(later.answers[0].correct,true);
  assert.equal(later.answers[0].elapsedMs,200000);
});
test('survival ends on the third wrong answer, with both explanations and review IDs available via bank',()=>{
  const s=createSession(fixtures,{mode:'survival'},{now:at});
  const final=play(fixtures,s,q=>(q.answer+1)%q.options.length);
  const result=summarizeSession(fixtures,final);
  assert.equal(result.total,3);
  assert.equal(result.correct,0);
  assert.equal(result.wrongIds.length,3);
  assert.equal(result.rank,'Rookie');
  assert.ok(result.answers.every(a=>a.options[a.correctIndex]));
  assert.deepEqual(availableQuestions(fixtures,{mode:'review',reviewIds:result.wrongIds}).map(q=>q.id).sort(),[...result.wrongIds].sort());
});
test('a scored streak earns XP, per-category stats, rank and achievements; replaying the same result is idempotent',()=>{
  const s=createSession(fixtures,{mode:'quick'},{now:at});
  const final=play(fixtures,s,q=>q.answer);
  const result=summarizeSession(fixtures,final);
  assert.equal(result.total,10);
  assert.equal(result.percentage,100);
  assert.equal(result.bestStreak,10);
  assert.equal(result.rank,'Legendary');
  assert.equal(result.wrongIds.length,0);
  assert.ok(result.xp>0);
  assert.equal(Object.values(result.byCategory).reduce((sum,c)=>sum+c.correct,0),10);
  const next=recordResult(defaultProfile(),result);
  assert.equal(next.history.length,1);
  assert.equal(next.finished,1);
  assert.ok(next.achievements.every(id=>ACHIEVEMENTS[id]));
  assert.ok(next.achievements.includes('flawless-ten'));
  assert.deepEqual(recordResult(next,result),next);
});
test('daily replays cannot award XP or count another completion even if timer setting changes',()=>{
  const result=config=>summarizeSession(fixtures,play(fixtures,createSession(fixtures,{mode:'daily',...config},{now:at}),q=>q.answer));
  const a=recordResult(defaultProfile(),result({}));
  const b=recordResult(a,result({untimed:true}));
  assert.equal(a.xp,b.xp);
  assert.equal(b.dailyCompleted,1);
  assert.ok(Object.hasOwn(b.records,'daily:timed'));
  assert.ok(Object.hasOwn(b.records,'daily:untimed'));
});
test('persisted session resumes with deadline and order intact, rejecting bank revisions and spoiler-setting changes',()=>{
  const kv=new Map();
  const storage={getItem:k=>kv.get(k),setItem:(k,v)=>kv.set(k,v)};
  const original=createSession(fixtures,{mode:'master',spoilers:true},{now:at});
  assert.equal(saveQuizState(storage,{session:original,profile:defaultProfile()}),true);
  const saved=loadQuizState(storage);
  assert.deepEqual(saved.session,original);
  assert.equal(canResume(fixtures,saved.session,{spoilers:false}),false);
  assert.equal(canResume(fixtures,saved.session,{spoilers:true}),true);
  const changed=fixtures.map(q=>q.id===original.order[0]?{...q,prompt:'different'}:q);
  assert.equal(canResume(changed,saved.session,{spoilers:true}),false);
  kv.set(STORAGE_KEY,'{broken');
  assert.equal(loadQuizState(storage).session,null);
  assert.equal(saveQuizState({setItem:()=>{throw Error('disabled');}},{session:original,profile:defaultProfile()}),false);
});

test('quick and daily runs cover distinct categories before repeating a category',()=>{
  const skewed=fixtures.map((q,i)=>({...q,spoiler:false,category:i<112?'Radio':'Category '+i}));
  for (const mode of ['quick','daily','master']) {
    const s=createSession(skewed,{mode},{now:at,random:()=>0.42});
    const firstNine=s.order.slice(0,9).map(id=>skewed.find(q=>q.id===id).category);
    assert.equal(new Set(firstNine).size,9,mode);
    assert.equal(s.order.length,mode==='master'?120:10);
  }
});

test('pause freezes a timed question through storage and resume excludes the entire paused duration',()=>{
  const original=createSession(fixtures,{mode:'quick'},{now:at});
  const pauseAt=at+3000;
  const paused=pauseSession(original,pauseAt);
  assert.equal(paused.phase,'question');
  assert.equal(paused.pausedAt,pauseAt);
  const reopenedAt=pauseAt+120000;
  assert.equal(remainingMs(paused,reopenedAt),remainingMs(original,pauseAt));
  assert.equal(submitAnswer(fixtures,paused,0,reopenedAt),paused);
  assert.equal(skipQuestion(fixtures,paused,reopenedAt),paused);
  assert.equal(pauseSession(original,original.deadline),original);
  const kv=new Map();
  const storage={getItem:k=>kv.get(k),setItem:(k,v)=>kv.set(k,v)};
  assert.equal(saveQuizState(storage,{session:paused,profile:defaultProfile()}),true);
  const saved=loadQuizState(storage).session;
  assert.ok(canResume(fixtures,saved));
  const resumed=resumeSession(saved,reopenedAt);
  assert.equal(resumed.pausedAt,null);
  assert.equal(remainingMs(resumed,reopenedAt),remainingMs(original,pauseAt));
  assert.equal(resumed.startedAt,original.startedAt+120000);
  const done=submitAnswer(fixtures,resumed,currentQuestion(fixtures,resumed).answer,reopenedAt+250);
  assert.equal(done.answers[0].elapsedMs,3250);
  assert.equal(done.answers[0].correct,true);
});
test('untimed pause excludes paused time from performance statistics',()=>{
  const original=createSession(fixtures,{mode:'practice'},{now:at});
  const paused=pauseSession(original,at+2000);
  const resumed=resumeSession(paused,at+8000);
  assert.equal(remainingMs(resumed,at+9000),null);
  const answered=submitAnswer(fixtures,resumed,currentQuestion(fixtures,resumed).answer,at+9000);
  assert.equal(answered.answers[0].elapsedMs,3000);
});
test('skip records one unanswered error, survives the feedback screen and participates in review and survival loss',()=>{
  let session=createSession(fixtures,{mode:'survival'},{now:at});
  for(let i=0;i<3;i++){
    const now=at+1000+i*200;
    const before=session;
    session=skipQuestion(fixtures,session,now);
    assert.equal(session.phase,'feedback');
    assert.equal(session.errors,i+1);
    assert.equal(session.answers[i].skipped,true);
    assert.equal(session.answers[i].timedOut,false);
    assert.equal(session.answers[i].selected,null);
    assert.equal(session.answers[i].score,0);
    assert.equal(session.answers[i].id,before.order[i]);
    assert.equal(skipQuestion(fixtures,session,now),session);
    session=advanceSession(fixtures,session,now+1);
  }
  assert.equal(session.phase,'complete');
  const results=summarizeSession(fixtures,session);
  assert.equal(results.total,3);
  assert.deepEqual(results.wrongIds,session.order.slice(0,3));
  assert.equal(availableQuestions(fixtures,{mode:'review',reviewIds:results.wrongIds}).length,3);
});
test('custom and practice support strict optional difficulty, question type and count; fixed modes ignore them',()=>{
  const filters={difficulty:'Legendary',questionType:'tf',targetCount:8};
  for (const mode of ['custom','practice']) {
    const s=createSession(fixtures,{...filters,mode},{now:at});
    assert.ok(s);
    assert.equal(s.order.length,8);
    assert.deepEqual(s.filters,filters);
    for(let index=0;index<s.order.length;index++){
      const q=currentQuestion(fixtures,{...s,index});
      assert.equal(q.difficulty,'Legendary');
      assert.equal(q.type,'tf');
    }
    assert.equal(s.untimed,mode==='practice');
    assert.equal(createSession(fixtures,{...filters,mode,targetCount:99},{now:at}),null);
    assert.equal(createSession(fixtures,{...filters,mode,targetCount:0},{now:at}),null);
  }
  const quick=createSession(fixtures,{...filters,mode:'quick'},{now:at});
  const daily=createSession(fixtures,{...filters,mode:'daily'},{now:at});
  assert.equal(quick.order.length,10);
  assert.equal(daily.order.length,10);
  assert.equal(quick.filters,null);
  assert.equal(daily.filters,null);
});

test('deferred timer only arms once for the fully presented question and rejects stale post-paint callbacks',()=>{
  let session=createSession(fixtures,{mode:'quick',deferClock:true},{now:at});
  const first=currentQuestion(fixtures,session);
  assert.equal(session.clockArmed,false);
  assert.equal(session.startedAt,null);
  assert.equal(session.deadline,null);
  assert.equal(remainingMs(session,at+8000),null);
  assert.equal(submitAnswer(fixtures,session,first.answer,at+8000),session);
  assert.equal(skipQuestion(fixtures,session,at+8000),session);
  assert.equal(pauseSession(session,at+8000),session);
  assert.equal(canResume(fixtures,session),true);
  assert.equal(armQuestion(fixtures,session,at+8000,'stale-id'),session);
  session=armQuestion(fixtures,session,at+8000,first.id);
  assert.equal(session.clockArmed,true);
  assert.equal(session.startedAt,at+8000);
  assert.equal(session.deadline,at+8000+first.timerMs);
  assert.equal(armQuestion(fixtures,session,at+12000,first.id),session);
  session=submitAnswer(fixtures,session,first.answer,at+12500);
  assert.equal(session.answers[0].elapsedMs,4500);
  session=advanceSession(fixtures,session,at+13000);
  assert.equal(session.clockArmed,false);
  assert.equal(armQuestion(fixtures,session,at+16000,first.id),session);
  const second=currentQuestion(fixtures,session);
  session=armQuestion(fixtures,session,at+16000,second.id);
  assert.equal(session.startedAt,at+16000);
  assert.equal(session.deadline,at+16000+second.timerMs);
});

test('actual XP is earned once per correct fact outside practice; practice does not consume eligibility',()=>{
 const cfg={spoilers:true};
 const practice=createSession(fixtures,{...cfg,mode:'practice'},{now:at,random:()=>.45});
 const attempt=(profile,session)=>recordResult(profile,summarizeSession(fixtures,play(fixtures,session,q=>q.answer)));
 const afterPractice=attempt(defaultProfile(),practice);
 assert.equal(afterPractice.xp,0);
 const scored=createSession(fixtures,{...cfg,mode:'quick'},{now:at,random:()=>.52});
 const afterScore=attempt(afterPractice,scored);
 assert(afterScore.xp>0);
 const afterRetry=attempt(afterScore,{...scored,id:scored.id+'-retry'});
 assert.equal(afterRetry.xp,afterScore.xp);
 assert.equal(afterRetry.history[0].xp,0);
});

test('tampering with stored answer totals invalidates a resumed round',()=>{
 const s=createSession(fixtures,{mode:'quick'},{now:at});
 const a=submitAnswer(fixtures,s,currentQuestion(fixtures,s).answer,at+500);
 assert(canResume(fixtures,a));
 assert(!canResume(fixtures,{...a,answers:[{...a.answers[0],score:a.score+20}]}));
 assert(!canResume(fixtures,{...a,errors:1}));
});

test('stale UI events cannot answer the next question or run a clock backwards',()=>{
  let s=createSession(fixtures,{mode:'quick'},{now:at});
  const first=currentQuestion(fixtures,s);
  assert.equal(submitAnswer(fixtures,s,first.answer,at-1,first.id),s);
  s=advanceSession(fixtures,submitAnswer(fixtures,s,first.answer,at+1,first.id),at+2);
  assert.equal(submitAnswer(fixtures,s,0,at+4,first.id),s);
  assert.equal(skipQuestion(fixtures,s,at+4,first.id),s);
  assert.equal(remainingMs(s,at-2000),currentQuestion(fixtures,s).timerMs);
  const paused=pauseSession(s,at+10);
  assert.equal(resumeSession(paused,at+3),paused);
});

test('saved timer and round settings cannot extend the reading budget or change category',()=>{
  const s=createSession(fixtures,{mode:'category',category:'Story'},{now:at});
  assert(canResume(fixtures,s));
  for (const edited of [{deadline:s.deadline+1},{startedAt:at-1},{category:'World'},{date:'2020-01-01'}])
    assert(!canResume(fixtures,{...s,...edited}));
  const padded=createSession(fixtures,{mode:'standard'},{now:at});
  assert(!canResume(fixtures,{...padded,mode:'quick'}));
});

test('adaptive sessions introduce unstaged questions without changing the slots or repeating a served question',()=>{
  const bank=Array.from({length:50},(_,i)=>({...fixtures[1],id:'adaptive-'+i,
    prompt:'Unique adaptive prompt '+i,options:['P'+i,'P'+(i+50),'P'+(i+100),'P'+(i+150)],
    difficulty:DIFFICULTIES[i%5]}));
  let foundReserve=false;
  for(let trial=0;trial<8;trial++){
    let clock=at+trial*100000;
    let s=createSession(bank,{mode:'custom',targetCount:8},{now:clock,random:()=>.1+trial/12});
    const staged=new Set(s.order),served=new Set();
    const planned=s.order.map((_,index)=>currentQuestion(bank,{...s,index}).answer);
    while(s.phase!=='complete'){
      const q=currentQuestion(bank,s);
      assert(!served.has(q.id));
      assert.equal(q.answer,planned[s.index]);
      if(!staged.has(q.id))foundReserve=true;
      served.add(q.id);
      s=submitAnswer(bank,s,q.answer,++clock,q.id);
      assert(canResume(bank,s));
      s=advanceSession(bank,s,++clock,defaultProfile());
    }
    assert.equal(served.size,8);
  }
  assert(foundReserve);
});

test('damaged local profile maps and malformed replay records are discarded',()=>{
  const raw={version:1,profile:{history:[{id:'bad-history',mode:'quick',score:40,answers:[null],wrongIds:[]}],
    records:{'quick:timed':30,negative:-1},byCategory:{Story:{total:1,correct:2,score:1}}}};
  const restored=loadQuizState({getItem:()=>JSON.stringify(raw)}).profile;
  assert.deepEqual(restored.history,[]);
  assert.deepEqual(restored.records,{'quick:timed':30});
  assert.deepEqual(restored.byCategory,{});
});
