import { Pill } from "@/components/ui/Pill";
import { STATUS_LABEL, TONE_VAR } from "@/lib/status";
import type { DeviceState } from "@/lib/types";

export function StatusPill({ state }: { state: DeviceState }) {
  return <Pill tone={TONE_VAR[state]}>{STATUS_LABEL[state]}</Pill>;
}
