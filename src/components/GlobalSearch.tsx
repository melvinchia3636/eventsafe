import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { verifyRows } from "../lib/compliance";
import { useStore } from "../lib/store";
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
    versions,
    complianceReviews,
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

    if (role === "co") {
      for (const review of complianceReviews) {
        if (
          (review.status === "pending" || review.status === "rejected") &&
          matches(review.name, review.version, review.jur, review.submittedBy)
        ) {
          items.push({
            key: `review-${review.id}`,
            label: `${review.name} · ${review.version}`,
            meta: `Checklist version · ${review.status}`,
            icon: "lucide:list-checks",
            to: `/review/${review.id}`,
          });
        }
      }
      for (const assignment of checklistAssignments) {
        if (
          (assignment.status === "pending" ||
            assignment.status === "rejected") &&
          matches(
            assignment.eventName,
            assignment.appId,
            assignment.company,
            assignment.checklistName,
            assignment.jur,
          )
        ) {
          items.push({
            key: `assignment-${assignment.id}`,
            label: `${assignment.eventName} · ${assignment.checklistName}`,
            meta: `Event checklist · ${assignment.status}`,
            icon: "lucide:clipboard-check",
            to: `/assignment/${assignment.id}`,
          });
        }
      }
      for (const row of verifyRows(orgEvents, orgChecklists, "confirmed")) {
        if (
          matches(row.item.text, row.event.name, row.event.reference, row.event.jur)
        ) {
          items.push({
            key: `verify-${row.event.id}-${row.item.id}`,
            label: row.item.text,
            meta: `${row.event.name} · awaiting verification`,
            icon: "lucide:check-check",
            to: `/verify/${row.event.id}/${row.item.id}`,
          });
        }
      }
      for (const event of orgEvents) {
        if (matches(event.name, event.reference, event.jur, event.submittedBy)) {
          items.push({
            key: `event-${event.id}`,
            label: event.name,
            meta: `Event trail · ${event.reference}`,
            icon: "lucide:scroll-text",
            to: `/audit/event/${event.id}`,
          });
        }
      }
      for (const name of new Set(versions.map((version) => version.name))) {
        if (matches(name)) {
          items.push({
            key: `checklist-${name}`,
            label: name,
            meta: "Checklist trail",
            icon: "lucide:list-checks",
            to: `/audit/checklist/${encodeURIComponent(name)}`,
          });
        }
      }
    } else if (role === "org") {
      for (const event of orgEvents) {
        if (matches(event.name, event.reference, event.jur, event.submittedBy)) {
          items.push({
            key: event.id,
            label: event.name,
            meta: `${event.reference} · ${event.date}`,
            icon: "lucide:calendar-days",
            to: `/events/${event.id}`,
          });
        }
      }
    } else {
      for (const app of apps) {
        if (matches(app.name, app.id, app.company, app.jur)) {
          items.push({
            key: app.id,
            label: app.name,
            meta: `${app.id} · ${app.company}`,
            icon: "lucide:clipboard-list",
            to: `/app/${app.id}`,
          });
        }
      }
      for (const name of new Set(versions.map((version) => version.name))) {
        if (matches(name)) {
          items.push({
            key: name,
            label: name,
            meta: "Checklist",
            icon: "lucide:list-checks",
            to: `/checklists/${encodeURIComponent(name)}`,
          });
        }
      }
    }

    return items.slice(0, 7);
  }, [
    apps,
    checklistAssignments,
    complianceReviews,
    orgChecklists,
    orgEvents,
    query,
    role,
    versions,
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
          icon="lucide:search"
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
