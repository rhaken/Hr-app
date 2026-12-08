import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../contexts/auth-context";
import { Loading } from "../ui/Loading";

export function ProtectedRoute({ allowedRoles }: { allowedRoles?: Array<"HR" | "EMPLOYEE"> }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading label="Memeriksa sesi..." />;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.roleName)) return <Navigate to="/attendance" replace />;
  return <Outlet />;
}
