import { Chip, type ChipTone } from "./Chip";
import { Icon } from "./Icon";

const STATUS_META: Record<
  string,
  { icon: string; tone: ChipTone; strike?: boolean }
> = {
  Draft: { icon: "tabler:circle-dashed", tone: "default" },
  Effective: { icon: "tabler:circle-check", tone: "solid" },
  "Pending approval": { icon: "tabler:clock", tone: "default" },
  Rejected: { icon: "tabler:circle-x", tone: "danger" },
  Superseded: { icon: "tabler:archive", tone: "muted", strike: true },
};

export function StatusPill({ status }: { status: string }) {
  const meta = STATUS_META[status] ?? { icon: "tabler:tag", tone: "default" as const };
  return (
    <Chip tone={meta.tone}>
      <Icon icon={meta.icon} className="h-3 w-3" />
      <span className={meta.strike ? "line-through" : undefined}>{status}</span>
    </Chip>
  );
}
