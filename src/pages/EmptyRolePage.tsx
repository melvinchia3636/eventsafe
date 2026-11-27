import { useNavigate } from "react-router-dom";
import { AppHeader } from "../components/AppHeader";
import { Button, EmptyState, Icon } from "../components/ui";
import { Toast } from "../components/ui/Toast";
import { USERS } from "../lib/data";
import { useStore } from "../lib/store";

export function EmptyRolePage() {
  const { user, logout, login, notify } = useStore();
  const navigate = useNavigate();

  return (
    <div className="flex h-screen flex-col bg-white">
      <AppHeader />
      <main className="flex-1 overflow-y-auto px-6 py-10">
        <div className="mx-auto max-w-3xl">
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
            Prototype scope
          </p>
          <h1 className="mt-2 text-[30px] font-semibold leading-tight">
            Content Specialist features only
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            This build focuses on the content specialist workflow — event applications,
            checklist authoring, validation and version history. Event Organizer and
            Compliance Officer screens are represented in the Figma prototype but are not
            implemented here.
          </p>

          <div className="mt-6">
            <EmptyState
              icon={<Icon icon="lucide:shield-check" className="h-8 w-8" />}
              title={`Signed in as ${user?.name ?? "a user"} · ${user?.roleName ?? ""}`}
              body="Switch back to the content specialist account to review the Event Application queue, Checklists and the checklist builder."
              action={
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Button
                    variant="primary"
                    className="h-11"
                    onClick={() => {
                      login(USERS.cs.email);
                      navigate("/cs");
                    }}
                  >
                    <Icon icon="lucide:arrow-right" className="h-4 w-4" /> Open Content Specialist workspace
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
              }
            />
          </div>
        </div>
      </main>
      <Toast />
    </div>
  );
}
