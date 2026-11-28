import { NavLink, useLocation } from "react-router-dom";
import { isNavItemActive, roleNav } from "../lib/roles";
import { useStore } from "../lib/store";
import { Icon, cn } from "./ui";

export function Sidebar() {
  const { role, orgEvents } = useStore();
  const { pathname } = useLocation();
  if (!role) return null;
  const checklistsToConfirm = orgEvents.filter(
    (event) => event.status === "confirm-items",
  ).length;

  return (
    <aside className="hidden w-[200px] shrink-0 border-r border-ink bg-white py-3 md:block">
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
              {role === "org" &&
                item.to === "/org/checklists" &&
                checklistsToConfirm > 0 && (
                  <span className="shrink-0 text-[10px] font-normal opacity-70">
                    ({checklistsToConfirm} to confirm)
                  </span>
                )}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
