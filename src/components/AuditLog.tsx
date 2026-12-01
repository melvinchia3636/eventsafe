import type { AuditEntry, AuditKind } from "../lib/data";
import { Icon } from "./ui";

const KIND_ICON: Record<AuditKind, string> = {
  submit: "lucide:send",
  assign: "lucide:file-text",
  confirm: "lucide:check",
  verify: "lucide:check-check",
  reject: "lucide:circle-x",
  approve: "lucide:badge-check",
  publish: "lucide:upload",
  update: "lucide:pencil",
  certificate: "lucide:shield-check",
};

export function AuditLog({ entries }: { entries: AuditEntry[] }) {
  if (entries.length === 0) {
    return (
      <p className="border border-dashed border-ink/30 px-4 py-8 text-center text-sm text-muted">
        No audit entries yet.
      </p>
    );
  }

  const ordered = [...entries].reverse();

  return (
    <ol className="relative ml-2 flex flex-col gap-5 border-l border-ink/20 pl-5">
      {ordered.map((entry) => {
        const rejected = entry.kind === "reject";
        return (
          <li key={entry.id} className="relative">
            <span
              className={`absolute -left-[31px] top-0 grid h-5 w-5 place-items-center rounded-full border bg-white ${
                rejected ? "border-danger text-danger" : "border-ink text-ink"
              }`}
            >
              <Icon icon={KIND_ICON[entry.kind]} className="h-3 w-3" />
            </span>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className={`text-[13px] font-medium ${rejected ? "text-danger" : ""}`}>
                {entry.action}
              </div>
              <div className="font-mono text-[11px] text-muted">{entry.at}</div>
            </div>
            <div className="text-[11px] text-muted">{entry.actor}</div>
            {entry.detail ? (
              <p className="mt-0.5 text-[12px]">{entry.detail}</p>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
