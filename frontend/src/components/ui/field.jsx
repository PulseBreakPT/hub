// Hub-compatible JSX adaptation of shadcn/ui (MIT), upstream 4057453399be6b9737a1645da46a78acc415c93a.
import { cn } from "@/lib/utils";
import { Label } from './label';
import { Separator } from './separator';
export function Field({ className, orientation='vertical', ...props }) { return <div role="group" data-slot="field" data-orientation={orientation} className={cn('field', className)} {...props}/>; }
export function FieldLabel({className,...props}) { return <Label data-slot="field-label" className={cn('text-muted-foreground',className)} {...props}/>; }
export function FieldError({children,errors,className,...props}) { const text=children || [...new Set((errors||[]).map(e=>e?.message).filter(Boolean))].join('; '); return text ? <div role="alert" data-slot="field-error" className={cn('text-destructive text-sm',className)} {...props}>{text}</div>:null; }
export function FieldSeparator(props) { return <Separator data-slot="field-separator" {...props}/>; }
export function FieldGroup({ className, ...props }) { return <div data-slot="field-group" className={cn("flex w-full flex-col gap-3", className)} {...props}/>; }
export function FieldSet({ className, ...props }) { return <fieldset data-slot="field-set" className={cn("flex flex-col gap-3 min-w-0", className)} {...props}/>; }
export function FieldLegend({ className, ...props }) { return <legend data-slot="field-legend" className={cn("text-sm font-semibold", className)} {...props}/>; }
export function FieldContent({ className, ...props }) { return <div data-slot="field-content" className={cn("flex flex-1 flex-col gap-1", className)} {...props}/>; }
export function FieldTitle({ className, ...props }) { return <span data-slot="field-title" className={cn("font-medium", className)} {...props}/>; }
export function FieldDescription({ className, ...props }) { return <p data-slot="field-description" className={cn("text-sm text-muted-foreground", className)} {...props}/>; }
