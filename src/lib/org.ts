import type {
  OrgChecklist,
  OrgChecklistItem,
  OrgChecklistSection,
  OrgEventStatus,
  OrgItemState,
} from "./data";

export const ORG_STATUS_META: Record<
  OrgEventStatus,
  { label: string; icon: string; solid?: boolean; dashed?: boolean }
> = {
  submitted: {
    label: "Application submitted",
    icon: "lucide:clock",
    dashed: true,
  },
  "confirm-items": {
    label: "Confirm checklist items",
    icon: "lucide:circle-alert",
    solid: true,
  },
  "awaiting-compliance": {
    label: "Awaiting compliance",
    icon: "lucide:clock",
    dashed: true,
  },
  cleared: {
    label: "Cleared for release",
    icon: "lucide:check",
    solid: true,
  },
};

export const FIELD_TYPE_LABEL: Record<string, string> = {
  CHECKBOX: "Checkbox",
  "YES/NO": "Yes / No",
  TEXT: "Text",
  NUMBER: "Number",
  DROPDOWN: "Dropdown",
  FILE: "File upload",
  "MAP PIN": "Map pin",
};

export const ORG_ITEM_LABEL: Record<OrgItemState, string> = {
  "not-confirmed": "Not confirmed",
  confirmed: "Confirmed by you",
  verified: "Verified by compliance",
  rejected: "Rejected by compliance · being revised",
};

export interface OrgProgress {
  total: number;
  confirmed: number;
  verified: number;
  notConfirmed: number;
  rejected: number;
  awaitingCompliance: number;
  percent: number;
}

function allItems(checklist: OrgChecklist) {
  return [
    ...checklist.sections.flatMap((section) => section.items),
    ...checklist.customRiskItems,
  ];
}

export function orgProgress(checklist: OrgChecklist): OrgProgress {
  const items = allItems(checklist);
  const confirmed = items.filter(
    (item) => item.state === "confirmed" || item.state === "verified",
  ).length;
  const verified = items.filter((item) => item.state === "verified").length;
  const notConfirmed = items.filter((item) => item.state === "not-confirmed").length;
  const rejected = items.filter((item) => item.state === "rejected").length;
  return {
    total: items.length,
    confirmed,
    verified,
    notConfirmed,
    rejected,
    awaitingCompliance: items.length - verified,
    percent: items.length ? Math.round((confirmed / items.length) * 100) : 0,
  };
}

export function sectionProgress(section: OrgChecklistSection) {
  const confirmed = section.items.filter(
    (item) => item.state === "confirmed" || item.state === "verified",
  ).length;
  const rejected = section.items.filter((item) => item.state === "rejected").length;
  return { confirmed, total: section.items.length, rejected };
}

export function orgNowStamp() {
  const formatted = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Kuala_Lumpur",
  }).format(new Date());
  return `${formatted} MYT`;
}

export function orgItemMeta(item: OrgChecklistItem) {
  const weight = item.weight ? ` · weight ${item.weight}/10` : "";
  return `${item.help ?? ""}${weight}`;
}
