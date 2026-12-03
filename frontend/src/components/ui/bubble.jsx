// Hub-compatible JSX adaptation of shadcn/ui (MIT), upstream 4057453399be6b9737a1645da46a78acc415c93a.
import { cn } from "@/lib/utils";

export function BubbleGroup({ className, ...props }) { return <div data-slot="bubble-group" className={cn("flex flex-col gap-2", className)} {...props}/>; }
export function Bubble({ className, ...props }) { return <div data-slot="bubble" className={cn("w-fit max-w-full rounded-lg border border-border bg-card p-3", className)} {...props}/>; }
export function BubbleContent({ className, ...props }) { return <div data-slot="bubble-content" className={cn("min-w-0 whitespace-pre-wrap break-words text-sm", className)} {...props}/>; }
export function BubbleReactions({ className, ...props }) { return <div data-slot="bubble-reactions" className={cn("flex flex-wrap gap-1", className)} {...props}/>; }
