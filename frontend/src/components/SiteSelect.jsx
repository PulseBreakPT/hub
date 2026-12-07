import { HubGlass } from "@/components/HubGlass";
import { useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Command, CommandInput, CommandList, CommandItem } from './ui/command';
import './siteSelect.css';

const EMPTY = '__hub_no_value__';
const toKey = value => String(value ?? '') || EMPTY;
const asOption = option => typeof option === 'string' ? { value: option, label: option } : option;
export const fold = value => String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function SearchableSelect({ id, label, options, value, onValueChange, placeholder, testId, disabled }) {
 const [open, setOpen] = useState(false);
 const [query, setQuery] = useState('');
 const input = useRef(null);
 const terms = fold(query).trim().split(/\s+/).filter(Boolean);
 const matches = options.filter(option => terms.every(term => fold(option.label).includes(term)));
 const selected = options.find(option => option.value === value);
 const changeOpen = next => {setOpen(next);if(!next)setQuery('');};
 return <Popover open={open} onOpenChange={changeOpen}>
  <PopoverTrigger asChild>
   <button id={id} type="button" className="hub-select-trigger" data-glass-host="" data-hub-liquid="control" aria-label={label} disabled={disabled} data-testid={testId}>
    <HubGlass kind="control" disabled={disabled}/><span>{selected?.label || placeholder}</span><ChevronDown size={16} aria-hidden="true"/>
   </button>
  </PopoverTrigger>
  <PopoverContent align="start" collisionPadding={12} className="hub-select-menu hub-select-search" aria-label={label}
   onOpenAutoFocus={event=>{event.preventDefault();input.current?.focus();}}>
   <Command label={label} shouldFilter={false}>
    <CommandInput ref={input} value={query} onValueChange={setQuery} placeholder="Search options…" aria-label={`Search ${label.toLowerCase()}`}/>
    <CommandList>
     {matches.slice(0,80).map(option=><CommandItem key={toKey(option.value)} value={toKey(option.value)}
      onSelect={()=>{onValueChange(option.value);changeOpen(false);}}>
      <span>{option.label}</span>{value===option.value&&<Check size={15} aria-hidden="true"/>}
     </CommandItem>)}
     {!matches.length&&<p className="hub-select-hint">No matching options.</p>}
     {matches.length>80&&<p className="hub-select-hint">Showing 80 of {matches.length}. Search to narrow the list.</p>}
    </CommandList>
   </Command>
  </PopoverContent>
 </Popover>;
}

export function SiteSelect({ id, label, options, value='', onValueChange, placeholder='Choose an option', testId, disabled, searchable=false }) {
 const items=options.map(asOption);
 if(searchable)return <SearchableSelect {...{id,label,options:items,value,onValueChange,placeholder,testId,disabled}}/>;
 const current=items.some(option=>option.value===value)?toKey(value):'';
 return <Select value={current} onValueChange={key=>onValueChange(key===EMPTY?'':key)} disabled={disabled}>
  <SelectTrigger id={id} aria-label={label} data-testid={testId} className="hub-select-trigger"><SelectValue placeholder={placeholder}/></SelectTrigger>
  <SelectContent align="start" collisionPadding={12} className="hub-select-menu">
   {items.map(option=><SelectItem key={toKey(option.value)} value={toKey(option.value)}>{option.label}</SelectItem>)}
  </SelectContent>
 </Select>;
}

export function SiteSelectField({ className='', ...props }) {
 const id=useId();
 return <div className={`field hub-select-field ${className}`}>
  <label htmlFor={id}>{props.label}</label>
  <SiteSelect {...props} id={id}/>
 </div>;
}
