import { useEffect, useState } from "react";
import { attendanceService } from "../../services/attendance.service";
import { Loading } from "../ui/Loading";
import { Alert } from "../ui/Alert";

export function AttendancePhoto({ photoId }: { photoId?: string }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (!photoId) return;
    let active = true;
    let objectUrl = "";
    attendanceService.photoBlobUrl(photoId)
      .then(value => { objectUrl = value; if (active) setUrl(value); })
      .catch(err => { if (active) setError(err.message); });
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [photoId]);
  if (!photoId) return <p className="muted">Tidak ada foto terlampir.</p>;
  if (error) return <Alert>{error}</Alert>;
  if (!url) return <Loading label="Memuat foto..." />;
  return <img className="attendance-photo" src={url} alt="Bukti foto absensi"/>;
}
