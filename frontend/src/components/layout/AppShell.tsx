import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Activity, CalendarCheck, LayoutDashboard, LogOut, Users, Menu, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../contexts/auth-context";

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isHr = user?.roleName === "HR";
  const links = isHr
    ? [
        { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { to: "/admin/employees", label: "Data Karyawan", icon: Users },
        { to: "/admin/attendances", label: "Monitoring Absensi", icon: Activity },
      ]
    : [{ to: "/attendance", label: "Absensi WFH", icon: CalendarCheck }];

  async function signOut() { try { await logout(); navigate("/login", { replace: true }); } catch (error) { window.alert(error instanceof Error ? error.message : "Logout gagal"); } }
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <div className="brand"><div className="brand-mark">D</div><div><strong>Dexa<span>Work</span></strong><small>Attendance Portal</small></div></div>
      <div className="nav-caption">MENU UTAMA</div>
      <nav>{links.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} onClick={() => setMobileOpen(false)} className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}><Icon size={18}/>{label}</NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="user-mini"><div className="avatar">{user?.fullName?.slice(0,1).toUpperCase()}</div><div><strong>{user?.fullName}</strong><small>{isHr ? "HR Administrator" : "Employee"}</small></div></div><button className="logout-button" onClick={signOut}><LogOut size={17}/>Keluar</button></div>
    </aside>
    {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Tutup menu"/>}
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu icon-button" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">{mobileOpen ? <X/> : <Menu/>}</button><div className="breadcrumb">Workspace <span>/</span> {isHr ? "Administrator" : "Absensi"}</div><div className="topbar-right"><span className="online-dot"/> Sistem aktif <div className="avatar avatar-small">{user?.fullName?.slice(0,1).toUpperCase()}</div></div></header>
      <div className="page-content"><Outlet/></div>
    </main>
  </div>;
}
