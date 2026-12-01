import { useState } from "react";
import { OrgItemField } from "./OrgItemField";
import { Alert, Button, ChecklistProgressBar, Count, Icon } from "../ui";
import type { OrgChecklist, OrgChecklistItem } from "../../lib/data";
import { FIELD_TYPE_LABEL, orgProgress, sectionProgress } from "../../lib/org";
import { useStore } from "../../lib/store";

function ItemStatus({
  item,
  ready,
  onConfirm,
}: {
  item: OrgChecklistItem;
  ready: boolean;
  onConfirm: () => void;
}) {
  if (item.state === "not-confirmed") {
    return (
      <div className="flex shrink-0 items-center gap-4">
        <div className="text-right">
          <div className="flex items-center justify-end gap-1.5 text-[12px]">
            <Icon icon="lucide:circle" className="h-3 w-3" /> Not confirmed
          </div>
          <div className="text-[11px] text-muted">Waiting for you</div>
        </div>
        <Button
          variant="primary"
          className="h-10"
          disabled={!ready}
          onClick={onConfirm}
        >
          Confirm
        </Button>
      </div>
    );
  }

  if (item.state === "confirmed") {
    return (
      <div className="shrink-0 text-right">
        <div className="flex items-center justify-end gap-1.5 text-[12px] font-medium">
          <Icon icon="lucide:check" className="h-3 w-3" /> Confirmed by you
        </div>
        <div className="text-[11px] text-muted">{item.confirmedBy}</div>
      </div>
    );
  }

  if (item.state === "verified") {
    return (
      <div className="shrink-0 text-right">
        <div className="flex items-center justify-end gap-1.5 text-[12px] font-medium">
          <Icon icon="lucide:check-check" className="h-3 w-3" /> Verified by compliance
        </div>
        <div className="text-[11px] text-muted">{item.confirmedBy}</div>
        <div className="text-[11px] text-muted">{item.verifiedBy}</div>
      </div>
    );
  }

  return (
    <div className="flex shrink-0 items-start gap-4">
      <div className="text-right text-danger">
        <div className="flex items-center justify-end gap-1.5 text-[12px] font-medium">
          <Icon icon="lucide:circle-x" className="h-3 w-3" /> Rejected by compliance ·
          update and confirm again
        </div>
        {item.reason && <div className="text-[11px]">{item.reason}</div>}
        <div className="text-[11px]">{item.rejectedBy}</div>
      </div>
      <Button
        variant="primary"
        className="h-10"
        disabled={!ready}
        onClick={onConfirm}
      >
        Confirm revision
      </Button>
    </div>
  );
}

function ItemRow({
  item,
  reference,
  onConfirm,
}: {
  item: OrgChecklistItem;
  reference?: string;
  onConfirm: (response: string) => void;
}) {
  const [response, setResponse] = useState(item.response ?? "");
  const ready = response.trim().length > 0;

  return (
    <div className="flex items-start justify-between gap-4 border-b border-ink/10 px-4 py-3 last:border-b-0">
      <div className="min-w-0 flex-1">
        {reference && <div className="text-[11px] text-muted">{reference}</div>}
        <div className="text-[13px] font-medium">{item.text}</div>
        <div className="text-[11px] text-muted">
          {item.help}
          {item.help && item.weight ? " · " : ""}
          {item.weight ? `weight ${item.weight}/10` : ""}
        </div>

        {(item.state === "not-confirmed" || item.state === "rejected") && (
          <div className="mt-2">
            <div className="mb-1 text-[10px] font-medium uppercase tracking-wide text-muted">
              {FIELD_TYPE_LABEL[item.type] ?? item.type}
            </div>
            <OrgItemField item={item} value={response} onChange={setResponse} />
          </div>
        )}

        {item.response &&
          (item.state === "confirmed" || item.state === "verified") && (
            <div className="mt-1 text-[11px]">
              Response: <span className="text-muted">{item.response}</span>
            </div>
          )}
      </div>
      <ItemStatus
        item={item}
        ready={ready}
        onConfirm={() => onConfirm(response.trim())}
      />
    </div>
  );
}

export function OrgChecklistView({ checklist }: { checklist: OrgChecklist }) {
  const { orgEvents, confirmOrgItem } = useStore();
  const progress = orgProgress(checklist);
  const event = orgEvents.find((row) => row.id === checklist.eventId);
  const cleared = progress.total > 0 && progress.verified === progress.total;

  return (
    <>
      <section className="border border-ink p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[13px] font-medium">
            {progress.confirmed} of {progress.total} items confirmed by you
          </span>
          <span className="text-[12px] text-muted">
            {progress.verified} of {progress.total} verified by compliance
          </span>
        </div>
        <ChecklistProgressBar progress={progress} className="mt-3 h-3" />
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 border border-ink/20 bg-ink/10" /> Not confirmed
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 bg-ink/50" /> Confirmed by you
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 bg-ink" /> Verified by compliance
          </span>
          <span className="inline-flex items-center gap-1 text-danger">
            <span className="h-2 w-2 bg-danger" /> Rejected – being revised
          </span>
        </div>
      </section>

      <Alert variant={cleared ? "success" : "info"} className="mt-4">
        {cleared ? (
          <>
            <b>Cleared for release:</b> every item is confirmed by you and verified by
            compliance.
          </>
        ) : (
          <>
            <b>Not cleared yet:</b> {progress.notConfirmed} items need your confirmation
            {progress.rejected > 0
              ? `, ${progress.rejected} rejected item${
                  progress.rejected === 1 ? "" : "s"
                } to revise`
              : ""}
            , {progress.awaitingCompliance} need compliance verification.
          </>
        )}
      </Alert>

      <div className="mt-4 flex flex-col gap-4">
        {checklist.sections.map((section) => {
          const counts = sectionProgress(section);
          return (
            <section key={section.id} className="border border-ink">
              <header className="flex flex-wrap items-center justify-between gap-2 border-b border-ink bg-wash px-4 py-2.5">
                <h2 className="text-[15px] font-semibold">{section.name}</h2>
                <span className="text-[11px] text-muted">
                  {counts.confirmed} of {counts.total} confirmed
                  {counts.rejected > 0 && (
                    <span className="text-danger"> · {counts.rejected} rejected</span>
                  )}
                </span>
              </header>
              {section.items.map((item) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  onConfirm={(response) => confirmOrgItem(item.id, response)}
                />
              ))}
            </section>
          );
        })}

        <section className="border-2 border-ink">
          <header className="flex items-center gap-2 border-b border-ink bg-wash px-4 py-2.5">
            <Icon icon="lucide:shield-check" className="h-4 w-4" />
            <h2 className="text-[15px] font-semibold">
              Custom risk items for this event{" "}
              <Count value={checklist.customRiskItems.length} />
            </h2>
          </header>
          <p className="border-b border-ink/10 px-4 py-2 text-[11px] text-muted">
            Added by the content team for your site and approved by compliance. Confirm each
            one the same way.
          </p>
          {checklist.customRiskItems.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              reference={
                item.code
                  ? `${event?.reference ? `${event.reference}-` : ""}${item.code}`
                  : undefined
              }
              onConfirm={(response) => confirmOrgItem(item.id, response)}
            />
          ))}
        </section>
      </div>

    </>
  );
}
