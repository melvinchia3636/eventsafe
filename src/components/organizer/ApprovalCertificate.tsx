import type { OrgChecklist, OrgEvent } from "../../lib/data";
import { orgProgress } from "../../lib/org";
import { useStore } from "../../lib/store";
import { Button, EventIdBadge, Icon } from "../ui";

export function ApprovalCertificate({
  event,
  checklist,
}: {
  event: OrgEvent;
  checklist: OrgChecklist;
}) {
  const { notify } = useStore();
  const progress = orgProgress(checklist);

  return (
    <div className="mx-auto max-w-3xl">
      <section className="relative overflow-hidden border-2 border-ink bg-white p-6 sm:p-8">
        <span className="pointer-events-none absolute right-8 top-1/2 -translate-y-1/2 -rotate-12 select-none text-[64px] font-bold uppercase tracking-[0.2em] text-ink/[0.04]">
          Approved
        </span>

        <span className="absolute left-2 top-2 h-4 w-4 border-l border-t border-ink" />
        <span className="absolute right-2 top-2 h-4 w-4 border-r border-t border-ink" />
        <span className="absolute bottom-2 left-2 h-4 w-4 border-b border-l border-ink" />
        <span className="absolute bottom-2 right-2 h-4 w-4 border-b border-r border-ink" />

        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
              EventSafe · verified record
            </div>
            <h2 className="mt-2 text-[26px] font-semibold leading-tight">
              Certificate of Release
            </h2>
          </div>
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-2 border-ink">
            <Icon icon="lucide:badge-check" className="h-8 w-8" />
          </span>
        </div>

        <div className="relative mt-6 border-t border-ink pt-5">
          <div className="text-[11px] uppercase tracking-[0.12em] text-muted">
            Event
          </div>
          <div className="mt-1 text-[22px] font-semibold leading-tight">
            {event.name}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px] text-muted">
            <EventIdBadge id={event.reference} />
            <span>{event.date}</span>
          </div>
        </div>

        <dl className="relative mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-[11px] uppercase tracking-[0.12em] text-muted">
              Jurisdiction
            </dt>
            <dd className="mt-0.5">{event.jur}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-[0.12em] text-muted">
              Checklist
            </dt>
            <dd className="mt-0.5">
              {checklist.checklistName} · {checklist.version}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-[0.12em] text-muted">
              Approved on
            </dt>
            <dd className="mt-0.5">{event.approvedAt ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-[0.12em] text-muted">
              Certificate ID
            </dt>
            <dd className="mt-0.5 font-mono text-[12px]">
              {event.certificateId ?? "—"}
            </dd>
          </div>
        </dl>

        <div className="relative mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="border-t border-ink pt-2">
            <div className="text-[11px] uppercase tracking-[0.12em] text-muted">
              Confirmed by organizer
            </div>
            <div className="mt-1 text-sm font-medium">{event.submittedBy}</div>
            <div className="text-[11px] text-muted">
              {event.organizerSignedAt ?? "—"}
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-[11px]">
              <Icon icon="lucide:check" className="h-3.5 w-3.5" /> All checklist items
              confirmed
            </div>
          </div>
          <div className="border-t border-ink pt-2">
            <div className="text-[11px] uppercase tracking-[0.12em] text-muted">
              Verified by compliance
            </div>
            <div className="mt-1 text-sm font-medium">{event.approvedBy ?? "—"}</div>
            <div className="text-[11px] text-muted">{event.approvedAt ?? "—"}</div>
            <div className="mt-2 flex items-center gap-1.5 text-[11px]">
              <Icon icon="lucide:check-check" className="h-3.5 w-3.5" />
              {progress.verified} of {progress.total} items verified
            </div>
          </div>
        </div>

        <div className="relative mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-ink pt-4">
          <div className="flex items-center gap-2 text-[11px] text-muted">
            <Icon icon="lucide:shield-check" className="h-4 w-4" />
            Secured and verifiable in EventSafe
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              className="h-10"
              onClick={() =>
                notify("Approval certificate downloaded (preview placeholder)", "success")
              }
            >
              <Icon icon="lucide:download" className="h-4 w-4" /> Download
            </Button>
            <Button
              variant="primary"
              className="h-10"
              onClick={() => notify("Print dialog would open here", "info")}
            >
              <Icon icon="lucide:printer" className="h-4 w-4" /> Print
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
