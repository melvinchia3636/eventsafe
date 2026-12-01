import { Icon } from "./Icon";
import { cn } from "./cn";

export function Pagination({
  page,
  totalPages,
  start,
  end,
  total,
  onChange,
  label = "items",
  className,
}: {
  page: number;
  totalPages: number;
  start: number;
  end: number;
  total: number;
  onChange: (page: number) => void;
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mt-3 flex flex-wrap items-center justify-between gap-3 text-[12px]",
        className,
      )}
    >
      <span className="text-muted">
        {total === 0
          ? `No ${label}`
          : `Showing ${start}–${end} of ${total} ${label}`}
      </span>
      <div className="inline-flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          aria-label={`Previous ${label} page`}
          className="inline-flex h-8 cursor-pointer items-center gap-1 border border-ink bg-white px-2.5 font-medium hover:bg-wash disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Icon icon="tabler:arrow-left" className="h-3.5 w-3.5" />
          Prev
        </button>
        <span className="whitespace-nowrap font-mono text-[11px] text-muted">
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={page >= totalPages}
          aria-label={`Next ${label} page`}
          className="inline-flex h-8 cursor-pointer items-center gap-1 border border-ink bg-white px-2.5 font-medium hover:bg-wash disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
          <Icon icon="tabler:arrow-right" className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
