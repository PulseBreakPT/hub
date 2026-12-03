// Hub-compatible JSX adaptation of shadcn/ui (MIT), upstream 4057453399be6b9737a1645da46a78acc415c93a.
import { cn } from "@/lib/utils";
import { Slot } from '@radix-ui/react-slot';
import { Separator } from './separator';
export function Item({ asChild=false, className, variant='default', size='default', ...props }) { const Comp=asChild?Slot:'div'; return <Comp data-slot="item" data-variant={variant} data-size={size} className={cn('hub-ui-item',className)} {...props}/>; }
export function ItemSeparator(props) { return <Separator data-slot="item-separator" {...props}/>; }
export function ItemGroup({ className, ...props }) { return <div data-slot="item-group" className={cn("flex w-full flex-col", className)} {...props}/>; }
export function ItemMedia({ className, ...props }) { return <span data-slot="item-media" className={cn("flex shrink-0 items-center justify-center", className)} {...props}/>; }
export function ItemContent({ className, ...props }) { return <span data-slot="item-content" className={cn("flex min-w-0 flex-1 flex-col", className)} {...props}/>; }
export function ItemTitle({ className, ...props }) { return <span data-slot="item-title" className={cn("font-medium text-foreground", className)} {...props}/>; }
export function ItemDescription({ className, ...props }) { return <span data-slot="item-description" className={cn("text-sm text-muted-foreground", className)} {...props}/>; }
export function ItemActions({ className, ...props }) { return <span data-slot="item-actions" className={cn("flex shrink-0 items-center gap-2", className)} {...props}/>; }
export function ItemHeader({ className, ...props }) { return <div data-slot="item-header" className={cn("flex basis-full items-center justify-between", className)} {...props}/>; }
export function ItemFooter({ className, ...props }) { return <div data-slot="item-footer" className={cn("flex basis-full items-center justify-between", className)} {...props}/>; }
