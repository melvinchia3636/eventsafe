import { useMemo, useState } from "react";

export type SortDirection = "asc" | "desc";

export interface SortState {
  key: string;
  direction: SortDirection;
}

type SortValue = string | number | null | undefined;

/** Sorts rows by the active column accessor; an empty key preserves the incoming order. */
export function useSortableRows<T>(
  items: T[],
  columns: Record<string, (item: T) => SortValue>,
  initial: SortState = { key: "", direction: "asc" },
) {
  const [sort, setSort] = useState<SortState>(initial);

  const rows = useMemo(() => {
    const accessor = columns[sort.key];
    if (!accessor) return items;
    return [...items].sort((a, b) => {
      const left = accessor(a);
      const right = accessor(b);
      const comparison =
        typeof left === "number" && typeof right === "number"
          ? left - right
          : String(left ?? "").localeCompare(String(right ?? ""), undefined, {
              numeric: true,
              sensitivity: "base",
            });
      return sort.direction === "asc" ? comparison : -comparison;
    });
  }, [columns, items, sort]);

  const toggle = (key: string) =>
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
        : { key, direction: "asc" },
    );

  return { rows, sort, toggle };
}
