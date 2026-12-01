import { useNavigate } from "react-router-dom";
import { Button, Icon } from "../components/ui";
import { USERS, type Role } from "../lib/data";
import { ROLE_CONFIGS, RoleConfig } from "../lib/data";
import { useStore } from "../lib/react/store";

export function RoleWorkspacePage({ role }: { role: Role }) {
  const config = RoleConfig.get(ROLE_CONFIGS, role);
  const { user, login, logout, notify } = useStore();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
        Role workspace
      </p>
      <h1 className="mt-2 text-[30px] font-semibold leading-tight">{config.name}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{config.description}</p>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Button
          variant="primary"
          className="h-11"
          onClick={() => {
            login(USERS.CONTENT_SPECIALIST.email);
            navigate("/");
          }}
        >
          <Icon icon="tabler:arrow-right" className="h-4 w-4" /> Open Content Specialist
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
          <Icon icon="tabler:logout" className="h-4 w-4" /> Sign out
        </Button>
      </div>

      <p className="mt-4 text-[11px] text-muted">
        Signed in as {user?.name ?? "a user"} • {config.name}
      </p>
    </div>
  );
}
