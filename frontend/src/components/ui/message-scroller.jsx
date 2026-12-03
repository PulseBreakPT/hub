// Hub-compatible JSX adaptation of shadcn/ui (MIT), upstream 4057453399be6b9737a1645da46a78acc415c93a.
import { ScrollArea } from './scroll-area';
export function MessageScroller({children,className,...props}) { return <ScrollArea data-slot="message-scroller" className={className} {...props}>{children}</ScrollArea>; }
