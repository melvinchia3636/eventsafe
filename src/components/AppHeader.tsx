import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useStore } from "../lib/store";
import { Icon, Logo, Chip, cn } from "./ui";

export function AppHeader() {
  const { user, role, notifications, clearNotifications, logout } = useStore();
  const [open, setOpen] = useState<"bell" | "user" | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const search = searchParams.get("q") ?? "";

  const updateSearch = (value: string) => {
    if (pathname !== "/org") {
      const next = new URLSearchParams();
      if (value) next.set("q", value);
      navigate({ pathname: "/org", search: next.toString() });
      return;
    }
    const next = new URLSearchParams(searchParams);
    if (value) next.set("q", value);
    else next.delete("q");
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(null);
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [open]);

  if (!user) return null;
  const notes = role ? notifications[role] : [];

  return (
    <header className="flex h-[70px] shrink-0 items-center border-b border-ink bg-white px-6">
      <Logo />
      {role === "org" && (
        <div className="relative mx-4 hidden max-w-[520px] flex-1 lg:block">
          <Icon
            icon="lucide:search"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          />
          <input
            value={search}
            onChange={(event) => updateSearch(event.target.value)}
            placeholder="Search my company’s events…"
            aria-label="Search my company’s events"
            className="h-11 w-full border border-ink bg-white pl-10 pr-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-ink/10"
          />
        </div>
      )}
      <div ref={rootRef} className="ml-auto flex items-center gap-4">
        <span className="hidden items-center gap-1.5 text-[12px] text-muted sm:flex">
          <Icon icon="lucide:globe" className="h-3.5 w-3.5" />
          MYT · UTC+8
        </span>

        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => setOpen(open === "bell" ? null : "bell")}
            className="relative grid h-11 w-11 cursor-pointer place-items-center border border-ink hover:bg-wash"
          >
            <Icon icon="lucide:bell" className="h-[18px] w-[18px]" />
            {notes.length > 0 && (
              <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[9px] font-medium text-white">
                {notes.length}
              </span>
            )}
          </button>
          {open === "bell" && (
            <div className="absolute right-0 top-12 z-40 w-80 border border-ink bg-white shadow-lg">
              <div className="flex items-center gap-2 border-b border-ink px-4 py-3 text-[12px] font-semibold uppercase tracking-wide">
                <Icon icon="lucide:bell-ring" className="h-3.5 w-3.5" />
                Notifications
              </div>
              {notes.length === 0 ? (
                <p className="px-4 py-4 text-sm text-muted">Nothing new.</p>
              ) : (
                notes.map((note) => (
                  <div key={note} className="flex gap-2 border-b border-ink/10 px-4 py-3 text-sm">
                    <Icon icon="lucide:dot" className="mt-1 h-4 w-4 shrink-0" />
                    {note}
                  </div>
                ))
              )}
              {notes.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearNotifications();
                    setOpen(null);
                  }}
                  className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm underline"
                >
                  <Icon icon="lucide:check-check" className="h-4 w-4" />
                  Mark all as read
                </button>
              )}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen(open === "user" ? null : "user")}
            className="flex cursor-pointer items-center gap-3 text-left"
          >
            <span className="grid h-[38px] w-[38px] place-items-center rounded-full border border-ink text-[12px] font-medium">
              {user.initials}
            </span>
            <span className="hidden flex-col sm:flex">
              <span className="text-[13px] font-medium leading-tight">
                {user.name}
              </span>
              <span className="mt-0.5">
                <Chip>{user.role}</Chip>
              </span>
            </span>
            <Icon icon="lucide:chevron-down" className="h-3.5 w-3.5 text-muted" />
          </button>
          {open === "user" && (
            <div className={cn("absolute right-0 top-12 z-40 w-64 border border-ink bg-white shadow-lg")}>
              <div className="border-b border-ink px-4 py-3">
                <div className="text-sm font-medium">{user.name}</div>
                <div className="flex items-center gap-1.5 text-[11px] text-muted">
                  <Icon icon="lucide:mail" className="h-3 w-3" />
                  {user.email}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOpen(null);
                  logout();
                }}
                className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-medium hover:bg-wash"
              >
                <Icon icon="lucide:log-out" className="h-4 w-4" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
