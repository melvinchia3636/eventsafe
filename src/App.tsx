import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import { useStore } from "./lib/store";
import { AppDetailPage } from "./pages/content/AppDetailPage";
import { ChecklistDetailPage } from "./pages/content/ChecklistDetailPage";
import { ChecklistsPage } from "./pages/content/ChecklistsPage";
import { QueuePage } from "./pages/content/QueuePage";
import { LoginPage } from "./pages/LoginPage";
import { EventDetailPage } from "./pages/organizer/EventDetailPage";
import { MyEventsPage } from "./pages/organizer/MyEventsPage";
import { AuditReportsPage } from "./pages/compliance/AuditReportsPage";
import { AuditTrailDetailPage } from "./pages/compliance/AuditTrailDetailPage";
import { AuditTrailPage } from "./pages/compliance/AuditTrailPage";
import { AssignmentDetailPage } from "./pages/compliance/AssignmentDetailPage";
import { ReviewDetailPage } from "./pages/compliance/ReviewDetailPage";
import { ReviewQueuesPage } from "./pages/compliance/ReviewQueuesPage";
import { VerifyItemPage } from "./pages/compliance/VerifyItemPage";

function Fallback() {
  const { role } = useStore();
  return <Navigate to={role ? "/" : "/login"} replace />;
}

/** Maps legacy role-prefixed URLs (/cs/..., /org/..., /co/...) to root routes. */
function LegacyRoleRedirect() {
  const { pathname, search } = useLocation();
  const next = pathname.replace(/^\/(cs|org|co)(?=\/|$)/, "") || "/";
  return <Navigate to={`${next}${search}`} replace />;
}

export default function App() {
  const { role } = useStore();

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      {role && (
        <Route element={<AppLayout />}>
          {role === "cs" && (
            <>
              <Route index element={<QueuePage />} />
              <Route path="app/:id" element={<AppDetailPage />} />
              <Route path="checklists" element={<ChecklistsPage />} />
              <Route
                path="checklists/:name"
                element={<ChecklistDetailPage tab="builder" />}
              />
              <Route
                path="checklists/:name/history"
                element={<ChecklistDetailPage tab="history" />}
              />
              <Route
                path="checklists/:name/audit"
                element={<ChecklistDetailPage tab="audit" />}
              />
            </>
          )}

          {role === "org" && (
            <>
              <Route index element={<MyEventsPage />} />
              <Route path="events/:eventId" element={<EventDetailPage />} />
              <Route
                path="events/:eventId/checklist"
                element={<EventDetailPage tab="checklist" />}
              />
              <Route
                path="events/:eventId/approval"
                element={<EventDetailPage tab="approval" />}
              />
              <Route
                path="events/:eventId/audit"
                element={<EventDetailPage tab="audit" />}
              />
              <Route path="submit" element={<MyEventsPage submitOpen />} />
            </>
          )}

          {role === "co" && (
            <>
              <Route index element={<ReviewQueuesPage />} />
              <Route path="review/:reviewId" element={<ReviewDetailPage />} />
              <Route
                path="assignment/:assignmentId"
                element={<AssignmentDetailPage />}
              />
              <Route
                path="verify/:eventId/:itemId"
                element={<VerifyItemPage />}
              />
              <Route path="audit" element={<AuditTrailPage />} />
              <Route
                path="audit/event/:eventId"
                element={<AuditTrailDetailPage kind="event" />}
              />
              <Route
                path="audit/checklist/:name"
                element={<AuditTrailDetailPage kind="checklist" />}
              />
              <Route path="audit/reports" element={<AuditReportsPage />} />
            </>
          )}
        </Route>
      )}

      <Route path="/cs/*" element={<LegacyRoleRedirect />} />
      <Route path="/org/*" element={<LegacyRoleRedirect />} />
      <Route path="/co/*" element={<LegacyRoleRedirect />} />
      <Route path="*" element={<Fallback />} />
    </Routes>
  );
}
