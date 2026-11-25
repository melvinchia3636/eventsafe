import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Icon } from "./Icon";
import { cn } from "./cn";

export function BackLink({
  to,
  children,
  className,
}: {
  to: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={cn(
        "inline-flex items-center gap-1.5 text-[12px] text-muted hover:text-ink",
        className,
      )}
    >
      <Icon icon="lucide:arrow-left" className="h-3.5 w-3.5" />
      {children}
    </Link>
  );
}
