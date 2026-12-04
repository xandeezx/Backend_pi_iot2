import type { ReactNode } from "react";

/** Tooltip CSS (hover + focus-within) usado no rail de navegação do tablet. */
export function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="vs-tip-wrap">
      {children}
      <span role="tooltip" className="vs-tip-bubble">{label}</span>
    </span>
  );
}
