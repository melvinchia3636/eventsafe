// @ts-nocheck
import { EventApplication } from "../models/application";

export const APPS: EventApplication[] = [
  new EventApplication({ id: "EVT-2026-0041", type: "Street marathon", name: "Harbour City Night Run", company: "Pace Events Sdn Bhd", jur: "Harbour City Council (MY)", submitted: "3 Nov 2026, 09:12 MYT", docs: 4, stage: "NEW", assignee: null }),
  new EventApplication({ id: "EVT-2026-0042", type: "Night market", name: "Riverside Friday Market", company: "Kaur Markets Ltd", jur: "Riverside Shire (UK)", submitted: "6 Nov 2026, 07:40 MYT", docs: 3, stage: "NEW", assignee: null }),
  new EventApplication({ id: "EVT-2026-0043", type: "Festival", name: "Lantern Walk 2026", company: "Lantern Trust", jur: "Northgate Council (AU)", submitted: "6 Nov 2026, 10:05 MYT", docs: 2, stage: "NEW", assignee: null }),
  new EventApplication({ id: "EVT-2026-0031", type: "Festival", name: "Bayfront Music Festival", company: "Sound Co. Sdn Bhd", jur: "Harbour City Council (MY)", submitted: "5 Nov 2026, 08:30 MYT", docs: 6, stage: "ASSIGNING", assignee: "PL" }),
  new EventApplication({ id: "EVT-2026-0036", type: "Night market", name: "Old Town Night Market", company: "M. Hassan Events", jur: "Northgate Council (AU)", submitted: "5 Nov 2026, 19:10 MYT", docs: 3, stage: "ASSIGNING", assignee: "JW" }),
  new EventApplication({ id: "EVT-2026-0038", type: "Parade", name: "Community Day Parade", company: "Rotary Club", jur: "Riverside Shire (UK)", submitted: "6 Nov 2026, 01:20 MYT", docs: 2, stage: "ASSIGNING", assignee: "PL" }),
  new EventApplication({ id: "EVT-2026-0027", type: "Street marathon", name: "City Half Marathon", company: "RunWell Ltd", jur: "Northgate Council (AU)", submitted: "5 Nov 2026, 13:00 MYT", docs: 5, stage: "AWAITING", assignee: "AR" }),
  new EventApplication({ id: "EVT-2026-0029", type: "Festival", name: "Spring Food Fair", company: "Eat Local", jur: "Riverside Shire (UK)", submitted: "5 Nov 2026, 18:45 MYT", docs: 4, stage: "AWAITING", assignee: "AR" }),
  new EventApplication({ id: "EVT-2026-0019", type: "Night market", name: "Harbour Lights Market", company: "K. Lee Trading", jur: "Harbour City Council (MY)", submitted: "4 Nov 2026, 10:00 MYT", docs: 3, stage: "PUBLISHED", assignee: "JW", done: "Done in 15h • v2.1" }),
  new EventApplication({ id: "EVT-2026-0022", type: "Fun run", name: "Kids Fun Run", company: "Northgate School PTA", jur: "Northgate Council (AU)", submitted: "4 Nov 2026, 14:30 MYT", docs: 2, stage: "PUBLISHED", assignee: "PL", done: "Done in 20h • v1.0" }),
];

export const DETAIL = {
  by: "Daniel Ong",
  when: "3 Nov 2026, 09:12 MYT",
  details: [
    ["Event type", "Street marathon (10 km)"],
    ["Date and time", "14 Nov 2026, 18:00 MYT–23:00 MYT"],
    ["Venue / route", "Waterfront loop, Harbour City"],
    ["Expected attendance", "6,500 at peak"],
    ["Jurisdiction", "Harbour City Council • Malaysia"],
    ["Organizer notes", "Route crosses a live tram line at km 4; event ends after dark."],
  ],
  suggestions: [
    { id: "sm-hc", name: "Street Marathon – Harbour City", meta: "v1.0 • EFFECTIVE • Harbour City Council", why: "Same event type and jurisdiction" },
    { id: "sre", name: "Standard Road Event", meta: "v4.2 • EFFECTIVE • all councils", why: "Same event type, general version" },
  ],
  choice: "Street Marathon – Harbour City",
  crc: [
    { id: "CRC-1", text: "At least 12 extra crowd marshals between km 3 and km 5.", weight: 8, reason: "tram crossing at km 4" },
    { id: "CRC-2", text: "Event must end and the route reopen by 23:00.", weight: 6, reason: "road closure limit" },
    { id: "CRC-3", text: "Paramedic team at the finish line for the whole event.", weight: 9, reason: "crowd over 5,000" },
  ],
};;

const primary = APPS.find((app) => app.id === "EVT-2026-0041");
if (primary) Object.assign(primary, DETAIL);
