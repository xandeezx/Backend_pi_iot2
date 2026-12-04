"use client";
import { useId, type SelectHTMLAttributes } from "react";
import { cx } from "@/lib/cx";
import { FieldShell, describedBy } from "@/components/ui/TextField";

type Native = Omit<SelectHTMLAttributes<HTMLSelectElement>, "value" | "onChange" | "name" | "id" | "required" | "aria-invalid" | "aria-describedby">;
export interface SelectFieldProps extends Native {
  label: string; name: string;
  value: string;
  /** recebe o NOVO VALOR (não o evento) */
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  /** opção vazia inicial (value ""), ex.: "Selecione…" */
  placeholder?: string;
  error?: string; hint?: string; required?: boolean;
}

/** Seleção nativa controlada e acessível (mesmo contrato de TextField). */
export function SelectField({ label, name, value, onChange, options, placeholder, error, hint, required, className, ...rest }: SelectFieldProps) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} required={required} hint={hint} error={error}>
      <select {...rest} id={id} name={name} value={value} className={cx("vs-field__control", "vs-field__select", className)} onChange={(e) => onChange(e.target.value)}
        aria-required={required || undefined} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, hint, error)}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </FieldShell>
  );
}
