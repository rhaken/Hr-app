import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./contexts/auth-context";
import { AppShell } from "./components/layout/AppShell";
import { ProtectedRoute } from "./components/routing/ProtectedRoute";
import { LoginPage } from "./pages/auth/LoginPage";
import { EmployeeAttendancePage } from "./pages/employee/EmployeeAttendancePage";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { EmployeesPage } from "./pages/admin/EmployeesPage";
import { AttendanceMonitoringPage } from "./pages/admin/AttendanceMonitoringPage";
import { NotFoundPage } from "./pages/NotFoundPage";

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.roleName === "HR" ? "/admin/dashboard" : "/attendance"} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/attendance" element={<EmployeeAttendancePage />} />
          <Route element={<ProtectedRoute allowedRoles={["HR"]} />}>
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/employees" element={<EmployeesPage />} />
            <Route path="/admin/attendances" element={<AttendanceMonitoringPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
