import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Alert,
  Chip,
  Count,
  Icon,
  Pagination,
  SortableTh,
  Tabs,
  TextInput,
} from "../../components/ui";
import { usePagination } from "../../lib/react/usePagination";
import { useSortableRows } from "../../lib/react/useSortableRows";
import type { AuditEntry } from "../../lib/data";
import { useStore } from "../../lib/react/store";

type TrailKind = "event" | "checklist";

interface TrailGroup {
  key: string;
  kind: TrailKind;
  label: string;
  meta: string;
  entries: AuditEntry[];
  href: string;
}

const TAB_ITEMS: { key: "all" | TrailKind; label: string }[] = [
  { key: "all", label: "All trails" },
  { key: "event", label: "Events" },
  { key: "checklist", label: "Checklists" },
];

export function AuditTrailPage() {
  const { orgEvents, eventAuditLogs, checklistAuditLogs, auditAlerts } =
    useStore();
  const [tab, setTab] = useState<"all" | TrailKind>("all");
  const [query, setQuery] = useState("");

  const groups = useMemo<TrailGroup[]>(() => {
    const events = orgEvents
      .map((event) => ({
        key: `event:${event.id}`,
        kind: "event" as const,
        label: event.name,
        meta: `${event.id} • ${event.date}`,
        entries: eventAuditLogs[event.id] ?? [],
        href: `/audit/event/${event.id}`,
      }))
      .filter((group) => group.entries.length > 0);
    const checklists = Object.entries(checklistAuditLogs)
      .filter(([, entries]) => entries.length > 0)
      .map(([name, entries]) => ({
        key: `checklist:${name}`,
        kind: "checklist" as const,
        label: name,
        meta: "Checklist content trail",
        entries,
        href: `/audit/checklist/${encodeURIComponent(name)}`,
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
    return [...events, ...checklists];
  }, [eventAuditLogs, checklistAuditLogs, orgEvents]);

  const openAlerts = auditAlerts.filter((alert) => !alert.resolvedAt);
  const totalEntries = groups.reduce(
    (total, group) => total + group.entries.length,
    0,
  );

  const visible = groups.filter((group) => {
    if (tab !== "all" && group.kind !== tab) return false;
    return `${group.label} ${group.meta}`
      .toLowerCase()
      .includes(query.trim().toLowerCase());
  });

  const sorted = useSortableRows(
    visible,
    {
      label: (group) => group.label,
      kind: (group) => group.kind,
      entries: (group) => group.entries.length,
      latest: (group) =>
        group.entries[group.entries.length - 1]?.at ?? "",
    },
    { key: "", direction: "asc" },
  );
  const paged = usePagination(
    sorted.rows,
    10,
    `${tab}|${query}|${sorted.sort.key}|${sorted.sort.direction}`,
  );

  const alertsFor = (group: TrailGroup) =>
    openAlerts.some(
      (alert) =>
        alert.group === group.kind && alert.entity === group.label,
    );

  return (
    <div>
      <div>
        <h1 className="text-[34px] font-semibold leading-tight">Audit Trail</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted">
          Every application, checklist decision, confirmation and verification in one
          place. Each trail is hash-chained and ordered newest first.
        </p>
      </div>

      {openAlerts.length === 0 ? (
        <Alert variant="success" className="mt-5" title="All audit chains intact">
          {groups.length} trails and {totalEntries} entries verified. No integrity alerts
          are open.
        </Alert>
      ) : (
        openAlerts.map((alert) => (
          <Alert
            key={alert.id}
            variant="warning"
            className="mt-5"
            title={alert.title}
          >
            {alert.detail}
            <div className="mt-1 text-[11px] opacity-80">
              {alert.entity} • raised {alert.at}
            </div>
          </Alert>
        ))
      )}

      <Tabs
        items={TAB_ITEMS.map((item) => ({
          key: item.key,
          label: (
            <>
              {item.label}{" "}
              <Count
                value={
                  item.key === "all"
                    ? groups.length
                    : groups.filter((group) => group.kind === item.key).length
                }
              />
            </>
          ),
        }))}
        active={tab}
        onChange={(key) => setTab(key as "all" | TrailKind)}
        className="mt-5"
      />

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <TextInput
          label="Search trails"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Event, checklist or event ID…"
          fieldClassName="min-w-[260px] flex-1"
          className="h-10"
        />
      </div>

      <div className="mt-5 overflow-x-auto border border-ink">
        <table className="w-full min-w-[920px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-ink bg-wash text-left">
              <SortableTh label="Trail" sortKey="label" sort={sorted.sort} onSort={sorted.toggle} />
              <SortableTh label="Type" sortKey="kind" sort={sorted.sort} onSort={sorted.toggle} />
              <SortableTh label="Entries" sortKey="entries" sort={sorted.sort} onSort={sorted.toggle} />
              <SortableTh label="Latest activity" sortKey="latest" sort={sorted.sort} onSort={sorted.toggle} />
              <th className="px-3 py-2.5 text-[12px] font-semibold">Integrity</th>
            </tr>
          </thead>
          <tbody>
            {paged.pageItems.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-10 text-center text-muted">
                  No audit trails match the search.
                </td>
              </tr>
            ) : (
              paged.pageItems.map((group) => {
                const latest = group.entries[group.entries.length - 1];
                const flagged = alertsFor(group);
                return (
                  <tr
                    key={group.key}
                    className="border-b border-ink/10 last:border-b-0"
                  >
                    <td className="px-3 py-3">
                      <Link
                        to={group.href}
                        className="font-medium underline decoration-ink/30 underline-offset-2"
                      >
                        {group.label}
                      </Link>
                      <div className="text-[11px] text-muted">{group.meta}</div>
                    </td>
                    <td className="px-3 py-3">
                      <Chip className="text-[10px]">
                        <Icon
                          icon={
                            group.kind === "event"
                              ? "tabler:calendar-event"
                              : "tabler:list-check"
                          }
                          className="h-3 w-3"
                        />
                        {group.kind === "event" ? "Event" : "Checklist"}
                      </Chip>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 font-mono text-[12px]">
                      {group.entries.length}
                    </td>
                    <td className="max-w-[320px] px-3 py-3">
                      <div className="truncate text-[12px]">
                        {latest?.action ?? "—"}
                      </div>
                      <div className="text-[11px] text-muted">
                        {latest?.at ?? "—"}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <Chip tone={flagged ? "warning" : "success"}>
                        <Icon
                          icon={
                            flagged
                              ? "tabler:alert-triangle"
                              : "tabler:shield-check"
                          }
                          className="h-3 w-3"
                        />
                        {flagged ? "Review" : "Verified"}
                      </Chip>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={paged.page}
        totalPages={paged.totalPages}
        start={paged.start}
        end={paged.end}
        total={paged.total}
        onChange={paged.setPage}
        label="trails"
      />
    </div>
  );
}
