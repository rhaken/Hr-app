import { AlertCircle, CheckCircle2, Info } from "lucide-react";
export function Alert({ children, type = "error" }: { children: React.ReactNode; type?: "error" | "success" | "info" }) {
  const Icon = type === "success" ? CheckCircle2 : type === "info" ? Info : AlertCircle;
  return <div className={`alert alert-${type}`}><Icon size={17}/><span>{children}</span></div>;
}
