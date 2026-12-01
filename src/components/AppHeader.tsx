import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { USERS } from "../lib/data";
import { useStore } from "../lib/store";
import { GlobalSearch } from "./GlobalSearch";
import { Icon, Logo, Chip, cn } from "./ui";

const SWITCHABLE = [USERS.cs, USERS.org, USERS.co];

export function AppHeader() {
  const { user, role, notifications, clearNotifications, logout, login } =
    useStore();
  const navigate = useNavigate();
  const [open, setOpen] = useState<"bell" | "user" | "role" | null>(null);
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
            onClick={() => setOpen(open === "role" ? null : "role")}
            className="hidden h-11 cursor-pointer items-center gap-2 border border-ink px-3 text-[13px] font-medium hover:bg-wash sm:flex"
          >
            <Icon icon="lucide:repeat-2" className="h-4 w-4" />
            Switch role
            <Icon icon="lucide:chevron-down" className="h-3.5 w-3.5 text-muted" />
          </button>
          {open === "role" && (
            <div className="absolute right-0 top-12 z-40 w-72 border border-ink bg-white shadow-lg">
              <div className="border-b border-ink px-4 py-3 text-[12px] font-semibold uppercase tracking-wide">
                Switch demo role
              </div>
              {SWITCHABLE.map((account) => {
                const active = account.role === user.role;
                return (
                  <button
                    key={account.email}
                    type="button"
                    onClick={() => {
                      login(account.email);
                      setOpen(null);
                      navigate("/");
                    }}
                    className="flex w-full items-start gap-2 border-b border-ink/10 px-4 py-3 text-left last:border-b-0 hover:bg-wash"
                  >
                    <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border border-ink">
                      {active ? (
                        <Icon icon="lucide:check" className="h-3 w-3" />
                      ) : null}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[12px] font-medium">
                        {account.roleName}
                      </span>
                      <span className="block truncate text-[11px] text-muted">
                        {account.name} · {account.email}
                      </span>
                    </span>
                  </button>
                );
              })}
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
