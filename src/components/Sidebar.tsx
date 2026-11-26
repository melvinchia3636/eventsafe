import { NavLink, useLocation } from "react-router-dom";
import { Icon, cn } from "./ui";

const NAV = [
  { label: "Event Application", to: "/cs", icon: "lucide:clipboard-list" },
  { label: "Checklist", to: "/cs/checklists", icon: "lucide:list-checks" },
];

export function Sidebar() {
  const { pathname } = useLocation();
  return (
    <aside className="hidden w-[200px] shrink-0 border-r border-ink bg-white py-3 md:block">
      <nav className="flex flex-col gap-1 px-3">
        {NAV.map((item) => {
          const active =
            item.to === "/cs"
              ? pathname === "/cs" || pathname.startsWith("/cs/app")
              : pathname.startsWith(item.to);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={cn(
                "flex h-11 items-center gap-2.5 px-3 text-sm transition-colors",
                active
                  ? "bg-ink font-medium text-white"
                  : "text-ink hover:bg-wash",
              )}
            >
              <Icon icon={item.icon} className="h-4 w-4" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
