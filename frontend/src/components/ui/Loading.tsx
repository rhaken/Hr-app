import { LoaderCircle } from "lucide-react";
export function Loading({ label = "Memuat data..." }: { label?: string }) {
  return <div className="loading"><LoaderCircle className="spin" size={22}/><span>{label}</span></div>;
}
