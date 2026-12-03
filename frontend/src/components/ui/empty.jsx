// Hub-compatible JSX adaptation of shadcn/ui (MIT), upstream 4057453399be6b9737a1645da46a78acc415c93a.
import { cn } from "@/lib/utils";

export function Empty({ className, ...props }) { return <div data-slot="empty" className={cn("flex min-w-0 w-full flex-col items-center justify-center gap-3 text-center", className)} {...props}/>; }
export function EmptyHeader({ className, ...props }) { return <div data-slot="empty-header" className={cn("flex max-w-sm flex-col items-center gap-2", className)} {...props}/>; }
export function EmptyTitle({ className, ...props }) { return <h2 data-slot="empty-title" className={cn("font-display text-xl text-foreground", className)} {...props}/>; }
export function EmptyDescription({ className, ...props }) { return <p data-slot="empty-description" className={cn("text-sm text-muted-foreground", className)} {...props}/>; }
export function EmptyContent({ className, ...props }) { return <div data-slot="empty-content" className={cn("flex max-w-sm flex-col items-center gap-2", className)} {...props}/>; }
export function EmptyMedia({ className, ...props }) { return <div data-slot="empty-media" className={cn("flex items-center justify-center text-muted-foreground", className)} {...props}/>; }
