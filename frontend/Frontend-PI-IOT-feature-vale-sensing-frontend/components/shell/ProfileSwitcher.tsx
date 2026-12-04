"use client";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useProfile } from "@/components/providers/ProfileProvider";
import { cx } from "@/lib/cx";
import { PROFILES, PROFILE_META, PROFILE_NOTICE, type Profile } from "@/lib/profile";
import { ChevronDown, NavIcon } from "./icons";

/**
 * Seletor de perfil DEMONSTRATIVO. Popover não modal (`aria-haspopup="dialog"`): Tab percorre as opções,
 * setas movem o foco, Escape e clique fora fecham devolvendo o foco ao botão. Não é login nem permissão.
 */
export function ProfileSwitcher({ compact = false, className }: { compact?: boolean; className?: string }) {
  const router = useRouter();
  const { profile, setProfile } = useProfile();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const titleId = useId();
  const meta = PROFILE_META[profile];

  const close = (restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) trigger.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    root.current?.querySelector<HTMLButtonElement>("[aria-current='true']")?.focus();
    const onPointerDown = (e: PointerEvent) => {
      if (root.current?.contains(e.target as Node)) return;
      setOpen(false);
      // O foco só volta ao botão se o clique não levou o foco a outro elemento (ex.: área sem foco → body).
      setTimeout(() => { const a = document.activeElement; if (!a || a === document.body) trigger.current?.focus(); }, 0);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const options = () => Array.from(root.current?.querySelectorAll<HTMLButtonElement>(".vs-profile-sw__opt") ?? []);
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && open) { e.stopPropagation(); close(true); return; }
    if (!open || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
    const list = options();
    const i = list.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    e.preventDefault();
    list[(i + (e.key === "ArrowDown" ? 1 : list.length - 1)) % list.length]?.focus();
  };
  const onBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (open && e.relatedTarget && !root.current?.contains(e.relatedTarget as Node)) setOpen(false);
  };

  const choose = (p: Profile) => {
    setProfile(p);
    close(true);
    router.push(PROFILE_META[p].home);
  };

  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- Logout precisa descartar os providers e dados da sessao anterior.
  if (process.env.NEXT_PUBLIC_DATA_SOURCE === 'api') return <button type="button" className="vs-profile-sw__btn" onClick={async () => { const r = await fetch('/api/session', { method: 'DELETE' }); if (r.ok) window.location.assign('/login'); }}>Sair da conta</button>;

  return (
    <div ref={root} className={cx("vs-profile-sw", compact && "is-compact", className)} onKeyDown={onKeyDown} onBlur={onBlur}>
      <button
        ref={trigger}
        type="button"
        className="vs-profile-sw__btn"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={`Perfil: ${meta.label} (demonstração). Trocar perfil`}
        onClick={() => setOpen((o) => !o)}
      >
        <NavIcon k="profile" size={16} />
        <span className="vs-profile-sw__text">
          <span className="vs-profile-sw__name">{compact ? meta.short : meta.label}</span>
          <span className="vs-profile-sw__tag">demonstração</span>
        </span>
        {!compact && <ChevronDown />}
      </button>
      {open && (
        <div id={panelId} role="dialog" aria-labelledby={titleId} className="vs-profile-sw__panel">
          <p id={titleId} className="vs-profile-sw__title">Perfil demonstrativo</p>
          <ul className="vs-profile-sw__list">
            {PROFILES.map((p) => (
              <li key={p}>
                <button type="button" className="vs-profile-sw__opt" aria-current={p === profile ? "true" : undefined} onClick={() => choose(p)}>
                  <span className="vs-profile-sw__opt-name">{PROFILE_META[p].label}{p === profile && <span className="vs-sr"> (perfil atual)</span>}</span>
                  <span className="vs-profile-sw__opt-desc">{PROFILE_META[p].description}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="vs-profile-sw__note">{PROFILE_NOTICE}</p>
        </div>
      )}
    </div>
  );
}
