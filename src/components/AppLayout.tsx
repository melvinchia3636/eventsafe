import { Outlet } from "react-router-dom";
import { AppHeader } from "./AppHeader";
import { Sidebar } from "./Sidebar";
import { Toast } from "./ui/Toast";

export function AppLayout() {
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
