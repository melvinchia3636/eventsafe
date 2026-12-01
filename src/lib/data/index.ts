// @ts-nocheck
export * from "../models";
export * from "../enums";
export * from "./users";
export * from "./applications";
export * from "./checklists";
export * from "./events";
export * from "./reviews";
export * from "./roles";
export * from "./fieldTypes";

import { APPS } from "./applications";
import { BUILDER, CHECKLISTS, ORG_CHECKLISTS, SUBMITTED_CHECKLISTS } from "./checklists";
import { buildChecklistAuditLogs, buildEventAuditLogs, ORG_EVENTS } from "./events";
import { AUDIT_ALERTS, CHECKLIST_ASSIGNMENTS, CHECKLIST_REVIEWS, REVIEW_SECTIONS } from "./reviews";
import { SeedStateFactory } from "../models";
import { SeedState } from "../models/state";

for (const [key, sections] of Object.entries(REVIEW_SECTIONS)) {
  const [name, ver] = key.split("|");
  const checklist = CHECKLISTS.find((row) => row.name === name);
  const version = checklist?.version(ver);
  if (version && !version.sections.length) version.sections = sections;
}

export class SeedFactory {
  static create(): SeedState {
    return SeedStateFactory.hydrate({
  role: null,
  apps: APPS,
  builder: BUILDER,
  checklists: CHECKLISTS,
  orgEvents: ORG_EVENTS,
  orgChecklists: ORG_CHECKLISTS,
  submittedChecklists: SUBMITTED_CHECKLISTS,
  eventAuditLogs: buildEventAuditLogs(),
  checklistAuditLogs: buildChecklistAuditLogs(),
  checklistReviews: CHECKLIST_REVIEWS,
  checklistAssignments: CHECKLIST_ASSIGNMENTS,
  auditAlerts: AUDIT_ALERTS,
  notifications: {
    CONTENT_SPECIALIST: [
      "EVT-2026-0031 Bayfront Music Festival is over the 24h target",
      "A. Rahman rejected “Night Market – Open Flame Vendors” v2.2",
      "New application EVT-2026-0043 Lantern Walk 2026",
    ],
    EVENT_ORGANIZER: [],
    COMPLIANCE_OFFICER: [
      "Street Marathon – Harbour City v1.1 is waiting for approval",
      "3 event items were confirmed by Pace Events",
      "1 rejected item is awaiting organizer resubmission",
      "Audit timestamp alert raised for Street Marathon – Harbour City",
      "Spring Food Fair v1.0 has been waiting 16h",
    ],
  },
    });
  }
}
