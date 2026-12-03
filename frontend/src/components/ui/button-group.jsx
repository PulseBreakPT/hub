// Hub-compatible JSX adaptation of shadcn/ui (MIT), upstream 4057453399be6b9737a1645da46a78acc415c93a.
import { cn } from "@/lib/utils";
import { Separator } from './separator';
export function ButtonGroup({className,orientation='horizontal',...props}) { return <div role="group" data-slot="button-group" data-orientation={orientation} className={cn('inline-flex items-center gap-2',orientation==='vertical'&&'flex-col',className)} {...props}/>; }
export function ButtonGroupSeparator({orientation='vertical',...props}) { return <Separator data-slot="button-group-separator" orientation={orientation} {...props}/>; }
export function ButtonGroupText({ className, ...props }) { return <span data-slot="button-group-text" className={cn("inline-flex items-center", className)} {...props}/>; }
