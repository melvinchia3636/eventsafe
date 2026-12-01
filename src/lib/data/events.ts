// @ts-nocheck
import { AuditEntry, OrgEvent } from "../models";
import type { AuditKind } from "../enums";
import { allChecklistItems, CHECKLISTS, ORG_CHECKLISTS } from "./checklists";

export const ORG_EVENTS: OrgEvent[] = [
  new OrgEvent({
    id: "EVT-2026-0041",
    type: "Street marathon",
    description: "10 km night run along the waterfront loop.",
    name: "Harbour City Night Run",
    date: "14 Nov 2026",
    jur: "Harbour City Council (MY)",
    submittedBy: "Daniel Ong",
    company: "Pace Events Sdn Bhd",
    status: "CONFIRM_ITEMS",
    documents: [
      { name: "event-plan-harbour-night-run.pdf", meta: "Event plan • required • 3.1 MB" },
      { name: "route-map-10km.pdf", meta: "Site map / route • 1.8 MB" },
      { name: "crowd-management-plan-v2.pdf", meta: "Supporting document • 2.4 MB" },
      { name: "public-liability-insurance.pdf", meta: "Supporting document • 0.6 MB" },
    ],
  }),
  new OrgEvent({
    id: "EVT-2026-0044",
    type: "Night market",
    description: "Evening street-food market in the harbour district.",
    name: "Harbour Lights Market",
    date: "20 Nov 2026",
    jur: "Harbour City Council (MY)",
    submittedBy: "Mei Tan",
    company: "Pace Events Sdn Bhd",
    status: "SUBMITTED",
    documents: [
      { name: "harbour-lights-market-event-plan.pdf", meta: "Event plan • required • 2.2 MB" },
      { name: "fire-safety-plan.pdf", meta: "Supporting document • 1.1 MB" },
    ],
  }),
  new OrgEvent({
    id: "EVT-2026-0045",
    type: "Fun run",
    description: "5 km fun run along the promenade.",
    name: "Waterfront 5K",
    date: "22 Nov 2026",
    jur: "Harbour City Council (MY)",
    submittedBy: "Daniel Ong",
    company: "Pace Events Sdn Bhd",
    status: "AWAITING_COMPLIANCE",
    documents: [
      { name: "waterfront-5k-event-plan.pdf", meta: "Event plan • required • 2.8 MB" },
    ],
  }),
  new OrgEvent({
    id: "EVT-2026-0046",
    type: "Fun run",
    description: "2 km family run for school and community groups.",
    name: "Kids Fun Run",
    date: "8 Nov 2026",
    jur: "Northgate Council (AU)",
    submittedBy: "Daniel Ong",
    company: "Pace Events Sdn Bhd",
    status: "CLEARED",
    approvedAt: "6 Nov 2026, 16:20 MYT",
    approvedBy: "A. Rahman",
    organizerSignedAt: "4 Nov 2026, 10:30 MYT",
    certificateId: "CERT-2026-0046",
    documents: [
      { name: "kids-fun-run-event-plan.pdf", meta: "Event plan • required • 1.4 MB" },
    ],
  }),
  new OrgEvent({
    id: "EVT-2026-0047",
    type: "Parade",
    description: "Lantern parade around the lake promenade.",
    name: "Lakeside Lantern Parade",
    date: "28 Nov 2026",
    jur: "Harbour City Council (MY)",
    submittedBy: "Mei Tan",
    company: "Pace Events Sdn Bhd",
    status: "SUBMITTED",
    documents: [
      { name: "lakeside-lantern-parade-event-plan.pdf", meta: "Event plan • required • 1.9 MB" },
      { name: "lantern-route-map.pdf", meta: "Site map / route • 0.8 MB" },
    ],
  }),
  new OrgEvent({
    id: "EVT-2026-0048",
    type: "Festival",
    description: "Weekend food festival in the old town square.",
    name: "Old Town Food Fair",
    date: "29 Nov 2026",
    jur: "Riverside Shire (UK)",
    submittedBy: "Daniel Ong",
    company: "Pace Events Sdn Bhd",
    status: "SUBMITTED",
    documents: [
      { name: "old-town-food-fair-event-plan.pdf", meta: "Event plan • required • 2.6 MB" },
      { name: "fire-safety-plan.pdf", meta: "Supporting document • 1.1 MB" },
    ],
  }),
  new OrgEvent({
    id: "EVT-2026-0049",
    type: "Street marathon",
    description: "10 km run through the botanic gardens.",
    name: "Botanic Garden 10K",
    date: "6 Dec 2026",
    jur: "Northgate Council (AU)",
    submittedBy: "Daniel Ong",
    company: "Pace Events Sdn Bhd",
    status: "CONFIRM_ITEMS",
    documents: [
      { name: "botanic-garden-10k-event-plan.pdf", meta: "Event plan • required • 2.3 MB" },
      { name: "botanic-route-map.pdf", meta: "Site map / route • 1.2 MB" },
    ],
  }),
  new OrgEvent({
    id: "EVT-2026-0050",
    type: "Night market",
    description: "Night market along the riverbank.",
    name: "Riverbank Night Market",
    date: "4 Dec 2026",
    jur: "Riverside Shire (UK)",
    submittedBy: "Mei Tan",
    company: "Pace Events Sdn Bhd",
    status: "AWAITING_COMPLIANCE",
    documents: [
      { name: "riverbank-night-market-event-plan.pdf", meta: "Event plan • required • 2.0 MB" },
      { name: "stall-layout.pdf", meta: "Site map / route • 1.5 MB" },
    ],
  }),
  new OrgEvent({
    id: "EVT-2026-0051",
    type: "Parade",
    description: "Evening parade through the city centre.",
    name: "City Lights Parade",
    date: "21 Nov 2026",
    jur: "Harbour City Council (MY)",
    submittedBy: "Daniel Ong",
    company: "Pace Events Sdn Bhd",
    status: "CLEARED",
    approvedAt: "21 Nov 2026, 18:40 MYT",
    approvedBy: "A. Rahman",
    organizerSignedAt: "19 Nov 2026, 09:15 MYT",
    certificateId: "CERT-2026-0051",
    documents: [
      { name: "city-lights-parade-event-plan.pdf", meta: "Event plan • required • 3.4 MB" },
      { name: "parade-route-map.pdf", meta: "Site map / route • 1.1 MB" },
    ],
  }),
];

export function buildEventAuditLogs(): Record<string, AuditEntry[]> {
  const logs: Record<string, AuditEntry[]> = {};
  ORG_EVENTS.forEach((event) => {
    const checklist = ORG_CHECKLISTS.find((row) => row.eventId === event.id);
    const entries: AuditEntry[] = [
      {
        id: `${event.id}-submitted`,
        at: "3 Nov 2026, 09:00 MYT",
        actor: event.submittedBy,
        action: "Application submitted",
        detail: `${event.id} • ${event.description ?? event.name}`,
        kind: "SUBMIT",
      },
    ];

    if (event.status !== "SUBMITTED") {
      entries.push({
        id: `${event.id}-assigned`,
        at: "4 Nov 2026, 10:05 MYT",
        actor: "Priya Lim",
        action: "Checklist assigned",
        detail: checklist
          ? `${checklist.checklistName} • ${checklist.version}`
          : "Standard checklist assigned",
        kind: "ASSIGN",
      });
    }

    if (event.status === "CONFIRM_ITEMS") {
      entries.push({
        id: `${event.id}-confirming`,
        at: "4 Nov 2026, 11:00 MYT",
        actor: event.submittedBy,
        action: "Checklist confirmation started",
        detail: "Organizer started confirming checklist items.",
        kind: "CONFIRM",
      });
    }

    if (checklist) {
      const items = allChecklistItems(checklist);
      const rejected = items.find((item) => item.state === "REJECTED");
      const verified = items.filter((item) => item.state === "VERIFIED").length;
      if (rejected) {
        entries.push({
          id: `${event.id}-rejected`,
          at: "6 Nov 2026, 09:20 MYT",
          actor: "A. Rahman",
          action: "Checklist item rejected",
          detail: `${rejected.reason ?? rejected.text} — revised item required.`,
          kind: "REJECT",
        });
      }
      if (event.status === "AWAITING_COMPLIANCE" || event.status === "CLEARED") {
        entries.push({
          id: `${event.id}-compliance-submitted`,
          at: "5 Nov 2026, 14:10 MYT",
          actor: "Priya Lim",
          action: "Checklist submitted for compliance review",
          detail: `${items.length} checklist items sent for verification.`,
          kind: "SUBMIT",
        });
        entries.push({
          id: `${event.id}-verifying`,
          at: "6 Nov 2026, 11:30 MYT",
          actor: "A. Rahman",
          action: "Compliance verification",
          detail: `${verified} of ${items.length} items verified so far.`,
          kind: "VERIFY",
        });
      }
    }

    if (event.status === "CLEARED") {
      entries.push({
        id: `${event.id}-approved`,
        at: event.approvedAt ?? `${event.date}, 16:20 MYT`,
        actor: event.approvedBy ?? "A. Rahman",
        action: "Checklist approved",
        detail: "All checklist items verified by compliance.",
        kind: "APPROVE",
      });
      entries.push({
        id: `${event.id}-certificate`,
        at: event.approvedAt ?? `${event.date}, 16:20 MYT`,
        actor: "EventSafe",
        action: "Release certificate issued",
        detail: event.certificateId,
        kind: "CERTIFICATE",
      });
    }

    logs[event.id] = entries.map((entry) => new AuditEntry(entry));
  });
  return logs;
}

export function buildChecklistAuditLogs(): Record<string, AuditEntry[]> {
  const logs: Record<string, AuditEntry[]> = {};
  for (const checklist of CHECKLISTS) {
    const name = checklist.name;
    const versions = checklist.versions;
    type SortableEntry = AuditEntry & { sort: number };
    const entries: SortableEntry[] = [
      {
        id: `${name}-created`,
        at: "1 Oct 2026, 09:00 MYT",
        actor: "Priya Lim",
        action: "Checklist created",
        detail: `${checklist.type} • ${checklist.jur}`,
        kind: "UPDATE",
        sort: 202610010900,
      },
    ];

    const add = (
      version: ChecklistVersion,
      suffix: string,
      at: string,
      sort: number,
      actor: string,
      action: string,
      kind: AuditKind,
      detail?: string,
    ) => {
      entries.push({
        id: `${version.id}-${suffix}`,
        at,
        actor,
        action,
        kind,
        detail,
        sort,
      });
    };

    for (const version of versions) {
      const draftDetail = "Initial structure drafted.";
      const editDetail = "Sections, item wording and weights reviewed.";
      const submitDetail = "Sent to the Compliance Officer for review.";

      if (version.status === "DRAFT") {
        add(version, "created", "5 Nov 2026, 09:00 MYT", 202611050900,
          "Priya Lim", `Draft ${version.ver} created`, "UPDATE", draftDetail);
        add(version, "edited", "6 Nov 2026, 10:00 MYT", 202611061000,
          "Priya Lim", `Draft ${version.ver} edited`, "UPDATE", editDetail);
        add(version, "saved", "6 Nov 2026, 10:30 MYT", 202611061030,
          "Priya Lim", `Draft ${version.ver} saved`, "UPDATE",
          "Not yet submitted for approval.");
      } else if (version.status === "PENDING_APPROVAL") {
        add(version, "created", "3 Nov 2026, 09:00 MYT", 202611030900,
          "Priya Lim", `Draft ${version.ver} created`, "UPDATE", draftDetail);
        add(version, "edited", "4 Nov 2026, 12:00 MYT", 202611041200,
          "Priya Lim", `Draft ${version.ver} edited`, "UPDATE", editDetail);
        add(version, "SUBMITTED", "5 Nov 2026, 13:40 MYT", 202611051340,
          "Priya Lim", `Version ${version.ver} submitted for approval`, "SUBMIT", submitDetail);
        add(version, "review", "5 Nov 2026, 14:10 MYT", 202611051410,
          "A. Rahman", "Compliance review started", "VERIFY",
          "Compliance Officer opened the submitted version.");
      } else if (version.status === "EFFECTIVE") {
        add(version, "created", "27 Oct 2026, 09:00 MYT", 202610270900,
          "Priya Lim", `Draft ${version.ver} created`, "UPDATE", draftDetail);
        add(version, "edited", "1 Nov 2026, 10:00 MYT", 202611011000,
          "Priya Lim", `Draft ${version.ver} edited`, "UPDATE", editDetail);
        add(version, "SUBMITTED", "2 Nov 2026, 09:30 MYT", 202611020930,
          "Priya Lim", `Version ${version.ver} submitted for approval`, "SUBMIT", submitDetail);
        add(version, "APPROVED", "3 Nov 2026, 14:30 MYT", 202611031430,
          "A. Rahman", `Version ${version.ver} approved`, "APPROVE", version.decision);
        add(version, "PUBLISHED", "3 Nov 2026, 14:45 MYT", 202611031445,
          "Priya Lim", `Version ${version.ver} published`, "PUBLISH",
          "Effective version published to organizers.");
      } else if (version.status === "REJECTED") {
        add(version, "created", "3 Nov 2026, 09:00 MYT", 202611030900,
          "Priya Lim", `Draft ${version.ver} created`, "UPDATE", draftDetail);
        add(version, "edited", "4 Nov 2026, 10:00 MYT", 202611041000,
          "Priya Lim", `Draft ${version.ver} edited`, "UPDATE", editDetail);
        add(version, "SUBMITTED", "5 Nov 2026, 13:40 MYT", 202611051340,
          "Priya Lim", `Version ${version.ver} submitted for approval`, "SUBMIT", submitDetail);
        add(version, "review", "6 Nov 2026, 09:00 MYT", 202611060900,
          "A. Rahman", "Compliance review started", "VERIFY",
          "Compliance Officer opened the submitted version.");
        add(version, "REJECTED", "6 Nov 2026, 09:20 MYT", 202611060920,
          "A. Rahman", `Version ${version.ver} rejected`, "REJECT", version.decision);
      } else {
        add(version, "created", "8 Oct 2026, 09:00 MYT", 202610080900,
          "Priya Lim", `Draft ${version.ver} created`, "UPDATE", draftDetail);
        add(version, "edited", "9 Oct 2026, 10:00 MYT", 202610091000,
          "Priya Lim", `Draft ${version.ver} edited`, "UPDATE", editDetail);
        add(version, "SUBMITTED", "10 Oct 2026, 09:00 MYT", 202610100900,
          "Priya Lim", `Version ${version.ver} submitted for approval`, "SUBMIT", submitDetail);
        add(version, "APPROVED", "12 Oct 2026, 09:00 MYT", 202610120900,
          "A. Rahman", `Version ${version.ver} approved`, "APPROVE", version.decision);
        add(version, "PUBLISHED", "12 Oct 2026, 09:30 MYT", 202610120930,
          "Priya Lim", `Version ${version.ver} published`, "PUBLISH",
          "Effective version published to organizers.");
        add(version, "superseded", "3 Nov 2026, 14:50 MYT", 202611031450,
          "EventSafe", `Version ${version.ver} superseded`, "UPDATE",
          "Replaced by a newer effective version.");
      }
    }

    logs[name] = entries
      .sort((a, b) => a.sort - b.sort)
      .map(({ sort: _sort, ...entry }) => new AuditEntry(entry));
  }

  return logs;
}

