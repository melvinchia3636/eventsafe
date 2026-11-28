import { Link, useParams } from "react-router-dom";
import {
  BackLink,
  Button,
  Count,
  EmptyState,
  Icon,
} from "../../components/ui";
import type { OrgChecklistItem } from "../../lib/data";
import { orgProgress, sectionProgress } from "../../lib/org";
import { useStore } from "../../lib/store";

function ItemStatus({
  item,
  onConfirm,
}: {
  item: OrgChecklistItem;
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
        <Button variant="primary" className="h-10" onClick={onConfirm}>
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
    <div className="shrink-0 text-right text-danger">
      <div className="flex items-center justify-end gap-1.5 text-[12px] font-medium">
        <Icon icon="lucide:circle-x" className="h-3 w-3" /> Rejected by compliance ·
        being revised
      </div>
      {item.reason && <div className="text-[11px]">{item.reason}</div>}
      <div className="text-[11px]">{item.rejectedBy}</div>
    </div>
  );
}

function ItemRow({
  item,
  onConfirm,
}: {
  item: OrgChecklistItem;
  onConfirm: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-ink/10 px-4 py-3 last:border-b-0">
      <div className="min-w-0">
        <div className="text-[13px] font-medium">{item.text}</div>
        <div className="text-[11px] text-muted">
          {item.help}
          {item.help && item.weight ? " · " : ""}
          {item.weight ? `weight ${item.weight}/10` : ""}
        </div>
      </div>
      <ItemStatus item={item} onConfirm={onConfirm} />
    </div>
  );
}

export function EventChecklistPage() {
  const { eventId } = useParams();
  const { orgEvents, orgChecklist, confirmOrgItem } = useStore();
  const event = orgEvents.find((row) => row.id === eventId);
  const progress = orgProgress(orgChecklist);

  if (!event || event.id !== orgChecklist.eventId) {
    return (
      <div>
        <BackLink to="/org" className="mb-3">
          Back to my events
        </BackLink>
        <EmptyState
          icon={<Icon icon="lucide:list-checks" className="h-8 w-8" />}
          title="Checklist not available"
          body="This event has no assigned checklist yet."
        />
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-muted">
        <BackLink to="/org">My Events</BackLink>
        <span>/</span>
        <Link
          to={`/org/checklists/${event.id}`}
          className="no-underline hover:text-ink"
        >
          {event.name}
        </Link>
        <span>/</span>
        <span>Safety checklist</span>
      </div>

      <h1 className="mt-3 text-[30px] font-semibold leading-tight">
        Safety checklist: {event.name}
      </h1>
      <p className="mt-1 text-[12px] text-muted">
        “{orgChecklist.checklistName}” {orgChecklist.version} (effective) ·{" "}
        {orgChecklist.jur} · Event {orgChecklist.eventDate}
      </p>

      <div className="mt-4 flex items-start gap-2 border border-dashed border-ink px-3 py-2 text-[12px] leading-5">
        <Icon icon="lucide:lock" className="mt-0.5 h-4 w-4 shrink-0" />
        Read-only content. You can’t change these items. Confirm each one once your team has
        it in place.
      </div>

      <section className="mt-5 border border-ink p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[13px] font-medium">
            {progress.confirmed} of {progress.total} items confirmed by you
          </span>
          <span className="text-[12px] text-muted">
            {progress.verified} of {progress.total} verified by compliance
          </span>
        </div>
        <div className="mt-3 h-3 w-full border border-ink bg-white">
          <div
            className="h-full bg-ink"
            style={{ width: `${progress.percent}%` }}
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
          <span className="inline-flex items-center gap-1">
            <Icon icon="lucide:circle" className="h-3 w-3" /> Not confirmed
          </span>
          <span className="inline-flex items-center gap-1">
            <Icon icon="lucide:check" className="h-3 w-3" /> Confirmed by you
          </span>
          <span className="inline-flex items-center gap-1">
            <Icon icon="lucide:check-check" className="h-3 w-3" /> Verified by compliance
          </span>
          <span className="inline-flex items-center gap-1 text-danger">
            <Icon icon="lucide:x" className="h-3 w-3" /> Rejected – being revised
          </span>
        </div>
      </section>

      <div className="mt-4 flex flex-col gap-4">
        {orgChecklist.sections.map((section) => {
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
                  onConfirm={() => confirmOrgItem(item.id)}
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
              <Count value={orgChecklist.customRiskItems.length} />
            </h2>
          </header>
          <p className="border-b border-ink/10 px-4 py-2 text-[11px] text-muted">
            Added by the content team for your site and approved by compliance. Confirm each
            one the same way.
          </p>
          {orgChecklist.customRiskItems.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              onConfirm={() => confirmOrgItem(item.id)}
            />
          ))}
        </section>
      </div>

      <section className="mt-5 border border-ink p-5">
        <h2 className="text-[16px] font-semibold">What happens next</h2>
        <ol className="mt-3 flex list-decimal flex-col gap-1 pl-5 text-[13px] leading-6">
          <li>
            You confirm every item ({progress.notConfirmed} left
            {progress.rejected > 0
              ? ", plus the revised permit item when it returns"
              : ""}
            ).
          </li>
          <li>The Compliance Officer verifies each confirmed item.</li>
          <li>
            When both sign-offs exist for every item, the event is cleared for release.
          </li>
        </ol>
        <div className="mt-4 flex items-start gap-2 border-t border-dashed border-ink/40 pt-3 text-[12px] leading-5">
          <Icon icon="lucide:lock" className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            <b>Not cleared yet:</b> {progress.notConfirmed} items need your confirmation,{" "}
            {progress.awaitingCompliance} need compliance verification.
          </span>
        </div>
      </section>
    </div>
  );
}
