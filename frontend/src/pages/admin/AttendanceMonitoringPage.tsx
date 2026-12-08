import { useAsync } from '../../hooks/useAsync';
import { useCallback, useState } from "react";
import { CalendarDays } from "lucide-react";
import { PageHeader } from "../../components/ui/PageHeader";
import { Modal } from "../../components/ui/Modal";
import { Loading } from "../../components/ui/Loading";
import { Alert } from "../../components/ui/Alert";
import { AttendanceTable } from "../../components/attendance/AttendanceTable";
import { AttendancePhoto } from "../../components/attendance/AttendancePhoto";
import { attendanceService } from "../../services/attendance.service";
import type { Attendance } from "../../types/attendance";

export function AttendanceMonitoringPage() {
  const [page, setPage] = useState(1);
  const [date, setDate] = useState("");
  const error = "";
  const [selected, setSelected] = useState<Attendance | null>(null);
  const loader = useCallback(() => attendanceService.all({ page, limit: 10, attendanceDate: date }), [page, date]);
  const { data, loading, error: loadError } = useAsync(loader);
  const rows = data?.data ?? [];
  const total = data?.total ?? 0;

  return <div className="page-stack">
    <PageHeader title="Monitoring Absensi" description="Pantau seluruh absensi WFH yang dikirim karyawan."/>
    {(error || loadError) && <Alert>{error || loadError}</Alert>}
    <section className="panel">
      <div className="toolbar"><div><h2>Semua absensi</h2><p className="muted">Data bersumber dari attendance service.</p></div><label className="date-filter"><CalendarDays size={17}/><input type="date" value={date} onChange={e => {setDate(e.target.value);setPage(1);}}/></label></div>
      {loading ? <Loading/> : <AttendanceTable rows={rows} showEmployee onView={setSelected}/>}
      <div className="pagination"><span>{total} catatan absensi · Halaman {page}</span><div><button className="button button-secondary" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Sebelumnya</button><button className="button button-secondary" disabled={page * 10 >= total} onClick={() => setPage(p => p + 1)}>Berikutnya</button></div></div>
    </section>
    <Modal open={!!selected} title="Detail absensi" onClose={() => setSelected(null)} wide>
      {selected && <div className="attendance-detail"><div className="detail-grid"><div><small>Karyawan</small><strong>{selected.employeeName || selected.email || selected.employeeId || "-"}</strong></div><div><small>Tanggal</small><strong>{selected.attendanceDate}</strong></div><div><small>Tipe absensi</small><strong>{selected.attendanceType}</strong></div><div><small>Catatan</small><strong>{selected.notes || "-"}</strong></div></div><div><h3>Foto bukti</h3><AttendancePhoto photoId={selected.photoId}/></div></div>}
    </Modal>
  </div>;
}
