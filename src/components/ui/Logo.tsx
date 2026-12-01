import { cn } from "./cn";
import { Icon } from "./Icon";

export function Logo({ size = "md" }: { size?: "md" | "sm" }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Icon
        icon="lucide:shield-check"
        className={size === "sm" ? "h-5 w-5" : "h-[22px] w-[22px]"}
      />
      <span
        className={cn(
          "font-semibold tracking-tight",
          size === "sm" ? "text-[15px]" : "text-lg",
        )}
      >
        EventSafe
      </span>
    </span>
  );
}
