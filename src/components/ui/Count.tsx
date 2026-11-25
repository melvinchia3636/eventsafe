import { cn } from "./cn";

export function Count({
  value,
  className,
}: {
  value: number | string;
  className?: string;
}) {
  return (
    <span
      data-count
      className={cn("text-[11px] font-normal leading-none opacity-60", className)}
    >
      ({value})
    </span>
  );
}
