import type { Role } from "./data";

export interface RoleNavItem {
  label: string;
  to: string;
  icon: string;
  /** Optional custom active-path check; defaults to the item path and its children. */
  match?: (pathname: string) => boolean;
}

export interface RoleConfig {
  key: Role;
  name: string;
  shortName: string;
  /** Root URL for the role workspace. */
  basePath: string;
  /** Where signing in as this role lands. */
  homePath: string;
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
    basePath: "/cs",
    homePath: "/cs",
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
        to: "/cs",
        icon: "lucide:clipboard-list",
        match: (pathname) =>
          pathname === "/cs" || pathname.startsWith("/cs/app"),
      },
      { label: "Checklist", to: "/cs/checklists", icon: "lucide:list-checks" },
    ],
    implemented: true,
  },
  org: {
    key: "org",
    name: "Event Organizer",
    shortName: "Organizer",
    basePath: "/org",
    homePath: "/org",
    description:
      "Submit event applications, complete the checklist assigned by the Content Specialist and track compliance decisions.",
    capabilities: [
      { label: "Submit event applications", icon: "lucide:file-plus-2" },
      { label: "Complete assigned checklists", icon: "lucide:list-checks" },
      { label: "Upload evidence", icon: "lucide:upload" },
      { label: "Track review status", icon: "lucide:circle-check" },
    ],
    nav: [
      { label: "My Events", to: "/org", icon: "lucide:calendar-days" },
      {
        label: "Submit Event Application",
        to: "/org/submit",
        icon: "lucide:file-plus-2",
      },
      { label: "Event Checklists", to: "/org/checklists", icon: "lucide:list-checks" },
    ],
    implemented: true,
  },
  co: {
    key: "co",
    name: "Compliance Officer",
    shortName: "Compliance",
    basePath: "/co",
    homePath: "/co",
    description:
      "Review submitted checklist versions and custom risk items, record decisions and publish the effective requirements.",
    capabilities: [
      { label: "Review submitted versions", icon: "lucide:shield-check" },
      { label: "Approve or reject with reasons", icon: "lucide:gavel" },
      { label: "Compare versions", icon: "lucide:git-compare" },
      { label: "Publish effective checklists", icon: "lucide:badge-check" },
    ],
    nav: [
      { label: "Review queue", to: "/co", icon: "lucide:shield-check" },
      { label: "Version decisions", to: "/co/decisions", icon: "lucide:gavel" },
    ],
    implemented: false,
  },
};

export const roleHome = (role: Role) => ROLES[role].homePath;

export function roleNav(role: Role) {
  return ROLES[role].nav;
}

export function isNavItemActive(item: RoleNavItem, pathname: string) {
  if (item.match) return item.match(pathname);
  const isRootPath = item.to.split("/").filter(Boolean).length <= 1;
  if (isRootPath) return pathname === item.to;
  return pathname === item.to || pathname.startsWith(`${item.to}/`);
}
