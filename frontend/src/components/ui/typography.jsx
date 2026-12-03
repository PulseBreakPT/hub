// Hub-compatible JSX adaptation of shadcn/ui (MIT), upstream 4057453399be6b9737a1645da46a78acc415c93a.
import { cn } from "@/lib/utils";

export function TypographyH1({ className, ...props }) { return <h1 data-slot="typography-h1" className={cn("font-display text-[length:var(--type-title)] font-bold text-foreground", className)} {...props}/>; }
export function TypographyH2({ className, ...props }) { return <h2 data-slot="typography-h2" className={cn("font-display text-[length:var(--type-section)] font-bold text-foreground", className)} {...props}/>; }
export function TypographyH3({ className, ...props }) { return <h3 data-slot="typography-h3" className={cn("font-display text-xl font-bold", className)} {...props}/>; }
export function TypographyP({ className, ...props }) { return <p data-slot="typography-p" className={cn("leading-relaxed text-foreground", className)} {...props}/>; }
export function TypographyMuted({ className, ...props }) { return <p data-slot="typography-muted" className={cn("text-sm text-muted-foreground", className)} {...props}/>; }
export function TypographySmall({ className, ...props }) { return <small data-slot="typography-small" className={cn("text-xs text-muted-foreground", className)} {...props}/>; }
