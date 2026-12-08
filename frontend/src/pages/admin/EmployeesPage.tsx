import { useAsync } from '../../hooks/useAsync';
import { useCallback, useState } from "react";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { PageHeader } from "../../components/ui/PageHeader";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Badge } from "../../components/ui/Badge";
import { Modal } from "../../components/ui/Modal";
import { Alert } from "../../components/ui/Alert";
import { Loading } from "../../components/ui/Loading";
import { EmptyState } from "../../components/ui/EmptyState";
import { employeeService } from "../../services/employee.service";
import { useDebounce } from "../../hooks/useDebounce";
import type { Employee, EmployeePayload } from "../../types/employee";

const emptyForm: EmployeePayload = { fullName: "", email: "", password: "", department: "", position: "", roleName: "EMPLOYEE", isActive: true };
export function EmployeesPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [form, setForm] = useState<EmployeePayload>(emptyForm);
  const [saving, setSaving] = useState(false);

  const loader = useCallback(() => employeeService.list({ page, limit: 10, search: debouncedSearch }), [page, debouncedSearch]);
  const { data, loading, error: loadError, refresh: load } = useAsync(loader);
  const rows = data?.data ?? [];
  const total = data?.total ?? 0;

  function openCreate() { setEditing(null); setForm(emptyForm); setModalOpen(true); }
  function openEdit(row: Employee) {
    setEditing(row);
    setForm({ fullName: row.fullName, email: row.email, department: row.department || "", position: row.position || "", roleName: row.roleName, isActive: row.isActive });
    setModalOpen(true);
  }
  async function save(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setError("");
    try {
      const payload = { ...form };
      if (editing && !payload.password) delete payload.password;
      if (editing) await employeeService.update(editing.id, payload);
      else await employeeService.create(payload);
      setModalOpen(false); load();
    } catch (err) { setError(err instanceof Error ? err.message : "Gagal menyimpan karyawan."); }
    finally { setSaving(false); }
  }
  async function remove(row: Employee) {
    if (!window.confirm(`Hapus karyawan ${row.fullName}?`)) return;
    try { await employeeService.remove(row.id); load(); }
    catch (err) { setError(err instanceof Error ? err.message : "Gagal menghapus karyawan."); }
  }
  const set = <K extends keyof EmployeePayload,>(key: K, value: EmployeePayload[K]) => setForm(current => ({ ...current, [key]: value }));
  return <div className="page-stack">
    <PageHeader title="Data Karyawan" description="Kelola akun, informasi, dan status karyawan." action={<Button onClick={openCreate} icon={<Plus size={17}/>}>Tambah karyawan</Button>}/>
    {(error || loadError) && <Alert>{error || loadError}</Alert>}
    <section className="panel">
      <div className="toolbar"><div className="search-box"><Search size={17}/><input placeholder="Cari nama, email, atau kode..." value={search} onChange={e => {setSearch(e.target.value);setPage(1);}}/></div><span className="muted">{total} karyawan</span></div>
      {loading ? <Loading/> : rows.length === 0 ? <EmptyState title="Karyawan tidak ditemukan"/> : <div className="table-wrap"><table><thead><tr><th>Karyawan</th><th>Departemen</th><th>Jabatan</th><th>Role</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{rows.map(row => <tr key={row.id}><td><div className="employee-cell"><div className="avatar">{row.fullName.slice(0,1)}</div><div><strong>{row.fullName}</strong><small className="table-sub">{row.email} · {row.employeeCode || row.id}</small></div></div></td><td>{row.department || "-"}</td><td>{row.position || "-"}</td><td><Badge>{row.roleName}</Badge></td><td><Badge tone={row.isActive ? "success" : "danger"}>{row.isActive ? "Aktif" : "Nonaktif"}</Badge></td><td><div className="action-group"><button className="icon-button" title="Edit" onClick={() => openEdit(row)}><Pencil size={16}/></button><button className="icon-button danger-icon" title="Hapus" onClick={() => void remove(row)}><Trash2 size={16}/></button></div></td></tr>)}</tbody></table></div>}
      <div className="pagination"><span>Halaman {page} · {total} data</span><div><Button variant="secondary" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Sebelumnya</Button><Button variant="secondary" disabled={page * 10 >= total} onClick={() => setPage(p => p + 1)}>Berikutnya</Button></div></div>
    </section>
    <Modal open={modalOpen} title={editing ? "Edit karyawan" : "Tambah karyawan"} onClose={() => setModalOpen(false)}>
      <form className="modal-form" onSubmit={save}>
        <Input label="Nama lengkap" required value={form.fullName} onChange={e => set("fullName", e.target.value)}/>
        <Input label="Email" type="email" required value={form.email} onChange={e => set("email", e.target.value)}/>
        <Input label={editing ? "Password baru (opsional)" : "Password"} type="password" required={!editing} minLength={6} value={form.password || ""} onChange={e => set("password", e.target.value)}/>
        <div className="form-two"><Input label="Departemen" value={form.department} onChange={e => set("department", e.target.value)}/><Input label="Jabatan" value={form.position} onChange={e => set("position", e.target.value)}/></div>
        <Select label="Role" value={form.roleName} onChange={e => set("roleName", e.target.value === "HR" ? "HR" : "EMPLOYEE")}><option value="EMPLOYEE">Employee</option><option value="HR">HR</option></Select>
        <Select label="Status akun" value={String(form.isActive)} onChange={e => set("isActive", e.target.value === "true")}><option value="true">Aktif</option><option value="false">Nonaktif</option></Select>
        <div className="modal-actions"><Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Batal</Button><Button type="submit" loading={saving}>Simpan</Button></div>
      </form>
    </Modal>
  </div>;
}
