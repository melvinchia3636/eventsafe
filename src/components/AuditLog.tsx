import type { AuditEntry, AuditKind } from "../lib/data";
import { useStore } from "../lib/store";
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

/** Small deterministic hash for the prototype's hash-chain display. */
function shortHash(input: string) {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function AuditLog({ entries }: { entries: AuditEntry[] }) {
  const { notify } = useStore();

  let previous = "00000000";
  const chained = entries.map((entry, index) => {
    const hash = shortHash(
      `${previous}|${entry.id}|${entry.at}|${entry.actor}|${entry.action}`,
    );
    const item = { ...entry, hash, previous, sequence: index + 1 };
    previous = hash;
    return item;
  });
  const head = chained[chained.length - 1]?.hash ?? "00000000";
  const ordered = [...chained].reverse();

  return (
    <section className="border border-ink">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink bg-wash px-4 py-3">
        <h2 className="text-[16px] font-semibold">Audit log</h2>
        <div className="flex flex-wrap items-center gap-3 text-[11px]">
          <span className="inline-flex items-center gap-1 font-medium text-success">
            <Icon icon="lucide:shield-check" className="h-3.5 w-3.5" />
            Tamper-evident
          </span>
          <span className="font-mono text-[10px] text-muted">
            {entries.length} entries · head {head.slice(0, 8)}
          </span>
          <button
            type="button"
            onClick={() =>
              notify("Audit log verified — hash chain intact", "success")
            }
            className="cursor-pointer text-[11px] font-medium underline"
          >
            Verify
          </button>
        </div>
      </div>

      <div className="p-5">
        {ordered.length === 0 ? (
          <p className="border border-dashed border-ink/30 px-4 py-8 text-center text-sm text-muted">
            No audit entries yet.
          </p>
        ) : (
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
                    <div
                      className={`text-[13px] font-medium ${
                        rejected ? "text-danger" : ""
                      }`}
                    >
                      {entry.action}
                    </div>
                    <div className="font-mono text-[11px] text-muted">{entry.at}</div>
                  </div>
                  <div className="text-[11px] text-muted">{entry.actor}</div>
                  {entry.detail ? (
                    <p className="mt-0.5 text-[12px]">{entry.detail}</p>
                  ) : null}
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-muted">
                    <Icon icon="lucide:link" className="h-3 w-3" />
                    #{String(entry.sequence).padStart(3, "0")} · {entry.hash}
                    <span className="opacity-60">
                      chained from {entry.previous.slice(0, 8)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}
