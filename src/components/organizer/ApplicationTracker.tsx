import type { OrgEvent } from "../../lib/data";
import { EventIdBadge, Icon, cn } from "../ui";

const STEPS = [
  {
    title: "Application submitted",
    detail: "Tue 3 Nov, 09:12 MYT",
  },
  {
    title: "Checklist being assigned",
    detail: "Content team · expected by Wed 4 Nov, 09:00 MYT",
  },
  {
    title: "Compliance approves content",
    detail: "Officer checks checklist and custom risk items",
  },
  {
    title: "You confirm each item",
    detail: "Item by item, recorded with your name and time",
  },
  {
    title: "Compliance verifies and clears",
    detail: "Both sign-offs needed before release",
  },
];

const CURRENT_STEP: Record<OrgEvent["status"], number> = {
  submitted: 1,
  "confirm-items": 3,
  "awaiting-compliance": 4,
  cleared: 5,
};

export function ApplicationTracker({ event }: { event: OrgEvent }) {
  const current = CURRENT_STEP[event.status];
  const complete = event.status === "cleared";

  return (
    <section className="border border-ink bg-white p-4">
      <h2 className="text-[18px] font-semibold">Application tracker</h2>
      <div className="mt-3 border-b border-ink/10 pb-3">
        <div className="text-sm font-medium">{event.name}</div>
        <div className="mt-0.5 flex flex-wrap items-center gap-1 text-[11px] text-muted">
          <EventIdBadge id={event.reference} className="text-[10px]" />
          <span>· sent Tue 3 Nov 2026, 09:12 MYT</span>
        </div>
      </div>

      <ol className="mt-4 flex flex-col">
        {STEPS.map((step, index) => {
          const done = complete || index < current;
          const isCurrent = !complete && index === current;
          return (
            <li key={step.title} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    "grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[11px] font-semibold",
                    done
                      ? "border-ink bg-ink text-white"
                      : isCurrent
                        ? "border-2 border-ink text-ink"
                        : "border-ink text-muted",
                  )}
                >
                  {done ? <Icon icon="lucide:check" className="h-3.5 w-3.5" /> : index + 1}
                </span>
                {index < STEPS.length - 1 && (
                  <span className="my-1 w-px flex-1 bg-ink/20" />
                )}
              </div>
              <div className="pb-4">
                <div
                  className={cn(
                    "text-[13px] leading-6",
                    isCurrent ? "font-semibold" : "font-medium",
                  )}
                >
                  {step.title}
                  {isCurrent && (
                    <span className="ml-1 font-normal text-muted">(current)</span>
                  )}
                  {done && !complete && index === 0 && (
                    <span className="ml-1 font-normal text-muted">(done)</span>
                  )}
                </div>
                <div className="text-[11px] leading-4 text-muted">{step.detail}</div>
              </div>
            </li>
          );
        })}
      </ol>

      <p className="border-t border-ink/10 pt-3 text-[11px] leading-4 text-muted">
        {complete
          ? "All steps complete · cleared for release."
          : `Step ${current + 1} of 5 · we notify you in-app and by email at each step.`}
      </p>
    </section>
  );
}
