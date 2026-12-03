// Hub-compatible JSX adaptation of shadcn/ui (MIT), upstream 4057453399be6b9737a1645da46a78acc415c93a.
import { cn } from "@/lib/utils";

export function Marker({ className, ...props }) { return <div data-slot="marker" className={cn("flex items-center gap-2 text-xs text-muted-foreground", className)} {...props}/>; }
