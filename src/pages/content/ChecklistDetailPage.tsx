import { useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useStore } from "../../lib/react/store";
import { usePagination } from "../../lib/react/usePagination";
import { useSortableRows } from "../../lib/react/useSortableRows";
import { AuditLog } from "../../components/AuditLog";
import { ItemEditorModal } from "../../components/ItemEditorModal";
import { FieldTypeChip } from "../../components/checklist/FieldTypeChip";
import { BUILDER_ROUTE, FIELD_TYPES, ChecklistFieldTypeRegistry } from "../../lib/data";
import {
  Alert,
  BackLink,
  Button,
  Chip,
  Count,
  Icon,
  EmptyState,
  Modal,
  Pagination,
  SelectField,
  SortableTh,
  StatusPill,
  Tabs,
  TextInput,
  Tooltip,
} from "../../components/ui";

const opSymbol = (op: string) =>
  op === "is more than" ? ">" : op === "is less than" ? "<" : op === "is not" ? "≠" : "=";

const DRAG_SECTION = "application/x-eventsafe-section";
const DRAG_ITEM = "application/x-eventsafe-item";
const DRAG_FIELD = "application/x-eventsafe-field";

const HISTORY_TABS = [
  "All",
  "DRAFT",
  "EFFECTIVE",
  "PENDING_APPROVAL",
  "REJECTED",
  "SUPERSEDED",
];

export function ChecklistDetailPage({
  tab,
}: {
  tab: "builder" | "history" | "audit";
}) {
  const { name = "" } = useParams();
  const navigate = useNavigate();
  const { builder, checklistRows, checklistAuditLogs } = useStore();
  const decodedName = decodeURIComponent(name);
  const isMain = decodedName === BUILDER_ROUTE;
  const checklist = checklistRows().find((row) => row.name === decodedName);
  const versions = checklist?.versions ?? [];
  const activeVersion = versions.find((version) => version.ver === builder.version) ?? versions[0];
  const items = builder.sections.flatMap((section) => section.items);
  const base = `/checklists/${encodeURIComponent(decodedName)}`;

  const tabs = [
    { key: "builder", label: <span className="inline-flex items-center gap-1.5"><Icon icon="tabler:hammer" className="h-3.5 w-3.5" /> Builder</span> },
    { key: "history", label: <span className="inline-flex items-center gap-1.5"><Icon icon="tabler:history" className="h-3.5 w-3.5" /> Version history</span> },
    { key: "audit", label: <span className="inline-flex items-center gap-1.5"><Icon icon="tabler:file-description" className="h-3.5 w-3.5" /> Audit log</span> },
  ];

  return (
    <div>
      <BackLink to="/checklists" className="mb-3">
        Back to checklists
      </BackLink>
      <div className="flex flex-wrap items-start gap-3">
        <h1 className="text-[30px] font-semibold leading-tight">
          {isMain ? builder.name : decodedName}
        </h1>
      </div>
      <p className="mt-1 text-[12px] text-muted">
        Checklist {isMain ? builder.version : activeVersion?.ver ?? "—"} •{" "}
        {isMain ? builder.jur : checklist?.jur ?? "—"} • {isMain ? items.length : 0} items
      </p>

      <div className="mt-4">
        <Tabs
          items={tabs}
          active={tab}
          onChange={(key) =>
            navigate(
              key === "history"
                ? `${base}/history`
                : key === "audit"
                  ? `${base}/audit`
                  : base,
            )
          }
        />
      </div>

      <div className="mt-5">
        {tab === "audit" ? (
          <AuditLog entries={checklistAuditLogs[decodedName] ?? []} />
        ) : !isMain ? (
          <EmptyState
            title={tab === "history" ? "No editor for this checklist" : "This checklist is read-only in this prototype"}
            body={
              tab === "history"
                ? "Version history for this checklist is not wired in this build. Use the Street Marathon checklist to try the builder and version tabs."
                : "The editable builder in this prototype is demonstrated with Street Marathon – Harbour City. Open it to try editing, validation and submission."
            }
            action={
              <Button
                variant="primary"
                className="h-11"
                onClick={() => navigate(`/checklists/${encodeURIComponent(BUILDER_ROUTE)}`)}
              >
                <Icon icon="tabler:arrow-right" className="h-4 w-4" />
                Open Street Marathon – Harbour City
              </Button>
            }
          />
        ) : tab === "history" ? (
          <HistoryView checklistName={decodedName} />
        ) : (
          <BuilderView />
        )}
      </div>
    </div>
  );
}

function BuilderView() {
  const {
    builder,
    missingWeights,
    updateBuilder,
    updateItem,
    addField,
    moveItem,
    addSection,
    renameSection,
    moveSection,
    removeSection,
    removeItem,
    saveDraft,
    submitBuilder,
    allItems,
  } = useStore();
  const navigate = useNavigate();
  const [preview, setPreview] = useState(false);
  const [dragOver, setDragOver] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [sectionModal, setSectionModal] = useState(false);
  const [sectionName, setSectionName] = useState("");
  const [sectionOver, setSectionOver] = useState<string | null>(null);
  const [draggingSection, setDraggingSection] = useState<string | null>(null);
  const [deletingSection, setDeletingSection] = useState<string | null>(null);
  const suppressClick = useRef(false);
  const items = allItems();
  const editingItem = items.find((item) => item.id === editingId) ?? null;
  const missing = missingWeights();
  const locked = builder.status !== "DRAFT";

  const submit = () => {
    const result = submitBuilder();
    if (result.ok) {
      navigate(`/checklists/${encodeURIComponent(builder.name)}/history`);
    }
  };

  return (
    <div>
      <div className="grid grid-cols-1 gap-3 border border-ink p-4 lg:grid-cols-[minmax(0,1fr)_170px_220px] lg:items-end">
        <TextInput
          label="Checklist name"
          value={builder.name}
          onChange={(event) => updateBuilder({ name: event.target.value })}
          disabled={locked}
          className="h-10"
        />
        <SelectField
          label="Event type (for matching)"
          value={builder.eventType}
          onChange={(event) => updateBuilder({ eventType: event.target.value })}
          disabled={locked}
          className="h-10"
        >
          {["Street marathon", "Festival", "Night market", "Parade", "Fun run"].map((option) => (
            <option key={option}>{option}</option>
          ))}
        </SelectField>
        <SelectField
          label="Target jurisdiction"
          value={builder.jur}
          onChange={(event) => updateBuilder({ jur: event.target.value })}
          disabled={locked}
          className="h-10"
        >
          {["Harbour City Council (MY)", "Northgate Council (AU)", "Riverside Shire (UK)", "All councils"].map((option) => (
            <option key={option}>{option}</option>
          ))}
        </SelectField>
      </div>

      <div className="mt-4">
        {builder.status === "PENDING" ? (
          <Alert variant="info" title="Locked.">
            {builder.version} is with the Compliance Officer and can’t change while under review.
          </Alert>
        ) : missing.length ? (
          <Alert
            variant="error"
            title="Submission blocked:"
            action={
              <button
                type="button"
                className="font-medium underline"
                onClick={() => {
                  setEditingId(missing[0].id);
                }}
              >
                Go to first error
              </button>
            }
          >
            {missing.length} item{missing.length > 1 ? "s are" : " is"} missing a required field (weight).
          </Alert>
        ) : (
          <Alert variant="success">
            All required fields complete. Ready to submit for compliance approval.
          </Alert>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[200px_minmax(0,1fr)]">
        <aside className="border border-ink p-3">
          <div className="text-[12px] font-semibold uppercase tracking-wide">Field types</div>
          <p className="mt-1 text-[11px] text-muted">Drag onto the checklist (or click to add)</p>
          <div className="mt-3 flex flex-col gap-2">
            {ChecklistFieldTypeRegistry.all(FIELD_TYPES).map((field) => (
              <button
                key={field.type}
                type="button"
                disabled={locked}
                draggable={!locked}
                onDragStart={(event) => {
                  setIsDragging(true);
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData(DRAG_FIELD, field.type);
                  event.dataTransfer.setData(
                    "text/plain",
                    JSON.stringify({ kind: "NEW", type: field.type }),
                  );
                }}
                onDragEnd={() => setIsDragging(false)}
                onClick={() => addField(field.type)}
                className="flex h-10 cursor-grab items-center gap-3 border border-ink px-3 text-left text-[12px] hover:bg-wash focus:outline-none focus-visible:outline-none active:cursor-grabbing disabled:opacity-40"
              >
                <Icon icon={field.icon} className="h-4 w-4 text-muted" />
                {field.label}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[10px] text-muted">
            New types are saved as configuration. No database migration or developer release.
          </p>
        </aside>

        <section>
          <p className="mb-2 text-[11px] text-muted">
            {builder.sections.length} sections • {items.length} items • drag the handle to reorder
          </p>
          <div className="flex flex-col gap-4">
            {builder.sections.map((section, index) => (
              <div
                key={section.id}
                className={`border border-ink ${sectionOver === section.id ? "ring-2 ring-ink/20" : ""}`}
              >
                {sectionOver === section.id &&
                draggingSection &&
                draggingSection !== section.id ? (
                  <div className="h-0.5 bg-ink" aria-hidden="true" />
                ) : null}
                <div
                  draggable={!locked}
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData(DRAG_SECTION, section.id);
                    event.dataTransfer.setData(
                      "text/plain",
                      JSON.stringify({ kind: "section", id: section.id }),
                    );
                    setDraggingSection(section.id);
                    setSectionOver(section.id);
                  }}
                  onDragEnd={() => {
                    setDraggingSection(null);
                    setSectionOver(null);
                  }}
                  onDragOver={(event) => {
                    if (
                      locked ||
                      !event.dataTransfer.types.includes(DRAG_SECTION)
                    ) {
                      return;
                    }
                    event.preventDefault();
                    event.stopPropagation();
                    event.dataTransfer.dropEffect = "move";
                    setSectionOver(section.id);
                  }}
                  onDragLeave={() =>
                    setSectionOver((current) => (current === section.id ? null : current))
                  }
                  onDrop={(event) => {
                    if (!event.dataTransfer.types.includes(DRAG_SECTION)) return;
                    event.preventDefault();
                    event.stopPropagation();
                    setSectionOver(null);
                    try {
                      const payload = JSON.parse(
                        event.dataTransfer.getData("text/plain"),
                      ) as { kind: "NEW" | "item" | "section"; type?: string; id?: string };
                      if (payload.kind === "section" && payload.id) {
                        moveSection(payload.id, index);
                      }
                    } catch {
                      /* ignore malformed drag data */
                    }
                  }}
                  className="flex cursor-grab items-center gap-2 border-b border-ink bg-wash px-3 py-2 active:cursor-grabbing"
                >
                  <Icon icon="tabler:grip-vertical" className="h-4 w-4 text-muted" />
                  <input
                    value={section.name}
                    disabled={locked}
                    onChange={(event) => renameSection(section.id, event.target.value)}
                    aria-label="Section name"
                    className="min-w-0 flex-1 border-0 bg-transparent p-0 text-[15px] font-medium focus:outline-none"
                  />
                  <span className="shrink-0 text-[11px] text-muted">
                    {section.items.length}{" "}
                    {section.items.length === 1 ? "item" : "items"}
                  </span>
                  <Button
                    type="button"
                    variant="danger-ghost"
                    draggable={false}
                    disabled={locked}
                    onClick={() => setDeletingSection(section.id)}
                    aria-label={`Delete section ${section.name}`}
                    className="h-7 w-7 shrink-0 gap-0 px-0!"
                  >
                    <Icon icon="tabler:trash" className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-col">
                  {section.items.map((item, index) => {
                    const bad = item.req && item.weight === null;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onDragOver={(event) => {
                          if (
                            locked ||
                            !(
                              event.dataTransfer.types.includes(DRAG_ITEM) ||
                              event.dataTransfer.types.includes(DRAG_FIELD)
                            )
                          ) {
                            return;
                          }
                          event.preventDefault();
                          event.stopPropagation();
                          event.dataTransfer.dropEffect = "move";
                          setDragOver(item.id);
                        }}
                        onDragLeave={() =>
                          setDragOver((current) => (current === item.id ? null : current))
                        }
                        onDrop={(event) => {
                          if (
                            !(
                              event.dataTransfer.types.includes(DRAG_ITEM) ||
                              event.dataTransfer.types.includes(DRAG_FIELD)
                            )
                          ) {
                            return;
                          }
                          event.preventDefault();
                          event.stopPropagation();
                          setDragOver(null);
                          setIsDragging(false);
                          try {
                            const payload = JSON.parse(
                              event.dataTransfer.getData("text/plain"),
                            ) as { kind: "NEW" | "item"; type?: string; id?: string };
                            if (payload.kind === "item" && payload.id) {
                              moveItem(payload.id, section.id, index);
                            } else if (payload.kind === "NEW" && payload.type) {
                              addField(payload.type, section.id, index);
                            }
                          } catch {
                            /* ignore malformed drag data */
                          }
                        }}
                        onClick={() => {
                          if (suppressClick.current) {
                            suppressClick.current = false;
                            return;
                          }
                          setEditingId(item.id);
                        }}
                        className={`flex min-h-11 cursor-pointer items-center gap-3 border-b border-ink/10 px-3 py-2 text-left focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0 last:border-b-0 ${
                          dragOver === item.id ? "border-t-2 border-t-ink bg-wash" : ""
                        }`}
                      >
                        <span
                          draggable={!locked}
                          onDragStart={(event) => {
                            suppressClick.current = true;
                            setIsDragging(true);
                            event.dataTransfer.effectAllowed = "move";
                            event.dataTransfer.setData(DRAG_ITEM, item.id);
                            event.dataTransfer.setData(
                              "text/plain",
                              JSON.stringify({ kind: "item", id: item.id }),
                            );
                          }}
                          onDragEnd={() => {
                            setDragOver(null);
                            setIsDragging(false);
                            window.setTimeout(() => {
                              suppressClick.current = false;
                            }, 250);
                          }}
                          onClick={(event) => event.stopPropagation()}
                          className="shrink-0 cursor-grab active:cursor-grabbing"
                          aria-label="Drag item"
                          title="Drag to reorder"
                        >
                          <Icon
                            icon="tabler:grip-vertical"
                            className="h-4 w-4 text-muted"
                          />
                        </span>
                        <FieldTypeChip type={item.type} />
                        <span className="min-w-0 flex-1 text-sm">
                          {item.text || <span className="text-faint">Untitled item</span>}
                          {item.req && <span className="text-danger" aria-hidden="true"> *</span>}
                        </span>
                        {item.cond && (
                          <Chip dashed tone="muted" className="hidden md:inline-flex">
                            IF {item.cond.field.replace("Expected ", "").toLowerCase()} {opSymbol(item.cond.op)} {item.cond.val}
                          </Chip>
                        )}
                        {bad ? (
                          <span className="flex items-center gap-1 text-[11px] font-medium text-danger"><Icon icon="tabler:alert-triangle" className="h-3.5 w-3.5" /> Weight required</span>
                        ) : (
                          <Chip>W {item.weight ?? "–"}/10</Chip>
                        )}
                      </button>
                    );
                  })}
                  {isDragging && (
                  <div
                    onDragOver={(event) => {
                      if (
                        locked ||
                        !(
                          event.dataTransfer.types.includes(DRAG_ITEM) ||
                          event.dataTransfer.types.includes(DRAG_FIELD)
                        )
                      ) {
                        return;
                      }
                      event.preventDefault();
                      event.stopPropagation();
                      event.dataTransfer.dropEffect = "move";
                      setDragOver(`${section.id}-drop`);
                    }}
                    onDragLeave={() =>
                      setDragOver((current) =>
                        current === `${section.id}-drop` ? null : current,
                      )
                    }
                    onDrop={(event) => {
                      if (
                        !(
                          event.dataTransfer.types.includes(DRAG_ITEM) ||
                          event.dataTransfer.types.includes(DRAG_FIELD)
                        )
                      ) {
                        return;
                      }
                      event.preventDefault();
                      event.stopPropagation();
                      setDragOver(null);
                      setIsDragging(false);
                      try {
                        const payload = JSON.parse(
                          event.dataTransfer.getData("text/plain"),
                        ) as { kind: "NEW" | "item"; type?: string; id?: string };
                        if (payload.kind === "item" && payload.id) {
                          moveItem(payload.id, section.id, section.items.length);
                        } else if (payload.kind === "NEW" && payload.type) {
                          addField(payload.type, section.id, section.items.length);
                        }
                      } catch {
                        /* ignore malformed drag data */
                      }
                    }}
                    className={`px-3 py-3 text-center text-[11px] transition-colors ${
                      dragOver === `${section.id}-drop`
                        ? "border-2 border-dashed border-ink bg-wash text-ink"
                        : "text-muted"
                    }`}
                  >
                    Drop a field here
                  </div>
                  )}
                </div>
              </div>
            ))}
            <button
              type="button"
              disabled={locked}
              className="flex h-11 cursor-pointer items-center justify-center gap-2 border border-dashed border-ink text-sm hover:bg-wash disabled:opacity-40"
              onClick={() => {
                setSectionName("");
                setSectionModal(true);
              }}
            >
              <Icon icon="tabler:plus" className="h-4 w-4" /> Add section
            </button>
          </div>
        </section>

      {editingItem && (
        <ItemEditorModal
          key={editingItem.id}
          item={editingItem}
          locked={locked}
          onClose={() => {
            setEditingId(null);
          }}
          onSave={(next) => updateItem(next.id, next)}
          onRemove={() => {
            removeItem(editingItem.id);
            setEditingId(null);
          }}
        />
      )}
      </div>

      <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-ink pt-4">
        <Button className="h-11" onClick={() => setPreview(true)}>
          <Icon icon="tabler:eye" className="h-4 w-4" /> Preview as organizer
        </Button>
        <Button className="h-11" disabled={locked} onClick={saveDraft}>
          <Icon icon="tabler:device-floppy" className="h-4 w-4" /> Save draft
        </Button>
        {missing.length > 0 ? (
          <Tooltip
            content="Fix the items marked “Weight required” before submitting"
            className="cursor-not-allowed"
          >
            <Button
              variant="primary"
              className="pointer-events-none h-11"
              disabled
              onClick={submit}
            >
              <Icon icon="tabler:send" className="h-4 w-4" />
              Submit for compliance approval
            </Button>
          </Tooltip>
        ) : (
          <Button
            variant="primary"
            className="h-11"
            disabled={locked}
            onClick={submit}
          >
            <Icon icon="tabler:send" className="h-4 w-4" />
            {builder.status === "PENDING" ? "Submitted • pending approval" : "Submit for compliance approval"}
          </Button>
        )}
      </div>

      <Modal
        open={Boolean(deletingSection)}
        onClose={() => setDeletingSection(null)}
        title="Delete section?"
        footer={
          <div className="flex gap-2">
            <Button className="h-10" onClick={() => setDeletingSection(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              className="h-10"
              onClick={() => {
                if (deletingSection) removeSection(deletingSection);
                setDeletingSection(null);
              }}
            >
              <Icon icon="tabler:trash" className="h-4 w-4" /> Delete section
            </Button>
          </div>
        }
      >
        <p className="text-sm">
          {(() => {
            const section = builder.sections.find((item) => item.id === deletingSection);
            if (!section) return "This section will be deleted.";
            return `Delete “${section.name}” and its ${section.items.length} item${section.items.length === 1 ? "" : "s"}? This cannot be undone.`;
          })()}
        </p>
      </Modal>

      <Modal
        open={sectionModal}
        onClose={() => setSectionModal(false)}
        title="Add section"
        footer={
          <div className="flex gap-2">
            <Button className="h-10" onClick={() => setSectionModal(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              className="h-10"
              disabled={!sectionName.trim()}
              onClick={() => {
                addSection(sectionName);
                setSectionModal(false);
              }}
            >
              <Icon icon="tabler:plus" className="h-4 w-4" /> Add section
            </Button>
          </div>
        }
      >
        <TextInput
          label="Section name"
          value={sectionName}
          onChange={(event) => setSectionName(event.target.value)}
          placeholder="e.g. Medical & first aid"
          autoFocus
        />
      </Modal>

      {preview && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-6" role="dialog" aria-modal="true">
          <div className="max-h-[80vh] w-full max-w-2xl overflow-y-auto border border-ink bg-white p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Preview as organizer</h3>
              <button type="button" onClick={() => setPreview(false)} aria-label="Close"><Icon icon="tabler:x" className="h-5 w-5" /></button>
            </div>
            <Alert variant="info" className="mt-3">
              Read-only. This is what the organizer sees once the version is approved.
            </Alert>
            <div className="mt-4 flex flex-col gap-3">
              {builder.sections.map((section) => (
                <div key={section.id} className="border border-ink">
                  <div className="border-b border-ink bg-wash px-3 py-2 text-sm font-semibold">{section.name}</div>
                  {section.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 border-b border-ink/10 px-3 py-2 text-sm last:border-b-0">
                      <span className="flex-1">{item.text || "Untitled item"}{item.req && <span className="text-danger"> *</span>}</span>
                      <span className="text-[10px] text-muted">W {item.weight ?? "–"}/10</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const VERSION_STATUS_LABEL: Record<string, string> = {
  DRAFT: "Drafts",
  EFFECTIVE: "Effective",
  PENDING_APPROVAL: "Pending approval",
  REJECTED: "Rejected",
  SUPERSEDED: "Superseded",
};

function HistoryView({ checklistName }: { checklistName: string }) {
  const { versionsFor, builder } = useStore();
  const [tab, setTab] = useState("All");
  const [query, setQuery] = useState("");

  const versions = versionsFor(checklistName);
  const counts = useMemo(() => {
    const result: Record<string, number> = { All: versions.length };
    for (const version of versions) {
      result[version.status] = (result[version.status] ?? 0) + 1;
    }
    return result;
  }, [versions]);

  const statusMap: Record<string, string | null> = {
    All: null,
    DRAFT: "DRAFT",
    EFFECTIVE: "EFFECTIVE",
    PENDING_APPROVAL: "PENDING_APPROVAL",
    REJECTED: "REJECTED",
    SUPERSEDED: "SUPERSEDED",
  };

  const rows = versions.filter((version) => {
    const status = statusMap[tab];
    if (status && version.status !== status) return false;
    if (query && !`${version.ver} ${version.decision}`.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  const sorted = useSortableRows(
    rows,
    {
      ver: (version) => version.ver,
      status: (version) => version.status,
      decision: (version) => version.decision,
    },
    { key: "", direction: "asc" },
  );
  const paged = usePagination(
    sorted.rows,
    10,
    `${tab}|${query}|${sorted.sort.key}|${sorted.sort.direction}`,
  );

  return (
    <div>
      <Tabs
        items={HISTORY_TABS.map((key) => ({
          key,
          label: (
            <>
              {key === "All" ? "All" : VERSION_STATUS_LABEL[key] ?? key}{" "}
              <Count value={counts[key] ?? 0} />
            </>
          ),
        }))}
        active={tab}
        onChange={setTab}
      />

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <TextInput
          label="Search versions"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Version or decision…"
          fieldClassName="min-w-[260px] flex-1"
          className="h-10"
        />
        <div className="flex h-10 items-center gap-2 border border-ink px-3 text-[12px]">
          <Icon icon="tabler:list-check" className="h-4 w-4" /> {builder.name}
        </div>
      </div>

      <div className="mt-4 border border-ink">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-ink bg-wash text-left">
              <SortableTh label="Version" sortKey="ver" sort={sorted.sort} onSort={sorted.toggle} />
              <SortableTh label="Status" sortKey="status" sort={sorted.sort} onSort={sorted.toggle} />
              <SortableTh label="Compliance decision" sortKey="decision" sort={sorted.sort} onSort={sorted.toggle} />
              <th className="px-3 py-2.5 text-[12px] font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paged.pageItems.length === 0 ? (
              <tr><td colSpan={4} className="px-3 py-8 text-center text-muted">No versions match.</td></tr>
            ) : (
              paged.pageItems.map((version) => (
                <tr key={version.id} className="border-b border-ink/10 last:border-b-0">
                  <td className="px-3 py-3 font-medium">{version.ver}</td>
                  <td className="px-3 py-3"><StatusPill status={version.status} /></td>
                  <td className="px-3 py-3 text-[12px] text-muted">{version.decision}</td>
                  <td className="px-3 py-3">
                    <div className="flex gap-1.5">
                      <Button className="h-8 px-3 text-[12px]">
                        <Icon icon="tabler:git-compare" className="h-3.5 w-3.5" /> Compare
                      </Button>
                      <Link to={`/checklists/${encodeURIComponent(checklistName)}`} className="inline-flex h-8 items-center gap-1.5 border border-ink px-3 text-[12px] no-underline hover:bg-wash">
                        <Icon icon="tabler:eye" className="h-3.5 w-3.5" /> View
                      </Link>
                    </div>
                  </td>
                </tr>
              ))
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
        label="versions"
      />

      <p className="mt-4 border border-dashed border-ink/50 px-4 py-3 text-[12px] text-muted">
        Publishing an approved version binds it to its jurisdiction and moves the previous
        effective version to <b className="text-ink">Superseded</b>. Superseded versions stay
        viewable for audits.
      </p>
    </div>
  );
}
