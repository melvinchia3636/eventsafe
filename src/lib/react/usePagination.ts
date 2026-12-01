import { useMemo, useState } from "react";

/** Slices a list into pages and resets to page 1 whenever the reset key changes. */
export function usePagination<T>(
  items: T[],
  pageSize = 10,
  resetKey?: string,
) {
  const [state, setState] = useState({ key: resetKey, page: 1 });
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const requestedPage = state.key === resetKey ? state.page : 1;
  const currentPage = Math.min(Math.max(requestedPage, 1), totalPages);
  const start = (currentPage - 1) * pageSize;
  const pageItems = useMemo(
    () => items.slice(start, start + pageSize),
    [items, pageSize, start],
  );

  return {
    page: currentPage,
    setPage: (page: number) => setState({ key: resetKey, page }),
    totalPages,
    pageItems,
    start: items.length === 0 ? 0 : start + 1,
    end: Math.min(start + pageSize, items.length),
    total: items.length,
    pageSize,
  };
}
