import { useNavigate, useParams } from "react-router-dom";
import { AuditLog } from "../../components/AuditLog";
import { ApplicationTracker } from "../../components/organizer/ApplicationTracker";
import { ApprovalCertificate } from "../../components/organizer/ApprovalCertificate";
import { OrgChecklistView } from "../../components/organizer/OrgChecklistView";
import {
  BackLink,
  Button,
  ChecklistProgressBar,
  Chip,
  Count,
  EmptyState,
  EventIdBadge,
  Icon,
  Tabs,
} from "../../components/ui";
import { ORG_STATUS_META, orgProgress } from "../../lib/org";
import { useStore } from "../../lib/store";

export function EventDetailPage({
  tab = "overview",
}: {
  tab?: "overview" | "checklist" | "approval" | "audit";
}) {
  const { eventId } = useParams();
  const { orgEvents, orgChecklists, eventAuditLogs, notify } = useStore();
  const navigate = useNavigate();
  const event = orgEvents.find((row) => row.id === eventId);

  if (!event) {
    return (
      <div>
        <BackLink to="/" className="mb-3">
          Back to my events
        </BackLink>
        <EmptyState
          icon={<Icon icon="lucide:calendar-x" className="h-8 w-8" />}
          title="Event not found"
          body="This event is not part of your company’s applications."
        />
      </div>
    );
  }

  const meta = ORG_STATUS_META[event.status];
  const documents = event.documents ?? [];
  const eventPlans = documents.filter((doc) => doc.meta.startsWith("Event plan"));
  const supportingDocs = documents.filter(
    (doc) => !doc.meta.startsWith("Event plan"),
  );
  const checklist = orgChecklists.find((row) => row.eventId === event.id) ?? null;
  const progress = checklist ? orgProgress(checklist) : null;
  const base = `/events/${event.id}`;

  const tabs = [
    {
      key: "overview",
      label: (
        <span className="inline-flex items-center gap-1.5">
          <Icon icon="lucide:clipboard-list" className="h-3.5 w-3.5" /> Overview
        </span>
      ),
    },
    {
      key: "checklist",
      label: (
        <span className="inline-flex items-center gap-1.5">
          <Icon icon="lucide:list-checks" className="h-3.5 w-3.5" /> Checklist
        </span>
      ),
    },
    {
      key: "audit",
      label: (
        <span className="inline-flex items-center gap-1.5">
          <Icon icon="lucide:scroll-text" className="h-3.5 w-3.5" /> Audit log
        </span>
      ),
    },
    ...(event.status === "cleared"
      ? [
          {
            key: "approval",
            label: (
              <span className="inline-flex items-center gap-1.5">
                <Icon icon="lucide:shield-check" className="h-3.5 w-3.5" /> Approval
              </span>
            ),
          },
        ]
      : []),
  ];

  return (
    <div>
      <BackLink to="/" className="mb-3">
        Back to my events
      </BackLink>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <EventIdBadge id={event.reference} />
          <h1 className="mt-2 text-[30px] font-semibold leading-tight">{event.name}</h1>
        </div>
        <Chip tone={meta.solid ? "solid" : "default"} dashed={meta.dashed}>
          <Icon icon={meta.icon} className="h-3 w-3" />
          {meta.label}
        </Chip>
      </div>

      <Tabs
        items={tabs}
        active={tab}
        onChange={(key) =>
          navigate(
            key === "checklist"
              ? `${base}/checklist`
              : key === "approval"
                ? `${base}/approval`
                : key === "audit"
                  ? `${base}/audit`
                  : base,
          )
        }
        className="mt-4"
      />

      {tab === "audit" ? (
        <div className="mt-5">
          <section className="border border-ink">
            <div className="border-b border-ink bg-wash px-4 py-3">
              <h2 className="text-[16px] font-semibold">Audit log</h2>
            </div>
            <div className="p-5">
              <AuditLog entries={eventAuditLogs[event.id] ?? []} />
            </div>
          </section>
        </div>
      ) : tab === "approval" ? (
        <div className="mt-6">
          {checklist && event.status === "cleared" ? (
            <ApprovalCertificate event={event} checklist={checklist} />
          ) : (
            <EmptyState
              icon={<Icon icon="lucide:shield-check" className="h-8 w-8" />}
              title="Certificate not available"
              body="The release certificate appears once the event is cleared."
            />
          )}
        </div>
      ) : tab === "overview" ? (
        <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-5">
            <section className="border border-ink p-5">
              <h2 className="text-[18px] font-semibold">Event details</h2>
              <dl className="mt-3 grid grid-cols-[150px_1fr] gap-y-2 text-sm">
                {event.type && (
                  <>
                    <dt className="text-muted">Event type</dt>
                    <dd>{event.type}</dd>
                  </>
                )}
                {event.description && (
                  <>
                    <dt className="text-muted">Description</dt>
                    <dd>{event.description}</dd>
                  </>
                )}
                <dt className="text-muted">Event date</dt>
                <dd>{event.date}</dd>
                <dt className="text-muted">Jurisdiction</dt>
                <dd>{event.jur}</dd>
                <dt className="text-muted">Submitted by</dt>
                <dd>{event.submittedBy}</dd>
              </dl>
            </section>

            {eventPlans.length > 0 && (
              <section className="border border-ink">
                <div className="border-b border-ink bg-wash px-4 py-3">
                  <h2 className="flex items-center gap-1 text-[16px] font-semibold">
                    Event plan <Count value={eventPlans.length} />
                  </h2>
                </div>
                {eventPlans.map((doc) => (
                  <div
                    key={doc.name}
                    className="flex items-center gap-3 border-b border-ink/10 px-4 py-3 last:border-b-0"
                  >
                    <Icon icon="lucide:file-text" className="h-4 w-4 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{doc.name}</div>
                      <div className="text-[11px] text-muted">{doc.meta}</div>
                    </div>
                    <Button
                      className="h-8 px-3 text-[12px]"
                      onClick={() =>
                        notify(`${doc.name} opened (preview placeholder)`, "info")
                      }
                    >
                      <Icon icon="lucide:eye" className="h-3.5 w-3.5" /> View
                    </Button>
                  </div>
                ))}
              </section>
            )}

            <section className="border border-ink">
              <div className="border-b border-ink bg-wash px-4 py-3">
                <h2 className="flex items-center gap-1 text-[16px] font-semibold">
                  Supporting documents <Count value={supportingDocs.length} />
                </h2>
              </div>
              {supportingDocs.length === 0 ? (
                <p className="px-4 py-3 text-sm text-muted">
                  No supporting documents uploaded.
                </p>
              ) : (
                supportingDocs.map((doc) => (
                  <div
                    key={doc.name}
                    className="flex items-center gap-3 border-b border-ink/10 px-4 py-3 last:border-b-0"
                  >
                    <Icon icon="lucide:file-text" className="h-4 w-4 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{doc.name}</div>
                      <div className="text-[11px] text-muted">{doc.meta}</div>
                    </div>
                    <Button
                      className="h-8 px-3 text-[12px]"
                      onClick={() =>
                        notify(`${doc.name} opened (preview placeholder)`, "info")
                      }
                    >
                      <Icon icon="lucide:eye" className="h-3.5 w-3.5" /> View
                    </Button>
                  </div>
                ))
              )}
            </section>

            {checklist && progress && (
              <section className="border-2 border-ink p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="flex items-center gap-2 text-[18px] font-semibold">
                      <Icon icon="lucide:list-checks" className="h-4 w-4" />
                      Safety checklist
                    </h2>
                    <p className="mt-1 text-[12px] text-muted">
                      {checklist.checklistName} · {checklist.version} (effective)
                    </p>
                  </div>
                  <Chip tone={progress.notConfirmed > 0 ? "solid" : "default"}>
                    {progress.notConfirmed > 0
                      ? `${progress.notConfirmed} to confirm`
                      : "All confirmed"}
                  </Chip>
                </div>

                <div className="mt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                    <span>
                      {progress.confirmed} of {progress.total} items confirmed
                    </span>
                    <span className="text-muted">
                      {progress.verified} verified by compliance
                    </span>
                  </div>
                  <ChecklistProgressBar progress={progress} className="mt-2 h-2" />
                </div>

                <Button
                  variant="primary"
                  className="mt-4 h-11"
                  onClick={() => navigate(`${base}/checklist`)}
                >
                  <Icon icon="lucide:list-checks" className="h-4 w-4" />
                  {progress.notConfirmed > 0 ? "Open checklist" : "View checklist"}
                </Button>
              </section>
            )}
          </div>

          <ApplicationTracker event={event} />
        </div>
      ) : checklist ? (
        <div className="mt-5">
          <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
            <Icon icon="lucide:list-checks" className="h-3.5 w-3.5" />
            <span>
              “{checklist.checklistName}” {checklist.version} (effective)
            </span>
          </div>

          <div className="mt-4">
            <OrgChecklistView checklist={checklist} />
          </div>
        </div>
      ) : (
        <div className="mt-5">
          <EmptyState
            icon={<Icon icon="lucide:list-checks" className="h-8 w-8" />}
            title="No checklist assigned yet"
            body="The content team will assign a checklist to this event. It will appear here when ready."
          />
        </div>
      )}
    </div>
  );
}
