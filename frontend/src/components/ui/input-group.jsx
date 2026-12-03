// Hub-compatible JSX adaptation of shadcn/ui (MIT), upstream 4057453399be6b9737a1645da46a78acc415c93a.
import { cn } from "@/lib/utils";
import { Input } from './input';
import { Textarea } from './textarea';
import { Button } from './button';
export function InputGroupAddon({className,align='inline-start',...props}) { return <div data-slot="input-group-addon" data-align={align} className={cn('flex shrink-0 items-center',className)} {...props}/>; }
export function InputGroupInput({className,...props}) { return <Input data-slot="input-group-control" className={cn('min-w-0 flex-1',className)} {...props}/>; }
export function InputGroupTextarea({className,...props}) { return <Textarea data-slot="input-group-control" className={cn('min-w-0 flex-1',className)} {...props}/>; }
export function InputGroupButton(props) { return <Button type="button" variant="ghost" {...props}/>; }
export function InputGroup({ className, ...props }) { return <div data-slot="input-group" className={cn("hub-ui-input-group", className)} {...props}/>; }
export function InputGroupText({ className, ...props }) { return <span data-slot="input-group-text" className={cn("flex items-center text-muted-foreground", className)} {...props}/>; }
