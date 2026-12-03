// Hub-compatible JSX adaptation of shadcn/ui (MIT), upstream 4057453399be6b9737a1645da46a78acc415c93a.
import { cn } from "@/lib/utils";

export function MessageGroup({ className, ...props }) { return <div data-slot="message-group" className={cn("flex flex-col gap-4", className)} {...props}/>; }
export function Message({ className, ...props }) { return <article data-slot="message" className={cn("flex min-w-0 items-start gap-3", className)} {...props}/>; }
export function MessageAvatar({ className, ...props }) { return <div data-slot="message-avatar" className={cn("shrink-0", className)} {...props}/>; }
export function MessageContent({ className, ...props }) { return <div data-slot="message-content" className={cn("min-w-0 flex-1", className)} {...props}/>; }
export function MessageHeader({ className, ...props }) { return <header data-slot="message-header" className={cn("text-xs text-muted-foreground", className)} {...props}/>; }
export function MessageFooter({ className, ...props }) { return <footer data-slot="message-footer" className={cn("flex items-center gap-2", className)} {...props}/>; }
