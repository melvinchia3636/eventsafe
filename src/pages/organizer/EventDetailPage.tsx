import { useNavigate, useParams } from "react-router-dom";
import { ApplicationTracker } from "../../components/organizer/ApplicationTracker";
import { BackLink, Button, Chip, EmptyState, Icon } from "../../components/ui";
import { ORG_STATUS_META, orgProgress } from "../../lib/org";
import { useStore } from "../../lib/store";

export function EventDetailPage() {
  const { eventId } = useParams();
  const { orgEvents, orgChecklist } = useStore();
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

  return (
    <div>
      <BackLink to="/org" className="mb-3">
        Back to my events
      </BackLink>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[30px] font-semibold leading-tight">{event.name}</h1>
          <p className="mt-1 text-[12px] text-muted">
            {event.appId} · {event.date} · {event.jur}
          </p>
          <p className="text-[12px] text-muted">Submitted by {event.submittedBy}</p>
        </div>
        <Chip tone={meta.solid ? "solid" : "default"} dashed={meta.dashed}>
          <Icon icon={meta.icon} className="h-3 w-3" />
          {meta.label}
        </Chip>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-5">
          <section className="border border-ink p-5">
            <h2 className="text-[18px] font-semibold">Event application</h2>
            <dl className="mt-3 grid grid-cols-[150px_1fr] gap-y-2 text-sm">
              <dt className="text-muted">Reference</dt>
              <dd>{event.appId}</dd>
              <dt className="text-muted">Event date</dt>
              <dd>{event.date}</dd>
              <dt className="text-muted">Jurisdiction</dt>
              <dd>{event.jur}</dd>
              <dt className="text-muted">Submitted by</dt>
              <dd>{event.submittedBy}</dd>
            </dl>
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
                onClick={() => navigate(`/org/checklists/${event.id}`)}
              >
                <Icon icon="lucide:list-checks" className="h-4 w-4" />
                {progress.notConfirmed > 0 ? "Open checklist" : "View checklist"}
              </Button>
            </section>
          )}
        </div>

        <ApplicationTracker event={event} />
      </div>
    </div>
  );
}
