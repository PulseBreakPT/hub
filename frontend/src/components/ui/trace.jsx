// Hub-compatible JSX adaptation of shadcn/ui (MIT), upstream 4057453399be6b9737a1645da46a78acc415c93a.
import { cn } from "@/lib/utils";
import { Collapsible,CollapsibleTrigger,CollapsibleContent } from './collapsible';
export { Collapsible as TraceCollapsible, CollapsibleTrigger as TraceTrigger, CollapsibleContent as TraceContent };
export function Trace({ className, ...props }) { return <div data-slot="trace" className={cn("flex flex-col gap-2 border border-border rounded-md p-3", className)} {...props}/>; }
export function TraceItem({ className, ...props }) { return <div data-slot="trace-item" className={cn("text-sm text-muted-foreground", className)} {...props}/>; }
