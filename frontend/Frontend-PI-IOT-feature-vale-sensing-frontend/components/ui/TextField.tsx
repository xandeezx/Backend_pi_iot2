"use client";
import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "@/lib/cx";

/** Moldura comum de campo: rótulo associado, dica (aria-describedby) e erro (role="alert" só quando existe). */
export function FieldShell({ id, label, required, hint, error, children }: { id: string; label: string; required?: boolean; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className={cx("vs-field", error && "has-error")}>
      <label htmlFor={id} className="vs-field__label" data-required={required ? "true" : undefined}>{label}</label>
      {hint && <p id={`${id}-hint`} className="vs-field__hint">{hint}</p>}
      {children}
      {error && <p id={`${id}-err`} role="alert" className="vs-field__error"><span aria-hidden="true">✕ </span>{error}</p>}
    </div>
  );
}

/** Une os ids de descrição presentes (dica e/ou erro). */
export const describedBy = (id: string, hint?: string, error?: string) => [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(" ") || undefined;

type Native = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "name" | "id" | "required" | "aria-invalid" | "aria-describedby">;
export interface TextFieldProps extends Native {
  label: string; name: string;
  /** campo controlado */
  value: string;
  /** recebe o NOVO TEXTO (não o evento) */
  onChange: (value: string) => void;
  error?: string; hint?: string;
  /** marca aria-required e o asterisco visual; não usa validação nativa do navegador */
  required?: boolean;
}

/** Campo de texto controlado e acessível (label associado, aria-invalid, aria-describedby; fonte ≥16px no mobile). */
export function TextField({ label, name, value, onChange, error, hint, required, type = "text", className, ...rest }: TextFieldProps) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={error}>
      <input {...rest} id={id} name={name} type={type} value={value} className={cx("vs-field__control", className)} onChange={(e) => onChange(e.target.value)}
        aria-required={required || undefined} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, hint, error)} />
    </FieldShell>
  );
}
