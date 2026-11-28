import { Navigate, Route, Routes, useParams } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import { RoleGuard } from "./components/RoleGuard";
import { roleHome } from "./lib/roles";
import { useStore } from "./lib/store";
import { AppDetailPage } from "./pages/content/AppDetailPage";
import { ChecklistDetailPage } from "./pages/content/ChecklistDetailPage";
import { ChecklistsPage } from "./pages/content/ChecklistsPage";
import { QueuePage } from "./pages/content/QueuePage";
import { LoginPage } from "./pages/LoginPage";
import { EventDetailPage } from "./pages/organizer/EventDetailPage";
import { MyEventsPage } from "./pages/organizer/MyEventsPage";
import { RoleWorkspacePage } from "./pages/RoleWorkspacePage";

function OrgChecklistsRedirect() {
  const { orgChecklist } = useStore();
  return <Navigate to={`/org/events/${orgChecklist.eventId}/checklist`} replace />;
}

function EventChecklistRedirect() {
  const { eventId } = useParams();
  return <Navigate to={`/org/events/${eventId}/checklist`} replace />;
}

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
        <Route index element={<MyEventsPage />} />
        <Route path="events/:eventId" element={<EventDetailPage />} />
        <Route
          path="events/:eventId/checklist"
          element={<EventDetailPage tab="checklist" />}
        />
        <Route path="submit" element={<MyEventsPage submitOpen />} />
        <Route path="checklists" element={<OrgChecklistsRedirect />} />
        <Route path="checklists/:eventId" element={<EventChecklistRedirect />} />
        <Route path="*" element={<Navigate to="/org" replace />} />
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
