import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Fingerprint, ShieldCheck } from "lucide-react";
import { useAuth } from "../../contexts/auth-context";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { Alert } from "../../components/ui/Alert";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      await login({ email, password });
      navigate("/", { replace: true });
    } catch (err) { setError(err instanceof Error ? err.message : "Login gagal."); }
    finally { setLoading(false); }
  }
  return <main className="login-page">
    <section className="login-brand-panel"><div className="brand brand-light"><div className="brand-mark">D</div><div><strong>Dexa<span>Work</span></strong><small>Attendance Portal</small></div></div><div className="login-hero"><div className="hero-kicker"><span/> WORKPLACE, CONNECTED</div><h1>Work from<br/><em>anywhere.</em></h1><p>Kelola kehadiran dan aktivitas kerja dari satu tempat yang aman dan terintegrasi.</p><div className="hero-security"><ShieldCheck size={18}/> Secure employee access</div></div><div className="login-panel-footer">DEXA GROUP · INTERNAL WORKSPACE</div></section>
    <section className="login-form-panel"><div className="login-form-wrap"><div className="login-icon"><Fingerprint size={25}/></div><span className="eyebrow">WELCOME BACK</span><h2>Masuk ke akun</h2><p className="muted">Gunakan akun perusahaan untuk melanjutkan.</p>
      <form onSubmit={submit} className="login-form">
        {error && <Alert>{error}</Alert>}
        <Input label="Email perusahaan" type="email" placeholder="nama@perusahaan.com" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)}/>
        <Input label="Password" type="password" placeholder="Masukkan password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)}/>
        <Button type="submit" block loading={loading}>Masuk <ArrowRight size={17}/></Button>
      </form><div className="login-help">Mengalami kendala akses? Hubungi administrator HR.</div></div></section>
  </main>;
}
