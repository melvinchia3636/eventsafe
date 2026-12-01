export type Role = "cs" | "org" | "co";

export interface User {
  email: string;
  initials: string;
  name: string;
  role: string;
  roleName: string;
  company?: string;
}

export type AppStage = "new" | "assigning" | "awaiting" | "published";

export interface AppRow {
  id: string;
  type: string;
  name: string;
  company: string;
  jur: string;
  submitted: string;
  docs: number;
  stage: AppStage;
  wait: number;
  assignee: string | null;
  done?: string;
}

export interface DocRow {
  name: string;
  meta: string;
}

export interface Suggestion {
  id: string;
  name: string;
  meta: string;
  why: string;
}

export interface RiskItem {
  id: string;
  text: string;
  weight: number;
  reason: string;
}

export interface AppDetail {
  by: string;
  when: string;
  details: [string, string][];
  docs: DocRow[];
  suggestions: Suggestion[];
  choice: string;
  crc: RiskItem[];
}

export interface Condition {
  field: string;
  op: string;
  val: string;
}

export interface DraftItem {
  id: string;
  type: string;
  text: string;
  help: string;
  req: boolean;
  weight: number | null;
  rule: string;
  effect: string;
  cond: Condition | null;
}

export interface BuilderSection {
  id: string;
  name: string;
  items: DraftItem[];
}

export type BuilderStatus = "DRAFT" | "PENDING" | "APPROVED";

export interface Builder {
  /** Stable key used by the builder route, unaffected by renaming the display name. */
  routeName: string;
  name: string;
  eventType: string;
  jur: string;
  version: string;
  status: BuilderStatus;
  selected: string | null;
  sections: BuilderSection[];
}

export type VersionStatus =
  | "Draft"
  | "Effective"
  | "Pending approval"
  | "Rejected"
  | "Superseded";

export interface Version {
  id: string;
  name: string;
  type: string;
  jur: string;
  ver: string;
  status: VersionStatus;
  decision: string;
}


export type OrgEventStatus = "submitted" | "confirm-items" | "awaiting-compliance" | "cleared";

export interface OrgEvent {
  id: string;
  reference: string;
  name: string;
  type?: string;
  description?: string;
  date: string;
  jur: string;
  submittedBy: string;
  status: OrgEventStatus;
  approvedAt?: string;
  approvedBy?: string;
  organizerSignedAt?: string;
  certificateId?: string;
  documents?: DocRow[];
}

export type OrgItemState = "not-confirmed" | "confirmed" | "verified" | "rejected";

export interface OrgChecklistItem {
  id: string;
  text: string;
  help?: string;
  weight?: number;
  type: string;
  code?: string;
  options?: string[];
  response?: string;
  state: OrgItemState;
  confirmedBy?: string;
  verifiedBy?: string;
  rejectedBy?: string;
  reason?: string;
}

export interface OrgChecklistSection {
  id: string;
  name: string;
  items: OrgChecklistItem[];
}

export interface OrgChecklist {
  eventId: string;
  checklistName: string;
  version: string;
  jur: string;
  eventDate: string;
  sections: OrgChecklistSection[];
  customRiskItems: OrgChecklistItem[];
}

export type AuditKind =
  | "submit"
  | "assign"
  | "confirm"
  | "verify"
  | "reject"
  | "approve"
  | "publish"
  | "update"
  | "certificate";

export interface AuditEntry {
  id: string;
  at: string;
  actor: string;
  action: string;
  detail?: string;
  kind: AuditKind;
}

export interface ReviewItem {
  id: string;
  type: string;
  text: string;
  help?: string;
  weight?: number;
  req?: boolean;
  code?: string;
  reason?: string;
}

export interface ReviewSection {
  id: string;
  name: string;
  items: ReviewItem[];
}

export type ReviewStatus = "pending" | "approved" | "rejected";

export interface ComplianceReview {
  id: string;
  name: string;
  type: string;
  jur: string;
  version: string;
  scope: string;
  summary: string;
  changedItems: number;
  submittedBy: string;
  submittedAt: string;
  waitingHours: number;
  status: ReviewStatus;
  decision?: string;
  sections: ReviewSection[];
}

export interface ChecklistAssignment {
  id: string;
  appId: string;
  eventName: string;
  company: string;
  eventDate?: string;
  jur: string;
  checklistName: string;
  checklistVersion: string;
  submittedBy: string;
  submittedAt: string;
  waitingHours: number;
  status: ReviewStatus;
  decision?: string;
  customItems: ReviewItem[];
}

export interface AuditAlert {
  id: string;
  title: string;
  detail: string;
  entity: string;
  group: string;
  at: string;
  resolvedAt?: string;
}

export interface SeedState {
  role: Role | null;
  apps: AppRow[];
  appDetail: AppDetail;
  builder: Builder;
  versions: Version[];
  orgEvents: OrgEvent[];
  orgChecklists: OrgChecklist[];
  submittedChecklists: Record<string, OrgChecklist>;
  eventAuditLogs: Record<string, AuditEntry[]>;
  checklistAuditLogs: Record<string, AuditEntry[]>;
  complianceReviews: ComplianceReview[];
  checklistAssignments: ChecklistAssignment[];
  auditAlerts: AuditAlert[];
  notifications: Record<Role, string[]>;
}

export const USERS: Record<Role, User> = {
  cs: {
    email: "priya.lim@civicagov.com",
    initials: "PL",
    name: "Priya Lim",
    role: "CONTENT SPECIALIST",
    roleName: "Content Specialist",
  },
  org: {
    email: "daniel.ong@paceevents.com.my",
    initials: "DO",
    name: "Daniel Ong",
    role: "EVENT ORGANIZER",
    roleName: "Event Organizer",
    company: "Pace Events Sdn Bhd",
  },
  co: {
    email: "aisha.rahman@civicagov.com",
    initials: "AR",
    name: "Aisha Rahman",
    role: "COMPLIANCE OFFICER",
    roleName: "Compliance Officer",
  },
};

const APPS: AppRow[] = [
  { id: "EVT-2026-0041", type: "Street marathon", name: "Harbour City Night Run", company: "Pace Events Sdn Bhd", jur: "Harbour City Council (MY)", submitted: "Tue 3 Nov, 09:12", docs: 4, stage: "new", wait: 2, assignee: null },
  { id: "EVT-2026-0042", type: "Night market", name: "Riverside Friday Market", company: "Kaur Markets Ltd", jur: "Riverside Shire (UK)", submitted: "Fri 6 Nov, 07:40", docs: 3, stage: "new", wait: 3, assignee: null },
  { id: "EVT-2026-0043", type: "Festival", name: "Lantern Walk 2026", company: "Lantern Trust", jur: "Northgate Council (AU)", submitted: "Fri 6 Nov, 10:05", docs: 2, stage: "new", wait: 1, assignee: null },
  { id: "EVT-2026-0031", type: "Festival", name: "Bayfront Music Festival", company: "Sound Co. Sdn Bhd", jur: "Harbour City Council (MY)", submitted: "Thu 5 Nov, 08:30", docs: 6, stage: "assigning", wait: 26, assignee: "PL" },
  { id: "EVT-2026-0036", type: "Night market", name: "Old Town Night Market", company: "M. Hassan Events", jur: "Northgate Council (AU)", submitted: "Thu 5 Nov, 19:10", docs: 3, stage: "assigning", wait: 15, assignee: "JW" },
  { id: "EVT-2026-0038", type: "Parade", name: "Community Day Parade", company: "Rotary Club", jur: "Riverside Shire (UK)", submitted: "Fri 6 Nov, 01:20", docs: 2, stage: "assigning", wait: 9, assignee: "PL" },
  { id: "EVT-2026-0027", type: "Street marathon", name: "City Half Marathon", company: "RunWell Ltd", jur: "Northgate Council (AU)", submitted: "Thu 5 Nov, 13:00", docs: 5, stage: "awaiting", wait: 21, assignee: "AR" },
  { id: "EVT-2026-0029", type: "Festival", name: "Spring Food Fair", company: "Eat Local", jur: "Riverside Shire (UK)", submitted: "Thu 5 Nov, 18:45", docs: 4, stage: "awaiting", wait: 16, assignee: "AR" },
  { id: "EVT-2026-0019", type: "Night market", name: "Harbour Lights Market", company: "K. Lee Trading", jur: "Harbour City Council (MY)", submitted: "Wed 4 Nov, 10:00", docs: 3, stage: "published", wait: 15, assignee: "JW", done: "Done in 15h · v2.1" },
  { id: "EVT-2026-0022", type: "Fun run", name: "Kids Fun Run", company: "Northgate School PTA", jur: "Northgate Council (AU)", submitted: "Wed 4 Nov, 14:30", docs: 2, stage: "published", wait: 20, assignee: "PL", done: "Done in 20h · v1.0" },
];

const DETAIL: AppDetail = {
  by: "Daniel Ong",
  when: "Tue 3 Nov 2026, 09:12 MYT",
  details: [
    ["Event type", "Street marathon (10 km)"],
    ["Date and time", "Sat 14 Nov 2026, 18:00–23:00 MYT"],
    ["Venue / route", "Waterfront loop, Harbour City"],
    ["Expected attendance", "6,500 at peak"],
    ["Jurisdiction", "Harbour City Council · Malaysia"],
    ["Organizer notes", "Route crosses a live tram line at km 4; event ends after dark."],
  ],
  docs: [
    { name: "event-plan-harbour-night-run.pdf", meta: "Event plan · required · 3.1 MB" },
    { name: "route-map-10km.pdf", meta: "Site map / route · 1.8 MB" },
    { name: "crowd-management-plan-v2.pdf", meta: "Supporting document · 2.4 MB" },
    { name: "public-liability-insurance.pdf", meta: "Supporting document · 0.6 MB" },
  ],
  suggestions: [
    { id: "sm-hc", name: "Street Marathon – Harbour City", meta: "v1.0 · EFFECTIVE · Harbour City Council", why: "Same event type and jurisdiction" },
    { id: "sre", name: "Standard Road Event", meta: "v4.2 · EFFECTIVE · all councils", why: "Same event type, general version" },
  ],
  choice: "Street Marathon – Harbour City",
  crc: [
    { id: "CRC-1", text: "At least 12 extra crowd marshals between km 3 and km 5.", weight: 8, reason: "tram crossing at km 4" },
    { id: "CRC-2", text: "Event must end and the route reopen by 23:00.", weight: 6, reason: "road closure limit" },
    { id: "CRC-3", text: "Paramedic team at the finish line for the whole event.", weight: 9, reason: "crowd over 5,000" },
  ],
};

const BUILDER: Builder = {
  routeName: "Street Marathon – Harbour City",
  name: "Street Marathon – Harbour City",
  eventType: "Street marathon",
  jur: "Harbour City Council (MY)",
  version: "v1.1",
  status: "DRAFT",
  selected: "i2",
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
};

const VERSIONS: Version[] = [
  { id: "v1", name: "Street Marathon – Harbour City", type: "Street marathon", jur: "Harbour City Council (MY)", ver: "v1.1", status: "Draft", decision: "—" },
  { id: "v2", name: "Street Marathon – Harbour City", type: "Street marathon", jur: "Harbour City Council (MY)", ver: "v1.0", status: "Effective", decision: "Approved · A. Rahman · 3 Nov 14:30 MYT" },
  { id: "v3", name: "Street Marathon – Harbour City", type: "Street marathon", jur: "Harbour City Council (MY)", ver: "v0.9", status: "Superseded", decision: "Approved · A. Rahman · 12 Oct" },
  { id: "v4", name: "City Half Marathon", type: "Street marathon", jur: "Northgate Council (AU)", ver: "v1.0", status: "Pending approval", decision: "Submitted 5 Nov 13:40 MYT" },
  { id: "v5", name: "Spring Food Fair", type: "Festival", jur: "Riverside Shire (UK)", ver: "v1.0", status: "Pending approval", decision: "Submitted 5 Nov 19:05 MYT" },
  { id: "v6", name: "Night Market – Open Flame Vendors", type: "Night market", jur: "Riverside Shire (UK)", ver: "v2.2", status: "Rejected", decision: "Rejected · “Gas cylinder limit missing”" },
  { id: "v7", name: "Night Market – Open Flame Vendors", type: "Night market", jur: "Riverside Shire (UK)", ver: "v2.1", status: "Effective", decision: "Approved · A. Rahman · 28 Sep" },
  { id: "v8", name: "Standard Road Event", type: "Street marathon", jur: "All councils", ver: "v4.2", status: "Effective", decision: "Approved · S. Tan · 2 Oct" },
  { id: "v9", name: "Outdoor Festival over 10,000", type: "Festival", jur: "All councils", ver: "v3.0", status: "Effective", decision: "Approved · S. Tan · 15 Sep" },
  { id: "v10", name: "Riverside Street Festival", type: "Festival", jur: "Riverside Shire (UK)", ver: "v1.0", status: "Rejected", decision: "Rejected · “Missing fire safety plan”" },
];


const ORG_EVENTS: OrgEvent[] = [
  {
    id: "org-1",
    reference: "EVT-2026-0041",
    type: "Street marathon",
    description: "10 km night run along the waterfront loop.",
    name: "Harbour City Night Run",
    date: "Sat 14 Nov 2026",
    jur: "Harbour City Council (MY)",
    submittedBy: "Daniel Ong",
    status: "confirm-items",
    documents: [
      { name: "event-plan-harbour-night-run.pdf", meta: "Event plan · required · 3.1 MB" },
      { name: "route-map-10km.pdf", meta: "Site map / route · 1.8 MB" },
      { name: "crowd-management-plan-v2.pdf", meta: "Supporting document · 2.4 MB" },
      { name: "public-liability-insurance.pdf", meta: "Supporting document · 0.6 MB" },
    ],
  },
  {
    id: "org-2",
    reference: "EVT-2026-0044",
    type: "Night market",
    description: "Evening street-food market in the harbour district.",
    name: "Harbour Lights Market",
    date: "Fri 20 Nov 2026",
    jur: "Harbour City Council (MY)",
    submittedBy: "Mei Tan",
    status: "submitted",
    documents: [
      { name: "harbour-lights-market-event-plan.pdf", meta: "Event plan · required · 2.2 MB" },
      { name: "fire-safety-plan.pdf", meta: "Supporting document · 1.1 MB" },
    ],
  },
  {
    id: "org-3",
    reference: "EVT-2026-0045",
    type: "Fun run",
    description: "5 km fun run along the promenade.",
    name: "Waterfront 5K",
    date: "Sun 22 Nov 2026",
    jur: "Harbour City Council (MY)",
    submittedBy: "Daniel Ong",
    status: "awaiting-compliance",
    documents: [
      { name: "waterfront-5k-event-plan.pdf", meta: "Event plan · required · 2.8 MB" },
    ],
  },
  {
    id: "org-4",
    reference: "EVT-2026-0046",
    type: "Fun run",
    description: "2 km family run for school and community groups.",
    name: "Kids Fun Run",
    date: "Sun 8 Nov 2026",
    jur: "Northgate Council (AU)",
    submittedBy: "Daniel Ong",
    status: "cleared",
    approvedAt: "Fri 6 Nov 2026, 16:20 MYT",
    approvedBy: "A. Rahman",
    organizerSignedAt: "Wed 4 Nov 2026, 10:30 MYT",
    certificateId: "CERT-2026-0046",
    documents: [
      { name: "kids-fun-run-event-plan.pdf", meta: "Event plan · required · 1.4 MB" },
    ],
  },
  {
    id: "org-5",
    reference: "EVT-2026-0047",
    type: "Parade",
    description: "Lantern parade around the lake promenade.",
    name: "Lakeside Lantern Parade",
    date: "Sat 28 Nov 2026",
    jur: "Harbour City Council (MY)",
    submittedBy: "Mei Tan",
    status: "submitted",
    documents: [
      { name: "lakeside-lantern-parade-event-plan.pdf", meta: "Event plan · required · 1.9 MB" },
      { name: "lantern-route-map.pdf", meta: "Site map / route · 0.8 MB" },
    ],
  },
  {
    id: "org-6",
    reference: "EVT-2026-0048",
    type: "Festival",
    description: "Weekend food festival in the old town square.",
    name: "Old Town Food Fair",
    date: "Sun 29 Nov 2026",
    jur: "Riverside Shire (UK)",
    submittedBy: "Daniel Ong",
    status: "submitted",
    documents: [
      { name: "old-town-food-fair-event-plan.pdf", meta: "Event plan · required · 2.6 MB" },
      { name: "fire-safety-plan.pdf", meta: "Supporting document · 1.1 MB" },
    ],
  },
  {
    id: "org-7",
    reference: "EVT-2026-0049",
    type: "Street marathon",
    description: "10 km run through the botanic gardens.",
    name: "Botanic Garden 10K",
    date: "Sun 6 Dec 2026",
    jur: "Northgate Council (AU)",
    submittedBy: "Daniel Ong",
    status: "confirm-items",
    documents: [
      { name: "botanic-garden-10k-event-plan.pdf", meta: "Event plan · required · 2.3 MB" },
      { name: "botanic-route-map.pdf", meta: "Site map / route · 1.2 MB" },
    ],
  },
  {
    id: "org-8",
    reference: "EVT-2026-0050",
    type: "Night market",
    description: "Night market along the riverbank.",
    name: "Riverbank Night Market",
    date: "Fri 4 Dec 2026",
    jur: "Riverside Shire (UK)",
    submittedBy: "Mei Tan",
    status: "awaiting-compliance",
    documents: [
      { name: "riverbank-night-market-event-plan.pdf", meta: "Event plan · required · 2.0 MB" },
      { name: "stall-layout.pdf", meta: "Site map / route · 1.5 MB" },
    ],
  },
  {
    id: "org-9",
    reference: "EVT-2026-0051",
    type: "Parade",
    description: "Evening parade through the city centre.",
    name: "City Lights Parade",
    date: "Sat 21 Nov 2026",
    jur: "Harbour City Council (MY)",
    submittedBy: "Daniel Ong",
    status: "cleared",
    approvedAt: "Sat 21 Nov 2026, 18:40 MYT",
    approvedBy: "A. Rahman",
    organizerSignedAt: "Thu 19 Nov 2026, 09:15 MYT",
    certificateId: "CERT-2026-0051",
    documents: [
      { name: "city-lights-parade-event-plan.pdf", meta: "Event plan · required · 3.4 MB" },
      { name: "parade-route-map.pdf", meta: "Site map / route · 1.1 MB" },
    ],
  },
];

const ORG_CHECKLIST: OrgChecklist = {
  eventId: "org-1",
  checklistName: "Street Marathon – Harbour City",
  version: "v1.0",
  jur: "Harbour City Council (MY)",
  eventDate: "Sat 14 Nov 2026, 18:00 MYT",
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
          state: "verified",
          confirmedBy: "D. Ong · 5 Nov 10:02",
          verifiedBy: "A. Rahman · 5 Nov 15:40",
        },
        {
          id: "o-c2", type: "YES/NO", response: "Yes",
          text: "Crowd barriers placed at all choke points",
          help: "Includes km 4 bridge and finish chute",
          weight: 8,
          state: "confirmed",
          confirmedBy: "D. Ong · 6 Nov 10:14",
        },
        {
          id: "o-c3", type: "FILE", response: "crowd-management-plan-v2.pdf",
          text: "Crowd management plan on file",
          help: "crowd-management-plan-v2.pdf",
          weight: 7,
          state: "verified",
          confirmedBy: "D. Ong · 5 Nov 10:05",
          verifiedBy: "A. Rahman · 5 Nov 15:42",
        },
        {
          id: "o-c4", type: "YES/NO",
          text: "Marshal briefing held before gates open",
          help: "At least 30 minutes before start",
          weight: 5,
          state: "not-confirmed",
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
          state: "rejected",
          rejectedBy: "A. Rahman · 6 Nov 09:20",
          reason: "Permit covers 18:00–22:00 only",
        },
        {
          id: "o-t2", type: "YES/NO", response: "Yes",
          text: "Traffic management plan agreed with police",
          help: "Signed plan uploaded",
          weight: 8,
          state: "confirmed",
          confirmedBy: "Mei Tan · 6 Nov 09:58",
        },
        {
          id: "o-t3", type: "DROPDOWN", options: ["All detour points signed", "Some signs missing", "Not in place"],
          text: "Detour signage in place",
          help: "See route map",
          weight: 2,
          state: "not-confirmed",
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
          state: "not-confirmed",
        },
        {
          id: "o-s2",
          type: "TEXT",
          text: "Emergency contact for the event day",
          help: "Name and mobile number",
          weight: 4,
          state: "not-confirmed",
        },
        {
          id: "o-s3",
          type: "MAP PIN",
          text: "Assembly point location",
          help: "Pin the nearest safe assembly area",
          weight: 3,
          state: "not-confirmed",
        },
        {
          id: "o-s4",
          type: "FILE",
          text: "Latest site inspection photo",
          help: "Attach the most recent inspection image",
          weight: 5,
          state: "not-confirmed",
        },
      ],
    },
  ],
  customRiskItems: [
    {
      id: "o-r1", type: "NUMBER", response: "12", code: "CRC-1", weight: 8,
      text: "At least 12 extra crowd marshals between km 3 and km 5.",
      state: "confirmed",
      confirmedBy: "D. Ong · 6 Nov 10:20",
    },
    {
      id: "o-r2", type: "YES/NO", code: "CRC-2",
      text: "The event must end and the route reopen by 23:00.",
      state: "not-confirmed",
    },
    {
      id: "o-r3", type: "YES/NO", response: "Yes", code: "CRC-3",
      text: "A paramedic team at the finish line for the whole event.",
      state: "verified",
      confirmedBy: "D. Ong · 5 Nov 10:30",
      verifiedBy: "A. Rahman · 5 Nov 15:50",
    },
  ],
};


const WATERFRONT_CHECKLIST: OrgChecklist = {
  eventId: "org-3",
  checklistName: "Standard Road Event",
  version: "v2.0",
  jur: "Harbour City Council (MY)",
  eventDate: "Sun 22 Nov 2026, 07:00 MYT",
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
          state: "verified",
          confirmedBy: "D. Ong · 10 Nov 09:10",
          verifiedBy: "A. Rahman · 11 Nov 14:20",
        },
        {
          id: "w-t2",
          type: "YES/NO",
          response: "Yes",
          text: "Route marshals briefed before the start",
          help: "18 marshals across the 5 km loop",
          weight: 7,
          state: "verified",
          confirmedBy: "D. Ong · 10 Nov 09:15",
          verifiedBy: "A. Rahman · 11 Nov 14:22",
        },
        {
          id: "w-t3",
          type: "DROPDOWN",
          response: "All detour points signed",
          options: ["All detour points signed", "Some signs missing", "Not in place"],
          text: "Detour signage in place",
          help: "See route map",
          weight: 4,
          state: "confirmed",
          confirmedBy: "Mei Tan · 10 Nov 16:40",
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
          state: "confirmed",
          confirmedBy: "D. Ong · 10 Nov 09:20",
        },
        {
          id: "w-m2",
          type: "TEXT",
          response: "Mei Tan · +60 12-345 6789",
          text: "Emergency contact for the event day",
          help: "Name and mobile number",
          weight: 5,
          state: "confirmed",
          confirmedBy: "D. Ong · 10 Nov 09:22",
        },
        {
          id: "w-m3",
          type: "MAP PIN",
          response: "Waterfront promenade, gate 3",
          text: "Assembly point location",
          help: "Nearest safe assembly area",
          weight: 3,
          state: "confirmed",
          confirmedBy: "Mei Tan · 10 Nov 16:45",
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
      state: "verified",
      confirmedBy: "D. Ong · 10 Nov 09:25",
      verifiedBy: "A. Rahman · 11 Nov 14:25",
    },
    {
      id: "w-r2",
      type: "TEXT",
      response: "Route reopens by 10:30",
      code: "CRC-2",
      text: "Confirm the route reopening time with council operations.",
      state: "confirmed",
      confirmedBy: "Mei Tan · 10 Nov 16:50",
    },
  ],
};


const SUBMITTED_CHECKLISTS: Record<string, OrgChecklist> = {
  "EVT-2026-0027": {
    eventId: "EVT-2026-0027",
    checklistName: "Standard Road Event",
    version: "v4.2",
    jur: "Northgate Council (AU)",
    eventDate: "Sat 21 Nov 2026, 07:00 MYT",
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
            state: "verified",
            confirmedBy: "D. Ong · 5 Nov 14:10",
            verifiedBy: "A. Rahman · 6 Nov 09:15",
          },
          {
            id: "sc1-2",
            type: "YES/NO",
            text: "Crowd barriers placed at all choke points",
            weight: 8,
            response: "Yes",
            state: "verified",
            confirmedBy: "D. Ong · 5 Nov 14:20",
            verifiedBy: "A. Rahman · 6 Nov 09:20",
          },
          {
            id: "sc1-3",
            type: "TEXT",
            text: "Marshal briefing completed",
            help: "Before gates open",
            weight: 5,
            response: "Briefing completed at 05:30 with 18 marshals",
            state: "confirmed",
            confirmedBy: "D. Ong · 6 Nov 11:20",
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
            state: "verified",
            confirmedBy: "D. Ong · 5 Nov 15:00",
            verifiedBy: "A. Rahman · 6 Nov 09:40",
          },
          {
            id: "sc2-2",
            type: "YES/NO",
            text: "Traffic management plan agreed with police",
            weight: 8,
            response: "Yes",
            state: "confirmed",
            confirmedBy: "D. Ong · 6 Nov 10:05",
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
            state: "confirmed",
            confirmedBy: "D. Ong · 6 Nov 10:30",
          },
          {
            id: "sc3-2",
            type: "MAP PIN",
            text: "Ambulance access point",
            weight: 4,
            response: "North gate, River Road",
            state: "confirmed",
            confirmedBy: "D. Ong · 6 Nov 10:35",
          },
        ],
      },
    ],
    customRiskItems: [],
  },
};


const KIDS_CHECKLIST: OrgChecklist = {
  eventId: "org-4",
  checklistName: "Standard Road Event",
  version: "v1.0",
  jur: "Northgate Council (AU)",
  eventDate: "Sun 8 Nov 2026, 09:00 MYT",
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
          state: "verified",
          confirmedBy: "D. Ong · 4 Nov 10:10",
          verifiedBy: "A. Rahman · 5 Nov 09:20",
        },
        {
          id: "k-c2",
          type: "YES/NO",
          response: "Yes",
          text: "Route marshals briefed before the start",
          help: "12 marshals across the 2 km course",
          weight: 7,
          state: "verified",
          confirmedBy: "D. Ong · 4 Nov 10:15",
          verifiedBy: "A. Rahman · 5 Nov 09:24",
        },
        {
          id: "k-c3",
          type: "FILE",
          response: "kids-fun-run-permit.pdf",
          text: "Road closure permit attached",
          help: "Northgate Council permit",
          weight: 9,
          state: "verified",
          confirmedBy: "D. Ong · 4 Nov 10:20",
          verifiedBy: "A. Rahman · 5 Nov 09:30",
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
          state: "verified",
          confirmedBy: "D. Ong · 4 Nov 10:25",
          verifiedBy: "A. Rahman · 5 Nov 09:35",
        },
        {
          id: "k-m2",
          type: "TEXT",
          response: "Daniel Ong · +60 12-345 6789",
          text: "Emergency contact for the event day",
          help: "Name and mobile number",
          weight: 4,
          state: "verified",
          confirmedBy: "D. Ong · 4 Nov 10:28",
          verifiedBy: "A. Rahman · 5 Nov 09:38",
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
      state: "verified",
      confirmedBy: "D. Ong · 4 Nov 10:30",
      verifiedBy: "A. Rahman · 5 Nov 09:42",
    },
  ],
};


const BOTANIC_CHECKLIST: OrgChecklist = {
  eventId: "org-7",
  checklistName: "Standard Road Event",
  version: "v2.1",
  jur: "Northgate Council (AU)",
  eventDate: "Sun 6 Dec 2026, 07:30 MYT",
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
          state: "rejected",
          rejectedBy: "A. Rahman · 21 Nov 11:05",
          reason: "Permit expired on 31 Oct; upload the renewed permit.",
        },
        {
          id: "b-t2",
          type: "YES/NO",
          response: "Yes",
          text: "Route marshals briefed before the start",
          help: "14 marshals across the gardens",
          weight: 7,
          state: "verified",
          confirmedBy: "D. Ong · 18 Nov 10:10",
          verifiedBy: "A. Rahman · 19 Nov 09:20",
        },
        {
          id: "b-t3",
          type: "YES/NO",
          text: "Detour signage in place",
          help: "See route map",
          weight: 4,
          state: "not-confirmed",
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
          state: "confirmed",
          confirmedBy: "D. Ong · 18 Nov 10:15",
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
      state: "not-confirmed",
    },
  ],
};

const RIVERBANK_CHECKLIST: OrgChecklist = {
  eventId: "org-8",
  checklistName: "Night Market Safety",
  version: "v1.3",
  jur: "Riverside Shire (UK)",
  eventDate: "Fri 4 Dec 2026, 17:00 MYT",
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
          state: "verified",
          confirmedBy: "Mei Tan · 20 Nov 11:10",
          verifiedBy: "A. Rahman · 21 Nov 10:05",
        },
        {
          id: "r-f2",
          type: "YES/NO",
          response: "Yes",
          text: "Extinguishers at every stall",
          help: "Checked before opening",
          weight: 8,
          state: "verified",
          confirmedBy: "Mei Tan · 20 Nov 11:15",
          verifiedBy: "A. Rahman · 21 Nov 10:08",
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
          state: "confirmed",
          confirmedBy: "Mei Tan · 20 Nov 11:20",
        },
        {
          id: "r-o2",
          type: "NUMBER",
          response: "2",
          text: "Medical point staffed",
          help: "Two first-aiders on site",
          weight: 7,
          state: "confirmed",
          confirmedBy: "Mei Tan · 20 Nov 11:25",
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
      state: "confirmed",
      confirmedBy: "Mei Tan · 20 Nov 11:30",
    },
  ],
};

const CITYLIGHTS_CHECKLIST: OrgChecklist = {
  eventId: "org-9",
  checklistName: "Parade Safety",
  version: "v1.2",
  jur: "Harbour City Council (MY)",
  eventDate: "Sat 21 Nov 2026, 19:00 MYT",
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
          state: "verified",
          confirmedBy: "D. Ong · 19 Nov 09:15",
          verifiedBy: "A. Rahman · 19 Nov 16:10",
        },
        {
          id: "c-p2",
          type: "YES/NO",
          response: "Yes",
          text: "Marshals briefed before the start",
          help: "20 marshals along the route",
          weight: 7,
          state: "verified",
          confirmedBy: "D. Ong · 19 Nov 09:20",
          verifiedBy: "A. Rahman · 19 Nov 16:12",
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
          state: "verified",
          confirmedBy: "D. Ong · 19 Nov 09:25",
          verifiedBy: "A. Rahman · 19 Nov 16:15",
        },
        {
          id: "c-s2",
          type: "TEXT",
          response: "Daniel Ong · +60 12-345 6789",
          text: "Emergency contact for the event day",
          help: "Name and mobile number",
          weight: 4,
          state: "verified",
          confirmedBy: "D. Ong · 19 Nov 09:28",
          verifiedBy: "A. Rahman · 19 Nov 16:18",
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
      state: "verified",
      confirmedBy: "D. Ong · 19 Nov 09:30",
      verifiedBy: "A. Rahman · 19 Nov 16:20",
    },
  ],
};

const ORG_CHECKLISTS: OrgChecklist[] = [
  ORG_CHECKLIST,
  WATERFRONT_CHECKLIST,
  KIDS_CHECKLIST,
  BOTANIC_CHECKLIST,
  RIVERBANK_CHECKLIST,
  CITYLIGHTS_CHECKLIST,
];




function allChecklistItems(checklist: OrgChecklist) {
  return [
    ...checklist.sections.flatMap((section) => section.items),
    ...checklist.customRiskItems,
  ];
}

function buildEventAuditLogs(): Record<string, AuditEntry[]> {
  const logs: Record<string, AuditEntry[]> = {};
  ORG_EVENTS.forEach((event) => {
    const checklist = ORG_CHECKLISTS.find((row) => row.eventId === event.id);
    const entries: AuditEntry[] = [
      {
        id: `${event.id}-submitted`,
        at: "Tue 3 Nov 2026, 09:00 MYT",
        actor: event.submittedBy,
        action: "Application submitted",
        detail: `${event.reference} · ${event.description ?? event.name}`,
        kind: "submit",
      },
    ];

    if (event.status !== "submitted") {
      entries.push({
        id: `${event.id}-assigned`,
        at: "Wed 4 Nov 2026, 10:05 MYT",
        actor: "Priya Lim",
        action: "Checklist assigned",
        detail: checklist
          ? `${checklist.checklistName} · ${checklist.version}`
          : "Standard checklist assigned",
        kind: "assign",
      });
    }

    if (event.status === "confirm-items") {
      entries.push({
        id: `${event.id}-confirming`,
        at: "Wed 4 Nov 2026, 11:00 MYT",
        actor: event.submittedBy,
        action: "Checklist confirmation started",
        detail: "Organizer started confirming checklist items.",
        kind: "confirm",
      });
    }

    if (checklist) {
      const items = allChecklistItems(checklist);
      const rejected = items.find((item) => item.state === "rejected");
      const verified = items.filter((item) => item.state === "verified").length;
      if (rejected) {
        entries.push({
          id: `${event.id}-rejected`,
          at: "6 Nov 2026, 09:20 MYT",
          actor: "A. Rahman",
          action: "Checklist item rejected",
          detail: `${rejected.reason ?? rejected.text} — revised item required.`,
          kind: "reject",
        });
      }
      if (event.status === "awaiting-compliance" || event.status === "cleared") {
        entries.push({
          id: `${event.id}-compliance-submitted`,
          at: "5 Nov 2026, 14:10 MYT",
          actor: "Priya Lim",
          action: "Checklist submitted for compliance review",
          detail: `${items.length} checklist items sent for verification.`,
          kind: "submit",
        });
        entries.push({
          id: `${event.id}-verifying`,
          at: "6 Nov 2026, 11:30 MYT",
          actor: "A. Rahman",
          action: "Compliance verification",
          detail: `${verified} of ${items.length} items verified so far.`,
          kind: "verify",
        });
      }
    }

    if (event.status === "cleared") {
      entries.push({
        id: `${event.id}-approved`,
        at: event.approvedAt ?? `${event.date}, 16:20 MYT`,
        actor: event.approvedBy ?? "A. Rahman",
        action: "Checklist approved",
        detail: "All checklist items verified by compliance.",
        kind: "approve",
      });
      entries.push({
        id: `${event.id}-certificate`,
        at: event.approvedAt ?? `${event.date}, 16:20 MYT`,
        actor: "EventSafe",
        action: "Release certificate issued",
        detail: event.certificateId,
        kind: "certificate",
      });
    }

    logs[event.id] = entries;
  });
  return logs;
}

function buildChecklistAuditLogs(): Record<string, AuditEntry[]> {
  const logs: Record<string, AuditEntry[]> = {};
  const grouped = new Map<string, Version[]>();
  for (const version of VERSIONS) {
    const list = grouped.get(version.name) ?? [];
    list.push(version);
    grouped.set(version.name, list);
  }

  for (const [name, versions] of grouped) {
    type SortableEntry = AuditEntry & { sort: number };
    const entries: SortableEntry[] = [
      {
        id: `${name}-created`,
        at: "1 Oct 2026, 09:00 MYT",
        actor: "Priya Lim",
        action: "Checklist created",
        detail: `${versions[0].type} · ${versions[0].jur}`,
        kind: "update",
        sort: 202610010900,
      },
    ];

    const add = (
      version: Version,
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

      if (version.status === "Draft") {
        add(version, "created", "5 Nov 2026, 09:00 MYT", 202611050900,
          "Priya Lim", `Draft ${version.ver} created`, "update", draftDetail);
        add(version, "edited", "6 Nov 2026, 10:00 MYT", 202611061000,
          "Priya Lim", `Draft ${version.ver} edited`, "update", editDetail);
        add(version, "saved", "6 Nov 2026, 10:30 MYT", 202611061030,
          "Priya Lim", `Draft ${version.ver} saved`, "update",
          "Not yet submitted for approval.");
      } else if (version.status === "Pending approval") {
        add(version, "created", "3 Nov 2026, 09:00 MYT", 202611030900,
          "Priya Lim", `Draft ${version.ver} created`, "update", draftDetail);
        add(version, "edited", "4 Nov 2026, 12:00 MYT", 202611041200,
          "Priya Lim", `Draft ${version.ver} edited`, "update", editDetail);
        add(version, "submitted", "5 Nov 2026, 13:40 MYT", 202611051340,
          "Priya Lim", `Version ${version.ver} submitted for approval`, "submit", submitDetail);
        add(version, "review", "5 Nov 2026, 14:10 MYT", 202611051410,
          "A. Rahman", "Compliance review started", "verify",
          "Compliance Officer opened the submitted version.");
      } else if (version.status === "Effective") {
        add(version, "created", "27 Oct 2026, 09:00 MYT", 202610270900,
          "Priya Lim", `Draft ${version.ver} created`, "update", draftDetail);
        add(version, "edited", "1 Nov 2026, 10:00 MYT", 202611011000,
          "Priya Lim", `Draft ${version.ver} edited`, "update", editDetail);
        add(version, "submitted", "2 Nov 2026, 09:30 MYT", 202611020930,
          "Priya Lim", `Version ${version.ver} submitted for approval`, "submit", submitDetail);
        add(version, "approved", "3 Nov 2026, 14:30 MYT", 202611031430,
          "A. Rahman", `Version ${version.ver} approved`, "approve", version.decision);
        add(version, "published", "3 Nov 2026, 14:45 MYT", 202611031445,
          "Priya Lim", `Version ${version.ver} published`, "publish",
          "Effective version published to organizers.");
      } else if (version.status === "Rejected") {
        add(version, "created", "3 Nov 2026, 09:00 MYT", 202611030900,
          "Priya Lim", `Draft ${version.ver} created`, "update", draftDetail);
        add(version, "edited", "4 Nov 2026, 10:00 MYT", 202611041000,
          "Priya Lim", `Draft ${version.ver} edited`, "update", editDetail);
        add(version, "submitted", "5 Nov 2026, 13:40 MYT", 202611051340,
          "Priya Lim", `Version ${version.ver} submitted for approval`, "submit", submitDetail);
        add(version, "review", "6 Nov 2026, 09:00 MYT", 202611060900,
          "A. Rahman", "Compliance review started", "verify",
          "Compliance Officer opened the submitted version.");
        add(version, "rejected", "6 Nov 2026, 09:20 MYT", 202611060920,
          "A. Rahman", `Version ${version.ver} rejected`, "reject", version.decision);
      } else {
        add(version, "created", "8 Oct 2026, 09:00 MYT", 202610080900,
          "Priya Lim", `Draft ${version.ver} created`, "update", draftDetail);
        add(version, "edited", "9 Oct 2026, 10:00 MYT", 202610091000,
          "Priya Lim", `Draft ${version.ver} edited`, "update", editDetail);
        add(version, "submitted", "10 Oct 2026, 09:00 MYT", 202610100900,
          "Priya Lim", `Version ${version.ver} submitted for approval`, "submit", submitDetail);
        add(version, "approved", "12 Oct 2026, 09:00 MYT", 202610120900,
          "A. Rahman", `Version ${version.ver} approved`, "approve", version.decision);
        add(version, "published", "12 Oct 2026, 09:30 MYT", 202610120930,
          "Priya Lim", `Version ${version.ver} published`, "publish",
          "Effective version published to organizers.");
        add(version, "superseded", "3 Nov 2026, 14:50 MYT", 202611031450,
          "EventSafe", `Version ${version.ver} superseded`, "update",
          "Replaced by a newer effective version.");
      }
    }

    logs[name] = entries
      .sort((a, b) => a.sort - b.sort)
      .map(({ sort: _sort, ...entry }) => entry);
  }

  return logs;
}

const COMPLIANCE_REVIEWS: ComplianceReview[] = [
  {
    id: "cr-1",
    name: "City Half Marathon",
    type: "Street marathon",
    jur: "Northgate Council (AU)",
    version: "v1.0",
    scope: "City Half Marathon",
    summary: "New checklist",
    changedItems: 5,
    submittedBy: "Priya Lim",
    submittedAt: "5 Nov 2026, 13:40 MYT",
    waitingHours: 21,
    status: "pending",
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
  },
  {
    id: "cr-2",
    name: "Spring Food Fair",
    type: "Festival",
    jur: "Riverside Shire (UK)",
    version: "v1.0",
    scope: "Spring Food Fair",
    summary: "New checklist",
    changedItems: 5,
    submittedBy: "J. Wong",
    submittedAt: "5 Nov 2026, 19:05 MYT",
    waitingHours: 16,
    status: "pending",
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
  },
  {
    id: "cr-3",
    name: "Street Marathon – Harbour City",
    type: "Street marathon",
    jur: "Harbour City Council (MY)",
    version: "v1.1",
    scope: "All events of this type",
    summary: "Revision of effective v1.0 · 2 items changed",
    changedItems: 2,
    submittedBy: "Priya Lim",
    submittedAt: "6 Nov 2026, 10:35 MYT",
    waitingHours: 1,
    status: "pending",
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
  },
];

const CHECKLIST_ASSIGNMENTS: ChecklistAssignment[] = [
  {
    id: "asg-1",
    appId: "EVT-2026-0027",
    eventName: "City Half Marathon",
    company: "RunWell Ltd",
    eventDate: "Sat 21 Nov 2026",
    jur: "Northgate Council (AU)",
    checklistName: "Standard Road Event",
    checklistVersion: "v4.2",
    submittedBy: "Priya Lim",
    submittedAt: "5 Nov 2026, 13:40 MYT",
    waitingHours: 21,
    status: "pending",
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
  },
  {
    id: "asg-2",
    appId: "EVT-2026-0029",
    eventName: "Spring Food Fair",
    company: "Eat Local",
    eventDate: "Sun 22 Nov 2026",
    jur: "Riverside Shire (UK)",
    checklistName: "Outdoor Festival over 10,000",
    checklistVersion: "v3.0",
    submittedBy: "J. Wong",
    submittedAt: "5 Nov 2026, 19:05 MYT",
    waitingHours: 16,
    status: "pending",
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
  },
];

const AUDIT_ALERTS: AuditAlert[] = [];

export const createSeed = (): SeedState => ({
  role: null,
  apps: structuredClone(APPS),
  appDetail: structuredClone(DETAIL),
  builder: structuredClone(BUILDER),
  versions: structuredClone(VERSIONS),
  orgEvents: structuredClone(ORG_EVENTS),
  orgChecklists: structuredClone(ORG_CHECKLISTS),
  submittedChecklists: structuredClone(SUBMITTED_CHECKLISTS),
  eventAuditLogs: buildEventAuditLogs(),
  checklistAuditLogs: buildChecklistAuditLogs(),
  complianceReviews: structuredClone(COMPLIANCE_REVIEWS),
  checklistAssignments: structuredClone(CHECKLIST_ASSIGNMENTS),
  auditAlerts: structuredClone(AUDIT_ALERTS),
  notifications: {
    cs: [
      "EVT-2026-0031 Bayfront Music Festival is over the 24h target",
      "A. Rahman rejected “Night Market – Open Flame Vendors” v2.2",
      "New application EVT-2026-0043 Lantern Walk 2026",
    ],
    org: [],
    co: [
      "Street Marathon – Harbour City v1.1 is waiting for approval",
      "3 event items were confirmed by Pace Events",
      "1 rejected item is awaiting organizer resubmission",
      "Audit timestamp alert raised for Street Marathon – Harbour City",
      "Spring Food Fair v1.0 has been waiting 16h",
    ],
  },
});
