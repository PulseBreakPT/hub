// Hub-compatible JSX adaptation of shadcn/ui (MIT), upstream 4057453399be6b9737a1645da46a78acc415c93a.
import { cn } from "@/lib/utils";
import { Button } from './button';
import { Copy } from 'lucide-react';
import { useState } from 'react';
export function CodeBlock({code='',language='text',className}) { const [status,setStatus]=useState(''); async function copy(){try{await navigator.clipboard.writeText(code);setStatus('Copied');}catch{setStatus('Copy unavailable');}} return <div data-slot="code-block" className={cn('rounded-md border border-border bg-card min-w-0',className)}><div className="flex items-center justify-between px-3 text-xs text-muted-foreground"><span>{language}</span><Button variant="ghost" size="sm" onClick={copy} aria-label="Copy code"><Copy size={14}/><span role="status">{status||'Copy'}</span></Button></div><pre className="overflow-auto p-3 text-sm"><code>{code}</code></pre></div>; }
