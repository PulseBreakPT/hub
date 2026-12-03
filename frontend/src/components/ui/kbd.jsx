// Hub-compatible JSX adaptation of shadcn/ui (MIT), upstream 4057453399be6b9737a1645da46a78acc415c93a.
import { cn } from "@/lib/utils";

export function Kbd({ className, ...props }) { return <kbd data-slot="kbd" className={cn("inline-flex items-center justify-center select-none font-mono", className)} {...props}/>; }
export function KbdGroup({ className, ...props }) { return <span data-slot="kbd-group" className={cn("inline-flex items-center gap-1", className)} {...props}/>; }
