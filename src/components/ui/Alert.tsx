import type { ReactNode } from "react";
import { Icon } from "./Icon";
import { cn } from "./cn";

type AlertVariant = "info" | "success" | "warning" | "error";

const VARIANTS: Record<AlertVariant, { icon: string; className: string }> = {
  info: { icon: "lucide:info", className: "border-info bg-info-soft text-info" },
  success: { icon: "lucide:circle-check", className: "border-success bg-success-soft text-success" },
  warning: { icon: "lucide:triangle-alert", className: "border-warning bg-warning-soft text-warning" },
  error: { icon: "lucide:triangle-alert", className: "border-danger bg-danger-soft text-danger" },
};

export function Alert({
  variant = "info",
  title,
  icon,
  action,
  className,
  children,
}: {
  variant?: AlertVariant;
  title?: ReactNode;
  icon?: string;
  action?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  const meta = VARIANTS[variant];
  return (
    <div
      role={variant === "error" ? "alert" : undefined}
      className={cn(
        "flex items-start gap-2 border px-4 py-3 text-[13px] leading-5",
        meta.className,
        className,
      )}
    >
      <Icon icon={icon ?? meta.icon} className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 flex-1">
        {title ? <b>{title}</b> : null}
        {title && children ? " " : null}
        {children}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
