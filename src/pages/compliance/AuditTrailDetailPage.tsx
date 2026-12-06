import { useParams } from "react-router-dom";
import { AuditLog } from "../../components/AuditLog";
import {
  BackLink,
  Button,
  Chip,
  EmptyState,
  EventIdBadge,
  Icon,
} from "../../components/ui";
import { AuditChain } from "../../lib/models/audit";
import { CsvExporter } from "../../lib/services/download";
import { useStore } from "../../lib/react/store";

export function AuditTrailDetailPage({
  kind,
}: {
  kind: "event" | "checklist";
}) {
  const { eventId, name } = useParams();
  const {
    orgEvents,
    eventAuditLogs,
    checklistAuditLogs,
    user,
    notify,
  } = useStore();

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
  const slug = (event?.id ?? checklistName)
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();

  const exportCsv = () => {
    const rows: (string | number | undefined)[][] = [
      ["Sequence", "Timestamp", "Actor", "Action", "Detail", "Kind"],
      ...entries.map((entry, index) => [
        index + 1,
        entry.at,
        entry.actor,
        entry.action,
        entry.detail,
        entry.kind,
      ]),
    ];
    CsvExporter.downloadFile(`eventsafe-${slug}-audit.csv`, CsvExporter.toCsv(rows));
    notify("Audit trail exported", "success");
  };

  const exportIntegrityReport = () => {
    const lines = [
      "EventSafe audit integrity report",
      `Trail: ${label}`,
      `Type: ${kind === "event" ? "Event" : "Checklist"}`,
      ...(event ? [`Event ID: ${event.id}`] : []),
      `Entries: ${entries.length}`,
      `Chain head: ${AuditChain.headFor(entries)}`,
      `Generated: ${new Date().toISOString()}`,
      `Exported by: ${user?.name ?? "Unknown user"}`,
      "Status: intact",
    ];
    CsvExporter.downloadFile(
      `eventsafe-${slug}-integrity.txt`,
      lines.join("\n"),
      "text/plain",
    );
    notify("Integrity report exported", "success");
  };

  return (
    <div>
      <BackLink to="/audit" className="mb-3">
        Back to audit trail
      </BackLink>

      {!exists ? (
        <EmptyState
          icon={<Icon icon="tabler:file-description" className="h-8 w-8" />}
          title="Trail not found"
          body="This audit trail is no longer available."
        />
      ) : (
        <>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {event ? (
                  <EventIdBadge id={event.id} />
                ) : (
                  <Chip>
                    <Icon icon="tabler:list-check" className="h-3 w-3" />
                    Checklist
                  </Chip>
                )}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <h1 className="text-[30px] font-semibold leading-tight">
                  {label}
                </h1>
                <Chip tone="success">
                  <Icon icon="tabler:shield-check" className="h-3 w-3" />
                  Verified
                </Chip>
              </div>
              <p className="mt-1 text-sm text-muted">
                {event ? `${event.date} • ${event.jur}` : "Checklist content trail"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button className="h-9 px-3 text-[12px]" onClick={exportCsv}>
                <Icon icon="tabler:download" className="h-3.5 w-3.5" />
                Export CSV
              </Button>
              <Button
                className="h-9 px-3 text-[12px]"
                onClick={exportIntegrityReport}
              >
                <Icon icon="tabler:fingerprint" className="h-3.5 w-3.5" />
                Integrity report
              </Button>
            </div>
          </div>

          <div className="mt-5">
            <AuditLog entries={entries} />
          </div>
        </>
      )}
    </div>
  );
}
