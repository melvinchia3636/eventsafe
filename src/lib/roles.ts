import type { Role } from "./data";

export interface RoleNavItem {
  label: string;
  to: string;
  icon: string;
  /** Optional live count source rendered after the label. */
  badge?: "queue";
  /** Optional custom active-path check; defaults to the item path and its children. */
  match?: (pathname: string) => boolean;
}

export interface RoleConfig {
  key: Role;
  name: string;
  shortName: string;
  description: string;
  /** Capabilities planned for the role workspace; used by placeholder screens. */
  capabilities: { label: string; icon: string }[];
  nav: RoleNavItem[];
  /** False while the role only has a placeholder workspace. */
  implemented: boolean;
}

export const ROLES: Record<Role, RoleConfig> = {
  cs: {
    key: "cs",
    name: "Content Specialist",
    shortName: "Specialist",
    description:
      "Triage event applications, assign checklists, author versioned checklist content and submit it for compliance approval.",
    capabilities: [
      { label: "Event application queue", icon: "lucide:clipboard-list" },
      { label: "Checklist authoring", icon: "lucide:list-checks" },
      { label: "Version history", icon: "lucide:history" },
    ],
    nav: [
      {
        label: "Event Application",
        to: "/",
        icon: "lucide:clipboard-list",
        match: (pathname) =>
          pathname === "/" || pathname.startsWith("/app"),
      },
      { label: "Checklist", to: "/checklists", icon: "lucide:list-checks" },
    ],
    implemented: true,
  },
  org: {
    key: "org",
    name: "Event Organizer",
    shortName: "Organizer",
    description:
      "Submit event applications, complete the checklist assigned by the Content Specialist and track compliance decisions.",
    capabilities: [
      { label: "Submit event applications", icon: "lucide:file-plus-2" },
      { label: "Complete assigned checklists", icon: "lucide:list-checks" },
      { label: "Upload evidence", icon: "lucide:upload" },
      { label: "Track review status", icon: "lucide:circle-check" },
    ],
    nav: [
      {
        label: "My Events",
        to: "/",
        icon: "lucide:calendar-days",
        match: (pathname) =>
          pathname === "/" ||
          pathname.startsWith("/events") ||
          pathname === "/submit",
      },
    ],
    implemented: true,
  },
  co: {
    key: "co",
    name: "Compliance Officer",
    shortName: "Compliance",
    description:
      "Approve checklist versions before publication, verify the items organizers have confirmed, and keep the audit trail intact.",
    capabilities: [
      { label: "Approve checklist versions", icon: "lucide:badge-check" },
      { label: "Verify confirmed event items", icon: "lucide:check-check" },
      { label: "Reject with reasons", icon: "lucide:circle-x" },
      { label: "Audit trail and reports", icon: "lucide:scroll-text" },
    ],
    nav: [
      {
        label: "Review Queues",
        to: "/",
        icon: "lucide:shield-check",
        badge: "queue",
        match: (pathname) =>
          pathname === "/" ||
          pathname.startsWith("/review") ||
          pathname.startsWith("/assignment") ||
          pathname.startsWith("/verify"),
      },
      {
        label: "Audit Trail",
        to: "/audit",
        icon: "lucide:scroll-text",
        match: (pathname) =>
          pathname === "/audit" ||
          pathname.startsWith("/audit/event") ||
          pathname.startsWith("/audit/checklist"),
      },
      {
        label: "Audit Reports",
        to: "/audit/reports",
        icon: "lucide:file-bar-chart",
        match: (pathname) => pathname.startsWith("/audit/reports"),
      },
    ],
    implemented: true,
  },
};

export function roleNav(role: Role) {
  return ROLES[role].nav;
}

export function isNavItemActive(item: RoleNavItem, pathname: string) {
  if (item.match) return item.match(pathname);
  const isRootPath = item.to.split("/").filter(Boolean).length <= 1;
  if (isRootPath) return pathname === item.to;
  return pathname === item.to || pathname.startsWith(`${item.to}/`);
}
