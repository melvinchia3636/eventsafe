import { cn } from "./cn";
import type { ChecklistProgressModel } from "../../lib/models/checklist";

export function ChecklistProgressBar({
  progress,
  className,
}: {
  progress: ChecklistProgressModel;
  className?: string;
}) {
  const segments = [
    { key: "VERIFIED", value: progress.verified, className: "bg-ink" },
    {
      key: "CONFIRMED",
      value: progress.confirmed - progress.verified,
      className: "bg-ink/50",
    },
    { key: "REJECTED", value: progress.rejected, className: "bg-danger" },
    { key: "NOT_CONFIRMED", value: progress.notConfirmed, className: "bg-ink/10" },
  ];

  return (
    <div
      role="img"
      aria-label={`${progress.verified} verified, ${
        progress.confirmed - progress.verified
      } confirmed, ${progress.rejected} rejected, ${
        progress.notConfirmed
      } not confirmed`}
      className={cn(
        "flex w-full overflow-hidden border border-ink bg-white",
        className ?? "h-3",
      )}
    >
      {segments.map((segment) =>
        segment.value > 0 ? (
          <div
            key={segment.key}
            className={segment.className}
            style={{
              width: `${(segment.value / Math.max(progress.total, 1)) * 100}%`,
            }}
          />
        ) : null,
      )}
    </div>
  );
}
