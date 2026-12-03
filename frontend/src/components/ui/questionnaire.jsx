// Hub-compatible JSX adaptation of shadcn/ui (MIT), upstream 4057453399be6b9737a1645da46a78acc415c93a.
import { useId } from 'react';
import { RadioGroup,RadioGroupItem } from './radio-group';
import { Label } from './label';
export function Questionnaire({questions=[],answers={},onChange}) { const id=useId();return <div data-slot="questionnaire" className="space-y-4">{questions.map(q=><fieldset key={q.id}><legend className="mb-2 font-medium">{q.label}</legend><RadioGroup value={answers[q.id]??''} onValueChange={v=>onChange({...answers,[q.id]:v})}>{q.options.map((o,i)=><div key={o.value} className="flex items-center gap-2"><RadioGroupItem id={id+q.id+i} value={o.value}/><Label htmlFor={id+q.id+i}>{o.label}</Label></div>)}</RadioGroup></fieldset>)}</div>; }
