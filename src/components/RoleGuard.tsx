import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { roleHome } from "../lib/roles";
import { useStore } from "../lib/store";
import type { Role } from "../lib/data";

export function RoleGuard({
  role,
  children,
}: {
  role: Role;
  children: ReactNode;
}) {
  const { role: current } = useStore();
  if (!current) return <Navigate to="/login" replace />;
  if (current !== role) return <Navigate to={roleHome(current)} replace />;
  return <>{children}</>;
}
