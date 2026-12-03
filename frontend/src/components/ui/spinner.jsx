// Hub-compatible JSX adaptation of shadcn/ui (MIT), upstream 4057453399be6b9737a1645da46a78acc415c93a.
import { cn } from "@/lib/utils";
import { Loader2 } from 'lucide-react';
export function Spinner({className,...props}) { return <Loader2 data-slot="spinner" role="status" aria-label="Loading" className={cn('h-4 w-4 motion-safe:animate-spin',className)} {...props}/>; }
