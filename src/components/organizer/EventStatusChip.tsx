import type { OrgEventStatus } from "../../lib/data";
import { Chip, Icon } from "../ui";

const STATUS_META: Record<
  OrgEventStatus,
  { label: string; icon: string; dashed: boolean; solid: boolean }
> = {
  SUBMITTED: {
    label: "Application submitted",
    icon: "tabler:clock",
    dashed: true,
    solid: false,
  },
  CONFIRM_ITEMS: {
    label: "Confirm checklist items",
    icon: "tabler:alert-circle",
    dashed: false,
    solid: true,
  },
  AWAITING_COMPLIANCE: {
    label: "Awaiting compliance",
    icon: "tabler:clock",
    dashed: true,
    solid: false,
  },
  CLEARED: {
    label: "Cleared for release",
    icon: "tabler:check",
    dashed: false,
    solid: true,
  },
};

export function EventStatusChip({ status }: { status: OrgEventStatus }) {
  const meta = STATUS_META[status];
  return (
    <Chip tone={meta.solid ? "solid" : "default"} dashed={meta.dashed}>
      <Icon icon={meta.icon} className="h-3 w-3" />
      {meta.label}
    </Chip>
  );
}
