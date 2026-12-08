import { useAsync } from '../../hooks/useAsync';
import { useCallback, useState } from "react";
import { Camera, CalendarDays, Clock3, FileImage, UploadCloud } from "lucide-react";
import { PageHeader } from "../../components/ui/PageHeader";
import { Button } from "../../components/ui/Button";
import { Alert } from "../../components/ui/Alert";
import { AttendanceTable } from "../../components/attendance/AttendanceTable";
import { attendanceService } from "../../services/attendance.service";
import { useAuth } from "../../contexts/auth-context";
import { Loading } from "../../components/ui/Loading";

export function EmployeeAttendancePage() {
  const { user } = useAuth();
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loader = useCallback(() => attendanceService.mine({ page: 1, limit: 5 }), []);
  const { data, loading, error: loadError, refresh: loadMine } = useAsync(loader);
  const rows = data?.data ?? [];


  function choosePhoto(file?: File) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setError("Format foto harus JPEG, PNG, atau WebP."); return; }
    if (file.size > 5 * 1024 * 1024) { setError("Ukuran foto maksimal 5 MB."); return; }
    setError(""); setPhoto(file);
    setPreview(old => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(file); });
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setSuccess("");
    if (!photo) { setError("Silakan unggah foto bukti WFH."); return; }
    setSubmitting(true);
    try {
      await attendanceService.checkIn({ photo, attendanceType: "WFH_LOG", notes });
      setSuccess("Absensi WFH berhasil dikirim.");
      setPhoto(null); setPreview(""); setNotes("");
      loadMine();
    } catch (err) { setError(err instanceof Error ? err.message : "Absensi gagal dikirim."); }
    finally { setSubmitting(false); }
  }

  return <div className="page-stack">
    <PageHeader title="Absensi WFH" description="Kirim bukti kehadiran kerja dari rumah."/>
    <div className="welcome-strip"><div><span className="eyebrow">EMPLOYEE WORKSPACE</span><h2>Halo, {user?.fullName?.split(" ")[0]} 👋</h2><p>Pastikan foto bukti kerja terlihat jelas sebelum mengirim absensi.</p></div><div className="welcome-date"><CalendarDays size={18}/>{new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div></div>
    <div className="attendance-layout">
      <form className="panel attendance-form" onSubmit={submit}>
        <div className="panel-heading"><div><h2>Kirim absensi hari ini</h2><p>Lengkapi bukti aktivitas WFH.</p></div><span className="step-number">01</span></div>
        {(error || loadError) && <Alert>{error || loadError}</Alert>}{success && <Alert type="success">{success}</Alert>}
        <label className="upload-zone">
          {preview ? <img src={preview} alt="Preview foto" className="upload-preview"/> : <><div className="upload-icon"><Camera size={24}/></div><strong>Upload foto bukti WFH</strong><span>Ambil foto atau pilih gambar dari perangkat</span><small>JPG, PNG, WebP · Maks. 5 MB</small></>}
          <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={e => choosePhoto(e.target.files?.[0])}/>
        </label>
        {photo && <div className="file-selected"><FileImage size={17}/><span>{photo.name}</span><button type="button" className="text-button" onClick={() => {setPhoto(null);setPreview("");}}>Hapus</button></div>}
        <label className="field"><span>Catatan aktivitas <small>(opsional)</small></span><textarea className="input textarea" rows={4} maxLength={500} placeholder="Contoh: Mengerjakan modul employee attendance..." value={notes} onChange={e => setNotes(e.target.value)}/></label>
        <div className="form-note"><Clock3 size={16}/> Tanggal dan waktu dicatat oleh server saat absensi diterima.</div>
        <Button type="submit" block loading={submitting} icon={<UploadCloud size={17}/>}>Kirim absensi</Button>
      </form>
      <aside className="panel attendance-guidance"><div className="guidance-icon"><ShieldCheckIcon/></div><h3>Tips foto absensi</h3><ul><li>Pastikan wajah atau area kerja terlihat jelas.</li><li>Gunakan pencahayaan yang cukup.</li><li>Hindari foto yang buram atau terlalu gelap.</li><li>Unggah foto terbaru saat melakukan absensi.</li></ul><div className="guidance-foot">Data absensi hanya dapat dilihat oleh HR dan pemilik akun.</div></aside>
    </div>
    <section className="panel"><div className="panel-heading"><div><h2>Riwayat absensi saya</h2><p>5 catatan terakhir yang dikirim.</p></div></div>{loading ? <Loading/> : <AttendanceTable rows={rows}/>}</section>
  </div>;
}
function ShieldCheckIcon() { return <span className="shield-check">✓</span>; }
