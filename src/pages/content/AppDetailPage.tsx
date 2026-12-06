import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { SubmittedChecklistView } from "../../components/checklist/SubmittedChecklistView";
import { useStore } from "../../lib/react/store";
import { DocumentPresenter } from "../../lib/react/documentPresenter";
import { ItemEditorModal } from "../../components/ItemEditorModal";
import { Alert, BackLink, Button, Chip, Count, EventIdBadge, Icon, Modal, TextInput } from "../../components/ui";
import { DraftItem } from "../../lib/data";

export function AppDetailPage() {
  const { id } = useParams();
  const { apps, orgEvents, selectChecklist, assignChecklist, addCustomRiskItem, checklistRows, submittedChecklists, notify } =
    useStore();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState("");
  const [riskOpen, setRiskOpen] = useState(false);
  const navigate = useNavigate();
  const app = apps.find((row) => row.id === id) ?? apps[0];
  const detail = app;
  const submitted = submittedChecklists[app.id];
  const documents = orgEvents.find((event) => event.id === app.id)?.documents ?? [];
  const eventPlans = documents.filter((doc) => doc.documentType === "Event plan");
  const supportingDocs = documents.filter(
    (doc) => doc.documentType !== "Event plan",
  );

  const options = useMemo(
    () => checklistRows().filter((list) => list.status === "EFFECTIVE"),
    [checklistRows],
  );
  const suggestions = useMemo(
    () =>
      options
        .filter(
          (list) => list.type === app.type || list.jur === app.jur,
        )
        .map((list) => ({
          id: list.name,
          name: list.name,
          meta: `${list.ver} • EFFECTIVE • ${list.jur}`,
          why:
            list.type === app.type && list.jur === app.jur
              ? "Same event type and jurisdiction"
              : list.type === app.type
                ? "Same event type"
                : "Same jurisdiction",
        })),
    [options, app.type, app.jur],
  );
  const selectedName = app.selectedChecklistName;
  const selectedSuggestion = suggestions.find(
    (suggestion) => suggestion.name === selectedName,
  );
  const selectedOption = options.find((list) => list.name === selectedName) ?? null;
  const manualChecklist = selectedSuggestion ? null : selectedOption;
  const selectedMeta = selectedOption
    ? `${selectedOption.ver} • ${selectedOption.jur}`
    : (selectedSuggestion?.meta.replace(/ • EFFECTIVE/i, "") ?? "—");
  const readOnly = app.stage === "AWAITING" || app.stage === "PUBLISHED";
  const isPublished = app.stage === "PUBLISHED";
  const scopedCrcId = (crcId: string) => `${app.id}-${crcId}`;
  const filteredOptions = useMemo(
    () =>
      options.filter((list) =>
        `${list.name} ${list.type} ${list.jur}`
          .toLowerCase()
          .includes(pickerQuery.toLowerCase()),
      ),
    [options, pickerQuery],
  );

  const stageLabel =
    app.stage === "NEW" || app.stage === "ASSIGNING"
      ? "NEW"
      : app.stage === "AWAITING"
          ? "WITH COMPLIANCE"
          : "PUBLISHED";

  return (
    <div>
      <BackLink to="/" className="mb-3">
        Back to applications
      </BackLink>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <EventIdBadge id={app.id} />
          <h1 className="mt-2 text-[30px] font-semibold leading-tight">{app.name}</h1>
        </div>
        <Chip className="px-3 py-1.5">
          <Icon icon="tabler:clock" className="h-3.5 w-3.5" />
          {stageLabel} • {app.stage === "PUBLISHED" ? `Done in ${app.completionHours ?? 0}h • ${app.checklistVersion ?? "—"}` : `waiting ${app.waitingHours}h of 24h`}
        </Chip>
      </div>

      {readOnly && (
        <Alert variant="info" className="mt-4">
          {isPublished ? (
            <>
              <b>Read-only.</b> This application has been published to the organizer and
              can’t be edited.
            </>
          ) : (
            <>
              <b>Read-only.</b> This application is with the Compliance Officer and can’t be
              edited until a decision is made.
            </>
          )}
        </Alert>
      )}

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_460px]">
        <div className="flex flex-col gap-5">
          <section className="border border-ink p-5">
            <h2 className="text-[18px] font-semibold">Application details</h2>
            <dl className="mt-3 grid grid-cols-[150px_1fr] gap-y-2 text-sm">
              <dt className="text-muted">Company</dt>
              <dd>{app.company.name}</dd>
              <dt className="text-muted">Submitted by</dt>
              <dd>{detail.by}</dd>
              <dt className="text-muted">Submitted at</dt>
              <dd>{detail.when}</dd>
            </dl>
          </section>

          <section className="border border-ink p-5">
            <h2 className="text-[18px] font-semibold">Event details (from organizer)</h2>
            <dl className="mt-3 grid grid-cols-[150px_1fr] gap-y-2 text-sm">
              {detail.details.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-muted">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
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
                <div key={doc.fileName} className="flex items-center gap-3 border-b border-ink/10 px-4 py-3 last:border-b-0">
                  <Icon icon="tabler:file-text" className="h-4 w-4 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{doc.fileName}</div>
                    <div className="text-[11px] text-muted">{DocumentPresenter.meta(doc)}</div>
                  </div>
                  <Button className="h-8 px-3 text-[12px]" onClick={() => notify(`${doc.fileName} opened (preview placeholder)`, "info")}>
                    <Icon icon="tabler:eye" className="h-3.5 w-3.5" /> View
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
              <p className="px-4 py-3 text-sm text-muted">No supporting documents uploaded.</p>
            ) : (
              supportingDocs.map((doc) => (
                <div key={doc.fileName} className="flex items-center gap-3 border-b border-ink/10 px-4 py-3 last:border-b-0">
                  <Icon icon="tabler:file-text" className="h-4 w-4 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{doc.fileName}</div>
                    <div className="text-[11px] text-muted">{DocumentPresenter.meta(doc)}</div>
                  </div>
                  <Button className="h-8 px-3 text-[12px]" onClick={() => notify(`${doc.fileName} opened (preview placeholder)`, "info")}>
                    <Icon icon="tabler:eye" className="h-3.5 w-3.5" /> View
                  </Button>
                </div>
              ))
            )}
          </section>
        </div>

        <div className="flex flex-col gap-5">
          {!(readOnly && submitted) && (
          <section className="border-2 border-ink p-4">
            {readOnly ? (
              <>
                <h2 className="text-[18px] font-semibold">Assigned checklist</h2>
                <p className="mt-1 text-[11px] text-muted">
                  {isPublished
                    ? "Published to the organizer with this application."
                    : "Submitted to the Compliance Officer with this application."}
                </p>
                <div className="mt-3 flex items-start gap-2 border-2 border-ink p-3">
                  <Icon icon="tabler:list-check" className="mt-0.5 h-4 w-4 shrink-0" />
                  <span className="flex-1">
                    <span className="block text-sm font-medium">{selectedName}</span>
                    <span className="block text-[11px] text-muted">{selectedMeta}</span>
                  </span>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-[18px] font-semibold">Suggested checklists for “{app.type}”</h2>
                <p className="mt-1 text-[11px] text-muted">
                  Published versions matching this event type. Effective version for {app.jur} listed first.
                </p>
                <div className="mt-3 flex flex-col gap-2">
                  {suggestions.map((suggestion) => {
                    const active = selectedName === suggestion.name;
                    return (
                      <button
                        key={suggestion.id}
                        type="button"
                        onClick={() => selectChecklist(app.id, suggestion.name)}
                        className={`flex items-start gap-2 border p-3 text-left ${active ? "border-2 border-ink" : "border-ink"}`}
                      >
                        <span className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border border-ink ${active ? "bg-ink text-white" : ""}`}>
                          {active && <Icon icon="tabler:check" className="h-3 w-3" />}
                        </span>
                        <span className="flex-1">
                          <span className="block text-sm font-medium">{suggestion.name}</span>
                          <span className="block text-[11px]">{suggestion.meta}</span>
                          <span className="block text-[11px] text-muted">{suggestion.why}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                {manualChecklist && (
                  <div className="mt-2 flex items-start gap-2 border-2 border-ink p-3">
                    <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border border-ink bg-ink text-white">
                      <Icon icon="tabler:check" className="h-3 w-3" />
                    </span>
                    <span className="flex-1">
                      <span className="block text-sm font-medium">{manualChecklist.name}</span>
                      <span className="block text-[11px]">
                        {manualChecklist.ver} • {manualChecklist.jur}
                      </span>
                      <span className="block text-[11px] text-muted">Manually selected</span>
                    </span>
                  </div>
                )}

                <Button className="mt-2 h-10 w-full" onClick={() => setPickerOpen(true)}>
                  <Icon icon="tabler:search" className="h-4 w-4" /> Select a checklist manually
                </Button>
              </>
            )}
          </section>
          )}

          <section className="border-2 border-ink p-4">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold">
              <Icon icon="tabler:shield-exclamation" className="h-4 w-4" /> Custom risk items for this event <Count value={detail.crc.length} className="text-[13px]" />
            </h2>
            <p className="mt-1 text-[11px] text-muted">
              Specific to this site. They go to the Compliance Officer for approval with the
              checklist before the organizer sees them.
            </p>
            <div className="mt-3 flex flex-col gap-2">
              {detail.crc.map((item) => (
                <div key={item.id} className="flex items-start gap-3 border border-ink px-3 py-2 text-sm">
                  <div className="flex-1">
                    <div className="text-[11px] text-muted">{scopedCrcId(item.id)}</div>
                    <div>{item.text}</div>
                    <div className="text-[11px] text-muted">
                      Weight {item.weight} / 10 • reason: {item.reason}
                    </div>
                  </div>
                  {!readOnly && (
                    <Button className="h-8 px-3 text-[12px]" onClick={() => notify(`${scopedCrcId(item.id)} editor opened`, "info")}>
                      <Icon icon="tabler:pencil" className="h-3.5 w-3.5" /> Edit
                    </Button>
                  )}
                </div>
              ))}
            </div>

            {!readOnly && (
              <Button
                className="mt-3 h-10 w-full"
                onClick={() => setRiskOpen(true)}
              >
                <Icon icon="tabler:plus" className="h-4 w-4" /> Add custom
                checklist item
              </Button>
            )}
          </section>

        </div>
      </div>

      {submitted && (
        <div className="mt-5">
          <SubmittedChecklistView checklist={submitted} />
        </div>
      )}

      {!readOnly && (
        <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-ink pt-4">
          <Button className="h-11" onClick={() => notify("Draft saved • assignment not sent yet", "success")}>
            <Icon icon="tabler:device-floppy" className="h-4 w-4" /> Save draft
          </Button>
          <Button
            variant="primary"
            className="h-11"
            onClick={() => {
              assignChecklist(app.id);
              navigate("/");
            }}
          >
            <Icon icon="tabler:send" className="h-4 w-4" /> Submit for compliance approval
          </Button>
        </div>
      )}

      <Modal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Select a checklist"
        subtitle={`Effective checklists available for ${app.name} (${app.type})`}
        footer={
          <Button className="h-10" onClick={() => setPickerOpen(false)}>
            Cancel
          </Button>
        }
      >
        <TextInput
          value={pickerQuery}
          onChange={(event) => setPickerQuery(event.target.value)}
          placeholder="Search by name, event type or jurisdiction…"
          className="h-10"
          autoFocus
        />
        <div className="mt-3 flex max-h-[45vh] flex-col gap-2 overflow-y-auto pr-1">
          {filteredOptions.length === 0 ? (
            <p className="border border-dashed border-ink/30 px-3 py-6 text-center text-xs text-muted">
              No checklists match your search.
            </p>
          ) : (
            filteredOptions.map((list) => {
              const active = selectedName === list.name;
              return (
                <button
                  key={list.name}
                  type="button"
                  onClick={() => {
                    selectChecklist(app.id, list.name);
                    setPickerOpen(false);
                    notify(`Checklist “${list.name}” selected`, "success");
                  }}
                  className={`flex w-full items-start gap-2 border p-3 text-left hover:bg-wash ${
                    active ? "border-2 border-ink" : "border-ink"
                  }`}
                >
                  <span
                    className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border border-ink ${
                      active ? "bg-ink text-white" : ""
                    }`}
                  >
                    {active && <Icon icon="tabler:check" className="h-3 w-3" />}
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-medium">{list.name}</span>
                    <span className="block text-[11px] text-muted">
                      {list.type} • {list.jur} • {list.ver}
                    </span>
                  </span>
                </button>
              );
            })
          )}
        </div>
      </Modal>

      {riskOpen && (
        <ItemEditorModal
          item={DraftItem.create(`custom-${app.id}`, "YES/NO")}
          mode="custom"
          onClose={() => setRiskOpen(false)}
          onSave={(draft) => {
            addCustomRiskItem(app.id, {
              text: draft.text.trim(),
              fieldType: draft.type,
              helpText: draft.help?.trim() || undefined,
              required: draft.req ?? true,
              weight: draft.weight ?? 0,
              reason: draft.reason?.trim() ?? "",
              options: draft.options,
            });
          }}
        />
      )}
    </div>
  );
}
