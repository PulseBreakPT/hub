import { useId } from 'react';
import { Button } from './button';
import { Card } from './card';
import { cn } from '@/lib/utils';
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription } from './dialog';

// Small adapters preserve the existing component APIs and accessible primitives.
export function GlassIconButton({label,className,...props}) {
  return <Button size="icon" variant="outline" aria-label={label} className={cn('glass-icon-button',className)} {...props}/>;
}
export function GlassFeatureCard({className,...props}) { return <Card className={cn('glass-feature-card',className)} {...props}/>; }
export function GlassStatCard({className,...props}) { return <Card className={cn('glass-stat-card',className)} {...props}/>; }
export function GlassProfileCard({className,...props}) { return <Card className={cn('glass-profile-card',className)} {...props}/>; }
export function GlassMediaCard({className,...props}) { return <Card className={cn('glass-media-card',className)} {...props}/>; }
export function GlassList({className,...props}) { return <ul className={cn('glass-list',className)} {...props}/>; }
export function GlassFilterChip({pressed,onClick,className,...props}) {
  return <Button type="button" variant="outline" aria-pressed={pressed} onClick={onClick} className={cn('glass-filter-chip',className)} {...props}/>;
}
export function GlassStepper({steps=[],current=0,label='Steps',className}) {
  return <ol aria-label={label} className={cn('glass-stepper',className)}>{steps.map((step,i)=><li key={step.id??i} aria-current={i===current?'step':undefined}><span aria-hidden="true" className="glass-stepper-number">{i+1}</span><span>{step.label??step}</span></li>)}</ol>;
}
export function GlassTimeline({items=[],label='Timeline',className}) {
  return <ol aria-label={label} className={cn('glass-timeline',className)}>{items.map((item,i)=><li key={item.id??i}>{item.date&&<time dateTime={item.date}>{item.dateLabel??item.date}</time>}<strong>{item.title}</strong>{item.description&&<p>{item.description}</p>}</li>)}</ol>;
}
export function GlassCircularProgress({value=0,label='Progress',className}) {
  const id=useId(), pct=Number.isFinite(value)?Math.max(0,Math.min(100,value)):0, length=2*Math.PI*44;
  return <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className={cn('glass-circular-progress relative size-32',className)}>
    <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90" aria-hidden="true"><defs><linearGradient id={id}><stop stopColor="var(--cream)"/><stop offset="1" stopColor="var(--pink)"/></linearGradient></defs><circle cx="50" cy="50" r="44" stroke="var(--ui-border)" strokeWidth="8" fill="none"/><circle cx="50" cy="50" r="44" stroke={'url(#'+id+')'} strokeWidth="8" fill="none" strokeLinecap="round" strokeDasharray={length} strokeDashoffset={length*(1-pct/100)}/></svg>
    <span aria-hidden="true" className="absolute inset-0 grid place-items-center font-semibold tabular-nums">{Math.round(pct)}%</span>
  </div>;
}
export function GlassLightbox({trigger,title,description='Media preview',src,alt='',children}) {
  return <Dialog><DialogTrigger asChild>{trigger}</DialogTrigger><DialogContent className="glass-lightbox max-w-4xl"><DialogTitle>{title}</DialogTitle><DialogDescription>{description}</DialogDescription>{children??<img src={src} alt={alt} className="max-h-[70vh] w-full object-contain"/>}</DialogContent></Dialog>;
}
