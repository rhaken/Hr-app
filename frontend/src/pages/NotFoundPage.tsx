import { Link } from "react-router-dom";
export function NotFoundPage() {
  return <div className="not-found"><strong>404</strong><h1>Halaman tidak ditemukan</h1><p>Halaman yang dicari tidak tersedia.</p><Link to="/">Kembali ke halaman utama</Link></div>;
}
