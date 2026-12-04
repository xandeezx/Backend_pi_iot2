import type { CSSProperties } from "react";
import type { NavIconKey } from "@/lib/nav";

export type NavKey = NavIconKey;
interface P { color?: string; size?: number; style?: CSSProperties; className?: string; dotR?: number }

export function NavIcon({ k, color = "currentColor", size = 21, style, className, dotR = 2.4 }: P & { k: NavKey }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", style, className, "aria-hidden": true as const, focusable: false as const };
  switch (k) {
    case "overview":
      return (<svg {...common}><rect x="3" y="3" width="8" height="8" rx="2.4" fill={color} /><rect x="13" y="3" width="8" height="18" rx="2.4" fill={color} opacity=".55" /><rect x="3" y="13" width="8" height="8" rx="2.4" fill={color} opacity=".55" /></svg>);
    case "monitor":
      return (<svg {...common}><polyline points="2,14 7,14 10,6 14,19 17,10 22,10" fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" /></svg>);
    case "devices":
      return (<svg {...common}><rect x="4" y="7" width="16" height="11" rx="3" fill="none" stroke={color} strokeWidth="2" /><circle className="vs-dev-dot" cx="9" cy="12.5" r={dotR} fill={color} /><rect x="13" y="11" width="5" height="3" rx="1" fill={color} opacity=".6" /></svg>);
    case "history":
      return (<svg {...common}><circle cx="12" cy="12" r="8.5" fill="none" stroke={color} strokeWidth="2" /><path d="M12 7.5V12l3 2" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>);
    case "alerts":
      return (<svg {...common}><path d="M12 2a1 1 0 0 1 1 1v1.06A6 6 0 0 1 18 10v4l1.4 2.1a1 1 0 0 1-.83 1.55H5.43a1 1 0 0 1-.83-1.55L6 14v-4a6 6 0 0 1 5-5.94V3a1 1 0 0 1 1-1z" fill={color} /><path d="M9.5 19a2.5 2.5 0 0 0 5 0h-5z" fill={color} /></svg>);
    case "settings":
      return (<svg {...common}><circle cx="12" cy="12" r="3" fill="none" stroke={color} strokeWidth="2" /><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8" stroke={color} strokeWidth="2" strokeLinecap="round" /></svg>);
    case "profile":
      return (<svg {...common}><circle cx="12" cy="8.5" r="3.6" fill="none" stroke={color} strokeWidth="2" /><path d="M4.5 20c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" /></svg>);
    case "more":
      return (<svg {...common}><circle cx="5" cy="12" r="2" fill={color} /><circle cx="12" cy="12" r="2" fill={color} /><circle cx="19" cy="12" r="2" fill={color} /></svg>);
    case "home":
      return (<svg {...common}><path d="M4 11.2 12 4l8 7.2V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" /></svg>);
    case "weather":
      return (<svg {...common}><path d="M7.5 18.5a4 4 0 0 1-.6-7.96 5.6 5.6 0 0 1 10.6-.9A4.4 4.4 0 0 1 17 18.5z" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" /></svg>);
    case "harvest":
      return (<svg {...common}><path d="M5 19c0-8.2 5-13.6 14-14.5 0 9.2-5.2 14.5-14 14.5z" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" /><path d="M5 19l7.5-7.5" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" /></svg>);
    case "crops":
      return (<svg {...common}><path d="M12 21v-9" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" /><path d="M12 13.5C12 9.8 9.4 7.5 5.5 7.5c0 3.7 2.6 6 6.5 6z" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" /><path d="M12 11.5c0-3.3 2.2-5.5 6-5.5 0 3.3-2.2 5.5-6 5.5z" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" /></svg>);
    case "market":
      return (<svg {...common}><path d="M5 20v-8M12 20V4M19 20v-5" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" /></svg>);
    case "quality":
      return (<svg {...common}><circle cx="12" cy="12" r="8.5" fill="none" stroke={color} strokeWidth="2" /><path d="M8 12.4l2.7 2.7L16 9.6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>);
    case "users":
      return (<svg {...common}><circle cx="9" cy="8.5" r="3.3" fill="none" stroke={color} strokeWidth="2" /><path d="M3 19.5c.7-3.3 3.1-5 6-5s5.3 1.7 6 5" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" /><path d="M15.5 5.4a3.3 3.3 0 0 1 0 6.2M18 14.8c1.7.6 2.8 2 3.2 4.2" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" /></svg>);
    case "roles":
      return (<svg {...common}><path d="M12 3l7.5 3v5.5c0 4.5-3.1 8-7.5 9.5-4.4-1.5-7.5-5-7.5-9.5V6z" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" /><path d="M8.8 12l2.2 2.2 4.2-4.4" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>);
    case "reports":
      return (<svg {...common}><path d="M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" /><path d="M14 3v4h4M9 12.5h6M9 16.5h6" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>);
  }
}

export function Logo({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 72 72" fill="none" style={{ flex: "none" }} aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="70" height="70" rx="15" stroke="var(--vs-border-control)" strokeWidth="3" />
      <path d="M18 46L30 30L40 40L54 20" stroke="var(--vs-accent)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="54" cy="20" r="6" fill="var(--vs-accent)" />
    </svg>
  );
}
export const Chevron = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const ChevronDown = ({ size = 12 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
