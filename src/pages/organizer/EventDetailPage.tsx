import { useNavigate, useParams } from "react-router-dom";
import { ApplicationTracker } from "../../components/organizer/ApplicationTracker";
import { OrgChecklistView } from "../../components/organizer/OrgChecklistView";
import {
  BackLink,
  Button,
  Chip,
  Count,
  EmptyState,
  Icon,
  Tabs,
} from "../../components/ui";
import { ORG_STATUS_META, orgProgress } from "../../lib/org";
import { useStore } from "../../lib/store";

export function EventDetailPage({ tab = "overview" }: { tab?: "overview" | "checklist" }) {
  const { eventId } = useParams();
  const { orgEvents, orgChecklist, notify } = useStore();
  const navigate = useNavigate();
  const event = orgEvents.find((row) => row.id === eventId);

  if (!event) {
    return (
      <div>
        <BackLink to="/org" className="mb-3">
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
  const hasChecklist = event.id === orgChecklist.eventId;
  const progress = hasChecklist ? orgProgress(orgChecklist) : null;
  const base = `/org/events/${event.id}`;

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
  ];

  return (
    <div>
      <BackLink to="/org" className="mb-3">
        Back to my events
      </BackLink>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[30px] font-semibold leading-tight">{event.name}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px] text-muted">
            <Chip tone="muted" className="font-mono tracking-tight">
              {event.reference}
            </Chip>
            <span>· {event.date} · {event.jur}</span>
          </p>
          <p className="text-[12px] text-muted">Submitted by {event.submittedBy}</p>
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
          navigate(key === "checklist" ? `${base}/checklist` : base)
        }
        className="mt-4"
      />

      {tab === "overview" ? (
        <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-5">
            <section className="border border-ink p-5">
              <h2 className="text-[18px] font-semibold">Event application</h2>
              <dl className="mt-3 grid grid-cols-[150px_1fr] gap-y-2 text-sm">
                <dt className="text-muted">Event ID</dt>
                <dd>
                  <Chip tone="muted" className="font-mono tracking-tight">
                    {event.reference}
                  </Chip>
                </dd>
                <dt className="text-muted">Event date</dt>
                <dd>{event.date}</dd>
                <dt className="text-muted">Jurisdiction</dt>
                <dd>{event.jur}</dd>
                <dt className="text-muted">Submitted by</dt>
                <dd>{event.submittedBy}</dd>
              </dl>
            </section>

            <section className="border border-ink">
              <div className="border-b border-ink bg-wash px-4 py-3">
                <h2 className="flex items-center gap-1 text-[16px] font-semibold">
                  Submitted documents <Count value={event.documents?.length ?? 0} />
                </h2>
              </div>
              {(event.documents?.length ?? 0) === 0 ? (
                <p className="px-4 py-3 text-sm text-muted">No documents uploaded.</p>
              ) : (
                event.documents?.map((doc) => (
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

            {hasChecklist && progress && (
              <section className="border-2 border-ink p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="flex items-center gap-2 text-[18px] font-semibold">
                      <Icon icon="lucide:list-checks" className="h-4 w-4" />
                      Safety checklist
                    </h2>
                    <p className="mt-1 text-[12px] text-muted">
                      {orgChecklist.checklistName} · {orgChecklist.version} (effective)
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
                  <div className="mt-2 h-2 w-full border border-ink/30">
                    <div
                      className="h-full bg-ink"
                      style={{ width: `${progress.percent}%` }}
                    />
                  </div>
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
      ) : hasChecklist ? (
        <div className="mt-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[18px] font-semibold">
                Safety checklist: {event.name}
              </h2>
              <p className="mt-1 text-[12px] text-muted">
                “{orgChecklist.checklistName}” {orgChecklist.version} (effective) ·{" "}
                {orgChecklist.jur} · Event {orgChecklist.eventDate}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-start gap-2 border border-dashed border-ink px-3 py-2 text-[12px] leading-5">
            <Icon icon="lucide:lock" className="mt-0.5 h-4 w-4 shrink-0" />
            Read-only content. You can’t change these items. Confirm each one once your team
            has it in place.
          </div>

          <div className="mt-4">
            <OrgChecklistView />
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
