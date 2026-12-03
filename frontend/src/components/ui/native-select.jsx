// Hub-compatible JSX adaptation of shadcn/ui (MIT), upstream 4057453399be6b9737a1645da46a78acc415c93a.
import { cn } from "@/lib/utils";
export function NativeSelect({className,...props}) { return <select data-slot="native-select" className={cn('h-11 w-full rounded-md border border-input bg-card px-3 text-foreground',className)} {...props}/>; }
export function NativeSelectOption(props) { return <option {...props}/>; }
export function NativeSelectOptGroup(props) { return <optgroup {...props}/>; }
