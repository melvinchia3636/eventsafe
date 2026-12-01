import { Outlet } from "react-router-dom";
import { ROLES } from "../lib/roles";
import { useStore } from "../lib/store";
import { useDocumentTitle } from "../lib/useDocumentTitle";
import { AppHeader } from "./AppHeader";
import { Sidebar } from "./Sidebar";
import { Toast } from "./ui/Toast";

export function AppLayout() {
  const { role } = useStore();
  useDocumentTitle(role ? ROLES[role].name : undefined);

  return (
    <div className="flex h-screen flex-col bg-white">
      <AppHeader />
      <div className="flex min-h-0 flex-1">
        <Sidebar />
        <main className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1440px] px-6 py-6">
            <Outlet />
          </div>
        </main>
      </div>
      <Toast />
    </div>
  );
}
