import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../../lib/react/store";
import { usePagination } from "../../lib/react/usePagination";
import { useSortableRows } from "../../lib/react/useSortableRows";
import { Chip, Count, EmptyState, EventIdBadge, Icon, Pagination, SelectField, SortableTh, StatCard, TextInput } from "../../components/ui";
import type { EventApplication, AppStage } from "../../lib/data";

const LANES: { key: string; stages: AppStage[]; title: string; blurb: string }[] = [
  {
    key: "NEW",
    stages: ["NEW", "ASSIGNING"],
    title: "New application",
    blurb: "Submitted, awaiting checklist assignment",
  },
  {
    key: "AWAITING",
    stages: ["AWAITING"],
    title: "Awaiting compliance approval",
    blurb: "Version and custom risk items submitted",
  },
  {
    key: "PUBLISHED",
    stages: ["PUBLISHED"],
    title: "Published to organizer",
    blurb: "Effective checklist visible to organizer",
  },
];

export function QueuePage() {
  const { apps } = useStore();
  const [status, setStatus] = useState("open");
  const [jur, setJur] = useState("all");
  const [type, setType] = useState("all");
  const [company, setCompany] = useState("all");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"board" | "list">("board");

  const open = apps.filter((app) => app.stage !== "PUBLISHED");
  const over = open.filter((app) => app.waitingHours > 24).length;
  const awaiting = apps.filter((app) => app.stage === "AWAITING").length;

  const visible = useMemo(
    () =>
      apps.filter(
        (app) =>
          (status === "all" ||
            (status === "open"
              ? app.stage !== "PUBLISHED"
              : LANES.find((lane) => lane.key === status)?.stages.includes(app.stage))) &&
          (jur === "all" || app.jur === jur) &&
          (type === "all" || app.type === type) &&
          (company === "all" || app.company.name === company) &&
          (!query ||
            `${app.name} ${app.id} ${app.company.name} ${app.jur}`
              .toLowerCase()
              .includes(query.toLowerCase())),
      ),
    [apps, status, jur, type, company, query],
  );

  const sorted = useSortableRows(
    visible,
    {
      name: (app) => app.name,
      type: (app) => app.type,
      company: (app) => app.company.name,
      jur: (app) => app.jur,
      stage: (app) => app.stage,
      waitingHours: (app) => app.waitingHours,
    },
    { key: "", direction: "asc" },
  );
  const paged = usePagination(
    sorted.rows,
    10,
    `${status}|${jur}|${type}|${company}|${query}|${sorted.sort.key}|${sorted.sort.direction}`,
  );


  const lanes =
    status === "all"
      ? LANES
      : status === "open"
        ? LANES.filter((lane) => lane.key !== "PUBLISHED")
        : LANES.filter((lane) => lane.key === status);

  return (
    <div>
      <div>
        <h1 className="text-[34px] font-semibold leading-tight">Event Application Queue</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted">
          Applications submitted by event organizers. Assign a checklist and custom risk
          items to each one. Target: under 24 hours end to end.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Pending applications" value={open.length + 3} icon={<Icon icon="tabler:inbox" className="h-4 w-4" />} mono={false} />
        <StatCard label="Average processing time (7 days)" value="16.5h" icon={<Icon icon="tabler:stopwatch" className="h-4 w-4" />} mono={false} />
        <StatCard
          label="Waiting over 24h"
          value={over}
          icon={<Icon icon="tabler:alert-triangle" className="h-4 w-4" />}
          tone={over > 0 ? "danger" : "default"}
          mono={false}
        />
        <StatCard label="Awaiting compliance approval" value={awaiting} icon={<Icon icon="tabler:shield-check" className="h-4 w-4" />} mono={false} />
      </div>

      <div className="mt-6 flex flex-wrap items-end gap-3">
        <TextInput
          label="Search applications"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Name, ID, company or council…"
          fieldClassName="min-w-[180px] flex-1"
          className="h-10"
        />
        <SelectField
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          fieldClassName="w-[160px] shrink-0"
          className="h-10"
        >
          <option value="open">All open statuses</option>
          <option value="all">All statuses</option>
          {LANES.map((lane) => (
            <option key={lane.key} value={lane.key}>{lane.title}</option>
          ))}
        </SelectField>
        <SelectField
          label="Jurisdiction"
          value={jur}
          onChange={(e) => setJur(e.target.value)}
          fieldClassName="w-[210px] shrink-0"
          className="h-10"
        >
          <option value="all">All councils • all countries</option>
          {[...new Set(apps.map((app) => app.jur))].map((value) => (
            <option key={value} value={value}>{value}</option>
          ))}
        </SelectField>
        <SelectField
          label="Event type"
          value={type}
          onChange={(e) => setType(e.target.value)}
          fieldClassName="w-[150px] shrink-0"
          className="h-10"
        >
          <option value="all">All types</option>
          {[...new Set(apps.map((app) => app.type))].map((value) => (
            <option key={value} value={value}>{value}</option>
          ))}
        </SelectField>
        <SelectField
          label="Company"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          fieldClassName="w-[170px] shrink-0"
          className="h-10"
        >
          <option value="all">All companies</option>
          {[...new Set(apps.map((app) => app.company.name))].map((value) => (
            <option key={value} value={value}>{value}</option>
          ))}
        </SelectField>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
        <div className="inline-flex border border-ink">
          {[
            { key: "board" as const, label: "Board", icon: "tabler:layout-grid" },
            { key: "list" as const, label: "List", icon: "tabler:list" },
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
        lanes.length === 0 ? (
          <EmptyState icon={<Icon icon="tabler:inbox" className="h-8 w-8" />} title="No applications" body="Change the filters to see applications." />
        ) : (
          <div
            className={`mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 ${
              lanes.length === 1
                ? "xl:grid-cols-1"
                : lanes.length === 2
                  ? "xl:grid-cols-2"
                  : "xl:grid-cols-3"
            }`}
          >
            {lanes.map((stage) => {
              const cards = visible.filter((app) => stage.stages.includes(app.stage));
              return (
                <section key={stage.key} className="border border-ink bg-panel/40">
                  <div className="flex items-center gap-2 px-3 pt-3">
                    <h2 className="text-[17px] font-semibold">{stage.title}</h2>
                    <Count value={cards.length} />
                  </div>
                  <p className="px-3 pb-2 pt-1 text-[11px] text-muted">{stage.blurb}</p>
                  <div className="flex flex-col gap-3 p-3 pt-0">
                    {cards.length === 0 ? (
                      <p className="border border-dashed border-ink/30 px-3 py-6 text-center text-xs text-muted">
                        No applications match the filters.
                      </p>
                    ) : (
                      cards.map((app) => <AppCard key={app.id} app={app} />)
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        )
      ) : (
        <>
          <div className="mt-4 border border-ink">
            <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-ink bg-wash text-left">
                <SortableTh label="Application" sortKey="name" sort={sorted.sort} onSort={sorted.toggle} />
                <SortableTh label="Event type" sortKey="type" sort={sorted.sort} onSort={sorted.toggle} />
                <SortableTh label="Company" sortKey="company" sort={sorted.sort} onSort={sorted.toggle} />
                <SortableTh label="Jurisdiction" sortKey="jur" sort={sorted.sort} onSort={sorted.toggle} />
                <th className="px-3 py-2.5 text-[12px] font-semibold">Submitted</th>
                <SortableTh label="Stage" sortKey="stage" sort={sorted.sort} onSort={sorted.toggle} />
                <SortableTh label="Waiting" sortKey="waitingHours" sort={sorted.sort} onSort={sorted.toggle} />
              </tr>
            </thead>
            <tbody>
              {paged.pageItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-3 py-10 text-center text-muted">
                    No applications match the filters.
                  </td>
                </tr>
              ) : (
                paged.pageItems.map((app) => {
                  const over = app.waitingHours > 24 && app.stage !== "PUBLISHED";
                  const laneTitle =
                    LANES.find((lane) => lane.stages.includes(app.stage))?.title ?? "—";
                  const waitLabel = app.stage === "PUBLISHED"
                    ? `Done in ${app.completionHours ?? 0}h • ${app.checklistVersion ?? "—"}`
                    : over
                      ? `Waiting ${app.waitingHours}h • over target`
                      : `Waiting ${app.waitingHours}h of 24h`;
                  return (
                    <tr key={app.id} className="border-b border-ink/10 last:border-b-0">
                      <td className="px-3 py-3">
                        <Link to={`/app/${app.id}`} className="font-medium underline decoration-ink/30 underline-offset-2">
                          {app.name}
                        </Link>
                        <div className="text-[11px] text-muted">{app.id}</div>
                      </td>
                      <td className="px-3 py-3"><Chip className="uppercase tracking-wide">{app.type}</Chip></td>
                      <td className="px-3 py-3">{app.company.name}</td>
                      <td className="px-3 py-3">{app.jur}</td>
                      <td className="px-3 py-3">{app.submittedAt}</td>
                      <td className="px-3 py-3">{laneTitle}</td>
                      <td className={`px-3 py-3 ${over ? "font-medium text-danger" : ""}`}>{waitLabel}</td>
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
            label="applications"
          />
        </>
      )}
    </div>
  );
}

function AppCard({ app }: { app: EventApplication }) {
  const over = app.waitingHours > 24 && app.stage !== "PUBLISHED";
  const pct = app.stage === "PUBLISHED" || over ? 100 : Math.round((app.waitingHours / 24) * 100);
  const waitLabel = app.stage === "PUBLISHED" ? `Done in ${app.completionHours ?? 0}h • ${app.checklistVersion ?? "—"}` : over ? `Waiting ${app.waitingHours}h • over target` : `Waiting ${app.waitingHours}h of 24h`;
  return (
    <Link
      to={`/app/${app.id}`}
      className={`block border bg-white p-3 text-inherit no-underline hover:border-2 ${
        over
          ? "border-2 border-danger hover:border-danger"
          : "border-ink hover:border-ink"
      }`}
    >
      <div className="flex items-center gap-2">
        <Chip className="uppercase tracking-wide">{app.type}</Chip>
        <EventIdBadge id={app.id} className="text-[10px]" />
      </div>
      <div className="mt-2 text-[15px] font-medium underline decoration-ink/30 underline-offset-2">
        {app.name}
      </div>
      <dl className="mt-2 grid grid-cols-[78px_1fr] gap-y-1 text-[11px]">
        <dt className="text-muted">Company</dt><dd>{app.company.name}</dd>
        <dt className="text-muted">Jurisdiction</dt><dd>{app.jur}</dd>
        <dt className="text-muted">Submitted</dt><dd>{app.submittedAt}</dd>
        <dt className="text-muted">Documents</dt><dd>{app.docs} files</dd>
      </dl>
      <div
        className={`mt-3 flex items-center gap-1.5 text-[11px] font-medium ${
          over ? "text-danger" : ""
        }`}
      >
        <Icon icon="tabler:clock" className="h-3.5 w-3.5" /> {waitLabel}
      </div>
      <div className={`mt-1.5 h-1.5 w-full border ${over ? "border-danger/40" : "border-ink/30"}`}>
        <div
          className={`h-full ${
            over ? "bg-danger" : pct >= 100 ? "bg-ink" : "bg-ink/40"
          }`}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
    </Link>
  );
}
