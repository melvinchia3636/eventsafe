import { Chip, type ChipTone } from "./Chip";
import { Icon } from "./Icon";

const STATUS_META: Record<
  string,
  { icon: string; tone: ChipTone; strike?: boolean }
> = {
  DRAFT: { icon: "tabler:circle-dashed", tone: "default" },
  EFFECTIVE: { icon: "tabler:circle-check", tone: "solid" },
  PENDING_APPROVAL: { icon: "tabler:clock", tone: "default" },
  REJECTED: { icon: "tabler:circle-x", tone: "danger" },
  SUPERSEDED: { icon: "tabler:archive", tone: "muted", strike: true },
};

const STATUS_LABEL: Record<string, string> = {
  DRAFT: "Draft",
  EFFECTIVE: "Effective",
  PENDING_APPROVAL: "Pending approval",
  REJECTED: "Rejected",
  SUPERSEDED: "Superseded",
};

export function StatusPill({ status }: { status: string }) {
  const meta = STATUS_META[status] ?? { icon: "tabler:tag", tone: "default" as const };
  return (
    <Chip tone={meta.tone}>
      <Icon icon={meta.icon} className="h-3 w-3" />
      <span className={meta.strike ? "line-through" : undefined}>{STATUS_LABEL[status] ?? status}</span>
    </Chip>
  );
}
