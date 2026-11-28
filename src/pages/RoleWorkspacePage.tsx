import { useNavigate } from "react-router-dom";
import { Alert, Button, Icon } from "../components/ui";
import { USERS, type Role } from "../lib/data";
import { ROLES } from "../lib/roles";
import { useStore } from "../lib/store";

export function RoleWorkspacePage({ role }: { role: Role }) {
  const config = ROLES[role];
  const { user, login, logout, notify } = useStore();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
        Role workspace
      </p>
      <h1 className="mt-2 text-[30px] font-semibold leading-tight">{config.name}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{config.description}</p>

      <Alert variant="info" className="mt-5">
        <b>Scaffolded workspace.</b> This prototype currently implements the Content
        Specialist flow end to end. The {config.name.toLowerCase()} screens are planned
        here so this role can be built without changing the app shell or routing.
      </Alert>

      <section className="mt-6 border border-ink">
        <div className="border-b border-ink bg-wash px-4 py-3 text-[12px] font-semibold uppercase tracking-wide">
          Planned capabilities
        </div>
        <div className="flex flex-col">
          {config.capabilities.map((capability) => (
            <div
              key={capability.label}
              className="flex items-center gap-3 border-b border-ink/10 px-4 py-3 text-sm last:border-b-0"
            >
              <Icon icon={capability.icon} className="h-4 w-4 text-muted" />
              {capability.label}
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Button
          variant="primary"
          className="h-11"
          onClick={() => {
            login(USERS.cs.email);
            navigate("/cs");
          }}
        >
          <Icon icon="lucide:arrow-right" className="h-4 w-4" /> Open Content Specialist
          workspace
        </Button>
        <Button
          className="h-11"
          onClick={() => {
            notify("Signed out", "info");
            logout();
            navigate("/login");
          }}
        >
          <Icon icon="lucide:log-out" className="h-4 w-4" /> Sign out
        </Button>
      </div>

      <p className="mt-4 text-[11px] text-muted">
        Signed in as {user?.name ?? "a user"} · {config.name}
      </p>
    </div>
  );
}
