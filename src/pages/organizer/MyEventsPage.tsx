import { useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ApplicationTracker } from "../../components/organizer/ApplicationTracker";
import { EventApplicationForm } from "../../components/organizer/EventApplicationForm";
import { Button, Chip, Icon, Modal } from "../../components/ui";
import { ORG_STATUS_META, orgProgress } from "../../lib/org";
import { useStore } from "../../lib/store";

export function MyEventsPage({ submitOpen = false }: { submitOpen?: boolean }) {
  const { orgEvents, orgChecklist, user } = useStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const query = (searchParams.get("q") ?? "").trim().toLowerCase();
  const progress = orgProgress(orgChecklist);
  const trackerEvent = orgEvents[0];

  const events = useMemo(
    () =>
      orgEvents.filter((event) =>
        `${event.name} ${event.jur} ${event.submittedBy} ${event.appId}`
          .toLowerCase()
          .includes(query),
      ),
    [orgEvents, query],
  );

  const nextAction = (id: string) => {
    const event = orgEvents.find((row) => row.id === id);
    if (!event) return null;
    if (event.status === "submitted") {
      return (
        <a href="#application-tracker" className="underline decoration-ink/30 underline-offset-2">
          Track application
        </a>
      );
    }
    if (event.status === "confirm-items") {
      return (
        <Link
          to={`/org/checklists/${event.id}`}
          className="underline decoration-ink/30 underline-offset-2"
        >
          Confirm {progress.notConfirmed} remaining item
          {progress.notConfirmed === 1 ? "" : "s"}
        </Link>
      );
    }
    if (event.status === "awaiting-compliance") {
      return <span className="text-muted">Nothing to do · compliance is verifying</span>;
    }
    if (event.id === orgChecklist.eventId) {
      return (
        <Link
          to={`/org/checklists/${event.id}`}
          className="underline decoration-ink/30 underline-offset-2"
        >
          View approval record
        </Link>
      );
    }
    return <span className="text-muted">View approval record</span>;
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[34px] font-semibold leading-tight">My Events</h1>
          <p className="mt-1 text-sm text-muted">
            Events for {user?.company ?? "Pace Events Sdn Bhd"} · shared with 2 other
            organizers in your company.
          </p>
        </div>
        <Button
          variant="primary"
          className="h-11"
          onClick={() => navigate("/org/submit")}
        >
          <Icon icon="lucide:plus" className="h-4 w-4" /> Submit event application
        </Button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section>
          <h2 className="text-[18px] font-semibold">Events</h2>
          <div className="mt-3 border border-ink">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-ink bg-wash text-left">
                  {["Event", "Date", "Jurisdiction", "Submitted by", "Status", "What to do next"].map(
                    (heading) => (
                      <th
                        key={heading}
                        className="px-3 py-2.5 text-[12px] font-semibold"
                      >
                        {heading}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {events.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-10 text-center text-muted">
                      No events match your search.
                    </td>
                  </tr>
                ) : (
                  events.map((event) => (
                    <tr
                      key={event.id}
                      className="border-b border-ink/10 last:border-b-0"
                    >
                      <td className="px-3 py-3">
                        <div className="font-medium">{event.name}</div>
                        <div className="text-[11px] text-muted">{event.appId}</div>
                      </td>
                      <td className="px-3 py-3">{event.date}</td>
                      <td className="px-3 py-3">{event.jur}</td>
                      <td className="px-3 py-3">{event.submittedBy}</td>
                      <td className="px-3 py-3">
                        <Chip
                          tone={ORG_STATUS_META[event.status].solid ? "solid" : "default"}
                          dashed={ORG_STATUS_META[event.status].dashed}
                        >
                          <Icon
                            icon={ORG_STATUS_META[event.status].icon}
                            className="h-3 w-3"
                          />
                          {ORG_STATUS_META[event.status].label}
                        </Chip>
                      </td>
                      <td className="px-3 py-3 text-[12px]">
                        {nextAction(event.id)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <div id="application-tracker" className="scroll-mt-6">
          {trackerEvent && <ApplicationTracker event={trackerEvent} />}
        </div>
      </div>

      <Modal
        open={submitOpen}
        onClose={() => navigate("/org")}
        title="Submit an event application"
        className="max-w-3xl"
      >
        <EventApplicationForm onSubmitted={() => navigate("/org")} />
      </Modal>
    </div>
  );
}
