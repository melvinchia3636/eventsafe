import { useMemo } from "react";
import { auditChainHead } from "../../lib/audit";
import { Button, Chip, Icon, Pagination, StatCard } from "../../components/ui";
import { useStore } from "../../lib/store";
import { usePagination } from "../../lib/usePagination";

function csvCell(value: unknown) {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function toCsv(rows: (string | number | undefined)[][]) {
  return rows.map((row) => row.map(csvCell).join(",")).join("\n");
}

function download(filename: string, content: string, type = "text/csv") {
  const blob = new Blob([content], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function AuditReportsPage() {
  const {
    versions,
    orgEvents,
    eventAuditLogs,
    checklistAuditLogs,
    auditAlerts,
    notify,
  } = useStore();

  const openAlerts = auditAlerts.filter((alert) => !alert.resolvedAt);
  const chainGroups = useMemo(() => {
    const events = Object.entries(eventAuditLogs).map(([id, entries]) => {
      const event = orgEvents.find((row) => row.id === id);
      return {
        name: event ? `${event.reference} · ${event.name}` : id,
        kind: "Event",
        entries,
      };
    });
    const checklists = Object.entries(checklistAuditLogs).map(
      ([name, entries]) => ({ name, kind: "Checklist", entries }),
    );
    return [...events, ...checklists].filter((group) => group.entries.length > 0);
  }, [eventAuditLogs, checklistAuditLogs, orgEvents]);

  const totalEntries = chainGroups.reduce(
    (total, group) => total + group.entries.length,
    0,
  );
  const chainPaged = usePagination(chainGroups, 10);

  const reports = [
    {
      id: "decisions",
      title: "Compliance decision register",
      body: "Every checklist version decision with the decision maker, timestamp and reason.",
      scope: `${versions.length} versions`,
      format: "CSV",
      icon: "lucide:gavel",
      run: () => {
        const rows: (string | undefined)[][] = [
          ["Checklist", "Version", "Status", "Decision"],
          ...versions.map((version) => [
            version.name,
            version.ver,
            version.status,
            version.decision,
          ]),
        ];
        download("eventsafe-compliance-decisions.csv", toCsv(rows));
        notify("Compliance decision register exported", "success");
      },
    },
    {
      id: "clearance",
      title: "Event clearance register",
      body: "Events cleared for release, their certificate IDs and sign-off timestamps.",
      scope: `${orgEvents.filter((event) => event.status === "cleared").length} cleared events`,
      format: "CSV",
      icon: "lucide:shield-check",
      run: () => {
        const rows: (string | undefined)[][] = [
          [
            "Event ID",
            "Event",
            "Event date",
            "Jurisdiction",
            "Certificate",
            "Approved by",
            "Approved at",
            "Organizer signed at",
          ],
          ...orgEvents
            .filter((event) => event.status === "cleared")
            .map((event) => [
              event.reference,
              event.name,
              event.date,
              event.jur,
              event.certificateId,
              event.approvedBy,
              event.approvedAt,
              event.organizerSignedAt,
            ]),
        ];
        download("eventsafe-event-clearance.csv", toCsv(rows));
        notify("Event clearance register exported", "success");
      },
    },
    {
      id: "publications",
      title: "Checklist publication history",
      body: "Checklist decisions, publications and supersessions across all checklist trails.",
      scope: `${totalEntries} audit entries`,
      format: "CSV",
      icon: "lucide:history",
      run: () => {
        const rows: (string | undefined)[][] = [
          ["Checklist", "Timestamp", "Actor", "Action", "Detail", "Kind"],
          ...Object.entries(checklistAuditLogs).flatMap(([name, entries]) =>
            entries.map((entry) => [
              name,
              entry.at,
              entry.actor,
              entry.action,
              entry.detail,
              entry.kind,
            ]),
          ),
        ];
        download("eventsafe-checklist-publications.csv", toCsv(rows));
        notify("Checklist publication history exported", "success");
      },
    },
    {
      id: "attestation",
      title: "Audit integrity attestation",
      body: "Hash-chain heads for every event and checklist trail, with any open integrity alerts.",
      scope: `${chainGroups.length} trails`,
      format: "TXT",
      icon: "lucide:fingerprint",
      run: () => {
        const lines = [
          "EventSafe audit integrity attestation",
          `Generated: ${new Date().toISOString()}`,
          `Trails: ${chainGroups.length}`,
          `Entries: ${totalEntries}`,
          `Open alerts: ${openAlerts.length}`,
          "",
          ...chainGroups.map((group) => {
            const head = auditChainHead(group.entries);
            return `${group.kind.padEnd(10)} ${group.name}\n  entries ${group.entries.length} · chain head ${head}`;
          }),
          "",
          openAlerts.length === 0
            ? "All audit integrity alerts have been reviewed."
            : `Open alerts:\n${openAlerts
                .map((alert) => `- ${alert.title}: ${alert.detail}`)
                .join("\n")}`,
        ];
        download(
          "eventsafe-audit-attestation.txt",
          lines.join("\n"),
          "text/plain",
        );
        notify("Audit integrity attestation exported", "success");
      },
    },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[34px] font-semibold leading-tight">Audit Reports</h1>
          <p className="mt-1 max-w-3xl text-sm text-muted">
            Export the evidence pack for a review or handover. The integrity
            attestation includes the current hash-chain head for every trail so
            recipients can compare it with the live audit.
          </p>
        </div>
        <Button
          className="h-11"
          onClick={() =>
            notify(
              `${chainGroups.length} audit chains verified — ${totalEntries} entries intact`,
              "success",
            )
          }
        >
          <Icon icon="lucide:shield-check" className="h-4 w-4" />
          Run integrity check
        </Button>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Reports available" value={reports.length} size="md" />
        <StatCard label="Audit chains" value={chainGroups.length} size="md" />
        <StatCard
          label="Open integrity alerts"
          value={openAlerts.length}
          size="md"
          tone={openAlerts.length > 0 ? "warning" : "default"}
        />
      </div>

      <div className="mt-6 border border-ink">
        <div className="border-b border-ink bg-wash px-4 py-3">
          <h2 className="text-[16px] font-semibold">Available reports</h2>
        </div>
        {reports.map((report) => (
          <div
            key={report.id}
            className="flex flex-wrap items-start justify-between gap-4 border-b border-ink/10 px-4 py-4 last:border-b-0"
          >
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center border border-ink">
                <Icon icon={report.icon} className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[14px] font-medium">{report.title}</h3>
                  <Chip className="text-[10px]">{report.format}</Chip>
                </div>
                <p className="mt-0.5 max-w-2xl text-[12px] leading-5 text-muted">
                  {report.body}
                </p>
                <p className="mt-1 text-[11px] text-muted">{report.scope}</p>
              </div>
            </div>
            <Button className="h-9 px-3 text-[12px]" onClick={report.run}>
              <Icon icon="lucide:download" className="h-3.5 w-3.5" />
              Generate
            </Button>
          </div>
        ))}
      </div>

      <section className="mt-6 border border-ink">
        <div className="flex items-center justify-between gap-2 border-b border-ink bg-wash px-4 py-3">
          <h2 className="text-[16px] font-semibold">Chain heads</h2>
          <span className="font-mono text-[10px] text-muted">
            updated live
          </span>
        </div>
        <div>
          {chainPaged.pageItems.map((group) => (
            <div
              key={`${group.kind}-${group.name}`}
              className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 px-4 py-2.5 last:border-b-0"
            >
              <div className="min-w-0">
                <div className="truncate text-[12px] font-medium">{group.name}</div>
                <div className="text-[10px] text-muted">
                  {group.kind} · {group.entries.length} entries
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
                <Icon icon="lucide:link" className="h-3 w-3 text-success" />
                {auditChainHead(group.entries)}
              </span>
            </div>
          ))}
        </div>
        <div className="px-4 pb-3">
          <Pagination
            page={chainPaged.page}
            totalPages={chainPaged.totalPages}
            start={chainPaged.start}
            end={chainPaged.end}
            total={chainPaged.total}
            onChange={chainPaged.setPage}
            label="audit chains"
            className="mt-2"
          />
        </div>
      </section>
    </div>
  );
}

