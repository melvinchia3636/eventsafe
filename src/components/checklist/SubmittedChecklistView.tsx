import type { OrgChecklist, OrgChecklistItem } from "../../lib/data";
import { ChecklistProgress } from "../../lib/react/checklistProgress";
import { ChecklistProgressBar, Chip, Icon } from "../ui";

function ItemStatus({ item }: { item: OrgChecklistItem }) {
  if (item.state === "VERIFIED") {
    return (
      <div className="shrink-0 text-right">
        <div className="flex items-center justify-end gap-1.5 text-[12px] font-medium">
          <Icon icon="tabler:checks" className="h-3 w-3" /> Verified by compliance
        </div>
        <div className="text-[11px] text-muted">{item.verifiedBy}</div>
      </div>
    );
  }

  if (item.state === "REJECTED") {
    return (
      <div className="shrink-0 text-right text-danger">
        <div className="flex items-center justify-end gap-1.5 text-[12px] font-medium">
          <Icon icon="tabler:circle-x" className="h-3 w-3" /> Rejected by compliance
        </div>
        {item.reason && <div className="text-[11px]">{item.reason}</div>}
      </div>
    );
  }

  if (item.state === "NOT_CONFIRMED") {
    return (
      <div className="shrink-0 text-right text-[12px]">
        <div className="flex items-center justify-end gap-1.5">
          <Icon icon="tabler:circle" className="h-3 w-3" /> Not confirmed
        </div>
      </div>
    );
  }

  return (
    <div className="shrink-0 text-right">
      <div className="flex items-center justify-end gap-1.5 text-[12px] font-medium">
        <Icon icon="tabler:check" className="h-3 w-3" /> Confirmed by organizer
      </div>
      <div className="text-[11px] text-muted">Awaiting compliance</div>
    </div>
  );
}

export function SubmittedChecklistView({ checklist }: { checklist: OrgChecklist }) {
  const progress = new ChecklistProgress(checklist);

  return (
    <section className="border-2 border-ink">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink bg-wash px-4 py-3">
        <div>
          <h2 className="flex items-center gap-2 text-[18px] font-semibold">
            <Icon icon="tabler:list-check" className="h-4 w-4" /> Submitted checklist
          </h2>
          <p className="mt-1 text-[12px] text-muted">
            {checklist.checklistName} • {checklist.version} (effective) • {checklist.jur}
          </p>
        </div>
        <Chip>
          {progress.confirmed} of {progress.total} confirmed
        </Chip>
      </div>

      <div className="px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
          <span>
            {progress.confirmed} of {progress.total} items confirmed by organizer
          </span>
          <span className="text-muted">
            {progress.verified} of {progress.total} verified by compliance
          </span>
        </div>
        <ChecklistProgressBar progress={progress} className="mt-2 h-2" />
      </div>

      {checklist.sections.map((section) => {
        const confirmed = section.items.filter(
          (item) => item.state === "CONFIRMED" || item.state === "VERIFIED",
        ).length;
        const verified = section.items.filter((item) => item.state === "VERIFIED").length;
        return (
          <section key={section.id} className="border-t border-ink">
            <header className="flex flex-wrap items-center justify-between gap-2 bg-wash px-4 py-2">
              <h3 className="text-[14px] font-semibold">{section.name}</h3>
              <span className="text-[11px] text-muted">
                {confirmed} of {section.items.length} confirmed • {verified} verified
              </span>
            </header>
            {section.items.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-4 border-b border-ink/10 px-4 py-3 last:border-b-0"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-medium">{item.text}</div>
                  <div className="text-[11px] text-muted">
                    {item.help}
                    {item.help && item.weight ? " • " : ""}
                    {item.weight ? `weight ${item.weight}/10` : ""}
                  </div>
                  {item.response && (
                    <div className="mt-0.5 text-[11px]">
                      Response: <span className="text-muted">{item.response}</span>
                    </div>
                  )}
                </div>
                <ItemStatus item={item} />
              </div>
            ))}
          </section>
        );
      })}
    </section>
  );
}
