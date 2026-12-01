import { useParams } from "react-router-dom";
import { AuditLog } from "../../components/AuditLog";
import {
  BackLink,
  Chip,
  EmptyState,
  EventIdBadge,
  Icon,
} from "../../components/ui";
import { useStore } from "../../lib/store";

export function AuditTrailDetailPage({
  kind,
}: {
  kind: "event" | "checklist";
}) {
  const { eventId, name } = useParams();
  const { orgEvents, eventAuditLogs, checklistAuditLogs } = useStore();

  const event =
    kind === "event"
      ? orgEvents.find((row) => row.id === eventId)
      : undefined;
  const checklistName =
    kind === "checklist" && name ? decodeURIComponent(name) : "";
  const entries =
    kind === "event" && eventId
      ? (eventAuditLogs[eventId] ?? [])
      : kind === "checklist"
        ? (checklistAuditLogs[checklistName] ?? [])
        : [];
  const label = event?.name ?? checklistName;
  const exists =
    kind === "event" ? Boolean(event) : checklistName in checklistAuditLogs;

  return (
    <div>
      <BackLink to="/audit" className="mb-3">
        Back to audit trail
      </BackLink>

      {!exists ? (
        <EmptyState
          icon={<Icon icon="lucide:scroll-text" className="h-8 w-8" />}
          title="Trail not found"
          body="This audit trail is no longer available."
        />
      ) : (
        <>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {event ? (
                  <EventIdBadge id={event.reference} />
                ) : (
                  <Chip>
                    <Icon icon="lucide:list-checks" className="h-3 w-3" />
                    Checklist
                  </Chip>
                )}
                <Chip tone="muted">
                  {kind === "event" ? "Event trail" : "Checklist trail"}
                </Chip>
              </div>
              <h1 className="mt-2 text-[30px] font-semibold leading-tight">
                {label}
              </h1>
              <p className="mt-1 text-sm text-muted">
                {event
                  ? `${event.reference} · ${event.date} · ${event.jur}`
                  : "Checklist content trail"}
              </p>
            </div>
            <Chip tone="success">
              <Icon icon="lucide:shield-check" className="h-3 w-3" />
              Verified
            </Chip>
          </div>

          <div className="mt-5">
            <AuditLog entries={entries} />
          </div>
        </>
      )}
    </div>
  );
}
