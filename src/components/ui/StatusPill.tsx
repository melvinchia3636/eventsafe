import { Chip, type ChipTone } from "./Chip";
import { Icon } from "./Icon";

const STATUS_META: Record<
  string,
  { icon: string; tone: ChipTone; strike?: boolean }
> = {
  Draft: { icon: "lucide:circle-dashed", tone: "default" },
  Effective: { icon: "lucide:circle-check", tone: "solid" },
  "Pending approval": { icon: "lucide:clock", tone: "default" },
  Rejected: { icon: "lucide:circle-x", tone: "danger" },
  Superseded: { icon: "lucide:archive", tone: "muted", strike: true },
};

export function StatusPill({ status }: { status: string }) {
  const meta = STATUS_META[status] ?? { icon: "lucide:tag", tone: "default" as const };
  return (
    <Chip tone={meta.tone}>
      <Icon icon={meta.icon} className="h-3 w-3" />
      <span className={meta.strike ? "line-through" : undefined}>{status}</span>
    </Chip>
  );
}
