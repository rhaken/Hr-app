import type { ButtonHTMLAttributes, ReactNode } from "react";
import { LoaderCircle } from "lucide-react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  loading?: boolean;
  block?: boolean;
  icon?: ReactNode;
};
export function Button({ children, variant = "primary", loading, block, icon, disabled, className = "", ...props }: Props) {
  return (
    <button className={`button button-${variant} ${block ? "button-block" : ""} ${className}`} disabled={disabled || loading} {...props}>
      {loading ? <LoaderCircle size={16} className="spin" /> : icon}
      {children}
    </button>
  );
}
