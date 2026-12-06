// Hub-compatible JSX adaptation of shadcn/ui (MIT), upstream 4057453399be6b9737a1645da46a78acc415c93a.
import { format } from 'date-fns';
import { Calendar } from './calendar';
import { Popover,PopoverContent,PopoverTrigger } from './popover';
import { Button } from './button';
import { CalendarDays } from 'lucide-react';
export function DatePicker({value,onChange,placeholder='Choose a date',disabled=false}) { return <Popover><PopoverTrigger asChild><Button className="glass-date-picker" disabled={disabled} variant="outline"><CalendarDays size={16}/>{value?format(value,'PPP'):placeholder}</Button></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={value} onSelect={onChange} initialFocus/></PopoverContent></Popover>; }
