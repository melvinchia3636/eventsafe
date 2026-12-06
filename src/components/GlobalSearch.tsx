import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { VerifyRow } from "../lib/react/verifyRows";
import { useStore } from "../lib/react/store";

const REVIEW_STATUS_LABEL: Record<string, string> = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};
import { Icon } from "./ui";

interface SearchResult {
  key: string;
  label: string;
  meta: string;
  icon: string;
  to: string;
}

export function GlobalSearch() {
  const {
    role,
    apps,
    orgEvents,
    orgChecklists,
    checklists,
    checklistReviews,
    checklistAssignments,
  } = useStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [open]);

  const results = useMemo<SearchResult[]>(() => {
    const term = query.trim().toLowerCase();
    if (!term || !role) return [];
    const matches = (...values: (string | undefined)[]) =>
      values.some((value) => value?.toLowerCase().includes(term));
    const items: SearchResult[] = [];

    if (role === "COMPLIANCE_OFFICER") {
      for (const review of checklistReviews) {
        const checklist = checklists.find((row) => row.name === review.name);
        if (
          (review.status === "PENDING" || review.status === "REJECTED") &&
          matches(review.name, review.version, checklist?.jur, review.submittedBy)
        ) {
          items.push({
            key: `review-${review.id}`,
            label: `${review.name} • ${review.version}`,
            meta: `Checklist version • ${REVIEW_STATUS_LABEL[review.status] ?? review.status}`,
            icon: "tabler:list-check",
            to: `/review/${review.id}`,
          });
        }
      }
      for (const assignment of checklistAssignments) {
        const event = apps.find((row) => row.id === assignment.appId);
        if (
          (assignment.status === "PENDING" ||
            assignment.status === "REJECTED") &&
          matches(
            event?.name,
            assignment.appId,
            event?.company.name,
            assignment.checklistName,
            event?.jur,
          )
        ) {
          items.push({
            key: `assignment-${assignment.id}`,
            label: `${event?.name ?? assignment.appId} • ${assignment.checklistName}`,
            meta: `Event checklist • ${REVIEW_STATUS_LABEL[assignment.status] ?? assignment.status}`,
            icon: "tabler:clipboard-check",
            to: `/assignment/${assignment.id}`,
          });
        }
      }
      for (const row of VerifyRow.forState(orgEvents, orgChecklists, "CONFIRMED")) {
        if (
          matches(row.item.text, row.event.name, row.event.id, row.event.jur)
        ) {
          items.push({
            key: `verify-${row.event.id}-${row.item.id}`,
            label: row.item.text,
            meta: `${row.event.name} • awaiting verification`,
            icon: "tabler:checks",
            to: `/verify/${row.event.id}/${row.item.id}`,
          });
        }
      }
      for (const event of orgEvents) {
        if (matches(event.name, event.id, event.jur, event.submittedBy)) {
          items.push({
            key: `event-${event.id}`,
            label: event.name,
            meta: `Event trail • ${event.id}`,
            icon: "tabler:file-description",
            to: `/audit/event/${event.id}`,
          });
        }
      }
      for (const name of new Set(checklists.map((checklist) => checklist.name))) {
        if (matches(name)) {
          items.push({
            key: `checklist-${name}`,
            label: name,
            meta: "Checklist trail",
            icon: "tabler:list-check",
            to: `/audit/checklist/${encodeURIComponent(name)}`,
          });
        }
      }
    } else if (role === "EVENT_ORGANIZER") {
      for (const event of orgEvents) {
        if (matches(event.name, event.id, event.jur, event.submittedBy)) {
          items.push({
            key: event.id,
            label: event.name,
            meta: `${event.id} • ${event.date}`,
            icon: "tabler:calendar-event",
            to: `/events/${event.id}`,
          });
        }
      }
    } else {
      for (const app of apps) {
        if (matches(app.name, app.id, app.company.name, app.jur)) {
          items.push({
            key: app.id,
            label: app.name,
            meta: `${app.id} • ${app.company.name}`,
            icon: "tabler:clipboard-list",
            to: `/app/${app.id}`,
          });
        }
      }
      for (const name of new Set(checklists.map((checklist) => checklist.name))) {
        if (matches(name)) {
          items.push({
            key: name,
            label: name,
            meta: "Checklist",
            icon: "tabler:list-check",
            to: `/checklists/${encodeURIComponent(name)}`,
          });
        }
      }
    }

    return items.slice(0, 7);
  }, [
    apps,
    checklistAssignments,
    checklistReviews,
    orgChecklists,
    orgEvents,
    query,
    role,
    checklists,
  ]);

  const select = (result: SearchResult) => {
    navigate(result.to);
    setQuery("");
    setOpen(false);
  };

  return (
    <div ref={rootRef} className="relative ml-6 hidden min-w-0 max-w-[520px] flex-1 lg:block">
      <div className="relative">
        <Icon
          icon="tabler:search"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
        />
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
            if (event.key === "Enter" && results[0]) select(results[0]);
          }}
          placeholder="Search events, checklists, organizers…"
          aria-label="Search events, checklists and organizers"
          className="h-10 w-full border border-ink bg-white pl-9 pr-3 text-[13px] placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-ink/10"
        />
      </div>

      {open && query.trim() ? (
        <div className="absolute left-0 right-0 top-11 z-40 border border-ink bg-white shadow-lg">
          {results.length === 0 ? (
            <p className="px-4 py-4 text-[12px] text-muted">
              No matches for “{query.trim()}”.
            </p>
          ) : (
            results.map((result) => (
              <button
                key={result.key}
                type="button"
                onClick={() => select(result)}
                className="flex w-full items-start gap-2.5 border-b border-ink/10 px-3 py-2.5 text-left last:border-b-0 hover:bg-wash"
              >
                <Icon icon={result.icon} className="mt-0.5 h-4 w-4 shrink-0" />
                <span className="min-w-0">
                  <span className="block truncate text-[12px] font-medium">
                    {result.label}
                  </span>
                  <span className="block truncate text-[11px] text-muted">
                    {result.meta}
                  </span>
                </span>
              </button>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
