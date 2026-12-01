import type { OrgChecklist, OrgChecklistItem } from "./checklist";
import type { OrgEvent } from "./event";

export class VerifyRow {
  event!: OrgEvent;
  checklist!: OrgChecklist;
  item!: OrgChecklistItem;
  kind!: "Checklist item" | "Custom risk item";

  constructor(init: any) {
    Object.assign(this, init);
  }

  static forState(
    events: OrgEvent[],
    checklists: OrgChecklist[],
    state: "CONFIRMED" | "REJECTED" = "CONFIRMED",
  ): VerifyRow[] {
    const rows: VerifyRow[] = [];
    for (const checklist of checklists) {
      const event = events.find((row) => row.id === checklist.eventId);
      if (!event) continue;
      for (const item of checklist.items()) {
        if (item.state !== state) continue;
        const custom = checklist.customRiskItems.some(
          (risk) => risk.id === item.id,
        );
        rows.push(
          new VerifyRow({
            event,
            checklist,
            item,
            kind: custom ? "Custom risk item" : "Checklist item",
          }),
        );
      }
    }
    return rows;
  }
}
