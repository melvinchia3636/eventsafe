import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../../lib/store";
import { usePagination } from "../../lib/usePagination";
import { useSortableRows } from "../../lib/useSortableRows";
import { Alert, Button, Count, Icon, Pagination, SelectField, SortableTh, StatusPill, Tabs, TextInput } from "../../components/ui";

const TAB_STATUS: Record<string, string | null> = {
  All: null,
  Effective: "Effective",
  "Pending approval": "Pending approval",
  Rejected: "Rejected",
};

export function ChecklistsPage() {
  const { checklists, versions, builder, notify } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState("All");
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [jur, setJur] = useState("all");
  const [tipOpen, setTipOpen] = useState(true);

  const lists = useMemo(() => checklists(), [checklists]);

  const counts = useMemo(() => {
    const result: Record<string, number> = {
      All: lists.length,
      Effective: 0,
      "Pending approval": 0,
      Rejected: 0,
    };
    for (const list of lists) {
      if (list.status in result) result[list.status] += 1;
    }
    return result;
  }, [lists]);

  const rows = lists.filter((list) => {
    const status = TAB_STATUS[tab];
    if (status && list.status !== status) return false;
    if (type !== "all" && list.type !== type) return false;
    if (jur !== "all" && list.jur !== jur) return false;
    if (query && !`${list.name} ${list.type}`.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  const sorted = useSortableRows(
    rows,
    {
      name: (list) => list.name,
      type: (list) => list.type,
      jur: (list) => list.jur,
      ver: (list) => list.ver,
      status: (list) => list.status,
      decision: (list) =>
        versions.find(
          (version) => version.name === list.name && version.ver === list.ver,
        )?.decision ?? "",
    },
    { key: "", direction: "asc" },
  );
  const paged = usePagination(
    sorted.rows,
    10,
    `${tab}|${query}|${type}|${jur}|${sorted.sort.key}|${sorted.sort.direction}`,
  );

  const tabs = Object.keys(TAB_STATUS).map((key) => ({
    key,
    label: (
      <>
        {key} <Count value={counts[key] ?? 0} />
      </>
    ),
  }));

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[34px] font-semibold leading-tight">Checklists</h1>
          <p className="mt-1 text-sm text-muted">
            All checklists across event types and jurisdictions. Open one to edit it in the
            builder or review its version history.
          </p>
        </div>
        <Button
          variant="primary"
          className="h-11"
          onClick={() => {
            notify("New checklist isn’t implemented in this prototype — opening the demo checklist instead.", "warning");
            navigate(`/checklists/${encodeURIComponent(builder.name)}`);
          }}
        >
          <Icon icon="tabler:plus" className="h-4 w-4" /> New checklist
        </Button>
      </div>

      {tipOpen && (
        <Alert
          variant="info"
          className="mt-4"
          onDismiss={() => setTipOpen(false)}
        >
          Publishing an approved version binds it to its jurisdiction and moves the
          previous effective version to <b>Superseded</b>. Superseded versions stay
          viewable for audits.
        </Alert>
      )}

      <Tabs items={tabs} active={tab} onChange={setTab} className="mt-4" />

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <TextInput
          label="Search checklists"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Name or event type…"
          fieldClassName="min-w-[260px] flex-1"
          className="h-10"
        />
        <SelectField
          label="Event type"
          value={type}
          onChange={(event) => setType(event.target.value)}
          fieldClassName="w-[170px]"
          className="h-10"
        >
          <option value="all">All types</option>
          {[...new Set(lists.map((list) => list.type))].map((value) => (
            <option key={value} value={value}>{value}</option>
          ))}
        </SelectField>
        <SelectField
          label="Jurisdiction"
          value={jur}
          onChange={(event) => setJur(event.target.value)}
          fieldClassName="w-[210px]"
          className="h-10"
        >
          <option value="all">All councils · MY · AU · UK</option>
          {[...new Set(lists.map((list) => list.jur))].map((value) => (
            <option key={value} value={value}>{value}</option>
          ))}
        </SelectField>
      </div>

      <div className="mt-5 border border-ink">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-ink bg-wash text-left">
              <SortableTh label="Checklist" sortKey="name" sort={sorted.sort} onSort={sorted.toggle} />
              <SortableTh label="Event type" sortKey="type" sort={sorted.sort} onSort={sorted.toggle} />
              <SortableTh label="Jurisdiction" sortKey="jur" sort={sorted.sort} onSort={sorted.toggle} />
              <SortableTh label="Version" sortKey="ver" sort={sorted.sort} onSort={sorted.toggle} />
              <SortableTh label="Status" sortKey="status" sort={sorted.sort} onSort={sorted.toggle} />
              <SortableTh label="Compliance decision" sortKey="decision" sort={sorted.sort} onSort={sorted.toggle} />
              <th className="px-3 py-2.5 text-[12px] font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paged.pageItems.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-10 text-center text-muted">
                  No checklists match the filters.
                </td>
              </tr>
            ) : (
              paged.pageItems.map((list) => {
                const href = `/checklists/${encodeURIComponent(list.name)}`;
                return (
                  <tr key={list.name} className="border-b border-ink/10 last:border-b-0">
                    <td className="w-[240px] px-3 py-3">
                      <Link to={href} className="font-medium underline decoration-ink/30 underline-offset-2">
                        {list.name}
                      </Link>
                    </td>
                    <td className="px-3 py-3">{list.type}</td>
                    <td className="px-3 py-3">{list.jur}</td>
                    <td className="px-3 py-3">{list.ver}</td>
                    <td className="px-3 py-3"><StatusPill status={list.status} /></td>
                    <td className="max-w-[220px] px-3 py-3 text-[12px] text-muted">
                      {versions.find((version) => version.name === list.name && version.ver === list.ver)?.decision ?? "—"}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex gap-1.5">
                        <Button className="h-8 px-3 text-[12px]" onClick={() => navigate(href)}><Icon icon="tabler:eye" className="h-3.5 w-3.5" /> View</Button>
                        <Button
                          className="h-8 px-3 text-[12px]"
                          onClick={() => navigate(`${href}/history`)}
                        >
                          <Icon icon="tabler:history" className="h-3.5 w-3.5" /> History
                        </Button>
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
        label="checklists"
      />

    </div>
  );
}
