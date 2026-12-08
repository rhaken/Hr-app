import type { SelectHTMLAttributes } from "react";
type Props = SelectHTMLAttributes<HTMLSelectElement> & { label: string; children: React.ReactNode };
export function Select({ label, children, id, ...props }: Props) {
  const selectId = id ?? props.name;
  return <label className="field" htmlFor={selectId}>
    <span>{label}</span><select id={selectId} className="input" {...props}>{children}</select>
  </label>;
}
