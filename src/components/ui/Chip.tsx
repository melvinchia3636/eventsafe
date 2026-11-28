import type { ReactNode } from "react";
import { cn } from "./cn";

export type ChipTone =
  | "default"
  | "solid"
  | "muted"
  | "danger"
  | "info"
  | "success"
  | "warning";

const TONES: Record<ChipTone, string> = {
  default: "border-ink bg-white text-ink",
  solid: "border-ink bg-ink text-white",
  muted: "border-ink/40 bg-transparent text-muted",
  danger: "border-danger bg-danger-soft text-danger",
  info: "border-info bg-info-soft text-info",
  success: "border-success bg-success-soft text-success",
  warning: "border-warning bg-warning-soft text-warning",
};

export function Chip({
  children,
  tone = "default",
  dashed = false,
  className,
}: {
  children: ReactNode;
  tone?: ChipTone;
  dashed?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap border px-2 py-1 text-[11px] font-medium leading-none",
        dashed && "border-dashed",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
