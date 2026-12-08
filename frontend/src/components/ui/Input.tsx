import type { InputHTMLAttributes } from "react";
type Props = InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string };
export function Input({ label, error, id, ...props }: Props) {
  const inputId = id ?? props.name;
  return <label className="field" htmlFor={inputId}>
    <span>{label}</span>
    <input id={inputId} className={error ? "input input-error" : "input"} {...props} />
    {error && <small className="field-error">{error}</small>}
  </label>;
}
