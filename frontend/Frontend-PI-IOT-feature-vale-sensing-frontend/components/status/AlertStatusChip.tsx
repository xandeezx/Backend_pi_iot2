import { STATUS_META } from "@/lib/alertMachine";
import type { AlertStatus } from "@/lib/types";

/** Chip neutro: ícone (○ ◐ ● ✓ ✗) + rótulo — estado nunca só por cor. */
export function AlertStatusChip({ status }: { status: AlertStatus }) {
  const m = STATUS_META[status];
  return <span className="vs-statuschip"><span aria-hidden="true">{m.icon}</span>{m.label}</span>;
}
