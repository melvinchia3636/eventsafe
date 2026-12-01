import type { ReactNode } from "react";
import { cn } from "./cn";

export function StatCard({
  label,
  value,
  icon,
  footer,
  emphasis = false,
  tone = "default",
  mono = true,
  size = "lg",
  className,
  valueClassName,
}: {
  label: ReactNode;
  value: ReactNode;
  icon?: ReactNode;
  footer?: ReactNode;
  /** Thicker border for cards that need attention. */
  emphasis?: boolean;
  tone?: "default" | "warning" | "danger";
  mono?: boolean;
  size?: "lg" | "md";
  className?: string;
  valueClassName?: string;
}) {
  return (
    <section
      className={cn(
        "border p-4",
        emphasis ? "border-2 border-ink" : "border-ink",
        className,
      )}
    >
      <div className="flex items-center gap-1.5 text-[12px] font-medium leading-4">
        {icon}
        <span>{label}</span>
      </div>
      <div
        className={cn(
          "mt-1 font-semibold leading-none",
          mono ? "font-mono" : "font-sans",
          size === "lg" ? "text-[34px]" : "text-[24px]",
          tone === "warning" && "text-warning",
          tone === "danger" && "text-danger",
          valueClassName,
        )}
      >
        {value}
      </div>
      {footer ? <div className="mt-2 text-[11px]">{footer}</div> : null}
    </section>
  );
}
