// Hub-compatible JSX adaptation of shadcn/ui (MIT), upstream 4057453399be6b9737a1645da46a78acc415c93a.
import { cn } from "@/lib/utils";
import { Button } from './button';
export function AttachmentAction(props){return <Button variant="ghost" size="icon" {...props}/>;}
export function AttachmentGroup({ className, ...props }) { return <div data-slot="attachment-group" className={cn("flex gap-2 overflow-auto", className)} {...props}/>; }
export function Attachment({ className, ...props }) { return <div data-slot="attachment" className={cn("flex items-center gap-3 rounded-md border border-border bg-card p-3", className)} {...props}/>; }
export function AttachmentMedia({ className, ...props }) { return <div data-slot="attachment-media" className={cn("shrink-0 text-muted-foreground", className)} {...props}/>; }
export function AttachmentContent({ className, ...props }) { return <div data-slot="attachment-content" className={cn("flex min-w-0 flex-1 flex-col", className)} {...props}/>; }
export function AttachmentTitle({ className, ...props }) { return <span data-slot="attachment-title" className={cn("truncate text-sm font-medium", className)} {...props}/>; }
export function AttachmentDescription({ className, ...props }) { return <span data-slot="attachment-description" className={cn("text-xs text-muted-foreground", className)} {...props}/>; }
export function AttachmentActions({ className, ...props }) { return <div data-slot="attachment-actions" className={cn("flex items-center gap-1", className)} {...props}/>; }
