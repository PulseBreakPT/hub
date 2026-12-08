import {ArrowUpRight,CalendarDays,Play} from 'lucide-react';
import {Link} from 'react-router-dom';
import {useStore} from '../lib/store';
import {buttonVariants} from './ui/button';
import {loadQuizState} from '../quiz/engine.mjs';
import bankStats from '../quiz/questions/stats.json';
import './quizSpotlight.css';

const number=new Intl.NumberFormat('en-US');
const routes=[
 ['Quick Quiz','quick',10],
 ['Standard Quiz','standard',25],
 ['Category Challenge','category',1],
 ['Practice','practice',1],
];
export default function QuizSpotlight() {
 const {spoilers}=useStore();
 let profile;
 try {profile=loadQuizState(window.localStorage)?.profile;} catch {}
 const count=spoilers?bankStats.total:bankStats.withoutSpoilers;
 const finished=Boolean(profile?.history?.length);
 return <section className="quiz-spotlight" aria-labelledby="home-quiz-title" data-testid="home-quiz">
  <div className="quiz-spotlight-main">
   <p className="quiz-spotlight-label">THE LEONIDA QUIZ</p>
   <h2 id="home-quiz-title">How Well Do You Know Leonida?</h2>
   <p>Play against the clock or take your time. Every answer comes with an explanation and a Rockstar source.</p>
   <div className="quiz-spotlight-actions">
    <Link className={buttonVariants({className:"quiz-spotlight-play"})} to="/quiz"><Play size={16} aria-hidden="true"/> Play Quiz</Link>
    {bankStats.withoutSpoilers>=10&&<Link className={buttonVariants({variant:"secondary",className:"quiz-spotlight-daily"})} to="/quiz?mode=daily"><CalendarDays size={16} aria-hidden="true"/> Daily Challenge</Link>}
   </div>
  </div>
  <div className="quiz-spotlight-aside">
   <dl className="quiz-spotlight-metrics">
    <div><dt>Questions available</dt><dd data-testid="home-quiz-count">{number.format(count)}</dd></div>
    <div><dt>Personal best</dt><dd>{finished?number.format(profile.record??0):'Not set yet'}</dd></div>
    <div><dt>Your progress</dt><dd>Level {profile?.level??1}<small>{number.format(profile?.xp??0)} XP</small></dd></div>
   </dl>
   <nav aria-label="Quiz modes" className="quiz-spotlight-modes">
    {routes.filter(([, ,minimum])=>count>=minimum).map(([label,mode])=><Link key={mode} to={`/quiz?mode=${mode}`}>{label}<ArrowUpRight size={14} aria-hidden="true"/></Link>)}
   </nav>
  </div>
 </section>;
}
