import { cn } from "@/lib/utils"

function Skeleton({
  className,
  ...props
}) {
  return (
    <div
      className={cn("glass-skeleton motion-safe:animate-pulse rounded-md bg-muted", className)}
      {...props} />
  );
}

export { Skeleton }
