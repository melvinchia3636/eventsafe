// @ts-nocheck
import { AuditAlert, ChecklistAssignment, ChecklistReview } from "../models";
import { BUILDER } from "./checklists";

export const CHECKLIST_REVIEWS: ChecklistReview[] = [
  new ChecklistReview({
    id: "cr-1",
    name: "City Half Marathon",
    version: "v1.0",
    scope: "City Half Marathon",
    summary: "New checklist",
    changedItems: 5,
    submittedBy: "Priya Lim",
    submittedAt: "5 Nov 2026, 13:40 MYT",
    status: "PENDING",
    sections: [
      {
        id: "chr-s1",
        name: "Crowd Management",
        items: [
          {
            id: "chr-1",
            type: "NUMBER",
            text: "Expected peak crowd at any one time",
            weight: 6,
            req: true,
          },
          {
            id: "chr-2",
            type: "YES/NO",
            text: "Crowd barriers placed at all choke points",
            help: "Includes the river bridge turn and finish chute.",
            weight: 8,
            req: true,
          },
          {
            id: "chr-3",
            type: "TEXT",
            text: "Marshal briefing completed",
            help: "Before gates open",
            weight: 5,
            req: true,
          },
        ],
      },
      {
        id: "chr-s2",
        name: "Traffic Control",
        items: [
          {
            id: "chr-4",
            type: "FILE",
            text: "Road closure permit attached",
            weight: 9,
            req: true,
          },
          {
            id: "chr-5",
            type: "YES/NO",
            text: "Traffic management plan agreed with police",
            weight: 8,
            req: true,
          },
        ],
      },
    ],
  }),
  new ChecklistReview({
    id: "cr-2",
    name: "Spring Food Fair",
    version: "v1.0",
    scope: "Spring Food Fair",
    summary: "New checklist",
    changedItems: 5,
    submittedBy: "J. Wong",
    submittedAt: "5 Nov 2026, 19:05 MYT",
    status: "PENDING",
    sections: [
      {
        id: "sff-s1",
        name: "Fire Safety",
        items: [
          {
            id: "sff-1",
            type: "FILE",
            text: "Fire safety plan attached",
            help: "Includes gas cylinder storage",
            weight: 9,
            req: true,
          },
          {
            id: "sff-2",
            type: "YES/NO",
            text: "Extinguishers at every cooking stall",
            weight: 8,
            req: true,
          },
          {
            id: "sff-3",
            type: "NUMBER",
            text: "Maximum gas cylinders per stall",
            weight: 7,
            req: true,
          },
        ],
      },
      {
        id: "sff-s2",
        name: "Crowd & Site",
        items: [
          {
            id: "sff-4",
            type: "NUMBER",
            text: "Minimum aisle width between stalls",
            help: "Metres",
            weight: 6,
            req: true,
          },
          {
            id: "sff-5",
            type: "YES/NO",
            text: "First-aid point staffed for the whole event",
            weight: 7,
            req: true,
          },
        ],
      },
    ],
  }),
  new ChecklistReview({
    id: "cr-3",
    name: "Street Marathon – Harbour City",
    version: "v1.1",
    scope: "All events of this type",
    summary: "Revision of effective v1.0 • 2 items changed",
    changedItems: 2,
    submittedBy: "Priya Lim",
    submittedAt: "6 Nov 2026, 10:35 MYT",
    status: "PENDING",
    sections: BUILDER.sections.map((section) => ({
      id: section.id,
      name: section.name,
      items: section.items.map((item) => ({
        id: item.id,
        type: item.type,
        text: item.text,
        help: item.help,
        weight: item.weight ?? undefined,
        req: item.req,
      })),
    })),
  }),
];

export const CHECKLIST_ASSIGNMENTS: ChecklistAssignment[] = [
  new ChecklistAssignment({
    id: "asg-1",
    appId: "EVT-2026-0027",
    eventDate: "21 Nov 2026",
    checklistName: "Standard Road Event",
    checklistVersion: "v4.2",
    submittedBy: "Priya Lim",
    submittedAt: "5 Nov 2026, 13:40 MYT",
    status: "PENDING",
    customItems: [
      {
        id: "asg-1-crc-1",
        type: "YES/NO",
        code: "CRC-1",
        text: "Extra marshals stationed at the river bridge turn.",
        weight: 8,
        reason: "tight turn on the 10 km course",
      },
      {
        id: "asg-1-crc-2",
        type: "YES/NO",
        code: "CRC-2",
        text: "Ambulance access via the north gate kept clear at all times.",
        weight: 7,
        reason: "single access road",
      },
    ],
  }),
  new ChecklistAssignment({
    id: "asg-2",
    appId: "EVT-2026-0029",
    eventDate: "22 Nov 2026",
    checklistName: "Outdoor Festival over 10,000",
    checklistVersion: "v3.0",
    submittedBy: "J. Wong",
    submittedAt: "5 Nov 2026, 19:05 MYT",
    status: "PENDING",
    customItems: [
      {
        id: "asg-2-crc-1",
        type: "YES/NO",
        code: "CRC-1",
        text: "Open-flame cooking only in the designated zone.",
        weight: 8,
        reason: "covered market stalls",
      },
    ],
  }),
];

export const AUDIT_ALERTS: AuditAlert[] = [];

export const REVIEW_SECTIONS: Record<string, any[]> = {};
for (const review of CHECKLIST_REVIEWS) {
  const sections = (review as any).sections;
  if (sections) {
    REVIEW_SECTIONS[`${review.name}|${review.version}`] = sections;
    delete (review as any).sections;
  }
}
