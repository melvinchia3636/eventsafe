import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { EventApplicationForm } from "../../components/organizer/EventApplicationForm";
import { usePagination } from "../../lib/usePagination";
import { useSortableRows } from "../../lib/useSortableRows";
import {
  Alert,
  Button,
  ChecklistProgressBar,
  Chip,
  Count,
  EventIdBadge,
  Icon,
  Modal,
  Pagination,
  SelectField,
  SortableTh,
  Tabs,
  TextInput,
} from "../../components/ui";
import type { OrgEventStatus } from "../../lib/data";
import { ORG_STATUS_META, orgProgress } from "../../lib/org";
import { useStore } from "../../lib/store";

const LANES: { key: OrgEventStatus; title: string; blurb: string }[] = [
  { key: "submitted", title: "Submitted", blurb: "Waiting for checklist assignment" },
  { key: "confirm-items", title: "To confirm", blurb: "Organizer confirmation in progress" },
  {
    key: "awaiting-compliance",
    title: "Awaiting compliance",
    blurb: "With the Compliance Officer",
  },
  { key: "cleared", title: "Cleared for release", blurb: "Approved and released" },
];

const TABS: { key: "all" | OrgEventStatus; label: string }[] = [
  { key: "all", label: "All" },
  { key: "submitted", label: "Submitted" },
  { key: "confirm-items", label: "To confirm" },
  { key: "awaiting-compliance", label: "Awaiting compliance" },
  { key: "cleared", label: "Cleared" },
];

export function MyEventsPage({ submitOpen = false }: { submitOpen?: boolean }) {
  const { orgEvents, orgChecklists, user } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("all");
  const [query, setQuery] = useState("");
  const [jur, setJur] = useState("all");
  const [tipOpen, setTipOpen] = useState(true);
  const [view, setView] = useState<"board" | "list">("board");
  const checklistFor = (eventId: string) =>
    orgChecklists.find((checklist) => checklist.eventId === eventId);
  const remainingFor = (eventId: string) => {
    const checklist = checklistFor(eventId);
    return checklist ? orgProgress(checklist).notConfirmed : 0;
  };

  const counts = useMemo(() => {
    const result: Record<string, number> = { all: orgEvents.length };
    for (const event of orgEvents) {
      result[event.status] = (result[event.status] ?? 0) + 1;
    }
    return result;
  }, [orgEvents]);

  const rows = orgEvents.filter((event) => {
    if (tab !== "all" && event.status !== tab) return false;
    if (jur !== "all" && event.jur !== jur) return false;
    if (
      query &&
      !`${event.name} ${event.reference} ${event.submittedBy} ${event.jur}`
        .toLowerCase()
        .includes(query.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const jurisdictions = [...new Set(orgEvents.map((event) => event.jur))];
  const lanes = tab === "all" ? LANES : LANES.filter((lane) => lane.key === tab);
  const sorted = useSortableRows(
    rows,
    {
      name: (event) => event.name,
      reference: (event) => event.reference,
      date: (event) => Date.parse(event.date),
      jur: (event) => event.jur,
      submittedBy: (event) => event.submittedBy,
      status: (event) => event.status,
    },
    { key: "", direction: "asc" },
  );
  const paged = usePagination(
    sorted.rows,
    10,
    `${tab}|${query}|${jur}|${view}|${sorted.sort.key}|${sorted.sort.direction}`,
  );

  const nextStep = (status: OrgEventStatus, eventId: string) => {
    if (status === "submitted") return "Track application";
    if (status === "confirm-items") {
      const remaining = remainingFor(eventId);
      return `Confirm ${remaining} remaining item${remaining === 1 ? "" : "s"}`;
    }
    if (status === "awaiting-compliance") {
      return "Nothing to do · compliance is verifying";
    }
    return "View approval record";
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
          onClick={() => navigate("/submit")}
        >
          <Icon icon="lucide:plus" className="h-4 w-4" /> Submit event application
        </Button>
      </div>

      {tipOpen && (
        <Alert
          variant="info"
          className="mt-4"
          onDismiss={() => setTipOpen(false)}
        >
          Applications are reviewed by the content team, usually within 24 hours. When your
          checklist is assigned, confirm each item once your team has it in place; the
          Compliance Officer verifies them.
        </Alert>
      )}

      <Tabs
        items={TABS.map((item) => ({
          key: item.key,
          label: (
            <>
              {item.label} <Count value={counts[item.key] ?? 0} />
            </>
          ),
        }))}
        active={tab}
        onChange={(key) => setTab(key as (typeof TABS)[number]["key"])}
        className="mt-4"
      />

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <TextInput
          label="Search events"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Name, event ID, submitter or council…"
          fieldClassName="min-w-[260px] flex-1"
          className="h-10"
        />
        <SelectField
          label="Jurisdiction"
          value={jur}
          onChange={(event) => setJur(event.target.value)}
          fieldClassName="w-[240px]"
          className="h-10"
        >
          <option value="all">All councils</option>
          {jurisdictions.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </SelectField>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
        <div className="inline-flex border border-ink">
          {[
            { key: "board" as const, label: "Board", icon: "lucide:layout-grid" },
            { key: "list" as const, label: "List", icon: "lucide:list" },
          ].map((option) => (
            <button
              key={option.key}
              type="button"
              aria-pressed={view === option.key}
              onClick={() => setView(option.key)}
              className={`inline-flex h-9 cursor-pointer items-center gap-1.5 px-3 text-[12px] font-medium transition-colors ${
                view === option.key
                  ? "bg-ink text-white"
                  : "bg-white text-ink hover:bg-wash"
              }`}
            >
              <Icon icon={option.icon} className="h-3.5 w-3.5" />
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {view === "board" ? (
        <div
          className={`mt-4 grid grid-cols-1 gap-4 ${
            lanes.length === 1 ? "md:grid-cols-1" : "md:grid-cols-2"
          } ${lanes.length === 1 ? "xl:grid-cols-1" : "xl:grid-cols-4"}`}
        >
          {lanes.map((lane) => {
            const cards = rows.filter((event) => event.status === lane.key);
            return (
              <section key={lane.key} className="border border-ink bg-panel/40">
                <div className="flex items-center gap-2 px-3 pt-3">
                  <h2 className="text-[15px] font-semibold">{lane.title}</h2>
                  <Count value={cards.length} />
                </div>
                <p className="px-3 pb-2 pt-1 text-[11px] text-muted">{lane.blurb}</p>
                <div className="flex flex-col gap-3 p-3 pt-0">
                  {cards.length === 0 ? (
                    <p className="border border-dashed border-ink/30 px-3 py-6 text-center text-xs text-muted">
                      No events match the filters.
                    </p>
                  ) : (
                    cards.map((event) => {
                      const checklist = checklistFor(event.id);
                      const progress = checklist ? orgProgress(checklist) : null;
                      return (
                        <Link
                          key={event.id}
                          to={`/events/${event.id}`}
                          className="block border border-ink bg-white p-3 text-inherit no-underline hover:border-2 hover:border-ink"
                        >
                          <div className="flex flex-wrap items-center gap-1.5">
                            {event.type && (
                              <Chip className="uppercase tracking-wide">{event.type}</Chip>
                            )}
                            <EventIdBadge id={event.reference} className="text-[10px]" />
                          </div>
                          <div className="mt-2 text-[15px] font-medium underline decoration-ink/30 underline-offset-2">
                            {event.name}
                          </div>
                          {event.description && (
                            <p className="mt-1 line-clamp-2 text-[11px] text-muted">
                              {event.description}
                            </p>
                          )}
                          <dl className="mt-2 grid grid-cols-[64px_1fr] gap-y-1 text-[11px]">
                            <dt className="text-muted">Date</dt>
                            <dd>{event.date}</dd>
                            <dt className="text-muted">Council</dt>
                            <dd>{event.jur}</dd>
                            <dt className="text-muted">Owner</dt>
                            <dd>{event.submittedBy}</dd>
                          </dl>
                          {checklist && progress && (
                            <div className="mt-3">
                              <div className="flex items-center justify-between gap-2 text-[11px]">
                                <span>
                                  {progress.confirmed} of {progress.total} confirmed
                                </span>
                                <span className="text-muted">
                                  {progress.verified} verified
                                </span>
                              </div>
                              <ChecklistProgressBar
                                progress={progress}
                                className="mt-1 h-1.5"
                              />
                            </div>
                          )}
                        </Link>
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <>
          <div className="mt-4 border border-ink">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-ink bg-wash text-left">
                  <SortableTh label="Event" sortKey="name" sort={sorted.sort} onSort={sorted.toggle} />
                  <SortableTh label="Event ID" sortKey="reference" sort={sorted.sort} onSort={sorted.toggle} />
                  <th className="px-3 py-2.5 text-[12px] font-semibold">Description</th>
                  <SortableTh label="Date" sortKey="date" sort={sorted.sort} onSort={sorted.toggle} />
                  <SortableTh label="Jurisdiction" sortKey="jur" sort={sorted.sort} onSort={sorted.toggle} />
                  <SortableTh label="Submitted by" sortKey="submittedBy" sort={sorted.sort} onSort={sorted.toggle} />
                  <SortableTh label="Status" sortKey="status" sort={sorted.sort} onSort={sorted.toggle} />
                  <th className="px-3 py-2.5 text-[12px] font-semibold">What to do next</th>
                  <th className="px-3 py-2.5 text-[12px] font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.pageItems.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-3 py-10 text-center text-muted">
                      No events match the filters.
                    </td>
                  </tr>
                ) : (
                  paged.pageItems.map((event) => {
                    const meta = ORG_STATUS_META[event.status];
                    return (
                      <tr
                        key={event.id}
                        className="border-b border-ink/10 last:border-b-0"
                      >
                        <td className="px-3 py-3">
                          <Link
                            to={`/events/${event.id}`}
                            className="font-medium underline decoration-ink/30 underline-offset-2"
                          >
                            {event.name}
                          </Link>
                        </td>
                        <td className="px-3 py-3">
                          <EventIdBadge id={event.reference} />
                        </td>
                        <td className="max-w-[220px] px-3 py-3 text-[12px] text-muted">
                          <div className="line-clamp-2">{event.description ?? "—"}</div>
                        </td>
                        <td className="px-3 py-3">{event.date}</td>
                        <td className="px-3 py-3">{event.jur}</td>
                        <td className="px-3 py-3">{event.submittedBy}</td>
                        <td className="px-3 py-3">
                          <Chip tone={meta.solid ? "solid" : "default"} dashed={meta.dashed}>
                            <Icon icon={meta.icon} className="h-3 w-3" />
                            {meta.label}
                          </Chip>
                        </td>
                        <td
                          className={`px-3 py-3 text-[12px] ${
                            event.status === "awaiting-compliance" ? "text-muted" : ""
                          }`}
                        >
                          {nextStep(event.status, event.id)}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex gap-1.5">
                            <Button
                              className="h-8 px-3 text-[12px]"
                              onClick={() => navigate(`/events/${event.id}`)}
                            >
                              <Icon icon="lucide:eye" className="h-3.5 w-3.5" /> View
                            </Button>
                            {checklistFor(event.id) && (
                              <Button
                                className="h-8 px-3 text-[12px]"
                                onClick={() => navigate(`/events/${event.id}/checklist`)}
                              >
                                <Icon icon="lucide:list-checks" className="h-3.5 w-3.5" />
                                Checklist
                              </Button>
                            )}
                            {event.status === "cleared" && (
                              <Button
                                className="h-8 px-3 text-[12px]"
                                onClick={() => navigate(`/events/${event.id}/approval`)}
                              >
                                <Icon icon="lucide:shield-check" className="h-3.5 w-3.5" />
                                Certificate
                              </Button>
                            )}
                          </div>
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
            label="events"
          />
        </>
      )}

      <Modal
        open={submitOpen}
        onClose={() => navigate("/")}
        title="Submit an event application"
        className="max-w-3xl"
      >
        <EventApplicationForm onSubmitted={() => navigate("/")} />
      </Modal>
    </div>
  );
}
