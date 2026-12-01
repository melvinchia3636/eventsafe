import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Button,
  Count,
  EmptyState,
  Icon,
  Pagination,
  StatCard,
  Tabs,
} from "../../components/ui";
import {
  confirmedActor,
  organizerCompany,
  shortEventDate,
  stampTime,
  verifyRows,
} from "../../lib/compliance";
import type { ComplianceReview } from "../../lib/data";
import { useStore } from "../../lib/store";
import { usePagination } from "../../lib/usePagination";

type SortKey = "nearest" | "oldest" | "weight";

export function ReviewQueuesPage() {
  const {
    complianceReviews,
    orgEvents,
    orgChecklists,
    auditAlerts,
    resolveAuditAlert,
  } = useStore();
  const navigate = useNavigate();
  const [sort, setSort] = useState<SortKey>("nearest");
  const [tab, setTab] = useState<"versions" | "items">("versions");
  const [versionsTipOpen, setVersionsTipOpen] = useState(true);

  const pendingReviews = useMemo(
    () =>
      complianceReviews
        .filter((review) => review.status === "pending")
        .sort((a, b) => b.waitingHours - a.waitingHours),
    [complianceReviews],
  );
  const confirmedRows = useMemo(
    () => verifyRows(orgEvents, orgChecklists, "confirmed"),
    [orgEvents, orgChecklists],
  );
  const rejectedRows = useMemo(
    () => verifyRows(orgEvents, orgChecklists, "rejected"),
    [orgEvents, orgChecklists],
  );
  const openAlerts = auditAlerts.filter((alert) => !alert.resolvedAt);
  const alert = openAlerts[0];

  const sortedRows = useMemo(() => {
    const rows = [...confirmedRows];
    if (sort === "nearest") {
      rows.sort(
        (a, b) =>
          Date.parse(a.event.date) - Date.parse(b.event.date) ||
          (b.item.weight ?? 0) - (a.item.weight ?? 0),
      );
    } else if (sort === "oldest") {
      rows.sort(
        (a, b) =>
          stampTime(a.item.confirmedBy?.split(" · ")[1]) -
          stampTime(b.item.confirmedBy?.split(" · ")[1]),
      );
    } else {
      rows.sort((a, b) => (b.item.weight ?? 0) - (a.item.weight ?? 0));
    }
    return rows;
  }, [confirmedRows, sort]);

  const versionsPaged = usePagination(pendingReviews, 10);
  const itemsPaged = usePagination(sortedRows, 10, sort);

  return (
    <div>
      <div>
        <h1 className="text-[34px] font-semibold leading-tight">Review Queues</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted">
          Two kinds of decision: approving checklist content before it is published,
          and verifying event items the organizer has confirmed.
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
                  ? "lucide:triangle-alert"
                  : "lucide:shield-check"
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
            key: "items",
            label: (
              <>
                Event items <Count value={confirmedRows.length} />
              </>
            ),
          },
        ]}
        active={tab}
        onChange={(key) => setTab(key as "versions" | "items")}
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

          <div className="mt-3 overflow-x-auto border border-ink">
            <table className="w-full min-w-[980px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-ink bg-wash text-left">
                  {[
                    "Checklist",
                    "Version",
                    "Jurisdiction",
                    "For event",
                    "Submitted by",
                    "Waiting",
                    "",
                  ].map((heading, index) => (
                    <th
                      key={heading || index}
                      className="px-3 py-2.5 text-[12px] font-semibold"
                    >
                      {heading}
                    </th>
                  ))}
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
      ) : (
        <section className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[12px] text-muted">
              Event items confirmed by the organizer, awaiting verification.
            </p>
            <label className="flex items-center gap-2 text-[12px] whitespace-nowrap">
              <span className="text-muted">Sort</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortKey)}
                className="h-9 border border-ink bg-white px-2 text-[12px] focus:outline-none focus:ring-2 focus:ring-ink/10"
              >
                <option value="nearest">Nearest event date ↑</option>
                <option value="oldest">Longest waiting ↑</option>
                <option value="weight">Highest weight ↓</option>
              </select>
            </label>
          </div>

          <div className="mt-3 overflow-x-auto border border-ink">
            <table className="w-full min-w-[1080px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-ink bg-wash text-left">
                  {[
                    "Item",
                    "Event",
                    "Organizer",
                    "Organizer confirmed",
                    "Event date",
                    "Status",
                    "",
                  ].map((heading, index) => (
                    <th
                      key={heading || index}
                      className="px-3 py-2.5 text-[12px] font-semibold"
                    >
                      {heading}
                    </th>
                  ))}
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
                    const actor = confirmedActor(item.confirmedBy);
                    const at = item.confirmedBy?.split(" · ")[1] ?? "—";
                    return (
                      <tr
                        key={`${event.id}-${item.id}`}
                        className="border-b border-ink/10 last:border-b-0"
                      >
                        <td className="max-w-[300px] px-3 py-3">
                          <div className="font-medium">{item.text}</div>
                          <div className="text-[11px] text-muted">
                            {kind}
                            {item.weight ? ` · weight ${item.weight}` : ""}
                          </div>
                        </td>
                        <td className="px-3 py-3">{event.name}</td>
                        <td className="px-3 py-3">
                          <div>{actor}</div>
                          <div className="text-[11px] text-muted">
                            {organizerCompany(event)}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-[13px]">
                          <span className="inline-flex items-center gap-1">
                            <Icon
                              icon="lucide:check"
                              className="h-3 w-3 text-success"
                            />
                            {at}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3">
                          {shortEventDate(event.date)}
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
                            <Icon icon="lucide:arrow-right" className="h-3.5 w-3.5" />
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

      {pendingReviews.length === 0 && confirmedRows.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<Icon icon="lucide:badge-check" className="h-8 w-8" />}
            title="Queue clear"
            body="Every checklist version has a decision and every confirmed event item has been verified."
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
  review: ComplianceReview;
  onOpen: () => void;
}) {
  return (
    <tr className="border-b border-ink/10 last:border-b-0">
      <td className="max-w-[320px] px-3 py-3">
        <div className="font-medium">{review.name}</div>
        <div className="text-[11px] text-muted">{review.summary}</div>
      </td>
      <td className="whitespace-nowrap px-3 py-3 font-mono text-[12px]">
        {review.version}
      </td>
      <td className="px-3 py-3">{review.jur}</td>
      <td className="px-3 py-3">{review.scope}</td>
      <td className="px-3 py-3">{review.submittedBy}</td>
      <td className="whitespace-nowrap px-3 py-3 font-mono text-[12px] font-medium">
        {review.waitingHours}h
      </td>
      <td className="px-3 py-3 text-right">
        <Button className="h-9 px-3 text-[12px]" onClick={onOpen}>
          Review <Icon icon="lucide:arrow-right" className="h-3.5 w-3.5" />
        </Button>
      </td>
    </tr>
  );
}
