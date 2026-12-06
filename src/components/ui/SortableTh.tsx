import type { ReactNode } from "react";
import type { SortState } from "../../lib/react/useSortableRows";
import { Icon } from "./Icon";
import { cn } from "./cn";

export function SortableTh({
  label,
  sortKey,
  sort,
  onSort,
  className,
}: {
  label: ReactNode;
  sortKey: string;
  sort: SortState;
  onSort: (key: string) => void;
  className?: string;
}) {
  const active = sort.key === sortKey;
  return (
    <th
      aria-sort={
        active
          ? sort.direction === "asc"
            ? "ascending"
            : "descending"
          : "none"
      }
      className={cn("px-3 py-2.5 text-[12px] font-semibold", className)}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className="inline-flex items-center gap-1 text-left hover:underline"
      >
        {label}
        {active ? (
          <Icon
            icon={sort.direction === "asc" ? "tabler:arrow-up" : "tabler:arrow-down"}
            className="h-3 w-3"
          />
        ) : null}
      </button>
    </th>
  );
}
