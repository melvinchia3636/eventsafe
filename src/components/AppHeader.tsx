import { useEffect, useRef, useState } from "react";
import { useStore } from "../lib/react/store";
import { GlobalSearch } from "./GlobalSearch";
import { Icon, Logo, Chip, cn } from "./ui";

export function AppHeader() {
  const { user, role, notifications, clearNotifications, logout } =
    useStore();
  const [open, setOpen] = useState<"bell" | "user" | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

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
      <GlobalSearch />
      <div ref={rootRef} className="ml-auto flex items-center gap-4">
        <span className="hidden items-center gap-1.5 text-[12px] text-muted sm:flex">
          <Icon icon="tabler:world" className="h-3.5 w-3.5" />
          MYT • UTC+8
        </span>

        <div className="relative">
          <button
            type="button"
            aria-label={`Notifications${notes.length ? `, ${notes.length} unread` : ""}`}
            onClick={() => setOpen(open === "bell" ? null : "bell")}
            className="relative grid h-11 w-11 cursor-pointer place-items-center border border-ink hover:bg-wash"
          >
            <Icon icon="tabler:bell" className="h-[18px] w-[18px]" />
            {notes.length > 0 && (
              <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[9px] font-medium text-white">
                {notes.length}
              </span>
            )}
          </button>
          {open === "bell" && (
            <div className="absolute right-0 top-12 z-40 w-80 border border-ink bg-white shadow-lg">
              <div className="flex items-center gap-2 border-b border-ink px-4 py-3 text-[12px] font-semibold uppercase tracking-wide">
                <Icon icon="tabler:bell-ringing" className="h-3.5 w-3.5" />
                Notifications
              </div>
              {notes.length === 0 ? (
                <p className="px-4 py-4 text-sm text-muted">Nothing new.</p>
              ) : (
                notes.map((note) => (
                  <div key={note} className="flex gap-2 border-b border-ink/10 px-4 py-3 text-sm">
                    <Icon icon="tabler:circle-dot" className="mt-1 h-4 w-4 shrink-0" />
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
                  <Icon icon="tabler:checks" className="h-4 w-4" />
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
                <Chip>{user.roleName}</Chip>
              </span>
            </span>
            <Icon icon="tabler:chevron-down" className="h-3.5 w-3.5 text-muted" />
          </button>
          {open === "user" && (
            <div className={cn("absolute right-0 top-12 z-40 w-64 border border-ink bg-white shadow-lg")}>
              <div className="border-b border-ink px-4 py-3">
                <div className="text-sm font-medium">{user.name}</div>
                <div className="flex items-center gap-1.5 text-[11px] text-muted">
                  <Icon icon="tabler:mail" className="h-3 w-3" />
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
                <Icon icon="tabler:logout" className="h-4 w-4" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
