import type { ReactNode } from "react";

export function FormField({ label, htmlFor, hint, error, children }: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="field">
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {error ? <span role="alert" style={{ color: "#b42318", fontSize: 13, fontWeight: 400 }}>{error}</span> : hint ? <span className="field-hint">{hint}</span> : null}
    </div>
  );
}
