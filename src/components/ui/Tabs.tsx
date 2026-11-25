import type { ReactNode } from "react";
import { cn } from "./cn";

export function Tabs({
  items,
  active,
  onChange,
  className,
}: {
  items: { key: string; label: ReactNode }[];
  active: string;
  onChange: (key: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex border-b border-ink", className)}>
      {items.map((item) => {
        const isActive = item.key === active;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onChange(item.key)}
            className={cn(
              "h-11 px-[18px] text-sm transition-colors",
              isActive
                ? "bg-ink font-semibold text-white [&_[data-count]]:opacity-100"
                : "bg-white font-medium text-ink hover:bg-wash",
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
