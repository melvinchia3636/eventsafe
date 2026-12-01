import type { OrgChecklist, OrgChecklistItem, OrgEvent } from "./data";

export function checklistItems(checklist: OrgChecklist) {
  return [
    ...checklist.sections.flatMap((section) => section.items),
    ...checklist.customRiskItems,
  ];
}

export interface VerifyRow {
  event: OrgEvent;
  checklist: OrgChecklist;
  item: OrgChecklistItem;
  kind: "Checklist item" | "Custom risk item";
}

export function verifyRows(
  events: OrgEvent[],
  checklists: OrgChecklist[],
  state: "confirmed" | "rejected" = "confirmed",
): VerifyRow[] {
  const rows: VerifyRow[] = [];
  for (const checklist of checklists) {
    const event = events.find((row) => row.id === checklist.eventId);
    if (!event) continue;
    for (const item of checklistItems(checklist)) {
      if (item.state !== state) continue;
      const custom = checklist.customRiskItems.some(
        (risk) => risk.id === item.id,
      );
      rows.push({
        event,
        checklist,
        item,
        kind: custom ? "Custom risk item" : "Checklist item",
      });
    }
  }
  return rows;
}

/** Shortens “Daniel Ong” to “D. Ong”, leaving already-short names intact. */
export function shortPerson(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length < 2 || parts[0].length <= 2) return name;
  return `${parts[0][0]}. ${parts.slice(1).join(" ")}`;
}

export function confirmedActor(confirmedBy?: string) {
  if (!confirmedBy) return "Organizer";
  return shortPerson(confirmedBy.split(" · ")[0]);
}

export function confirmedAt(confirmedBy?: string) {
  if (!confirmedBy) return "—";
  return confirmedBy.split(" · ")[1] ?? confirmedBy;
}

export function organizerCompany(event: OrgEvent) {
  if (event.submittedBy === "Daniel Ong" || event.submittedBy === "Mei Tan") {
    return "Pace Events";
  }
  return "Organizer";
}

export function shortEventDate(date: string) {
  return date.replace(/\s+\d{4}$/, "");
}

export function eventTime(date: string) {
  const parsed = Date.parse(date);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function stampTime(stamp?: string) {
  if (!stamp) return 0;
  const parsed = Date.parse(`${stamp} 2026`);
  return Number.isNaN(parsed) ? 0 : parsed;
}
