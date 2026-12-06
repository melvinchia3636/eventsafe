import type { Role } from "../enums";
import { RoleConfig, RoleNavItem } from "../models/role";

export const ROLE_CONFIGS: Record<Role, RoleConfig> = {
  CONTENT_SPECIALIST: new RoleConfig({
    name: "Content Specialist",
    description:
      "Triage event applications, assign checklists, author versioned checklist content and submit it for compliance approval.",
    nav: [
      new RoleNavItem({
        label: "Event Application",
        to: "/",
        icon: "tabler:clipboard-list",
        match: (pathname: string) => pathname === "/" || pathname.startsWith("/app"),
      }),
      new RoleNavItem({
        label: "Checklist",
        to: "/checklists",
        icon: "tabler:list-check",
      }),
    ],
  }),
  EVENT_ORGANIZER: new RoleConfig({
    name: "Event Organizer",
    description:
      "Submit event applications, complete the checklist assigned by the Content Specialist and track compliance decisions.",
    nav: [
      new RoleNavItem({
        label: "My Events",
        to: "/",
        icon: "tabler:calendar-event",
        match: (pathname: string) =>
          pathname === "/" ||
          pathname.startsWith("/events") ||
          pathname === "/submit",
      }),
    ],
  }),
  COMPLIANCE_OFFICER: new RoleConfig({
    name: "Compliance Officer",
    description:
      "Approve checklist versions before publication, verify the items organizers have confirmed, and keep the audit trail intact.",
    nav: [
      new RoleNavItem({
        label: "Review Queues",
        to: "/",
        icon: "tabler:shield-check",
        badge: "queue",
        match: (pathname: string) =>
          pathname === "/" ||
          pathname.startsWith("/review") ||
          pathname.startsWith("/assignment") ||
          pathname.startsWith("/verify"),
      }),
      new RoleNavItem({
        label: "Audit Trail",
        to: "/audit",
        icon: "tabler:file-description",
        match: (pathname: string) =>
          pathname === "/audit" ||
          pathname.startsWith("/audit/event") ||
          pathname.startsWith("/audit/checklist"),
      }),
    ],
  }),
};
