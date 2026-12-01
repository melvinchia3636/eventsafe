import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AuditLog } from "../../components/AuditLog";
import {
  Alert,
  Button,
  Chip,
  EmptyState,
  EventIdBadge,
  Icon,
  StatCard,
  TextInput,
} from "../../components/ui";
import type { AuditEntry, OrgEvent } from "../../lib/data";
import { useStore } from "../../lib/store";

interface TrailGroup {
  key: string;
  kind: "event" | "checklist";
  label: string;
  meta: string;
  entries: AuditEntry[];
  event?: OrgEvent;
}

export function AuditTrailPage() {
  const {
    orgEvents,
    eventAuditLogs,
    checklistAuditLogs,
    auditAlerts,
    resolveAuditAlert,
  } = useStore();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");

  const groups = useMemo<TrailGroup[]>(() => {
    const events = orgEvents
      .map((event) => ({
        key: `event:${event.id}`,
        kind: "event" as const,
        label: event.name,
        meta: `${event.reference} · ${event.date}`,
        entries: eventAuditLogs[event.id] ?? [],
        event,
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
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
    return [...events, ...checklists];
  }, [orgEvents, eventAuditLogs, checklistAuditLogs]);

  const filtered = groups.filter((group) =>
    `${group.label} ${group.meta}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const eventGroups = filtered.filter((group) => group.kind === "event");
  const checklistGroups = filtered.filter((group) => group.kind === "checklist");

  const requested = params.get("group");
  const selected =
    groups.find((group) => group.key === requested) ??
    groups.find((group) => group.kind === "event") ??
    groups[0];

  const totalEntries = groups.reduce(
    (total, group) => total + group.entries.length,
    0,
  );
  const openAlerts = auditAlerts.filter((alert) => !alert.resolvedAt);

  return (
    <div>
      <div>
        <h1 className="text-[34px] font-semibold leading-tight">Audit Trail</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted">
          Every application, checklist decision, confirmation and verification in one
          place. Each trail is hash-chained and ordered newest first.
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Audit entries" value={totalEntries} size="md" />
        <StatCard label="Trails covered" value={groups.length} size="md" />
        <StatCard label="Open integrity alerts" value={openAlerts.length} size="md" />
      </div>

      {openAlerts.map((alert) => (
        <Alert
          key={alert.id}
          variant="warning"
          className="mt-4"
          title={alert.title}
          action={
            <Button
              className="h-8 px-3 text-[12px]"
              onClick={() => resolveAuditAlert(alert.id)}
            >
              Mark reviewed
            </Button>
          }
        >
          {alert.detail}
          <div className="mt-1 text-[11px] opacity-80">
            {alert.entity} · raised {alert.at}
          </div>
        </Alert>
      ))}

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="border border-ink">
          <div className="border-b border-ink bg-wash p-3">
            <TextInput
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter trails…"
              aria-label="Filter audit trails"
              className="h-9"
            />
          </div>
          <div className="max-h-[70vh] overflow-y-auto p-2">
            <GroupList
              title="Events"
              groups={eventGroups}
              selectedKey={selected?.key}
              onSelect={(key) => setParams({ group: key })}
            />
            <GroupList
              title="Checklists"
              groups={checklistGroups}
              selectedKey={selected?.key}
              onSelect={(key) => setParams({ group: key })}
            />
            {filtered.length === 0 ? (
              <p className="px-2 py-6 text-center text-[12px] text-muted">
                No trails match the filter.
              </p>
            ) : null}
          </div>
        </aside>

        <div className="min-w-0">
          {selected ? (
            <>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {selected.event ? (
                      <EventIdBadge id={selected.event.reference} />
                    ) : (
                      <Chip>
                        <Icon icon="lucide:list-checks" className="h-3 w-3" />
                        Checklist
                      </Chip>
                    )}
                    <span className="text-[11px] uppercase tracking-[0.1em] text-muted">
                      {selected.kind} trail
                    </span>
                  </div>
                  <h2 className="mt-1 text-[20px] font-semibold">{selected.label}</h2>
                  <p className="text-[11px] text-muted">{selected.meta}</p>
                </div>
                <span className="text-[11px] text-muted">
                  {selected.entries.length} entries
                </span>
              </div>
              <AuditLog entries={selected.entries} />
            </>
          ) : (
            <EmptyState
              icon={<Icon icon="lucide:scroll-text" className="h-8 w-8" />}
              title="No audit trails yet"
              body="Audit entries appear when applications, checklists and verifications are recorded."
            />
          )}
        </div>
      </div>
    </div>
  );
}

function GroupList({
  title,
  groups,
  selectedKey,
  onSelect,
}: {
  title: string;
  groups: TrailGroup[];
  selectedKey?: string;
  onSelect: (key: string) => void;
}) {
  if (groups.length === 0) return null;
  return (
    <div className="mb-2">
      <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
        {title}
      </div>
      <div className="flex flex-col gap-1">
        {groups.map((group) => {
          const active = group.key === selectedKey;
          return (
            <button
              key={group.key}
              type="button"
              onClick={() => onSelect(group.key)}
              className={`flex w-full items-start gap-2 border px-2 py-2 text-left ${
                active
                  ? "border-ink bg-ink text-white"
                  : "border-transparent hover:bg-wash"
              }`}
            >
              <Icon
                icon={group.kind === "event" ? "lucide:calendar-days" : "lucide:list-checks"}
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12px] font-medium">
                  {group.label}
                </span>
                <span
                  className={`block truncate text-[10px] ${
                    active ? "text-white/60" : "text-muted"
                  }`}
                >
                  {group.meta}
                </span>
              </span>
              <span
                className={`font-mono text-[10px] ${
                  active ? "text-white/60" : "text-muted"
                }`}
              >
                {group.entries.length}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
