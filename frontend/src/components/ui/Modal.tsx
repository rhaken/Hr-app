import { X } from "lucide-react";
export function Modal({ open, title, onClose, children, wide = false }: {
  open: boolean; title: string; onClose: () => void; children: React.ReactNode; wide?: boolean;
}) {
  if (!open) return null;
  return <div className="modal-backdrop" onMouseDown={onClose}>
    <section className={`modal ${wide ? "modal-wide" : ""}`} onMouseDown={e => e.stopPropagation()}>
      <header className="modal-header"><h2>{title}</h2><button className="icon-button" onClick={onClose} aria-label="Tutup"><X size={18}/></button></header>
      {children}
    </section>
  </div>;
}
