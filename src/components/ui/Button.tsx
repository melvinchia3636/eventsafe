import type { ButtonHTMLAttributes } from "react";
import { cn } from "./cn";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger"
  | "danger-ghost";

export function Button({
  variant = "secondary",
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-2 border px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40",
        variant === "primary" && "border-ink bg-ink text-white hover:bg-black",
        variant === "secondary" &&
          "border-ink bg-white text-ink hover:bg-wash",
        variant === "ghost" &&
          "border-transparent bg-transparent text-ink hover:bg-wash",
        variant === "danger" &&
          "border-danger bg-white text-danger hover:bg-danger-soft",
        variant === "danger-ghost" &&
          "border-transparent bg-transparent text-danger hover:bg-danger-soft focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
