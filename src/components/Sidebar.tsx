import { NavLink, useLocation } from "react-router-dom";
import { isNavItemActive, roleNav } from "../lib/roles";
import { useStore } from "../lib/store";
import { Icon, cn } from "./ui";

export function Sidebar() {
  const { role, complianceReviews, checklistAssignments, orgChecklists } =
    useStore();
  const { pathname } = useLocation();
  if (!role) return null;

  const queueCount =
    complianceReviews.filter((review) => review.status === "pending").length +
    checklistAssignments.filter(
      (assignment) => assignment.status === "pending",
    ).length +
    orgChecklists.reduce(
      (total, checklist) =>
        total +
        [
          ...checklist.sections.flatMap((section) => section.items),
          ...checklist.customRiskItems,
        ].filter((item) => item.state === "confirmed").length,
      0,
    );

  return (
    <aside className="hidden w-[240px] shrink-0 border-r border-ink bg-white py-3 md:block">
      <nav className="flex flex-col gap-1 px-3">
        {roleNav(role).map((item) => {
          const active = isNavItemActive(item, pathname);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={cn(
                "flex min-h-11 items-center gap-2.5 px-3 py-2 text-sm leading-5 transition-colors",
                active
                  ? "bg-ink font-medium text-white"
                  : "text-ink hover:bg-wash",
              )}
            >
              <Icon icon={item.icon} className="h-4 w-4 shrink-0" />
              <span className="min-w-0 flex-1">{item.label}</span>
              {item.badge === "queue" && queueCount > 0 ? (
                <span
                  className={cn(
                    "font-mono text-[11px]",
                    active ? "text-white/70" : "text-muted",
                  )}
                >
                  ({queueCount})
                </span>
              ) : null}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
