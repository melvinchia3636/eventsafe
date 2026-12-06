// @ts-nocheck
import { Builder, Checklist, OrgChecklist, ChecklistVersion } from "../models/checklist";

export const BUILDER_ROUTE = "Street Marathon – Harbour City";

export const BUILDER = new Builder({
  name: "Street Marathon – Harbour City",
  eventType: "Street marathon",
  jur: "Harbour City Council (MY)",
  version: "v1.1",
  status: "DRAFT",
  sections: [
    {
      id: "s1",
      name: "Crowd Density",
      items: [
        { id: "i1", type: "NUMBER", text: "Expected peak crowd at any one time", help: "", req: true, weight: 6, rule: "No", effect: "add full weight to risk score", cond: null },
        { id: "i2", type: "YES/NO", text: "Crowd barriers placed at all choke points", help: "Includes the bridge at km 4 and the finish chute.", req: true, weight: 8, rule: "No", effect: "add full weight to risk score", cond: { field: "Expected attendance", op: "is more than", val: "5,000" } },
        { id: "i3", type: "FILE", text: "Upload crowd management plan", help: "", req: true, weight: 7, rule: "No", effect: "add full weight to risk score", cond: null },
        { id: "i4", type: "YES/NO", text: "Marshal briefing held before gates open", help: "At least 30 minutes before start.", req: true, weight: null, rule: "No", effect: "add full weight to risk score", cond: null },
      ],
    },
    {
      id: "s2",
      name: "Fire Safety",
      items: [
        { id: "i5", type: "FILE", text: "Site map with extinguisher locations", help: "", req: true, weight: 7, rule: "No", effect: "add full weight to risk score", cond: null },
        { id: "i6", type: "YES/NO", text: "Gas cylinders used by vendors", help: "", req: true, weight: null, rule: "Yes", effect: "add full weight to risk score", cond: null },
        { id: "i7", type: "TEXT", text: "Name of on-site fire warden", help: "", req: false, weight: 3, rule: "No", effect: "add full weight to risk score", cond: null },
      ],
    },
    {
      id: "s3",
      name: "Traffic Control",
      items: [
        { id: "i8", type: "FILE", text: "Road closure permit", help: "", req: true, weight: 9, rule: "No", effect: "add full weight to risk score", cond: null },
        { id: "i9", type: "YES/NO", text: "Traffic management plan agreed with police", help: "", req: true, weight: 8, rule: "No", effect: "add full weight to risk score", cond: null },
        { id: "i10", type: "MAP PIN", text: "Location of detour signage", help: "", req: false, weight: 2, rule: "No", effect: "add full weight to risk score", cond: null },
      ],
    },
  ],
});

export const CHECKLISTS: Checklist[] = [
  new Checklist({
    name: "Street Marathon – Harbour City",
    type: "Street marathon",
    jur: "Harbour City Council (MY)",
    versions: [
      new ChecklistVersion({ id: "v1", ver: "v1.1", status: "DRAFT", decision: "—" }),
      new ChecklistVersion({ id: "v2", ver: "v1.0", status: "EFFECTIVE", decision: "Approved • A. Rahman • 3 Nov 2026, 14:30 MYT" }),
      new ChecklistVersion({ id: "v3", ver: "v0.9", status: "SUPERSEDED", decision: "Approved • A. Rahman • 12 Oct" }),
    ],
  }),
  new Checklist({
    name: "City Half Marathon",
    type: "Street marathon",
    jur: "Northgate Council (AU)",
    versions: [
      new ChecklistVersion({ id: "v4", ver: "v1.0", status: "PENDING_APPROVAL", decision: "Submitted 5 Nov 2026, 13:40 MYT" }),
    ],
  }),
  new Checklist({
    name: "Spring Food Fair",
    type: "Festival",
    jur: "Riverside Shire (UK)",
    versions: [
      new ChecklistVersion({ id: "v5", ver: "v1.0", status: "PENDING_APPROVAL", decision: "Submitted 5 Nov 2026, 19:05 MYT" }),
    ],
  }),
  new Checklist({
    name: "Night Market – Open Flame Vendors",
    type: "Night market",
    jur: "Riverside Shire (UK)",
    versions: [
      new ChecklistVersion({ id: "v6", ver: "v2.2", status: "REJECTED", decision: "Rejected • “Gas cylinder limit missing”" }),
      new ChecklistVersion({ id: "v7", ver: "v2.1", status: "EFFECTIVE", decision: "Approved • A. Rahman • 28 Sep" }),
    ],
  }),
  new Checklist({
    name: "Standard Road Event",
    type: "Street marathon",
    jur: "All councils",
    versions: [
      new ChecklistVersion({ id: "v8", ver: "v4.2", status: "EFFECTIVE", decision: "Approved • S. Tan • 2 Oct" }),
    ],
  }),
  new Checklist({
    name: "Outdoor Festival over 10,000",
    type: "Festival",
    jur: "All councils",
    versions: [
      new ChecklistVersion({ id: "v9", ver: "v3.0", status: "EFFECTIVE", decision: "Approved • S. Tan • 15 Sep" }),
    ],
  }),
  new Checklist({
    name: "Riverside Street Festival",
    type: "Festival",
    jur: "Riverside Shire (UK)",
    versions: [
      new ChecklistVersion({ id: "v10", ver: "v1.0", status: "REJECTED", decision: "Rejected • “Missing fire safety plan”" }),
    ],
  }),
];


const ORG_CHECKLIST = new OrgChecklist({
  eventId: "EVT-2026-0041",
  checklistName: "Street Marathon – Harbour City",
  version: "v1.0",
  jur: "Harbour City Council (MY)",
  eventDate: "14 Nov 2026, 18:00 MYT",
  sections: [
    {
      id: "oc1",
      name: "Crowd Density",
      items: [
        {
          id: "o-c1", type: "NUMBER", response: "6,500",
          text: "Expected peak crowd declared (6,500)",
          help: "From your application",
          weight: 6,
          state: "VERIFIED",
          confirmedBy: "D. Ong • 5 Nov 2026, 10:02 MYT",
          verifiedBy: "A. Rahman • 5 Nov 2026, 15:40 MYT",
        },
        {
          id: "o-c2", type: "YES/NO", response: "Yes",
          text: "Crowd barriers placed at all choke points",
          help: "Includes km 4 bridge and finish chute",
          weight: 8,
          state: "CONFIRMED",
          confirmedBy: "D. Ong • 6 Nov 2026, 10:14 MYT",
        },
        {
          id: "o-c3", type: "FILE", response: "crowd-management-plan-v2.pdf",
          text: "Crowd management plan on file",
          help: "crowd-management-plan-v2.pdf",
          weight: 7,
          state: "VERIFIED",
          confirmedBy: "D. Ong • 5 Nov 2026, 10:05 MYT",
          verifiedBy: "A. Rahman • 5 Nov 2026, 15:42 MYT",
        },
        {
          id: "o-c4", type: "YES/NO",
          text: "Marshal briefing held before gates open",
          help: "At least 30 minutes before start",
          weight: 5,
          state: "NOT_CONFIRMED",
        },
      ],
    },
    {
      id: "oc2",
      name: "Traffic Control",
      items: [
        {
          id: "o-t1", type: "FILE", response: "road-closure-permit.pdf",
          text: "Road closure permit attached",
          help: "Permit covers 18:00–22:00 only",
          weight: 9,
          state: "REJECTED",
          rejectedBy: "A. Rahman • 6 Nov 2026, 09:20 MYT",
          reason: "Permit covers 18:00–22:00 only",
        },
        {
          id: "o-t2", type: "YES/NO", response: "Yes",
          text: "Traffic management plan agreed with police",
          help: "Signed plan uploaded",
          weight: 8,
          state: "CONFIRMED",
          confirmedBy: "Mei Tan • 6 Nov 2026, 09:58 MYT",
        },
        {
          id: "o-t3", type: "DROPDOWN", options: ["All detour points signed", "Some signs missing", "Not in place"],
          text: "Detour signage in place",
          help: "See route map",
          weight: 2,
          state: "NOT_CONFIRMED",
        },
      ],
    },
    {
      id: "oc3",
      name: "Site & Emergency",
      items: [
        {
          id: "o-s1",
          type: "NUMBER",
          text: "Number of first-aid staff on site",
          help: "Include the event-day number",
          weight: 6,
          state: "NOT_CONFIRMED",
        },
        {
          id: "o-s2",
          type: "TEXT",
          text: "Emergency contact for the event day",
          help: "Name and mobile number",
          weight: 4,
          state: "NOT_CONFIRMED",
        },
        {
          id: "o-s3",
          type: "MAP PIN",
          text: "Assembly point location",
          help: "Pin the nearest safe assembly area",
          weight: 3,
          state: "NOT_CONFIRMED",
        },
        {
          id: "o-s4",
          type: "FILE",
          text: "Latest site inspection photo",
          help: "Attach the most recent inspection image",
          weight: 5,
          state: "NOT_CONFIRMED",
        },
      ],
    },
  ],
  customRiskItems: [
    {
      id: "o-r1", type: "NUMBER", response: "12", code: "CRC-1", weight: 8,
      text: "At least 12 extra crowd marshals between km 3 and km 5.",
      state: "CONFIRMED",
      confirmedBy: "D. Ong • 6 Nov 2026, 10:20 MYT",
    },
    {
      id: "o-r2", type: "YES/NO", code: "CRC-2",
      text: "The event must end and the route reopen by 23:00.",
      state: "NOT_CONFIRMED",
    },
    {
      id: "o-r3", type: "YES/NO", response: "Yes", code: "CRC-3",
      text: "A paramedic team at the finish line for the whole event.",
      state: "VERIFIED",
      confirmedBy: "D. Ong • 5 Nov 2026, 10:30 MYT",
      verifiedBy: "A. Rahman • 5 Nov 2026, 15:50 MYT",
    },
  ],
});


const WATERFRONT_CHECKLIST = new OrgChecklist({
  eventId: "EVT-2026-0045",
  checklistName: "Standard Road Event",
  version: "v2.0",
  jur: "Harbour City Council (MY)",
  eventDate: "22 Nov 2026, 07:00 MYT",
  sections: [
    {
      id: "wc1",
      name: "Route & Traffic",
      items: [
        {
          id: "w-t1",
          type: "FILE",
          response: "road-closure-permit.pdf",
          text: "Road closure permit attached",
          help: "Harbour City Council permit",
          weight: 9,
          state: "VERIFIED",
          confirmedBy: "D. Ong • 10 Nov 2026, 09:10 MYT",
          verifiedBy: "A. Rahman • 11 Nov 2026, 14:20 MYT",
        },
        {
          id: "w-t2",
          type: "YES/NO",
          response: "Yes",
          text: "Route marshals briefed before the start",
          help: "18 marshals across the 5 km loop",
          weight: 7,
          state: "VERIFIED",
          confirmedBy: "D. Ong • 10 Nov 2026, 09:15 MYT",
          verifiedBy: "A. Rahman • 11 Nov 2026, 14:22 MYT",
        },
        {
          id: "w-t3",
          type: "DROPDOWN",
          response: "All detour points signed",
          options: ["All detour points signed", "Some signs missing", "Not in place"],
          text: "Detour signage in place",
          help: "See route map",
          weight: 4,
          state: "CONFIRMED",
          confirmedBy: "Mei Tan • 10 Nov 2026, 16:40 MYT",
        },
      ],
    },
    {
      id: "wc2",
      name: "Medical & Welfare",
      items: [
        {
          id: "w-m1",
          type: "NUMBER",
          response: "4",
          text: "First-aid staff on site",
          help: "Across start, midpoint and finish",
          weight: 8,
          state: "CONFIRMED",
          confirmedBy: "D. Ong • 10 Nov 2026, 09:20 MYT",
        },
        {
          id: "w-m2",
          type: "TEXT",
          response: "Mei Tan • +60 12-345 6789",
          text: "Emergency contact for the event day",
          help: "Name and mobile number",
          weight: 5,
          state: "CONFIRMED",
          confirmedBy: "D. Ong • 10 Nov 2026, 09:22 MYT",
        },
        {
          id: "w-m3",
          type: "MAP PIN",
          response: "Waterfront promenade, gate 3",
          text: "Assembly point location",
          help: "Nearest safe assembly area",
          weight: 3,
          state: "CONFIRMED",
          confirmedBy: "Mei Tan • 10 Nov 2026, 16:45 MYT",
        },
      ],
    },
  ],
  customRiskItems: [
    {
      id: "w-r1",
      type: "YES/NO",
      response: "Yes",
      code: "CRC-1",
      text: "Event must finish before the promenade reopens to the public.",
      state: "VERIFIED",
      confirmedBy: "D. Ong • 10 Nov 2026, 09:25 MYT",
      verifiedBy: "A. Rahman • 11 Nov 2026, 14:25 MYT",
    },
    {
      id: "w-r2",
      type: "TEXT",
      response: "Route reopens by 10:30",
      code: "CRC-2",
      text: "Confirm the route reopening time with council operations.",
      state: "CONFIRMED",
      confirmedBy: "Mei Tan • 10 Nov 2026, 16:50 MYT",
    },
  ],
});


export const SUBMITTED_CHECKLISTS: Record<string, OrgChecklist> = {
  "EVT-2026-0027": new OrgChecklist({
    eventId: "EVT-2026-0027",
    checklistName: "Standard Road Event",
    version: "v4.2",
    jur: "Northgate Council (AU)",
    eventDate: "21 Nov 2026, 07:00 MYT",
    sections: [
      {
        id: "sc1",
        name: "Crowd Management",
        items: [
          {
            id: "sc1-1",
            type: "NUMBER",
            text: "Expected peak crowd declared (3,200)",
            help: "From the application",
            weight: 6,
            response: "3,200",
            state: "VERIFIED",
            confirmedBy: "D. Ong • 5 Nov 2026, 14:10 MYT",
            verifiedBy: "A. Rahman • 6 Nov 2026, 09:15 MYT",
          },
          {
            id: "sc1-2",
            type: "YES/NO",
            text: "Crowd barriers placed at all choke points",
            weight: 8,
            response: "Yes",
            state: "VERIFIED",
            confirmedBy: "D. Ong • 5 Nov 2026, 14:20 MYT",
            verifiedBy: "A. Rahman • 6 Nov 2026, 09:20 MYT",
          },
          {
            id: "sc1-3",
            type: "TEXT",
            text: "Marshal briefing completed",
            help: "Before gates open",
            weight: 5,
            response: "Briefing completed at 05:30 with 18 marshals",
            state: "CONFIRMED",
            confirmedBy: "D. Ong • 6 Nov 2026, 11:20 MYT",
          },
        ],
      },
      {
        id: "sc2",
        name: "Traffic Control",
        items: [
          {
            id: "sc2-1",
            type: "FILE",
            text: "Road closure permit attached",
            help: "road-closure-permit.pdf",
            weight: 9,
            response: "road-closure-permit.pdf",
            state: "VERIFIED",
            confirmedBy: "D. Ong • 5 Nov 2026, 15:00 MYT",
            verifiedBy: "A. Rahman • 6 Nov 2026, 09:40 MYT",
          },
          {
            id: "sc2-2",
            type: "YES/NO",
            text: "Traffic management plan agreed with police",
            weight: 8,
            response: "Yes",
            state: "CONFIRMED",
            confirmedBy: "D. Ong • 6 Nov 2026, 10:05 MYT",
          },
        ],
      },
      {
        id: "sc3",
        name: "Medical",
        items: [
          {
            id: "sc3-1",
            type: "NUMBER",
            text: "First-aid staff on site",
            weight: 6,
            response: "4",
            state: "CONFIRMED",
            confirmedBy: "D. Ong • 6 Nov 2026, 10:30 MYT",
          },
          {
            id: "sc3-2",
            type: "MAP PIN",
            text: "Ambulance access point",
            weight: 4,
            response: "North gate, River Road",
            state: "CONFIRMED",
            confirmedBy: "D. Ong • 6 Nov 2026, 10:35 MYT",
          },
        ],
      },
    ],
    customRiskItems: [],
  }),
};


const KIDS_CHECKLIST = new OrgChecklist({
  eventId: "EVT-2026-0046",
  checklistName: "Standard Road Event",
  version: "v1.0",
  jur: "Northgate Council (AU)",
  eventDate: "8 Nov 2026, 09:00 MYT",
  sections: [
    {
      id: "kc1",
      name: "Crowd & Route",
      items: [
        {
          id: "k-c1",
          type: "YES/NO",
          response: "Yes",
          text: "Crowd barriers placed at all choke points",
          help: "Start and finish chutes",
          weight: 8,
          state: "VERIFIED",
          confirmedBy: "D. Ong • 4 Nov 2026, 10:10 MYT",
          verifiedBy: "A. Rahman • 5 Nov 2026, 09:20 MYT",
        },
        {
          id: "k-c2",
          type: "YES/NO",
          response: "Yes",
          text: "Route marshals briefed before the start",
          help: "12 marshals across the 2 km course",
          weight: 7,
          state: "VERIFIED",
          confirmedBy: "D. Ong • 4 Nov 2026, 10:15 MYT",
          verifiedBy: "A. Rahman • 5 Nov 2026, 09:24 MYT",
        },
        {
          id: "k-c3",
          type: "FILE",
          response: "kids-fun-run-permit.pdf",
          text: "Road closure permit attached",
          help: "Northgate Council permit",
          weight: 9,
          state: "VERIFIED",
          confirmedBy: "D. Ong • 4 Nov 2026, 10:20 MYT",
          verifiedBy: "A. Rahman • 5 Nov 2026, 09:30 MYT",
        },
      ],
    },
    {
      id: "kc2",
      name: "Medical",
      items: [
        {
          id: "k-m1",
          type: "NUMBER",
          response: "2",
          text: "First-aid staff on site",
          help: "Start and finish",
          weight: 6,
          state: "VERIFIED",
          confirmedBy: "D. Ong • 4 Nov 2026, 10:25 MYT",
          verifiedBy: "A. Rahman • 5 Nov 2026, 09:35 MYT",
        },
        {
          id: "k-m2",
          type: "TEXT",
          response: "Daniel Ong • +60 12-345 6789",
          text: "Emergency contact for the event day",
          help: "Name and mobile number",
          weight: 4,
          state: "VERIFIED",
          confirmedBy: "D. Ong • 4 Nov 2026, 10:28 MYT",
          verifiedBy: "A. Rahman • 5 Nov 2026, 09:38 MYT",
        },
      ],
    },
  ],
  customRiskItems: [
    {
      id: "k-r1",
      type: "YES/NO",
      response: "Yes",
      code: "CRC-1",
      text: "Route reopens before school pickup traffic starts.",
      state: "VERIFIED",
      confirmedBy: "D. Ong • 4 Nov 2026, 10:30 MYT",
      verifiedBy: "A. Rahman • 5 Nov 2026, 09:42 MYT",
    },
  ],
});


const BOTANIC_CHECKLIST = new OrgChecklist({
  eventId: "EVT-2026-0049",
  checklistName: "Standard Road Event",
  version: "v2.1",
  jur: "Northgate Council (AU)",
  eventDate: "6 Dec 2026, 07:30 MYT",
  sections: [
    {
      id: "bc1",
      name: "Route & Traffic",
      items: [
        {
          id: "b-t1",
          type: "FILE",
          response: "botanic-10k-permit.pdf",
          text: "Road closure permit attached",
          help: "Northgate Council permit",
          weight: 9,
          state: "REJECTED",
          rejectedBy: "A. Rahman • 21 Nov 2026, 11:05 MYT",
          reason: "Permit expired on 31 Oct; upload the renewed permit.",
        },
        {
          id: "b-t2",
          type: "YES/NO",
          response: "Yes",
          text: "Route marshals briefed before the start",
          help: "14 marshals across the gardens",
          weight: 7,
          state: "VERIFIED",
          confirmedBy: "D. Ong • 18 Nov 2026, 10:10 MYT",
          verifiedBy: "A. Rahman • 19 Nov 2026, 09:20 MYT",
        },
        {
          id: "b-t3",
          type: "YES/NO",
          text: "Detour signage in place",
          help: "See route map",
          weight: 4,
          state: "NOT_CONFIRMED",
        },
      ],
    },
    {
      id: "bc2",
      name: "Medical",
      items: [
        {
          id: "b-m1",
          type: "NUMBER",
          response: "3",
          text: "First-aid staff on site",
          help: "Start, midpoint and finish",
          weight: 6,
          state: "CONFIRMED",
          confirmedBy: "D. Ong • 18 Nov 2026, 10:15 MYT",
        },
      ],
    },
  ],
  customRiskItems: [
    {
      id: "b-r1",
      type: "YES/NO",
      code: "CRC-1",
      text: "Event must finish before the gardens open to the public.",
      state: "NOT_CONFIRMED",
    },
  ],
});

const RIVERBANK_CHECKLIST = new OrgChecklist({
  eventId: "EVT-2026-0050",
  checklistName: "Night Market Safety",
  version: "v1.3",
  jur: "Riverside Shire (UK)",
  eventDate: "4 Dec 2026, 17:00 MYT",
  sections: [
    {
      id: "rc1",
      name: "Fire Safety",
      items: [
        {
          id: "r-f1",
          type: "FILE",
          response: "riverbank-fire-plan.pdf",
          text: "Fire safety plan attached",
          help: "Includes gas cylinder storage",
          weight: 9,
          state: "VERIFIED",
          confirmedBy: "Mei Tan • 20 Nov 2026, 11:10 MYT",
          verifiedBy: "A. Rahman • 21 Nov 2026, 10:05 MYT",
        },
        {
          id: "r-f2",
          type: "YES/NO",
          response: "Yes",
          text: "Extinguishers at every stall",
          help: "Checked before opening",
          weight: 8,
          state: "VERIFIED",
          confirmedBy: "Mei Tan • 20 Nov 2026, 11:15 MYT",
          verifiedBy: "A. Rahman • 21 Nov 2026, 10:08 MYT",
        },
      ],
    },
    {
      id: "rc2",
      name: "Operations",
      items: [
        {
          id: "r-o1",
          type: "FILE",
          response: "stall-layout.pdf",
          text: "Stall layout approved",
          help: "Aisles at least 3 m wide",
          weight: 6,
          state: "CONFIRMED",
          confirmedBy: "Mei Tan • 20 Nov 2026, 11:20 MYT",
        },
        {
          id: "r-o2",
          type: "NUMBER",
          response: "2",
          text: "Medical point staffed",
          help: "Two first-aiders on site",
          weight: 7,
          state: "CONFIRMED",
          confirmedBy: "Mei Tan • 20 Nov 2026, 11:25 MYT",
        },
      ],
    },
  ],
  customRiskItems: [
    {
      id: "r-r1",
      type: "YES/NO",
      response: "Yes",
      code: "CRC-1",
      text: "Market closes and stalls are cleared by 23:00.",
      state: "CONFIRMED",
      confirmedBy: "Mei Tan • 20 Nov 2026, 11:30 MYT",
    },
  ],
});

const CITYLIGHTS_CHECKLIST = new OrgChecklist({
  eventId: "EVT-2026-0051",
  checklistName: "Parade Safety",
  version: "v1.2",
  jur: "Harbour City Council (MY)",
  eventDate: "21 Nov 2026, 19:00 MYT",
  sections: [
    {
      id: "cc1",
      name: "Parade",
      items: [
        {
          id: "c-p1",
          type: "FILE",
          response: "city-lights-permit.pdf",
          text: "Route permit attached",
          help: "Harbour City Council permit",
          weight: 9,
          state: "VERIFIED",
          confirmedBy: "D. Ong • 19 Nov 2026, 09:15 MYT",
          verifiedBy: "A. Rahman • 19 Nov 2026, 16:10 MYT",
        },
        {
          id: "c-p2",
          type: "YES/NO",
          response: "Yes",
          text: "Marshals briefed before the start",
          help: "20 marshals along the route",
          weight: 7,
          state: "VERIFIED",
          confirmedBy: "D. Ong • 19 Nov 2026, 09:20 MYT",
          verifiedBy: "A. Rahman • 19 Nov 2026, 16:12 MYT",
        },
      ],
    },
    {
      id: "cc2",
      name: "Safety",
      items: [
        {
          id: "c-s1",
          type: "YES/NO",
          response: "Yes",
          text: "Crowd barriers at viewing points",
          help: "Includes the town hall steps",
          weight: 8,
          state: "VERIFIED",
          confirmedBy: "D. Ong • 19 Nov 2026, 09:25 MYT",
          verifiedBy: "A. Rahman • 19 Nov 2026, 16:15 MYT",
        },
        {
          id: "c-s2",
          type: "TEXT",
          response: "Daniel Ong • +60 12-345 6789",
          text: "Emergency contact for the event day",
          help: "Name and mobile number",
          weight: 4,
          state: "VERIFIED",
          confirmedBy: "D. Ong • 19 Nov 2026, 09:28 MYT",
          verifiedBy: "A. Rahman • 19 Nov 2026, 16:18 MYT",
        },
      ],
    },
  ],
  customRiskItems: [
    {
      id: "c-r1",
      type: "YES/NO",
      response: "Yes",
      code: "CRC-1",
      text: "Float engines are switched off by 22:00.",
      state: "VERIFIED",
      confirmedBy: "D. Ong • 19 Nov 2026, 09:30 MYT",
      verifiedBy: "A. Rahman • 19 Nov 2026, 16:20 MYT",
    },
  ],
});

export const ORG_CHECKLISTS: OrgChecklist[] = [
  ORG_CHECKLIST,
  WATERFRONT_CHECKLIST,
  KIDS_CHECKLIST,
  BOTANIC_CHECKLIST,
  RIVERBANK_CHECKLIST,
  CITYLIGHTS_CHECKLIST,
];




export function allChecklistItems(checklist: OrgChecklist) {
  return [
    ...checklist.sections.flatMap((section) => section.items),
    ...checklist.customRiskItems,
  ];
}

