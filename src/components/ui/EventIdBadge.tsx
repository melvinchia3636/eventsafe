import { Chip } from "./Chip";
import { cn } from "./cn";

export function EventIdBadge({
  id,
  className,
}: {
  id: string;
  className?: string;
}) {
  return (
    <Chip
      tone="muted"
      className={cn("whitespace-nowrap font-mono text-[11px] tracking-tight", className)}
    >
      {id}
    </Chip>
  );
}
