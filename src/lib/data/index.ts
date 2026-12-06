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
import { OrgEvent, SeedStateFactory } from "../models";
import { SeedState } from "../models/state";

for (const [key, sections] of Object.entries(REVIEW_SECTIONS)) {
  const [name, ver] = key.split("|");
  const checklist = CHECKLISTS.find((row) => row.name === name);
  const version = checklist?.version(ver);
  if (version && !version.sections.length) version.sections = sections;
}

for (const app of APPS) {
  if (ORG_EVENTS.some((event) => event.id === app.id)) continue;
  const fileSlug = app.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  ORG_EVENTS.push(
    new OrgEvent({
      id: app.id,
      name: app.name,
      type: app.type,
      date: app.details.find(([label]) => label === "Date and time")?.[1] ?? "To be confirmed",
      jur: app.jur,
      submittedBy: "Event Organizer",
      company: app.company,
      status:
        app.stage === "PUBLISHED"
          ? "CLEARED"
          : app.stage === "AWAITING"
            ? "AWAITING_COMPLIANCE"
            : "SUBMITTED",
      documents: [
        {
          fileName: `${fileSlug}-event-plan.pdf`,
          documentType: "Event plan",
          required: true,
          sizeBytes: 2 * 1024 * 1024,
        },
      ],
    }),
  );
}

for (const app of APPS) {
  if (app.details?.length) continue;
  const event = ORG_EVENTS.find((row) => row.id === app.id);
  app.by = app.by ?? "Event Organizer";
  app.when = app.when ?? app.submittedAt;
  app.details = [
    ["Event type", app.type],
    ["Date and time", event?.date ?? "To be confirmed"],
    ["Venue / route", "To be confirmed"],
    ["Jurisdiction", app.jur],
  ];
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
