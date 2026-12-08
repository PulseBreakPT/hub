import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDownRight, ArrowLeft, ArrowRight, BarChart3, BookOpen, CalendarDays, Check, Clock3, Eye, Maximize, Minimize, Pause, Play, RotateCcw, Settings, Share2, Trophy, Volume2, VolumeX, X, Zap } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Button } from '../components/ui/button';
import { SiteSelectField } from '../components/SiteSelect';
import { useStore } from '../lib/store';
import {
  ACHIEVEMENTS, DIFFICULTIES, MODES, advanceSession, armQuestion, canResume, createSession, currentQuestion, loadQuizState, modeAvailability, noteQuizExposure,
  pauseSession, playerInsights, playerRecommendation, recordResult, remainingMs, resumeSession, saveQuizState, skipQuestion, submitAnswer, summarizeSession,
} from '../quiz/engine.mjs';
import { questions } from '../quiz/questions/bank.mjs';
import './quizPage.css';

const modeOrder = ['quick','standard','marathon50','marathon100','category','survival','daily','legendary','practice','custom','master'];
const explanations = {
  quick: 'Ten questions to test what you remember.',
  standard: 'Twenty-five questions across the verified bank.',
  marathon50: 'Fifty questions without a repeat.',
  marathon100: 'One hundred questions without a repeat.',
  category: 'Stay with one subject and see how deep your knowledge goes.',
  survival: 'Keep going until your third mistake.',
  daily: 'The same ten spoiler-safe questions for everyone, renewed at midnight UTC.',
  legendary: 'Only the most demanding questions in the bank.',
  practice: 'Learn at your own pace with no clock.',
  custom: 'Pick difficulty, question format and the length of your round.',
  master: 'Play through the entire eligible bank in one session.',
};
const formatter = new Intl.NumberFormat('en-US');
const fmt = value => formatter.format(value || 0);
const formatTime = ms => Number.isFinite(ms) ? (ms / 1000).toFixed(1) + ' s' : '—';
const find = new Map(questions.map(q => [q.id, q]));
const storage = () => {
  try { return window.localStorage; } catch { return undefined; }
};
function isEligible(session, spoilers) {
  if (!session) return false;
  if (session.phase!=='complete') return canResume(questions,session,{spoilers});
  return Array.isArray(session.order)&&session.order.length>0&&session.order.every(id=>find.has(id)&&(spoilers||!find.get(id).spoiler))&&
    Array.isArray(session.answers)&&session.answers.length>0&&session.answers.every(a=>a&&session.order.includes(a.id));
}
const QUIZ_SETTINGS='hub:gta-vi-quiz-preferences:v1';
function readPreferences() {
  try {
    const saved=JSON.parse(storage()?.getItem(QUIZ_SETTINGS)||'null');
    return {untimed:saved?.untimed===true,sound:saved?.sound===true};
  } catch { return {untimed:false,sound:false}; }
}
const modeTitle = mode => MODES[mode]?.title || 'Review';

function ModePicker({ mode, select, category, setCategory, categories, untimed, setUntimed, profile, launch, available, spoilers, replacesRound, tuning, setTuning }) {
  const count = questions.filter(q => spoilers || !q.spoiler).length;
  return <section className="quiz-panel quiz-setup" aria-labelledby="quiz-setup-title">
    <div className="quiz-section-head">
      <div><h2 id="quiz-setup-title">Choose your challenge</h2><p>{fmt(count)} verified questions available with your current spoiler setting.</p></div>
      <span className="quiz-badge"><Eye size={15} aria-hidden="true"/>{spoilers?'Spoilers allowed':'Spoilers hidden'}</span>
    </div>
    <div className="quiz-modes" role="group" aria-label="Game mode">
      {modeOrder.map(key => <button key={key} type="button" className="quiz-mode" aria-pressed={mode===key} onClick={()=>select(key)}>
        <span>{modeTitle(key)}</span>
        {key==='daily'?<CalendarDays size={18} aria-hidden="true"/>:key==='legendary'?<Zap size={18} aria-hidden="true"/>:<ArrowDownRight size={17} aria-hidden="true"/>}
      </button>)}
    </div>
    <div className="quiz-mode-detail">
      <div><h3>{modeTitle(mode)}</h3><p>{explanations[mode]}</p></div>
      {mode==='category'&&<SiteSelectField label="Category" testId="quiz-category" value={category} onValueChange={setCategory} options={categories}/>}
      {['custom','practice'].includes(mode)&&<div className="quiz-custom-fields">
        <SiteSelectField label="Difficulty" testId="quiz-difficulty" value={tuning.difficulty} onValueChange={difficulty=>setTuning(p=>({...p,difficulty}))} options={['Any',...DIFFICULTIES]}/>
        <SiteSelectField label="Question type" testId="quiz-question-type" value={tuning.questionType} onValueChange={questionType=>setTuning(p=>({...p,questionType}))}
          options={[{value:'Any',label:'Any'},{value:'tf',label:'True or false'},{value:'mcq',label:'Multiple choice'}]}/>
        <label>Question count <input type="number" min="1" max={questions.length}
          value={tuning.count} onChange={event=>setTuning(p=>({...p,count:event.target.value}))} placeholder="All matching"/></label>
      </div>}
      {mode!=='practice'&&<label className="quiz-toggle"><input type="checkbox" checked={untimed} onChange={event=>setUntimed(event.target.checked)}/> No time limit</label>}
      {available.enabled?<p>{fmt(available.count)} {available.count===1?'question':'questions'} in this round.</p>:<p role="status">This mode needs {fmt(available.required)} verified questions. {fmt(available.available)} are currently available.</p>}
      {mode==='daily'&&<p>Your Daily Challenge score is saved on this device.</p>}
      {replacesRound&&<p>Starting another round replaces the unfinished one.</p>}
    </div>
    <div className="quiz-actions">
      <Button variant="ghost" className="quiz-primary" type="button" disabled={!available.enabled} onClick={launch}><Play size={16} aria-hidden="true"/> Start {modeTitle(mode)}</Button>
      <span className="quiz-meta">Personal best: <strong>{fmt(profile.record)}</strong></span>
    </div>
  </section>;
}

function Timer({ session, max, expire }) {
  const [stamp, setStamp] = useState(()=>Date.now());
  const ms = remainingMs(session, stamp);
  const timed=ms !== null;
  const expired=timed && ms<=0;
  useEffect(()=>{
    if (!timed) return;
    if (expired) { expire(); return; }
    const timer = setInterval(()=>setStamp(Date.now()), 200);
    return ()=>clearInterval(timer);
  },[expire,timed,expired]);
  if (ms===null) return <p className="quiz-untimed"><Clock3 size={16} aria-hidden="true"/> No time limit</p>;
  const seconds=Math.max(0,Math.ceil(ms/1000));
  return <div className="quiz-timer" data-low={seconds<=5}>
    <div className="quiz-timer-label" aria-hidden="true"><Clock3 size={16}/> <span>{seconds}s</span></div>
    <div className="quiz-timer-track" role="progressbar" aria-label="Time remaining" aria-valuemin={0} aria-valuemax={Math.ceil(max/1000)} aria-valuenow={seconds}>
      <div style={{transform:'scaleX('+Math.min(1,Math.max(0,ms/max))+')'}}/>
    </div>
    <span className="sr-only" aria-live="polite">{seconds<=5&&seconds>0?'Five seconds or less remaining':seconds===0?'Time is up':''}</span>
  </div>;
}

function OfficialExplanation({ question }) {
  return <div className="quiz-proof">
    <p>{question.explanation}</p>
    <details>
      <summary>Official evidence</summary>
      <p>{question.source.evidence}</p>
      <a href={question.source.url} target="_blank" rel="noopener noreferrer">Rockstar Games <ArrowRight size={15} aria-hidden="true"/></a>
      <span className="quiz-source-date">Verified <time dateTime={question.source.checked}>{question.source.checked}</time></span>
    </details>
  </div>;
}

function QuestionPanel({ question, session, submit, skip, next, pause, restart, arm, blocked, headingRef, reduced }) {
  const [picked,setPicked]=useState(null);
  const panel=useRef(null);
  const feedback=session.phase==='feedback';
  const answer=feedback?session.answers.at(-1):null;
  const expire=useCallback(()=>submit(null,session.id,question.id),[submit,session.id,question.id]);
  const ready=session.clockArmed!==false;
  useEffect(()=>{
    if(ready||feedback||blocked)return;
    let first=0,second=0,cancelled=false;
    const schedule=()=>{
      if(document.hidden||cancelled)return;
      cancelAnimationFrame(first);cancelAnimationFrame(second);
      first=requestAnimationFrame(()=>{second=requestAnimationFrame(()=>{
        const el=panel.current;
        if(!cancelled&&!document.hidden&&el?.getClientRects().length&&el.querySelector('h2')?.getClientRects().length&&
          [...el.querySelectorAll('.quiz-answer')].filter(row=>row.getClientRects().length).length===question.options.length) {
          arm(session.id,session.index,question.id);
        }
      });});
    };
    schedule();document.addEventListener('visibilitychange',schedule);
    return ()=>{cancelled=true;cancelAnimationFrame(first);cancelAnimationFrame(second);document.removeEventListener('visibilitychange',schedule);};
  },[arm,blocked,feedback,question.id,question.options.length,ready,session.id,session.index]);
  return <motion.section ref={panel} className="quiz-panel quiz-question" aria-labelledby="quiz-question-title"
    initial={reduced||!ready?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:reduced?0:0.23}}>
    <div className="quiz-question-meta">
      <div className="quiz-labels"><span className="quiz-badge">{modeTitle(session.mode)}</span><span>{session.index+1} / {session.order.length}</span></div>
      {!feedback&&<div className="quiz-round-actions">
        <Button variant="ghost" type="button" onClick={pause}><Pause size={16} aria-hidden="true"/> Pause</Button>
        <Button variant="ghost" type="button" onClick={restart}><RotateCcw size={16} aria-hidden="true"/> Restart</Button>
      </div>}
    </div>
    {!feedback&&(ready?<Timer key={question.id} max={question.timerMs} session={session} expire={expire}/>:<p className="quiz-untimed" role="status">Preparing question and choices…</p>)}
    <div className="quiz-labels quiz-context"><span>{question.category}</span><span>{question.difficulty}</span>{question.spoiler&&<span>Contains spoilers</span>}</div>
    <h2 id="quiz-question-title" ref={feedback?undefined:headingRef} tabIndex={-1}>{question.prompt}</h2>
    <fieldset className="quiz-answers" disabled={feedback} data-question-type={question.type}>
      <legend className="sr-only">Choose an answer</legend>
      {question.options.map((option,i)=>{
        const correct=feedback&&answer.correctIndex===i;
        const wrong=feedback&&!correct&&answer.selected===i;
        return <label className="quiz-answer" key={option} data-selected={!feedback&&picked===i} data-answer-state={correct?'correct':wrong?'wrong':undefined}>
          <input type="radio" className="sr-only" name={'quiz-answer-'+question.id} checked={feedback?answer.selected===i:picked===i}
            onChange={()=>setPicked(i)}/>
          {question.type!=='tf'&&<span className="quiz-option-letter" aria-hidden="true">{String.fromCharCode(65+i)}</span>}
          <span className="quiz-option-copy">{option}</span>
          {correct&&<><Check size={19} aria-hidden="true"/><span className="sr-only">Correct answer</span></>}{wrong&&<><X size={19} aria-hidden="true"/><span className="sr-only">Your incorrect answer</span></>}
        </label>;
      })}
    </fieldset>
    {!feedback&&<div className="quiz-actions">
      <Button type="button" variant="ghost" className="quiz-primary" disabled={picked===null||!ready} onClick={()=>submit(picked,session.id,question.id)}><Check size={17} aria-hidden="true"/> Confirm Answer</Button>
      <Button type="button" variant="ghost" disabled={!ready} onClick={()=>skip(session.id,question.id)}>Skip question <ArrowRight size={17} aria-hidden="true"/></Button>
    </div>}
    {answer&&<section aria-labelledby="quiz-feedback-title" className="quiz-feedback">
      <h3 id="quiz-feedback-title" tabIndex={-1} ref={headingRef}>{answer.skipped?'Skipped':answer.timedOut?'Time is up':answer.correct?'Correct':'Incorrect'} <span>+{fmt(answer.score)} pts</span></h3>
      <OfficialExplanation question={question}/>
      <div className="quiz-actions"><Button type="button" variant="ghost" className="quiz-primary" onClick={next}>{session.index+1===session.order.length||session.mode==='survival'&&session.answers.filter(x=>!x.correct).length>=3?'See results':'Next question'} <ArrowRight size={17} aria-hidden="true"/></Button>
      <Link to={'/corrections?page='+encodeURIComponent('/quiz#question-'+question.id)}>Report this question</Link></div>
    </section>}
  </motion.section>;
}

function ReviewList({ answers, spoilers, title }) {
  const review=answers.filter(answer => {
    const q=find.get(answer.id);
    return !answer.correct && q && (spoilers || !q.spoiler);
  });
  if (!review.length) return null;
  return <section className="quiz-review" aria-label={title}>
    <h3>{title}</h3>
    {review.map(({id,timedOut,skipped,selected,correctIndex,options:orderedOptions})=>{
      const q=find.get(id);
      return <details key={id}>
        <summary>{q.prompt}</summary>
        <p><strong>Your answer:</strong> {skipped?'Skipped':timedOut?'Timed out':orderedOptions?.[selected] ?? 'Incorrect'}</p>
        <p><strong>Correct answer:</strong> {orderedOptions?.[correctIndex] ?? q.options[q.answer]}</p>
        <OfficialExplanation question={q}/>
      </details>;
    })}
  </section>;
}

function Results({ result, awardedXp, review, again, menu, share, spoilers, headingRef }) {
  const categories=Object.entries(result.byCategory || {});
  return <section className="quiz-panel quiz-results" aria-labelledby="quiz-result-title">
    <div className="quiz-section-head"><div className="quiz-labels"><span className="quiz-badge"><Trophy size={17} aria-hidden="true"/> {result.rank}</span><span>{modeTitle(result.mode)}</span></div></div>
    <h2 ref={headingRef} tabIndex={-1} id="quiz-result-title">Round complete</h2>
    <dl className="quiz-stat-grid">
      <div><dt>Points</dt><dd>{fmt(result.score)}</dd></div>
      <div><dt>Accuracy</dt><dd>{fmt(result.percentage)}%</dd></div>
      <div><dt>Correct</dt><dd>{result.correct} / {result.total}</dd></div>
      <div><dt>Average time</dt><dd>{formatTime(result.averageMs)}</dd></div>
      <div><dt>Best streak</dt><dd>{fmt(result.bestStreak)}</dd></div>
      <div><dt>XP earned</dt><dd>+{fmt(awardedXp)}</dd></div>
    </dl>
    {categories.length>0&&<section className="quiz-review"><h3>By category</h3><ul className="quiz-category-list">
      {categories.map(([name,value])=><li key={name}><span>{name}</span><strong>{value.correct} / {value.total ?? value.answered}</strong></li>)}
    </ul></section>}
    <div id="quiz-review-mistakes"><ReviewList answers={result.answers} spoilers={spoilers} title="Review your mistakes"/></div>
    <div className="quiz-actions">
      {!!result.wrongIds.length&&<Button type="button" variant="ghost" className="quiz-primary" onClick={()=>review(result.wrongIds)}><RotateCcw size={17} aria-hidden="true"/> Replay missed questions</Button>}
      <Button type="button" variant="ghost" onClick={again}><Play size={16} aria-hidden="true"/> Play Again</Button>
      <Button type="button" variant="ghost" onClick={()=>share(result)}><Share2 size={16} aria-hidden="true"/> Share Results</Button>
      <Button type="button" variant="ghost" onClick={menu}><ArrowLeft size={16} aria-hidden="true"/> Quiz Menu</Button>
    </div>
  </section>;
}

function PersonalHistory({ profile, spoilers, review }) {
  const titleId=useId();
  const insights=playerInsights(profile).filter(x=>spoilers||questions.some(q=>!q.spoiler&&q.category===x.category));
  return <section className="quiz-panel quiz-history" aria-labelledby={titleId}>
    <div className="quiz-section-head"><div><h2 id={titleId}>Your record</h2><p>Scores and progress stay in this browser.</p></div><Trophy size={23} aria-hidden="true"/></div>
    <dl className="quiz-stat-grid">
      <div><dt>Level</dt><dd>{fmt(profile.level)}</dd></div>
      <div><dt>XP</dt><dd>{fmt(profile.xp)}</dd></div>
      <div><dt>Best score</dt><dd>{fmt(profile.record)}</dd></div>
    </dl>
    {!!profile.totalAnswered&&<p>Recommended practice difficulty: <strong>{playerRecommendation(profile)}</strong></p>}
    {!!insights.length&&<div className="quiz-review">
      <h3>Knowledge profile</h3>
      <ul className="quiz-category-list">
        {insights.slice(0,6).map(item=><li key={item.category}><span>{item.category} · {item.focus}</span>
          <strong>{Math.round(item.accuracy*100)}% · {formatTime(item.averageMs)} avg.</strong></li>)}
      </ul>
    </div>}
    {!!profile.achievements?.length&&<div className="quiz-achievements">
      <h3>Achievements</h3><ul>{profile.achievements.map(id=>{
        const item=Array.isArray(ACHIEVEMENTS)?ACHIEVEMENTS.find(x=>x.id===id):ACHIEVEMENTS[id];
        return <li key={id}><Trophy size={16} aria-hidden="true"/><span>{item?.title || item?.name || (typeof item==='string'?item:id)}</span></li>;
      })}</ul>
    </div>}
    {!!profile.history?.length&&<div className="quiz-history-list">
      <h3>Recent rounds</h3>
      {profile.history.slice(0,8).map(run=><details key={run.id}>
        <summary><span>{modeTitle(run.mode)} · {fmt(run.percentage)}%</span><strong>{fmt(run.score)} pts</strong></summary>
        <p>{run.correct} / {run.total} correct · {run.date} · {run.untimed?'Untimed':'Timed'}</p>
        <ReviewList answers={run.answers || []} spoilers={spoilers} title="Missed questions"/>
        {(run.wrongIds || []).some(id=>find.has(id)&&(spoilers||!find.get(id).spoiler))&&<Button variant="ghost" type="button" onClick={()=>review(run.wrongIds)}><RotateCcw size={17} aria-hidden="true"/> Replay missed questions</Button>}
      </details>)}
    </div>}
  </section>;
}

function QuizToolbar({back, playing, result, settings, statistics, sound, toggleSound, supported, fullscreen, toggleFullscreen}) {
  const Audio=typeof window!=='undefined'&&(window.AudioContext||window.webkitAudioContext);
  return <div className="quiz-toolbar" role="group" aria-label="Quiz controls">
    <Button type="button" variant="ghost" onClick={back}><ArrowLeft size={17} aria-hidden="true"/> Back to HUB</Button>
    <div>
      {!playing&&<Button type="button" variant="ghost" onClick={settings}><Settings size={17} aria-hidden="true"/> Settings</Button>}
      {(!playing||result)&&<Button type="button" variant="ghost" onClick={statistics}><BarChart3 size={17} aria-hidden="true"/> Statistics</Button>}
      {Audio&&!result&&<Button type="button" variant="ghost" aria-pressed={sound} onClick={toggleSound}>{sound?<Volume2 size={17} aria-hidden="true"/>:<VolumeX size={17} aria-hidden="true"/>} Sound</Button>}
      {supported&&<Button type="button" variant="ghost" onClick={toggleFullscreen}>{fullscreen?<Minimize size={17} aria-hidden="true"/>:<Maximize size={17} aria-hidden="true"/>} {fullscreen?'Exit Fullscreen':'Fullscreen'}</Button>}
    </div>
  </div>;
}

export default function QuizPage() {
  const global = useStore();
  const spoilers=!!global?.spoilers;
  const reduced=useReducedMotion() || global?.motion==='off';
  const [params,setParams]=useSearchParams();
  const navigate=useNavigate();
  const requested=params.get('mode');
  const mode=modeOrder.includes(requested)?requested:'quick';
  const [snapshot,setSnapshot]=useState(()=>loadQuizState(storage()));
  const [playing,setPlaying]=useState(false);
  const [prefs,setPrefs]=useState(readPreferences);
  const [selectedCategory,setCategory]=useState('');
  const [tuning,setTuning]=useState({difficulty:'Any',questionType:'Any',count:''});
  const [notice,setNotice]=useState('');
  const [canSave,setCanSave]=useState(true);
  const [modal,setModal]=useState('');
  const [fullscreen,setFullscreen]=useState(()=>!!document.fullscreenElement);
  const [shareText,setShareText]=useState('');
  const headingRef=useRef(null);
  const modalOpener=useRef(null);
  const audioRef=useRef(null);
  const playedRef=useRef('');
  const {session,profile}=snapshot;
  const categories=useMemo(()=>[...new Set(questions.filter(q=>spoilers||!q.spoiler).map(q=>q.category))].sort(),[spoilers]);
  const category=categories.includes(selectedCategory)?selectedCategory:(categories[0]||'');
  const eligible=isEligible(session,spoilers);
  const running=playing&&eligible;
  const activeQuestion=running&&session.phase!=='complete'?currentQuestion(questions,session):null;
  const result=running&&session.phase==='complete'?summarizeSession(questions,session):null;
  const supported=!!document.fullscreenEnabled&&typeof document.documentElement.requestFullscreen==='function';
  const {untimed,sound}=prefs;
  const tuneMode=['practice','custom'].includes(mode);
  const activeOptions={
    category:mode==='category'?category:undefined,
    difficulty:tuneMode&&tuning.difficulty!=='Any'?tuning.difficulty:undefined,
    questionType:tuneMode&&tuning.questionType!=='Any'?tuning.questionType:undefined,
    targetCount:tuneMode&&tuning.count!==''?Number(tuning.count):undefined,
    untimed,
  };
  const available=modeAvailability(questions,{mode,...activeOptions,spoilers});
  const feedback=running&&session.phase==='feedback'?session.answers.at(-1):null;
  const feedbackKey=feedback?session.id+':'+session.index:'';
  useEffect(()=>{ setCanSave(saveQuizState(storage(),snapshot)); },[snapshot]);
  useEffect(()=>{ try{storage()?.setItem(QUIZ_SETTINGS,JSON.stringify(prefs));}catch{/* optional preferences */} },[prefs]);
  useEffect(()=>{
    const update=()=>setFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange',update);
    return ()=>document.removeEventListener('fullscreenchange',update);
  },[]);
  useEffect(()=>()=>{audioRef.current?.close?.().catch(()=>{});audioRef.current=null;},[]);
  useEffect(()=>{if(running)headingRef.current?.focus();},[running,session?.phase,session?.index]);
  useEffect(()=>{
    if(!sound||!feedbackKey||playedRef.current===feedbackKey||audioRef.current?.state!=='running')return;
    playedRef.current=feedbackKey;
    try {
      const ctx=audioRef.current, tone=ctx.createOscillator(), gain=ctx.createGain(), now=ctx.currentTime;
      tone.frequency.setValueAtTime(feedback.correct?660:296,now);
      tone.frequency.exponentialRampToValueAtTime(feedback.correct?880:196,now+.12);
      gain.gain.setValueAtTime(.065,now);
      gain.gain.exponentialRampToValueAtTime(.001,now+.2);
      tone.connect(gain);gain.connect(ctx.destination);tone.start();tone.stop(now+.21);
    } catch { /* muted or unavailable audio must never interrupt a game */ }
  },[sound,feedbackKey,feedback]);

  const audio=()=>{
    if(!sound)return;
    try {
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(Audio&&!audioRef.current)audioRef.current=new Audio();
      audioRef.current?.resume?.().catch(()=>{});
    } catch { /* audio is optional */ }
  };
  const toggleSound=()=>{
    if(!sound){
      try {
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(!audioRef.current&&Audio)audioRef.current=new Audio();
        audioRef.current?.resume?.().catch(()=>{});
      } catch {setNotice('Sound is unavailable in this browser.');return;}
    }
    setPrefs(p=>({...p,sound:!p.sound}));
  };
  const toggleFullscreen=async()=>{
    if(!supported)return;
    try {
      if(document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {setNotice('Browser fullscreen is unavailable. The quiz still fills the page.');}
  };
  const launch=({picked=mode,reviewIds=[],options}={})=>{
    audio();
    const settings=options??(picked===mode?activeOptions:{untimed});
    const created=createSession(questions,{mode:picked,...settings,spoilers,reviewIds,profile,deferClock:true});
    if(!created) {setNotice('There are not enough eligible questions for this mode.');return;}
    setNotice('');setModal('');setSnapshot(previous=>({...previous,session:created}));setPlaying(true);
  };
  const arm=useCallback((sessionId,index,questionId)=>{
    setSnapshot(previous=>{
      const s=previous.session;
      if(s?.id!==sessionId||s.index!==index||s.phase!=='question'||s.clockArmed!==false)return previous;
      const nextSession=armQuestion(questions,s,Date.now(),questionId);
      return nextSession===s?previous:{session:nextSession,profile:noteQuizExposure(previous.profile,nextSession)};
    });
  },[]);
  const submit=useCallback((choice,runId,questionId)=>{
    setSnapshot(previous=>{
      if((runId!=null&&previous.session?.id!==runId)||!isEligible(previous.session,spoilers)||previous.session.phase!=='question') return previous;
      const next = submitAnswer(questions,previous.session,choice,Date.now(),questionId);
      return next===previous.session?previous:{...previous,session:next};
    });
  },[spoilers]);
  const skip=(runId,questionId)=>setSnapshot(previous=>{
    if(previous.session?.id!==runId||!isEligible(previous.session,spoilers)||previous.session.phase!=='question')return previous;
    return {...previous,session:skipQuestion(questions,previous.session,Date.now(),questionId)};
  });
  const next=()=>{
    setSnapshot(previous=>{
      if(!isEligible(previous.session,spoilers)||previous.session.phase!=='feedback') return previous;
      const nextSession=advanceSession(questions,previous.session,Date.now(),previous.profile);
      if(nextSession.phase!=='complete') return {...previous,session:nextSession};
      const final=summarizeSession(questions,nextSession);
      return {session:nextSession,profile:recordResult(previous.profile,final)};
    });
  };
  const showModal=type=>{
    modalOpener.current=document.activeElement;
    setModal(type);
  };
  const openRoundModal=type=>{
    if(session?.phase==='question')setSnapshot(previous=>({...previous,session:pauseSession(previous.session,Date.now())}));
    showModal(type);
  };
  const closeModal=()=>{
    if(['pause','restart','exit'].includes(modal)&&session?.phase==='question')
      setSnapshot(previous=>({...previous,session:resumeSession(previous.session,Date.now())}));
    setModal('');
  };
  const replay=wrongIds=>launch({picked:'review',reviewIds:wrongIds});
  const repeat=()=>{
    if(!session)return;
    const reviewIds=session.mode==='review'?session.order:[];
    launch({picked:session.mode,reviewIds,options:{category:session.category,untimed:session.untimed,
      difficulty:session.filters?.difficulty,questionType:session.filters?.questionType,targetCount:session.filters?.targetCount}});
  };
  const resume=()=>{
    if(!eligible)return;
    audio();
    if(session.phase==='question'){
      if(session.pausedAt!==null&&session.pausedAt!==undefined)setSnapshot(previous=>({...previous,session:resumeSession(previous.session,Date.now())}));
      else if(remainingMs(session,Date.now())===0) submit(null);
    }
    setPlaying(true);setNotice('');
  };
  const leave=abandon=>{
    const data=abandon?{...snapshot,session:null}:session?.phase==='question'?{...snapshot,session:pauseSession(session,Date.now())}:snapshot;
    const ok=saveQuizState(storage(),data);
    if(!abandon&&running&&!result&&!ok){setCanSave(false);setNotice('This browser blocked saving. Resume the quiz or abandon it to leave.');return;}
    if(abandon)setSnapshot(data);
    if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});
    navigate('/');
  };
  const back=()=>{
    if(running&&!result){openRoundModal('exit');return;}
    leave(false);
  };
  const share=async r=>{
    const text='GTA VI Quiz Challenge | '+modeTitle(r.mode)+' | '+fmt(r.score)+' pts · '+r.correct+'/'+r.total+' correct · '+fmt(r.percentage)+'% accuracy';
    try {
      if(navigator.share){await navigator.share({title:'GTA VI Quiz Challenge',text});return;}
      if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);setNotice('Score copied. No answers or spoilers were included.');return;}
    } catch(error) {if(error?.name==='AbortError')return;}
    setShareText(text);showModal('share');
  };
  const select=key=>{
    setNotice('');
    const nextParams=new URLSearchParams(params);
    if(key==='quick') nextParams.delete('mode');else nextParams.set('mode',key);
    setParams(nextParams,{replace:true});
  };
  const visibleCount=questions.filter(q=>spoilers||!q.spoiler).length;
  return <div className="quiz-page directory-body" data-testid="quiz-page" data-quiz-phase={result?'results':activeQuestion?session.phase:'menu'}>
    <QuizToolbar back={back} playing={running} result={!!result} settings={()=>showModal('settings')} statistics={()=>showModal('stats')}
      sound={sound} toggleSound={toggleSound} supported={supported} fullscreen={fullscreen} toggleFullscreen={toggleFullscreen}/>
    <header data-testid="directory-heading" className={'quiz-hero'+(running?' quiz-hero-inplay':'')}>
      {!running&&<p className="quiz-eyebrow"><BookOpen size={16} aria-hidden="true"/> The Leonida Quiz</p>}
      <h1>GTA VI — Quiz Challenge</h1>
      {!running&&<p className="quiz-hero-copy">Take on {fmt(visibleCount)} questions backed by official Rockstar sources. Every answer comes with an explanation.</p>}
    </header>
    {!!notice&&<p role="status" className="quiz-notice">{notice}</p>}
    {!canSave&&<p role="status" className="quiz-notice">Browser storage is unavailable. This round won't be saved after leaving the page.</p>}
    {activeQuestion&&<QuestionPanel key={session.id+':'+session.index} question={activeQuestion} session={session} submit={submit} skip={skip} next={next} arm={arm} blocked={!!modal}
      pause={()=>openRoundModal('pause')} restart={()=>openRoundModal('restart')} headingRef={headingRef} reduced={reduced}/>}
    {result&&<Results result={result} awardedXp={profile.history.find(run=>run.id===result.id)?.xp??0} review={replay} again={repeat} menu={()=>{setPlaying(false);setNotice('');}} share={share} spoilers={spoilers} headingRef={headingRef}/>}
    {!running&&<>
      {session&&<section className="quiz-panel quiz-resume" aria-label="Saved round">
        <div><h2>{session.phase==='complete'?'Last round':'Round in progress'}</h2>
          <p>{eligible?modeTitle(session.mode)+' · '+fmt(session.answers.length)+' / '+fmt(session.order.length)+' answered': 'This saved round does not match the current question bank or spoiler setting.'}</p>
          {eligible&&session.phase==='question'&&!session.untimed&&<p>{session.pausedAt!=null?'The clock is paused until you resume.':'The clock continues unless you pause the quiz.'}</p>}
        </div>
        {eligible&&<Button type="button" variant="ghost" onClick={resume}>{session.phase==='complete'?'View results':'Resume Quiz'} <ArrowRight size={16} aria-hidden="true"/></Button>}
      </section>}
      <ModePicker mode={mode} select={select} category={category} setCategory={setCategory}
        categories={categories} replacesRound={session&&session.phase!=='complete'} tuning={tuning} setTuning={setTuning}
        untimed={untimed} setUntimed={value=>setPrefs(p=>({...p,untimed:value}))} profile={profile} launch={()=>launch()} available={available} spoilers={spoilers}/>
      <PersonalHistory profile={profile} spoilers={spoilers} review={replay}/>
    </>}
    <Dialog open={!!modal} onOpenChange={open=>{if(!open)closeModal();}}>
      <DialogContent className="quiz-modal" data-testid="quiz-dialog" onCloseAutoFocus={event=>{
        event.preventDefault();
        const opener=modalOpener.current;
        requestAnimationFrame(()=>{if(opener?.isConnected)opener.focus();else headingRef.current?.focus();});
      }}>
        <DialogHeader>
          <DialogTitle>{{pause:'Quiz paused',exit:'Return to HUB?',restart:'Restart this quiz?',settings:'Quiz settings',stats:'Quiz statistics',share:'Share your score'}[modal] || 'Quiz'}</DialogTitle>
          <DialogDescription>{{pause:'Your progress and remaining time are kept.',exit:'Save your progress or discard just this round.',restart:'This round will be replaced; earlier scores are kept.',settings:'Your choices stay on this device.',stats:'Your performance and history stay in this browser.',share:'Copy the spoiler-free summary below.'}[modal] || ''}</DialogDescription>
        </DialogHeader>
        {['pause','exit'].includes(modal)&&<div className="quiz-modal-actions">
          <Button type="button" variant="ghost" onClick={closeModal}><Play size={16} aria-hidden="true"/> Resume Quiz</Button>
          <Button type="button" variant="ghost" onClick={()=>leave(false)} disabled={!canSave}><ArrowLeft size={16} aria-hidden="true"/> Save &amp; Return to HUB</Button>
          <Button type="button" variant="ghost" onClick={()=>leave(true)}><X size={16} aria-hidden="true"/> Abandon Quiz</Button>
          {!canSave&&<p role="status">Saving is unavailable on this device.</p>}
        </div>}
        {modal==='restart'&&<div className="quiz-modal-actions">
          <Button type="button" variant="ghost" onClick={repeat}><RotateCcw size={16} aria-hidden="true"/> Restart Quiz</Button>
          <Button type="button" variant="ghost" onClick={closeModal}><Play size={16} aria-hidden="true"/> Resume Quiz</Button>
          <Button type="button" variant="ghost" onClick={()=>leave(false)} disabled={!canSave}><ArrowLeft size={16} aria-hidden="true"/> Save &amp; Return to HUB</Button>
        </div>}
        {modal==='settings'&&<div className="quiz-modal-actions">
          <p>Language: English</p>
          <label className="quiz-toggle"><input type="checkbox" checked={untimed} onChange={event=>setPrefs(p=>({...p,untimed:event.target.checked}))}/> No time limit by default</label>
          {(window.AudioContext||window.webkitAudioContext)&&<label className="quiz-toggle"><input type="checkbox" checked={sound} onChange={toggleSound}/> Play answer sounds</label>}
          <label className="quiz-toggle"><input type="checkbox" checked={spoilers} onChange={event=>global?.update('spoilers',event.target.checked)}/> Allow story spoilers</label>
        </div>}
        {modal==='stats'&&<PersonalHistory profile={profile} spoilers={spoilers} review={replay}/>}
        {modal==='share'&&<input className="quiz-share-text" aria-label="Spoiler-free score summary" value={shareText} readOnly onFocus={event=>event.target.select()}/>}
      </DialogContent>
    </Dialog>
  </div>;
}
