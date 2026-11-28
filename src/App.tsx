import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import { RoleGuard } from "./components/RoleGuard";
import { roleHome } from "./lib/roles";
import { useStore } from "./lib/store";
import { AppDetailPage } from "./pages/content/AppDetailPage";
import { ChecklistDetailPage } from "./pages/content/ChecklistDetailPage";
import { ChecklistsPage } from "./pages/content/ChecklistsPage";
import { QueuePage } from "./pages/content/QueuePage";
import { LoginPage } from "./pages/LoginPage";
import { RoleWorkspacePage } from "./pages/RoleWorkspacePage";

function Fallback() {
  const { role } = useStore();
  if (!role) return <Navigate to="/login" replace />;
  return <Navigate to={roleHome(role)} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/cs"
        element={
          <RoleGuard role="cs">
            <AppLayout />
          </RoleGuard>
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
          <RoleGuard role="org">
            <AppLayout />
          </RoleGuard>
        }
      >
        <Route index element={<RoleWorkspacePage role="org" />} />
        <Route path="*" element={<RoleWorkspacePage role="org" />} />
      </Route>

      <Route
        path="/co"
        element={
          <RoleGuard role="co">
            <AppLayout />
          </RoleGuard>
        }
      >
        <Route index element={<RoleWorkspacePage role="co" />} />
        <Route path="*" element={<RoleWorkspacePage role="co" />} />
      </Route>

      <Route path="*" element={<Fallback />} />
    </Routes>
  );
}
