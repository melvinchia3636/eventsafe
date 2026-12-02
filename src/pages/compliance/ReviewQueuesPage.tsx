import { useMemo, useState } from "react";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Button,
  Count,
  EmptyState,
  Icon,
  Pagination,
  SelectField,
  SortableTh,
  StatCard,
  Tabs,
  TextInput,
} from "../../components/ui";
import { VerifyRow } from "../../lib/react/verifyRows";
import type { ChecklistAssignment, ChecklistReview } from "../../lib/data";
import { ChecklistItemPresenter } from "../../lib/react/checklistItemPresenter";
import { useStore } from "../../lib/react/store";
import { usePagination } from "../../lib/react/usePagination";
import { useSortableRows } from "../../lib/react/useSortableRows";

export function ReviewQueuesPage() {
  const {
    checklistReviews,
    checklistAssignments,
    checklistRows,
    apps,
    orgEvents,
    orgChecklists,
    auditAlerts,
    resolveAuditAlert,
  } = useStore();
  const appFor = (assignment: ChecklistAssignment) =>
    apps.find((row) => row.id === assignment.appId);
  const checklistFor = (review: ChecklistReview) =>
    checklistRows().find((row) => row.name === review.name);
  const navigate = useNavigate();
  const [tab, setTab] = useState<"versions" | "assignments" | "items">(
    "versions",
  );
  const [versionsTipOpen, setVersionsTipOpen] = useState(true);
  const [assignmentsTipOpen, setAssignmentsTipOpen] = useState(true);
  const [itemsTipOpen, setItemsTipOpen] = useState(true);
  const [versionQuery, setVersionQuery] = useState("");
  const [versionJur, setVersionJur] = useState("all");
  const [versionType, setVersionType] = useState("all");
  const [assignmentQuery, setAssignmentQuery] = useState("");
  const [assignmentJur, setAssignmentJur] = useState("all");
  const [itemQuery, setItemQuery] = useState("");
  const [itemJur, setItemJur] = useState("all");
  const [itemEvent, setItemEvent] = useState("all");

  const pendingReviews = useMemo(
    () =>
      checklistReviews
        .filter((review) => review.status === "PENDING")
        .sort((a, b) => b.waitingHours - a.waitingHours),
    [checklistReviews],
  );
  const pendingAssignments = useMemo(
    () =>
      checklistAssignments
        .filter((assignment) => assignment.status === "PENDING")
        .sort((a, b) => b.waitingHours - a.waitingHours),
    [checklistAssignments],
  );
  const confirmedRows = useMemo(
    () => VerifyRow.forState(orgEvents, orgChecklists, "CONFIRMED"),
    [orgEvents, orgChecklists],
  );
  const rejectedRows = useMemo(
    () => VerifyRow.forState(orgEvents, orgChecklists, "REJECTED"),
    [orgEvents, orgChecklists],
  );
  const openAlerts = auditAlerts.filter((alert) => !alert.resolvedAt);
  const alert = openAlerts[0];

  const filteredReviews = useMemo(() => {
    const query = versionQuery.trim().toLowerCase();
    const checklistFor = (review: ChecklistReview) =>
      checklistRows().find((row) => row.name === review.name);
    return pendingReviews.filter(
      (review) =>
        (versionJur === "all" || (checklistFor(review)?.jur ?? "") === versionJur) &&
        (versionType === "all" || (checklistFor(review)?.type ?? "") === versionType) &&
        (!query ||
          `${review.name} ${review.version} ${checklistFor(review)?.jur ?? ""} ${review.submittedBy} ${review.scope}`
            .toLowerCase()
            .includes(query)),
    );
  }, [pendingReviews, versionQuery, versionJur, versionType, checklistRows]);

  const filteredAssignments = useMemo(() => {
    const query = assignmentQuery.trim().toLowerCase();
    const appFor = (assignment: ChecklistAssignment) =>
      apps.find((row) => row.id === assignment.appId);
    return pendingAssignments.filter(
      (assignment) =>
        (assignmentJur === "all" ||
          (appFor(assignment)?.jur ?? "") === assignmentJur) &&
        (!query ||
          `${appFor(assignment)?.name ?? ""} ${assignment.appId} ${appFor(assignment)?.company.name ?? ""} ${assignment.checklistName} ${assignment.checklistVersion} ${appFor(assignment)?.jur ?? ""}`
            .toLowerCase()
            .includes(query)),
    );
  }, [pendingAssignments, assignmentQuery, assignmentJur, apps]);

  const filteredRows = useMemo(() => {
    const query = itemQuery.trim().toLowerCase();
    return confirmedRows.filter(
      (row) =>
        (itemJur === "all" || row.event.jur === itemJur) &&
        (itemEvent === "all" || row.event.id === itemEvent) &&
        (!query ||
          `${row.item.text} ${row.event.name} ${row.event.id} ${row.event.submittedBy} ${row.event.jur} ${row.item.confirmedBy ?? ""}`
            .toLowerCase()
            .includes(query)),
    );
  }, [confirmedRows, itemQuery, itemJur, itemEvent]);

  const versionsSorted = useSortableRows(
    filteredReviews,
    {
      name: (review) => review.name,
      version: (review) => review.version,
      jur: (review) => checklistFor(review)?.jur ?? "",
      scope: (review) => review.scope,
      submittedBy: (review) => review.submittedBy,
      waiting: (review) => review.waitingHours,
    },
    { key: "waiting", direction: "desc" },
  );
  const assignmentsSorted = useSortableRows(
    filteredAssignments,
    {
      eventName: (assignment) => appFor(assignment)?.name ?? "",
      checklistName: (assignment) => assignment.checklistName,
      customItems: (assignment) => assignment.customItems.length,
      jur: (assignment) => appFor(assignment)?.jur ?? "",
      submittedBy: (assignment) => assignment.submittedBy,
      waiting: (assignment) => assignment.waitingHours,
    },
    { key: "waiting", direction: "desc" },
  );
  const itemsSorted = useSortableRows(
    filteredRows,
    {
      item: (row) => row.item.text,
      event: (row) => row.event.name,
      organizer: (row) => ChecklistItemPresenter.confirmedActor(row.item),
      confirmed: (row) =>
        ChecklistItemPresenter.confirmedTime(row.item),
      eventDate: (row) => Date.parse(row.event.date),
      weight: (row) => row.item.weight ?? 0,
    },
    { key: "eventDate", direction: "asc" },
  );

  const versionsPaged = usePagination(
    versionsSorted.rows,
    10,
    `${versionQuery}|${versionJur}|${versionType}|${versionsSorted.sort.key}|${versionsSorted.sort.direction}`,
  );
  const assignmentsPaged = usePagination(
    assignmentsSorted.rows,
    10,
    `${assignmentQuery}|${assignmentJur}|${assignmentsSorted.sort.key}|${assignmentsSorted.sort.direction}`,
  );
  const itemsPaged = usePagination(
    itemsSorted.rows,
    10,
    `${itemQuery}|${itemJur}|${itemEvent}|${itemsSorted.sort.key}|${itemsSorted.sort.direction}`,
  );

  return (
    <div>
      <div>
        <h1 className="text-[34px] font-semibold leading-tight">Review Queues</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted">
          Three kinds of decision: approving checklist templates, approving
          event-specific checklist assignments, and verifying confirmed event items.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Versions awaiting publication approval"
          value={pendingReviews.length}
        />
        <StatCard
          label="Event items awaiting verification"
          value={confirmedRows.length}
        />
        <StatCard
          label="Rejected, awaiting resubmission"
          value={rejectedRows.length}
        />
        <StatCard
          label="Audit integrity alerts"
          value={openAlerts.length}
          icon={
            <Icon
              icon={
                openAlerts.length > 0
                  ? "tabler:alert-triangle"
                  : "tabler:shield-check"
              }
              className={`h-3.5 w-3.5 ${
                openAlerts.length > 0 ? "" : "text-success"
              }`}
            />
          }
          emphasis={openAlerts.length > 0}
          footer={
            <div className="flex flex-col items-start gap-1">
              {alert ? (
                <button
                  type="button"
                  onClick={() => resolveAuditAlert(alert.id)}
                  className="cursor-pointer font-medium underline underline-offset-2"
                >
                  Mark reviewed
                </button>
              ) : (
                <p className="text-success">All chains intact</p>
              )}
              <button
                type="button"
                onClick={() => navigate("/audit")}
                className="cursor-pointer font-medium underline underline-offset-2"
              >
                Open audit trail
              </button>
            </div>
          }
        />
      </div>

      <Tabs
        items={[
          {
            key: "versions",
            label: (
              <>
                Checklist versions <Count value={pendingReviews.length} />
              </>
            ),
          },
          {
            key: "assignments",
            label: (
              <>
                Event checklists <Count value={pendingAssignments.length} />
              </>
            ),
          },
          {
            key: "items",
            label: (
              <>
                Event items <Count value={confirmedRows.length} />
              </>
            ),
          },
        ]}
        active={tab}
        onChange={(key) =>
          setTab(key as "versions" | "assignments" | "items")
        }
        className="mt-8"
      />

      {tab === "versions" ? (
        <section className="mt-4">
          {versionsTipOpen ? (
            <Alert
              variant="info"
              className="mb-3"
              onDismiss={() => setVersionsTipOpen(false)}
              action={
                <span className="whitespace-nowrap text-[11px] text-ink/70">
                  {pendingReviews.length} decision
                  {pendingReviews.length === 1 ? "" : "s"} due
                </span>
              }
            >
              <b>Checklist versions to approve before publication.</b> Approving
              publishes the version immediately.
            </Alert>
          ) : null}

          <div className="mb-3 flex flex-wrap items-end gap-3">
            <TextInput
              label="Search versions"
              value={versionQuery}
              onChange={(event) => setVersionQuery(event.target.value)}
              placeholder="Checklist, version, jurisdiction or submitter…"
              fieldClassName="min-w-[220px] flex-1"
              className="h-10"
            />
            <SelectField
              label="Jurisdiction"
              value={versionJur}
              onChange={(event) => setVersionJur(event.target.value)}
              fieldClassName="w-[220px]"
              className="h-10"
            >
              <option value="all">All jurisdictions</option>
              {[...new Set(pendingReviews.map((review) => checklistFor(review)?.jur ?? ""))].map(
                (value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ),
              )}
            </SelectField>
            <SelectField
              label="Event type"
              value={versionType}
              onChange={(event) => setVersionType(event.target.value)}
              fieldClassName="w-[170px]"
              className="h-10"
            >
              <option value="all">All types</option>
              {[...new Set(pendingReviews.map((review) => checklistFor(review)?.type ?? ""))].map(
                (value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ),
              )}
            </SelectField>
          </div>

          <div className="mt-3 overflow-x-auto border border-ink">
            <table className="w-full min-w-[980px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-ink bg-wash text-left">
                  <SortableTh
                    label="Checklist"
                    sortKey="name"
                    sort={versionsSorted.sort}
                    onSort={versionsSorted.toggle}
                  />
                  <SortableTh
                    label="Version"
                    sortKey="version"
                    sort={versionsSorted.sort}
                    onSort={versionsSorted.toggle}
                  />
                  <SortableTh
                    label="Jurisdiction"
                    sortKey="jur"
                    sort={versionsSorted.sort}
                    onSort={versionsSorted.toggle}
                  />
                  <SortableTh
                    label="For event"
                    sortKey="scope"
                    sort={versionsSorted.sort}
                    onSort={versionsSorted.toggle}
                  />
                  <SortableTh
                    label="Submitted by"
                    sortKey="submittedBy"
                    sort={versionsSorted.sort}
                    onSort={versionsSorted.toggle}
                  />
                  <SortableTh
                    label="Waiting"
                    sortKey="waiting"
                    sort={versionsSorted.sort}
                    onSort={versionsSorted.toggle}
                  />
                  <th className="px-3 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {versionsPaged.pageItems.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-3 py-10 text-center text-muted">
                      No checklist versions are waiting for approval.
                    </td>
                  </tr>
                ) : (
                  versionsPaged.pageItems.map((review) => (
                    <ReviewRow
                      key={review.id}
                      review={review}
                      onOpen={() => navigate(`/review/${review.id}`)}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
          <Pagination
            page={versionsPaged.page}
            totalPages={versionsPaged.totalPages}
            start={versionsPaged.start}
            end={versionsPaged.end}
            total={versionsPaged.total}
            onChange={versionsPaged.setPage}
            label="versions"
          />
        </section>
      ) : tab === "assignments" ? (
        <section className="mt-4">
          {assignmentsTipOpen ? (
            <Alert
              variant="info"
              className="mb-3"
              onDismiss={() => setAssignmentsTipOpen(false)}
            >
              Event-specific checklist assignments and their custom risk items,
              awaiting approval before the organizer receives them.
            </Alert>
          ) : null}

          <div className="mb-3 flex flex-wrap items-end gap-3">
            <TextInput
              label="Search assignments"
              value={assignmentQuery}
              onChange={(event) => setAssignmentQuery(event.target.value)}
              placeholder="Event, checklist, company or event ID…"
              fieldClassName="min-w-[220px] flex-1"
              className="h-10"
            />
            <SelectField
              label="Jurisdiction"
              value={assignmentJur}
              onChange={(event) => setAssignmentJur(event.target.value)}
              fieldClassName="w-[220px]"
              className="h-10"
            >
              <option value="all">All jurisdictions</option>
              {[
                ...new Set(pendingAssignments.map((assignment) => appFor(assignment)?.jur ?? "")),
              ].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </SelectField>
          </div>

          <div className="mt-3 overflow-x-auto border border-ink">
            <table className="w-full min-w-[980px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-ink bg-wash text-left">
                  <SortableTh
                    label="Event"
                    sortKey="eventName"
                    sort={assignmentsSorted.sort}
                    onSort={assignmentsSorted.toggle}
                  />
                  <SortableTh
                    label="Checklist"
                    sortKey="checklistName"
                    sort={assignmentsSorted.sort}
                    onSort={assignmentsSorted.toggle}
                  />
                  <SortableTh
                    label="Custom risk items"
                    sortKey="customItems"
                    sort={assignmentsSorted.sort}
                    onSort={assignmentsSorted.toggle}
                  />
                  <SortableTh
                    label="Jurisdiction"
                    sortKey="jur"
                    sort={assignmentsSorted.sort}
                    onSort={assignmentsSorted.toggle}
                  />
                  <SortableTh
                    label="Submitted by"
                    sortKey="submittedBy"
                    sort={assignmentsSorted.sort}
                    onSort={assignmentsSorted.toggle}
                  />
                  <SortableTh
                    label="Waiting"
                    sortKey="waiting"
                    sort={assignmentsSorted.sort}
                    onSort={assignmentsSorted.toggle}
                  />
                  <th className="px-3 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {assignmentsPaged.pageItems.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-3 py-10 text-center text-muted">
                      No event checklist assignments are waiting for approval.
                    </td>
                  </tr>
                ) : (
                  assignmentsPaged.pageItems.map((assignment) => (
                    <tr
                      key={assignment.id}
                      className="border-b border-ink/10 last:border-b-0"
                    >
                      <td className="px-3 py-3">
                        <div className="font-medium">{appFor(assignment)?.name ?? assignment.appId}</div>
                        <div className="text-[11px] text-muted">
                          {assignment.appId} • {appFor(assignment)?.company.name ?? "—"}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div>{assignment.checklistName}</div>
                        <div className="font-mono text-[11px] text-muted">
                          {assignment.checklistVersion}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-[12px]">
                        {assignment.customItems.length} item
                        {assignment.customItems.length === 1 ? "" : "s"}
                      </td>
                      <td className="px-3 py-3">{appFor(assignment)?.jur ?? "—"}</td>
                      <td className="px-3 py-3">{assignment.submittedBy}</td>
                      <td className="whitespace-nowrap px-3 py-3 font-mono text-[12px] font-medium">
                        {assignment.waitingHours}h
                      </td>
                      <td className="px-3 py-3 text-right">
                        <Button
                          className="h-9 px-3 text-[12px]"
                          onClick={() =>
                            navigate(`/assignment/${assignment.id}`)
                          }
                        >
                          Review{" "}
                          <Icon
                            icon="tabler:arrow-right"
                            className="h-3.5 w-3.5"
                          />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <Pagination
            page={assignmentsPaged.page}
            totalPages={assignmentsPaged.totalPages}
            start={assignmentsPaged.start}
            end={assignmentsPaged.end}
            total={assignmentsPaged.total}
            onChange={assignmentsPaged.setPage}
            label="assignments"
          />
        </section>
      ) : (
        <section className="mt-4">
          {itemsTipOpen ? (
            <Alert
              variant="info"
              className="mb-3"
              onDismiss={() => setItemsTipOpen(false)}
            >
              Event items confirmed by the organizer, awaiting verification.
            </Alert>
          ) : null}

          <div className="mb-3 flex flex-wrap items-end gap-3">
            <TextInput
              label="Search items"
              value={itemQuery}
              onChange={(event) => setItemQuery(event.target.value)}
              placeholder="Item, event, organizer or event ID…"
              fieldClassName="min-w-[220px] flex-1"
              className="h-10"
            />
            <SelectField
              label="Jurisdiction"
              value={itemJur}
              onChange={(event) => setItemJur(event.target.value)}
              fieldClassName="w-[220px]"
              className="h-10"
            >
              <option value="all">All jurisdictions</option>
              {[...new Set(confirmedRows.map((row) => row.event.jur))].map(
                (value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ),
              )}
            </SelectField>
            <SelectField
              label="Event"
              value={itemEvent}
              onChange={(event) => setItemEvent(event.target.value)}
              fieldClassName="w-[220px]"
              className="h-10"
            >
              <option value="all">All events</option>
              {[
                ...new Map(
                  confirmedRows.map((row) => [row.event.id, row.event]),
                ).values(),
              ].map((event) => (
                <option key={event.id} value={event.id}>
                  {event.name}
                </option>
              ))}
            </SelectField>
          </div>

          <div className="mt-3 overflow-x-auto border border-ink">
            <table className="w-full min-w-[1080px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-ink bg-wash text-left">
                  <SortableTh
                    label="Item"
                    sortKey="item"
                    sort={itemsSorted.sort}
                    onSort={itemsSorted.toggle}
                  />
                  <SortableTh
                    label="Event"
                    sortKey="event"
                    sort={itemsSorted.sort}
                    onSort={itemsSorted.toggle}
                  />
                  <SortableTh
                    label="Organizer"
                    sortKey="organizer"
                    sort={itemsSorted.sort}
                    onSort={itemsSorted.toggle}
                  />
                  <SortableTh
                    label="Organizer confirmed"
                    sortKey="CONFIRMED"
                    sort={itemsSorted.sort}
                    onSort={itemsSorted.toggle}
                  />
                  <SortableTh
                    label="Event date"
                    sortKey="eventDate"
                    sort={itemsSorted.sort}
                    onSort={itemsSorted.toggle}
                  />
                  <th className="px-3 py-2.5 text-[12px] font-semibold">
                    Status
                  </th>
                  <th className="px-3 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {itemsPaged.pageItems.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-3 py-10 text-center text-muted">
                      Nothing is waiting for verification.
                    </td>
                  </tr>
                ) : (
                  itemsPaged.pageItems.map(({ event, item, kind }) => {
                    const actor = ChecklistItemPresenter.confirmedActor(item);
                    const at = item.confirmedBy?.split(" • ")[1] ?? "—";
                    return (
                      <tr
                        key={`${event.id}-${item.id}`}
                        className="border-b border-ink/10 last:border-b-0"
                      >
                        <td className="max-w-[300px] px-3 py-3">
                          <div className="font-medium">{item.text}</div>
                          <div className="text-[11px] text-muted">
                            {kind}
                            {item.weight ? ` • weight ${item.weight}` : ""}
                          </div>
                        </td>
                        <td className="px-3 py-3">{event.name}</td>
                        <td className="px-3 py-3">
                          <div>{actor}</div>
                          <div className="text-[11px] text-muted">
                            {event.company.name}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-[13px]">
                          <span className="inline-flex items-center gap-1">
                            <Icon
                              icon="tabler:check"
                              className="h-3 w-3 text-success"
                            />
                            {at}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3">
                          {dayjs(event.date).isValid() ? dayjs(event.date).format("ddd D MMM YYYY") : event.date}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-[12px]">
                          Awaiting verification
                        </td>
                        <td className="px-3 py-3 text-right">
                          <Button
                            className="h-9 px-3 text-[12px]"
                            onClick={() =>
                              navigate(`/verify/${event.id}/${item.id}`)
                            }
                          >
                            Verify{" "}
                            <Icon icon="tabler:arrow-right" className="h-3.5 w-3.5" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <Pagination
            page={itemsPaged.page}
            totalPages={itemsPaged.totalPages}
            start={itemsPaged.start}
            end={itemsPaged.end}
            total={itemsPaged.total}
            onChange={itemsPaged.setPage}
            label="items"
          />
        </section>
      )}

      {pendingReviews.length === 0 &&
      pendingAssignments.length === 0 &&
      confirmedRows.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<Icon icon="tabler:rosette-discount-check" className="h-8 w-8" />}
            title="Queue clear"
            body="Every checklist template, event checklist assignment and confirmed event item has a decision."
          />
        </div>
      ) : null}
    </div>
  );
}

function ReviewRow({
  review,
  onOpen,
}: {
  review: ChecklistReview;
  onOpen: () => void;
}) {
  const { checklistRows } = useStore();
  const checklist = checklistRows().find((row) => row.name === review.name);
  return (
    <tr className="border-b border-ink/10 last:border-b-0">
      <td className="max-w-[320px] px-3 py-3">
        <div className="font-medium">{review.name}</div>
        <div className="text-[11px] text-muted">{review.summary}</div>
      </td>
      <td className="whitespace-nowrap px-3 py-3 font-mono text-[12px]">
        {review.version}
      </td>
      <td className="px-3 py-3">{checklist?.jur ?? "—"}</td>
      <td className="px-3 py-3">{review.scope}</td>
      <td className="px-3 py-3">{review.submittedBy}</td>
      <td className="whitespace-nowrap px-3 py-3 font-mono text-[12px] font-medium">
        {review.waitingHours}h
      </td>
      <td className="px-3 py-3 text-right">
        <Button className="h-9 px-3 text-[12px]" onClick={onOpen}>
          Review <Icon icon="tabler:arrow-right" className="h-3.5 w-3.5" />
        </Button>
      </td>
    </tr>
  );
}
