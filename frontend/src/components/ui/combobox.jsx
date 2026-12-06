// Hub-compatible JSX adaptation of shadcn/ui (MIT), upstream 4057453399be6b9737a1645da46a78acc415c93a.
import { useState } from 'react';
import { Button } from './button';
import { Popover,PopoverContent,PopoverTrigger } from './popover';
import { Command,CommandEmpty,CommandGroup,CommandInput,CommandItem,CommandList } from './command';
import { Check,ChevronsUpDown } from 'lucide-react';
export function Combobox({options=[],value,onValueChange,label='Choose an option',disabled=false}) { const [open,setOpen]=useState(false);const items=options.map(x=>typeof x==='string'?{value:x,label:x}:x);return <Popover open={open} onOpenChange={setOpen}><PopoverTrigger asChild><Button className="glass-combobox" variant="outline" role="combobox" aria-expanded={open} aria-label={label} disabled={disabled}>{items.find(x=>x.value===value)?.label||label}<ChevronsUpDown size={16}/></Button></PopoverTrigger><PopoverContent className="p-0"><Command><CommandInput placeholder="Search…"/><CommandList><CommandEmpty>No matches.</CommandEmpty><CommandGroup>{items.map(x=><CommandItem key={x.value} value={x.label+' '+x.value} onSelect={()=>{onValueChange(x.value);setOpen(false);}}>{x.label}{x.value===value&&<Check size={16} aria-hidden="true"/>}</CommandItem>)}</CommandGroup></CommandList></Command></PopoverContent></Popover>; }
