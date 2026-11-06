import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Logo, Chevron } from "./icons";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { PanelNotice } from "./PanelNotice";
import { ProfileSwitcher } from "./ProfileSwitcher";
import { ThemeToggle } from "./ThemeToggle";

interface Props {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Detalhes: id mono + pill + link de retorno à direita */
  mono?: boolean;
  badge?: ReactNode;
  back?: { href: string; label: string };
  /** Variante do header mobile: título simples, marca + hora (Visão Geral) ou voltar (Detalhes) */
  mobile?: "title" | "brand" | "back";
  mobileTitle?: ReactNode;
  mobileTime?: string;
}

/** Header desktop/tablet (76px) + header mobile (52/56px). Ações (perfil + tema): desktop absolute r32 t22, tema no mesmo lugar de antes; mobile = últimos itens. */
export function PageHeader({ title, subtitle, mono, badge, back, mobile = "title", mobileTitle, mobileTime }: Props) {
  return (
    <>
      <header className={cx("vs-pageheader", back && "has-back")}>
        <div className="vs-pageheader__text">
          <h1 className={cx("vs-pageheader__title", mono && "is-mono")}>{title}{badge}</h1>
          {subtitle && <p className="vs-pageheader__sub">{subtitle}</p>}
        </div>
        {back && <Link href={back.href} className="vs-pageheader__back"><Chevron />{back.label}</Link>}
        <div className="vs-pageheader__actions">
          <NotificationBell />
          <ProfileSwitcher />
          <ThemeToggle className="vs-pageheader__toggle" />
        </div>
      </header>

      <header className={cx("vs-mheader", mobile === "brand" && "is-brand")}>
        {mobile === "brand" && (
          <>
            <h1 className="vs-sr">{mobileTitle ?? title}</h1>
            <Logo size={14} /><span className="vs-mheader__brand">Vale Sensing</span>
            <span className="vs-mheader__time"><span className="vs-mheader__live" />{mobileTime ?? "09:42"}</span>
          </>
        )}
        {mobile === "back" && (
          <>
            <Link href={back?.href ?? "/dispositivos"} className="vs-mheader__back" aria-label={back?.label ?? "Voltar"}><Chevron size={18} /></Link>
            <h1 className="vs-mheader__mono">{mobileTitle ?? title}</h1>
            <span className="vs-mheader__badge">{badge}</span>
          </>
        )}
        {mobile === "title" && <h1 className="vs-mheader__title">{mobileTitle ?? title}</h1>}
        <ProfileSwitcher compact className="vs-mheader__profile" />
        <NotificationBell compact className="vs-mheader__bell" />
        <ThemeToggle compact className="vs-mheader__toggle" />
      </header>
      <PanelNotice />
    </>
  );
}
