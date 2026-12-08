import {announcesAnswer,categoryProfile,chooseAdaptive,knowledgeFromStorage,legacyDailyClue,observeQuestion,learnAnswers,recommendation} from './adaptive.mjs';

/**
 * Pure quiz state machine. Browser storage and clocks are supplied by callers.
 * The bank is public educational content; personal progress stays on-device.
 */
export const DIFFICULTIES = Object.freeze(['Easy','Medium','Hard','Expert','Legendary']);
const rules = Object.freeze({
  Easy:[5,100], Medium:[10,150], Hard:[15,220], Expert:[20,320], Legendary:[30,460],
});
export const MODES = Object.freeze({
  quick:{title:'Quick Quiz',count:10},
  standard:{title:'Standard Quiz',count:25},
  marathon50:{title:'Marathon 50',count:50},
  marathon100:{title:'Marathon 100',count:100},
  category:{title:'Category Challenge',count:10},
  custom:{title:'Custom Quiz',count:null},
  survival:{title:'Survival',count:null},
  daily:{title:'Daily Challenge',count:10},
  legendary:{title:'Legendary Challenge',count:25},
  practice:{title:'Practice Mode',count:null},
  master:{title:'Master Quiz',count:null},
  review:{title:'Review mistakes',count:null},
});
export const ACHIEVEMENTS = Object.freeze({
  'first-finish':{title:'First finish',description:'Complete a quiz.'},
  'flawless-ten':{title:'Clean run',description:'Get every answer right in a quiz of at least ten questions.'},
  'streak-ten':{title:'On a roll',description:'Answer ten questions correctly in a row.'},
  'daily-three':{title:'Regular in Leonida',description:'Complete three different daily challenges.'},
  'legendary-win':{title:'Born in Leonida',description:'Complete at least five Legendary questions without a mistake.'},
});
export const STORAGE_KEY = 'hub:gta-vi-quiz:v1';
const HISTORY_LIMIT = 12;
const RESULT_ID_LIMIT = 192;
const DAY_LIMIT = 62;
const clean = value => String(value == null ? '' : value).normalize('NFKC').trim().toLowerCase().replace(/[\p{P}\p{S}]/gu,' ').replace(/\s+/g,' ');
const byId = (a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const own = (map, key) => Object.hasOwn(map,key);
const safeKey = value => typeof value === 'string' && value.length > 0 && value.length <= 160 &&
  !['__proto__','constructor','prototype'].includes(value);
const clamp = (n,min,max) => Math.min(max,Math.max(min,n));
const safeTime = value => Number.isFinite(value) && value >= 0 && value <= 8640000000000000;
const dateKey = now => new Date(now).toISOString().slice(0,10);
const nonnegative = n => Number.isFinite(n) && n >= 0 ? n : 0;

export function isOfficialSource(url) {
  try {
    const location = new URL(url);
    return location.protocol==='https:' && !location.username && !location.password && !location.port &&
      (location.hostname==='rockstargames.com' || location.hostname.endsWith('.rockstargames.com'));
  } catch { return false; }
}

export function validateBank(bank) {
  const issues=[], ids=new Set(), prompts=new Set();
  for (const [index,q] of (Array.isArray(bank)?bank:[]).entries()) {
    if (!isObject(q)) { issues.push(index+': malformed record'); continue; }
    const label=q.id||index;
    const prompt=clean(q.prompt);
    if (!safeKey(q.id)||ids.has(q.id)) issues.push(label+': missing or repeated ID');
    if (!prompt||prompts.has(prompt)) issues.push(label+': missing or repeated prompt');
    ids.add(q.id); prompts.add(prompt);
    const count=q.type==='tf'?2:q.type==='mcq'?4:0;
    if (!count||!Array.isArray(q.options)||q.options.length!==count||
        q.options.some(opt=>typeof opt!=='string'||!clean(opt))||
        new Set(q.options.map(clean)).size!==count||
        !Number.isInteger(q.answer)||q.answer<0||q.answer>=count||
        (q.type==='tf'&&!['true','false'].every(opt=>q.options.map(clean).includes(opt)))) {
      issues.push(label+': invalid answer choices');
    }
    const reviewed=q.source?.checked;
    if (!isOfficialSource(q.source?.url)||typeof q.source.evidence!=='string'||!q.source.evidence.trim()||
        !/^\d{4}-\d{2}-\d{2}$/.test(reviewed)||!safeTime(Date.parse(reviewed))||
        dateKey(Date.parse(reviewed))!==reviewed) issues.push(label+': missing valid official evidence or review date');
    if (typeof q.explanation!=='string'||!q.explanation.trim()||!safeKey(q.category)||
        !DIFFICULTIES.includes(q.difficulty)||typeof q.spoiler!=='boolean') issues.push(label+': invalid metadata');
  }
  if (!Array.isArray(bank)) issues.push('Question bank must be an array');
  return issues;
}

const configurableMode = mode => mode==='custom'||mode==='practice';
export function availableQuestions(bank,{mode='quick',category,spoilers=false,reviewIds=[],difficulty,questionType}={}) {
  if (!own(MODES,mode) || !Array.isArray(bank)) return [];
  const seen=new Set(), prompts=new Set(), review=new Set(Array.isArray(reviewIds)?reviewIds:[]);
  return bank.filter(q=>{
    if (!q || !safeKey(q.id) || !Array.isArray(q.options) || !own(rules,q.difficulty) ||
        seen.has(q.id) || prompts.has(clean(q.prompt))) return false;
    seen.add(q.id); prompts.add(clean(q.prompt));
    return ((spoilers===true&&mode!=='daily')||q.spoiler===false) &&
      (mode!=='category'||q.category===category)&&
      (mode!=='legendary'||q.difficulty==='Legendary')&&
      (!configurableMode(mode)||((!difficulty||q.difficulty===difficulty)&&(!questionType||q.type===questionType)))&&
      (mode!=='review'||review.has(q.id));
  });
}
export function modeAvailability(bank,config={}) {
  const mode=config.mode||'quick';
  if (!own(MODES,mode)) return {available:0,required:1,count:0,enabled:false};
  const available=availableQuestions(bank,config).length;
  const customCount=configurableMode(mode)?config.targetCount:null;
  if (customCount!=null&&(!Number.isInteger(customCount)||customCount<1)) {
    return {available,required:1,count:0,enabled:false};
  }
  const exact=customCount!=null||['quick','standard','marathon50','marathon100','daily'].includes(mode);
  const target=customCount??MODES[mode].count;
  const required=exact?target:1;
  return {available,required,count:available>=required?Math.min(available,target??available):0,enabled:available>=required};
}

function wordCount(value) {
  return String(value || '').match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)?.length || 0;
}
export function questionTimeMs(question) {
  const reflection=(rules[question.difficulty]||rules.Medium)[0];
  const choices=question.options||[];
  const readableWords=wordCount(question.prompt)+choices.reduce((sum,text)=>sum+wordCount(text),0);
  // 180 words/minute for the full prompt and every displayed choice, one
  // difficulty-specific reflection allowance, and a fixed 3s interaction budget.
  return Math.ceil(readableWords * 1000 / 3) + (reflection + 3) * 1000;
}

function fingerprint(key) {
  let n=2166136261;
  for (const character of key) n=Math.imul(n^character.codePointAt(0),16777619)>>>0;
  return n;
}
const questionVersion=q=>fingerprint(JSON.stringify([q.prompt,q.options,q.answer,q.difficulty,q.spoiler]));
function seeded(key) {
  let n=fingerprint(key);
  return () => {
    n=(n+0x6d2b79f5)|0;
    let t=Math.imul(n^(n>>>15),1|n);
    t^=t+Math.imul(t^(t>>>7),61|t);
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}
function shuffle(input,random) {
  const a=[...input];
  for (let i=a.length-1;i>0;i--) {
    const j=clamp(Math.floor(random()*(i+1)),0,i);
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
const adaptiveMode=mode=>mode==='practice'||mode==='custom';
function variedSelection(input,count,random,clueCheck=announcesAnswer) {
  const groups=new Map();
  for (const q of shuffle(input,random)) {
    if (!groups.has(q.category)) groups.set(q.category,[]);
    groups.get(q.category).push(q);
  }
  const picked=[];
  let active=shuffle([...groups.values()],random);
  while(picked.length<count&&active.length) {
    for(const pool of active) {
      if(picked.length===count)break;
      const index=pool.findIndex(q=>!clueCheck(picked.at(-1),q));
      picked.push(index<0?pool.pop():pool.splice(index,1)[0]);
    }
    active=shuffle(active.filter(pool=>pool.length),random);
  }
  return picked;
}
function nextOrder(q,random,balances,preferred) {
  const n=q.options.length;
  const pool=balances[n] ||= [];
  if (preferred==null&&!pool.length) pool.push(...shuffle(Array.from({length:n},(_,i)=>i),random));
  const position=preferred??pool.pop();
  const order=shuffle(Array.from({length:n},(_,i)=>i).filter(i=>i!==q.answer),random);
  order.splice(position,0,q.answer);
  return order;
}
function beginQuestion(session,q,now) {
  const clockArmed=!session.deferClock;
  return {...session,phase:'question',clockArmed,startedAt:clockArmed?now:null,pausedAt:null,
    deadline:!clockArmed||session.untimed?null:now+questionTimeMs(q)};
}
export function createSession(bank,config={}, {now=Date.now(),random=Math.random,reviewIds:extraReview}={}) {
  if (!safeTime(now)) return null;
  const mode=config.mode||'quick';
  const reviewIds=config.reviewIds??extraReview;
  const options={...config,mode,reviewIds};
  const {count,enabled}=modeAvailability(bank,options);
  if (!enabled) return null;
  const date=dateKey(now);
  const daily=mode==='daily';
  const rng=daily?seeded('hub-daily-v1:'+date):random;
  const avail=availableQuestions(bank,options);
  // Canonical IDs, not catalogue file order, define the daily shuffle.
  if (daily) avail.sort(byId);
  const adaptive=adaptiveMode(mode)&&!config.difficulty;
  const picked=adaptive?
    chooseAdaptive(avail,{count,knowledge:config.profile?.knowledge,now,random:rng}):
    variedSelection(avail,count,rng,daily?legacyDailyClue:announcesAnswer);
  const balances={};
  const optionOrders=picked.map(q=>nextOrder(q,rng,balances));
  const runId=daily?'daily:'+date+(config.untimed===true?':untimed':':timed'):
    mode+':'+now+':'+Math.floor(random()*0x100000000).toString(36);
  const session={
    id:runId,mode,adaptive,category:mode==='category'?config.category:null,
    filters:configurableMode(mode)?{difficulty:config.difficulty||null,questionType:config.questionType||null,targetCount:config.targetCount??null}:null,
    spoilers:mode!=='daily'&&config.spoilers===true,
    untimed:config.untimed===true||mode==='practice'||mode==='review',deferClock:config.deferClock===true,
    date,createdAt:now,order:picked.map(q=>q.id),optionOrders,questionVersions:picked.map(questionVersion),
    index:0,answers:[],score:0,streak:0,bestStreak:0,errors:0,completedAt:null,
  };
  return beginQuestion(session,picked[0],now);
}

const bankCache=new WeakMap();
const qByIdCache=bank=>{
  if(!Array.isArray(bank))return null;
  if(!Object.isFrozen(bank))return null;
  let index=bankCache.get(bank);
  if(!index){index=new Map(bank.map(q=>[q.id,q]));bankCache.set(bank,index);}
  return index;
};
export function currentQuestion(bank,session) {
  const id=session?.order?.[session.index];
  const q=Array.isArray(bank)&&(qByIdCache(bank)?.get(id)??bank.find(x=>x?.id===id));
  if (!q|| (q.spoiler!==false&&(!session.spoilers||session.mode==='daily'))) return null;
  const variant=session.optionOrders?.[session.index];
  if (!Array.isArray(variant)||variant.length!==q.options.length||new Set(variant).size!==variant.length||
      variant.some(i=>!Number.isInteger(i)||i<0||i>=q.options.length)) return null;
  return {...q,options:variant.map(i=>q.options[i]),answer:variant.indexOf(q.answer),timerMs:questionTimeMs(q)};
}
// Optional expectedQuestionId lets a post-paint callback reject a stale snapshot.
export function armQuestion(bank,session,now=Date.now(),expectedQuestionId) {
  if (session?.phase!=='question'||session.clockArmed!==false||!safeTime(now)||now<session.createdAt||
      (expectedQuestionId!=null&&expectedQuestionId!==session.order[session.index])) return session;
  const q=currentQuestion(bank,session);
  if (!q) return session;
  return {...session,clockArmed:true,startedAt:now,deadline:session.untimed?null:now+q.timerMs};
}

export function remainingMs(session,now=Date.now()) {
  if (!session||session.clockArmed===false||session.untimed||session.deadline===null) return null;
  return Math.max(0,session.deadline-Math.max(session.startedAt,session.pausedAt??now));
}
// Keep the same question and all prior answers. Its actual running time excludes
// every pause, including time spent outside the page after saving.
export function pauseSession(session,now=Date.now()) {
  if (session?.phase!=='question'||session.clockArmed===false||session.pausedAt!=null||!safeTime(now)||now<session.startedAt||
      (!session.untimed&&now>=session.deadline)) return session;
  return {...session,pausedAt:now};
}
export function resumeSession(session,now=Date.now()) {
  if (session?.phase!=='question'||session.pausedAt==null||!safeTime(now)||now<session.pausedAt) return session;
  const pausedFor=Math.max(0,now-session.pausedAt);
  return {...session,pausedAt:null,startedAt:session.startedAt+pausedFor,
    deadline:session.deadline===null?null:session.deadline+pausedFor};
}
export function skipQuestion(bank,session,now=Date.now(),expectedQuestionId) {
  return commitAnswer(bank,session,null,now,true,expectedQuestionId);
}
export function submitAnswer(bank,session,choiceIndex,now=Date.now(),expectedQuestionId) {
  return commitAnswer(bank,session,choiceIndex,now,false,expectedQuestionId);
}
function pointsFor(difficulty,correct,streak,elapsedMs,timerMs,untimed) {
  if(!correct)return 0;
  const multiplier=1+Math.min(.5,Math.max(0,streak-1)*.05);
  const pace=untimed?0:.25*(1-elapsedMs/timerMs);
  return Math.round(rules[difficulty][1]*(multiplier+pace));
}
function commitAnswer(bank,session,choiceIndex,now,skip,expectedQuestionId) {
  if (session?.phase!=='question'||session.clockArmed===false||session.pausedAt!=null||!safeTime(now)||now<session.startedAt||
      (expectedQuestionId!=null&&expectedQuestionId!==session.order[session.index])) return session;
  const q=currentQuestion(bank,session);
  if (!q) return session;
  const timedOut=!session.untimed&&now>=session.deadline;
  const skipped=skip&&!timedOut;
  if (!timedOut&&!skipped&&(!Number.isInteger(choiceIndex)||choiceIndex<0||choiceIndex>=q.options.length)) return session;
  const elapsedMs=clamp(now-session.startedAt,0,session.untimed?Number.MAX_SAFE_INTEGER:q.timerMs);
  const correct=!timedOut&&!skipped&&choiceIndex===q.answer;
  const streak=correct?session.streak+1:0;
  const score=pointsFor(q.difficulty,correct,streak,elapsedMs,q.timerMs,session.untimed);
  const answer={
    id:q.id,selected:timedOut||skipped?null:choiceIndex,correctIndex:q.answer,correct,timedOut,skipped,elapsedMs,score,streak,
    options:[...q.options],category:q.category,difficulty:q.difficulty,
  };
  return {...session,phase:'feedback',score:session.score+score,streak,bestStreak:Math.max(session.bestStreak,streak),
    errors:session.errors+(correct?0:1),answers:[...session.answers,answer]};
}
export function advanceSession(bank,session,now=Date.now(),profile) {
  if (session?.phase!=='feedback'||!safeTime(now)) return session;
  if (session.index+1>=session.order.length||(session.mode==='survival'&&session.errors>=3)) {
    return {...session,phase:'complete',completedAt:now,deadline:null};
  }
  const next={...session,index:session.index+1};
  if(session.adaptive&&adaptiveMode(session.mode)){
    const freq=Object.create(null),byId=qByIdCache(bank)??new Map(bank.map(q=>[q.id,q]));
    for(const a of session.answers)freq[a.category]=(freq[a.category]??0)+1;
    const served=new Set(session.order.slice(0,next.index));
    const staged=byId.get(session.order[next.index]);
    const unused=availableQuestions(bank,{mode:session.mode,spoilers:session.spoilers,...session.filters})
      .filter(q=>!served.has(q.id)&&q.type===staged?.type);
    const min=unused.reduce((a,q)=>Math.min(a,freq[q.category]??0),Infinity);
    const balanced=unused.filter(q=>(freq[q.category]??0)===min);
    const rank=q=>DIFFICULTIES.indexOf(q.difficulty);
    const last=byId.get(session.order[session.index]);
    const revealed=session.answers.slice(-8).map(a=>byId.get(a.id));
    const unclued=balanced.filter(q=>!announcesAnswer(last,q));
    const pool=unclued.length?unclued:balanced;
    const close=pool.filter(q=>Math.abs(rank(q)-rank(last))<=1);
    const comparable=close.length?close:pool;
    const onTarget=comparable.filter(q=>q.difficulty===recommendation(profile?.knowledge,q.category,session.answers));
    const rng=seeded(session.id+':'+next.index);
    const [target]=chooseAdaptive(onTarget.length?onTarget:comparable,{count:1,knowledge:profile?.knowledge,now,
      random:rng,prior:session.answers,last,revealed});
    if(target&&target!==staged){
      // Do not change the displayed format or the preassigned answer position.
      // If the chosen question was in the remaining plan, move that slot's old
      // question there; otherwise draw fresh material from the eligible bank.
      const displaced=session.order.indexOf(target.id,next.index+1);
      const replace=(i,q)=>{
        const previous=byId.get(session.order[i]);
        const position=session.optionOrders[i].indexOf(previous.answer);
        next.order[i]=q.id;
        next.optionOrders[i]=nextOrder(q,rng,{},position);
        next.questionVersions[i]=questionVersion(q);
      };
      for(const field of ['order','optionOrders','questionVersions'])next[field]=[...session[field]];
      replace(next.index,target);
      if(displaced!==-1)replace(displaced,staged);
    }
  }
  const q=currentQuestion(bank,next);
  if (!q) return {...session,phase:'complete',completedAt:now,deadline:null};
  return beginQuestion(next,q,now);
}

const rankOf = fraction => fraction>=0.95?'Legendary':fraction>=0.85?'Expert':fraction>=0.70?'Skilled':fraction>=0.50?'Rising':'Rookie';
export function summarizeSession(bank,session) {
  if (session?.phase!=='complete') return null;
  const byCategory=Object.create(null), wrongIds=[];
  let correct=0,elapsed=0,xp=0;
  for (const a of session.answers) {
    const stat=byCategory[a.category] ||= {total:0,correct:0,score:0};
    stat.total++;
    stat.correct+=Number(a.correct);
    stat.score+=a.score;
    correct+=Number(a.correct);
    elapsed+=a.elapsedMs;
    xp+=a.correct?(DIFFICULTIES.indexOf(a.difficulty)+1)*8+Math.min(a.streak,10):0;
    if (!a.correct) wrongIds.push(a.id);
  }
  const total=session.answers.length;
  const fraction=total?correct/total:0;
  return {id:session.id,mode:session.mode,category:session.category,date:session.date,
    completedAt:session.completedAt,untimed:session.untimed,filters:session.filters,score:session.score,total,correct,
    percentage:Math.round(fraction*100),averageMs:total?Math.round(elapsed/total):0,
    bestStreak:session.bestStreak,byCategory,xp,rank:rankOf(fraction),wrongIds,answers:session.answers};
}

export function noteQuizExposure(profile,session) {
  if(!profile||session?.clockArmed!==true||session.phase!=='question')return profile;
  const known=profile.knowledge??knowledgeFromStorage(null);
  const observed=observeQuestion(known,session.order?.[session.index],session.id,session.startedAt);
  return observed===known?profile:{...profile,knowledge:observed};
}
export function playerRecommendation(profile,category) {return recommendation(profile?.knowledge,category);}
export function playerInsights(profile) {
  const knowledge=profile?.knowledge;
  return Object.keys(knowledge?.byCategory??{}).map(category=>{
    const item=categoryProfile(knowledge,category);
    if(!item||item.attempts<4)return null;
    return {category,...item,focus:item.recentAccuracy<.55?'Needs practice':item.recentAccuracy>=.8?'Strong':'Building'};
  }).filter(Boolean).sort((a,b)=>(a.recentAccuracy??.5)-(b.recentAccuracy??.5)||b.attempts-a.attempts);
}
export const defaultProfile=()=>({
  knowledge:knowledgeFromStorage(null),
  xp:0,level:1,record:0,records:{},history:[],achievements:[],byCategory:{},daily:{},resultIds:[],
  finished:0,totalCorrect:0,totalAnswered:0,bestStreak:0,dailyCompleted:0,
});
export function recordResult(profile=defaultProfile(),result) {
  if (!result||!safeKey(result.id)||result.total<1||!safeTime(result.completedAt)) return profile;
  const daily=result.mode==='daily';
  // A repeat may improve the assisted/timed record, but may not farm XP or counts.
  const already=profile.resultIds.includes(result.id)||(daily&&own(profile.daily,result.date));
  const design=result.filters&&result.mode==='custom'?':'+[result.filters.difficulty||'adaptive',result.filters.questionType||'mixed',result.total].join(':'):'';
  const key=result.mode+':'+(result.untimed?'untimed':'timed')+(result.category?':'+result.category:'')+design;
  const records={...profile.records,[key]:Math.max(profile.records[key]||0,result.score)};
  const day=daily?{...profile.daily,[result.date]:Math.max(profile.daily[result.date]||0,result.score)}:profile.daily;
  const prunedDaily=Object.fromEntries(Object.entries(day).sort(([a],[b])=>a<b?1:a>b?-1:0).slice(0,DAY_LIMIT));
  if (already) return {...profile,records,daily:prunedDaily,record:Math.max(profile.record,result.score)};
  const categories=Object.fromEntries(Object.entries(profile.byCategory));
  for (const [category,stats] of Object.entries(result.byCategory)) {
    if (!safeKey(category)) continue;
    const old=categories[category]||{total:0,correct:0,score:0};
    categories[category]={total:old.total+stats.total,correct:old.correct+stats.correct,score:old.score+stats.score};
  }
  const achievements=new Set(profile.achievements);
  achievements.add('first-finish');
  if (result.total>=10&&result.correct===result.total) achievements.add('flawless-ten');
  if (result.bestStreak>=10) achievements.add('streak-ten');
  const dailyCompleted=profile.dailyCompleted+Number(daily);
  if (dailyCompleted>=3) achievements.add('daily-three');
  if (result.mode==='legendary'&&result.total>=5&&result.correct===result.total) achievements.add('legendary-win');
  const learned=learnAnswers(profile.knowledge??knowledgeFromStorage(null),result.answers,result.id,result.completedAt,{awardXP:!['practice','review'].includes(result.mode)});
  const earnedXP=learned.xp;
  const recorded={...result,xp:earnedXP};
  const xp=profile.xp+earnedXP;
  return {...profile,xp,level:1+Math.floor(Math.sqrt(xp/150)),record:Math.max(profile.record,result.score),records,
    history:[recorded,...profile.history].slice(0,HISTORY_LIMIT),achievements:[...achievements],knowledge:learned.knowledge,
    byCategory:categories,daily:prunedDaily,resultIds:[result.id,...profile.resultIds].slice(0,RESULT_ID_LIMIT),
    finished:profile.finished+1,totalCorrect:profile.totalCorrect+result.correct,totalAnswered:profile.totalAnswered+result.total,
    bestStreak:Math.max(profile.bestStreak,result.bestStreak),dailyCompleted};
}

function profileFromStored(item) {
  const base=defaultProfile();
  if (!isObject(item)) return base;
  for (const key of ['xp','record','finished','totalCorrect','totalAnswered','bestStreak','dailyCompleted']) base[key]=nonnegative(item[key]);
  base.level=1+Math.floor(Math.sqrt(base.xp/150));
  base.knowledge=knowledgeFromStorage(item.knowledge);
  for (const key of ['records','daily']) {
    if(isObject(item[key]))base[key]=Object.fromEntries(Object.entries(item[key]).filter(([k,v])=>safeKey(k)&&safeTime(v)).slice(0,4096));
  }
  if(isObject(item.byCategory))base.byCategory=Object.fromEntries(Object.entries(item.byCategory)
    .filter(([k,v])=>safeKey(k)&&isObject(v)&&safeTime(v.total)&&safeTime(v.correct)&&v.correct<=v.total&&safeTime(v.score)).slice(0,128));
  const historyIds=new Set();
  if (Array.isArray(item.history)) base.history=item.history.filter(r=>{
    if(!isObject(r)||!safeKey(r.id)||historyIds.has(r.id)||!own(MODES,r.mode)||!safeTime(r.score)||
       !Array.isArray(r.answers)||r.answers.length>2400||!r.answers.every(a=>isObject(a)&&safeKey(a.id)&&typeof a.correct==='boolean')||
       !Array.isArray(r.wrongIds)||!r.wrongIds.every(safeKey))return false;
    historyIds.add(r.id);
    return true;
  }).slice(0,HISTORY_LIMIT);
  if (Array.isArray(item.achievements)) base.achievements=[...new Set(item.achievements.filter(k=>own(ACHIEVEMENTS,k)))];
  if (Array.isArray(item.resultIds)) base.resultIds=[...new Set(item.resultIds.filter(safeKey))].slice(0,RESULT_ID_LIMIT);
  return base;
}
function integrityOfAnswers(bank,session) {
  let total=0,streak=0,best=0,errors=0;
  const byId=new Map(bank.map(q=>[q.id,q]));
  for(const [index,a] of session.answers.entries()){
    const q=byId.get(session.order[index]),optionOrder=session.optionOrders[index];
    if(!a||!q||!Array.isArray(a.options)||a.options.length!==q.options.length||!optionOrder||
      !a.options.every((choice,i)=>choice===q.options[optionOrder[i]])||
      a.id!==q.id||a.category!==q.category||a.difficulty!==q.difficulty||
      typeof a.correct!=='boolean'||typeof a.timedOut!=='boolean'||!safeTime(a.elapsedMs))return false;
    const timeout=a.timedOut===true,skip=a.skipped===true,limit=questionTimeMs(q),answer=optionOrder.indexOf(q.answer);
    if(a.correctIndex!==answer||(!session.untimed&&a.elapsedMs>limit)||((timeout||skip)?a.selected!==null:(!Number.isInteger(a.selected)||a.selected<0||a.selected>=q.options.length))||
       (timeout&&(session.untimed||a.elapsedMs!==limit||skip)))return false;
    const correct=!timeout&&!skip&&a.selected===answer;
    streak=correct?streak+1:0;best=Math.max(best,streak);errors+=Number(!correct);
    const score=pointsFor(q.difficulty,correct,streak,a.elapsedMs,limit,session.untimed);
    if(a.correct!==correct||a.streak!==streak||a.score!==score)return false;
    total+=score;
  }
  return total===session.score&&streak===session.streak&&best===session.bestStreak&&errors===session.errors;
}
export function canResume(bank,session,{spoilers=false}={}) {
  if (!isObject(session)||!['question','feedback'].includes(session.phase)||
      !own(MODES,session.mode)||!safeKey(session.id)||!safeTime(session.createdAt)||session.date!==dateKey(session.createdAt)||
      typeof session.untimed!=='boolean'||(session.mode==='practice'||session.mode==='review')&&!session.untimed||
      (session.adaptive===true&&(!adaptiveMode(session.mode)||session.filters?.difficulty))||
      (session.clockArmed===false ? (session.phase!=='question'||session.deferClock!==true||session.startedAt!==null||session.deadline!==null||session.pausedAt!=null)
        : (!safeTime(session.startedAt)||session.startedAt<session.createdAt||(session.untimed?session.deadline!==null:(!safeTime(session.deadline)||session.deadline<=session.startedAt))))||
      (session.pausedAt!=null&&(!safeTime(session.pausedAt)||session.pausedAt<session.startedAt||session.phase!=='question'||
      (!session.untimed&&session.pausedAt>=session.deadline)))||
      !Array.isArray(session.order)||!session.order.length||new Set(session.order).size!==session.order.length||
      !Array.isArray(session.optionOrders)||session.optionOrders.length!==session.order.length||
      !Array.isArray(session.questionVersions)||session.questionVersions.length!==session.order.length||
      !Number.isInteger(session.index)||session.index<0||session.index>=session.order.length||
      !Array.isArray(session.answers)||session.answers.length!==session.index+Number(session.phase==='feedback')) return false;
  const qById=qByIdCache(bank)??new Map(bank.map(q=>[q.id,q]));
  const active=qById.get(session.order[session.index]);
  if(!active||(!session.untimed&&session.clockArmed!==false&&session.deadline-session.startedAt!==questionTimeMs(active)))return false;
  const fixedCount=['quick','standard','marathon50','marathon100','daily'].includes(session.mode)?MODES[session.mode].count:session.filters?.targetCount;
  if(fixedCount!=null&&fixedCount!==session.order.length)return false;
  if(session.mode==='survival'&&(session.errors>3||(session.errors===3&&session.phase!=='feedback')))return false;
  return session.order.every((id,index)=>{
    const q=qById.get(id),order=session.optionOrders[index];
    return q&&questionVersion(q)===session.questionVersions[index]&&
      (session.mode!=='legendary'||q.difficulty==='Legendary')&&(session.mode!=='category'||q.category===session.category)&&
      (!configurableMode(session.mode)||((!session.filters?.difficulty||q.difficulty===session.filters.difficulty)&&
        (!session.filters?.questionType||q.type===session.filters.questionType)))&&(q.spoiler===false||(spoilers===true&&session.spoilers&&session.mode!=='daily'))&&
      Array.isArray(order)&&order.length===q.options.length&&new Set(order).size===order.length&&order.every(i=>Number.isInteger(i)&&i>=0&&i<order.length);
  })&&integrityOfAnswers(bank,session);
}
export function loadQuizState(storage) {
  try {
    const saved=JSON.parse(storage?.getItem(STORAGE_KEY)||'null');
    if (isObject(saved)&&saved.version===1) return {
      session:isObject(saved.session)?saved.session:null,profile:profileFromStored(saved.profile),
    };
  } catch { /* Private browsing and stale data must not prevent play. */ }
  return {session:null,profile:defaultProfile()};
}
export function saveQuizState(storage,{session,profile}) {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY,JSON.stringify({version:1,session,profile}));
    return true;
  } catch { return false; }
}
