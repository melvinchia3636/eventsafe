import { useState } from "react";
import { OrgItemField } from "./OrgItemField";
import { FieldTypeChip } from "../checklist/FieldTypeChip";
import { Button, ChecklistProgressBar, Count, Icon } from "../ui";
import type { OrgChecklist, OrgChecklistItem } from "../../lib/data";
import { useStore } from "../../lib/react/store";
import { ChecklistProgress, SectionProgress } from "../../lib/react/checklistProgress";

function ItemStatus({
  item,
  ready,
  onConfirm,
}: {
  item: OrgChecklistItem;
  ready: boolean;
  onConfirm: () => void;
}) {
  if (item.state === "NOT_CONFIRMED") {
    return (
      <div className="flex shrink-0 items-center gap-4">
        <div className="text-right">
          <div className="flex items-center justify-end gap-1.5 text-[12px]">
            <Icon icon="tabler:circle" className="h-3 w-3" /> Not confirmed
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

  if (item.state === "CONFIRMED") {
    return (
      <div className="shrink-0 text-right">
        <div className="flex items-center justify-end gap-1.5 text-[12px] font-medium">
          <Icon icon="tabler:check" className="h-3 w-3" /> Confirmed by you
        </div>
        <div className="text-[11px] text-muted">{item.confirmedBy}</div>
      </div>
    );
  }

  if (item.state === "VERIFIED") {
    return (
      <div className="shrink-0 text-right">
        <div className="flex items-center justify-end gap-1.5 text-[12px] font-medium">
          <Icon icon="tabler:checks" className="h-3 w-3" /> Verified by compliance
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
          <Icon icon="tabler:circle-x" className="h-3 w-3" /> Rejected by compliance •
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
  code,
  onConfirm,
}: {
  item: OrgChecklistItem;
  code?: string;
  onConfirm: (response: string) => void;
}) {
  const [response, setResponse] = useState(item.response ?? "");
  const ready = response.trim().length > 0;

  return (
    <div className="flex items-start justify-between gap-4 border-b border-ink/10 px-4 py-3 last:border-b-0">
      <div className="min-w-0 flex-1">
        {code && <div className="text-[11px] text-muted">{code}</div>}
        <div className="text-[13px] font-medium">{item.text}</div>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted">
          <FieldTypeChip type={item.type} />
          <span>
            {item.help}
            {item.help && item.weight ? " • " : ""}
            {item.weight ? `weight ${item.weight}/10` : ""}
          </span>
        </div>

        {(item.state === "NOT_CONFIRMED" || item.state === "REJECTED") && (
          <div className="mt-2">
            <OrgItemField item={item} value={response} onChange={setResponse} />
          </div>
        )}

        {item.response &&
          (item.state === "CONFIRMED" || item.state === "VERIFIED") && (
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
  const progress = new ChecklistProgress(checklist);
  const event = orgEvents.find((row) => row.id === checklist.eventId);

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


      <div className="mt-4 flex flex-col gap-4">
        {checklist.sections.map((section) => {
          const counts = new SectionProgress(section);
          return (
            <section key={section.id} className="border border-ink">
              <header className="flex flex-wrap items-center justify-between gap-2 border-b border-ink bg-wash px-4 py-2.5">
                <h2 className="text-[15px] font-semibold">{section.name}</h2>
                <span className="text-[11px] text-muted">
                  {counts.confirmed} of {counts.total} confirmed
                  {counts.rejected > 0 && (
                    <span className="text-danger"> • {counts.rejected} rejected</span>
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
            <Icon icon="tabler:shield-check" className="h-4 w-4" />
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
              code={
                item.code
                  ? `${event?.id ? `${event.id}-` : ""}${item.code}`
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
