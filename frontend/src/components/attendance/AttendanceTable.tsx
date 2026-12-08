import type { Attendance } from "../../types/attendance";
import { Badge } from "../ui/Badge";
import { EmptyState } from "../ui/EmptyState";

function formatDate(value?: string) {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
}
export function AttendanceTable({ rows, showEmployee = false, onView }: { rows: Attendance[]; showEmployee?: boolean; onView?: (row: Attendance) => void }) {
  if (!rows.length) return <EmptyState title="Belum ada absensi" description="Belum ada data yang sesuai dengan filter." />;
  return <div className="table-wrap"><table><thead><tr>{showEmployee && <th>Karyawan</th>}<th>Tanggal & waktu</th><th>Tipe</th><th>Catatan</th><th>Bukti</th>{onView && <th/>}</tr></thead><tbody>
    {rows.map(row => <tr key={row.id}>
      {showEmployee && <td><strong>{row.employeeName || row.email || "Karyawan"}</strong><small className="table-sub">{row.employeeCode || row.email || row.employeeId || "-"}</small></td>}
      <td>{formatDate(row.createdAt || row.attendanceDate)}</td>
      <td><Badge tone={row.attendanceType === "CHECK_IN" ? "success" : "neutral"}>{row.attendanceType || "WFH_LOG"}</Badge></td>
      <td className="notes-cell">{row.notes || "-"}</td>
      <td>{row.photoId ? <Badge tone="success">Tersedia</Badge> : <Badge>Tanpa foto</Badge>}</td>
      {onView && <td><button className="text-button" onClick={() => onView(row)}>Detail</button></td>}
    </tr>)}
  </tbody></table></div>;
}
