import type { ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import { useStore } from "./lib/store";
import { AppDetailPage } from "./pages/AppDetailPage";
import { ChecklistDetailPage } from "./pages/ChecklistDetailPage";
import { ChecklistsPage } from "./pages/ChecklistsPage";
import { EmptyRolePage } from "./pages/EmptyRolePage";
import { LoginPage } from "./pages/LoginPage";
import { QueuePage } from "./pages/QueuePage";

function RequireCs({ children }: { children: ReactNode }) {
  const { role } = useStore();
  if (!role) return <Navigate to="/login" replace />;
  if (role !== "cs") return <Navigate to={`/${role}`} replace />;
  return <>{children}</>;
}

function RequireRole({ role, children }: { role: "org" | "co"; children: ReactNode }) {
  const { role: current } = useStore();
  if (!current) return <Navigate to="/login" replace />;
  if (current !== role) return <Navigate to={current === "cs" ? "/cs" : `/${current}`} replace />;
  return <>{children}</>;
}

function Fallback() {
  const { role } = useStore();
  if (!role) return <Navigate to="/login" replace />;
  return <Navigate to={role === "cs" ? "/cs" : `/${role}`} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/cs"
        element={
          <RequireCs>
            <AppLayout />
          </RequireCs>
        }
      >
        <Route index element={<QueuePage />} />
        <Route path="app/:id" element={<AppDetailPage />} />
        <Route path="checklists" element={<ChecklistsPage />} />
        <Route path="checklists/:name" element={<ChecklistDetailPage tab="builder" />} />
        <Route path="checklists/:name/history" element={<ChecklistDetailPage tab="history" />} />
      </Route>

      <Route
        path="/org"
        element={
          <RequireRole role="org">
            <EmptyRolePage />
          </RequireRole>
        }
      />
      <Route
        path="/co"
        element={
          <RequireRole role="co">
            <EmptyRolePage />
          </RequireRole>
        }
      />

      <Route path="*" element={<Fallback />} />
    </Routes>
  );
}
