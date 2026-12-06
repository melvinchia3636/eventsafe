import { useEffect } from "react";

const BASE_TITLE = "EventSafe";

/** Sets a role- or page-aware document title: “EventSafe • <title>”. */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${BASE_TITLE} • ${title}` : BASE_TITLE;
  }, [title]);
}
