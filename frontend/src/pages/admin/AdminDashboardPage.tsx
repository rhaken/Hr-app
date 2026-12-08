import { useEffect, useState } from "react";
import { Activity, CalendarCheck, Users, UserCheck } from "lucide-react";
import { PageHeader } from "../../components/ui/PageHeader";
import { StatCard } from "../../components/ui/StatCard";
import { AttendanceTable } from "../../components/attendance/AttendanceTable";
import { Loading } from "../../components/ui/Loading";
import { Alert } from "../../components/ui/Alert";
import { attendanceService } from "../../services/attendance.service";
import { employeeService } from "../../services/employee.service";
import type { Attendance } from "../../types/attendance";

export function AdminDashboardPage() {
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [employeeCount, setEmployeeCount] = useState(0);
  const [activeCount, setActiveCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([
      attendanceService.all({ page: 1, limit: 8 }),
      employeeService.list({ page: 1, limit: 1 }),
      employeeService.list({ page: 1, limit: 1, isActive: true }),
    ]).then(([a, all, active]) => {
      setAttendance(a.data); setEmployeeCount(all.total); setActiveCount(active.total);
    }).catch(err => setError(err.message || "Gagal memuat dashboard.")).finally(() => setLoading(false));
  }, []);
  return <div className="page-stack">
    <PageHeader title="Dashboard HR" description="Ringkasan aktivitas dan kehadiran karyawan."/>
    {error && <Alert>{error}</Alert>}
    <div className="stats-grid">
      <StatCard label="Total karyawan" value={employeeCount} hint="Seluruh data karyawan" icon={Users}/>
      <StatCard label="Karyawan aktif" value={activeCount} hint="Status akun aktif" icon={UserCheck}/>
      <StatCard label="Absensi terbaru" value={attendance.length} hint="Data pada halaman ini" icon={CalendarCheck}/>
      <StatCard label="Monitoring" value="Live" hint="Terhubung ke attendance service" icon={Activity}/>
    </div>
    <section className="panel"><div className="panel-heading"><div><h2>Absensi terbaru</h2><p>Aktivitas yang baru dikirim oleh karyawan.</p></div></div>{loading ? <Loading/> : <AttendanceTable rows={attendance} showEmployee/>}</section>
  </div>;
}
