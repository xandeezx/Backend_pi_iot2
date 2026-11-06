import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({ pathname: "/produtor" }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname, useRouter: () => ({ push: vi.fn() }) }));

import { NotificationsProvider } from "@/components/providers/NotificationsProvider";
import { ProfileProvider } from "@/components/providers/ProfileProvider";
import { NOTIFICATIONS, NOTIFICATIONS_DISCLAIMER, notificationsFor } from "@/lib/notifications";
import { NotificationBell } from "./NotificationBell";

const mount = () => render(<ProfileProvider><NotificationsProvider><div><button>fora</button><NotificationBell /></div></NotificationsProvider></ProfileProvider>);
const bell = () => screen.getByRole("button", { name: /Notificações \(demonstração\)/ });
beforeEach(() => { nav.pathname = "/produtor"; try { localStorage.clear(); } catch {} });

describe("dados das notificações", () => {
  it("3 por perfil, todas com identificação demonstrativa e tela relacionada", () => {
    for (const p of ["produtor", "analista", "admin"] as const) expect(notificationsFor(p)).toHaveLength(3);
    expect(new Set(NOTIFICATIONS.map((n) => n.id)).size).toBe(NOTIFICATIONS.length);
    expect(NOTIFICATIONS.every((n) => n.href.startsWith("/") && n.title && n.body)).toBe(true);
  });
});

describe("NotificationBell", () => {
  it("mostra a contagem de não lidas no nome acessível e no selo", () => {
    mount();
    expect(bell()).toHaveAccessibleName("Notificações (demonstração): 3 não lidas");
    expect(bell()).toHaveTextContent("3");
  });
  it("abre por clique com título, selo de demonstração, lista e aviso de que nada é real", async () => {
    mount();
    await userEvent.click(bell());
    const dlg = screen.getByRole("dialog", { name: /Notificações/ });
    expect(within(dlg).getAllByRole("listitem")).toHaveLength(3);
    expect(dlg).toHaveTextContent(NOTIFICATIONS_DISCLAIMER);
    expect(within(dlg).getAllByText("Demonstrativa")).toHaveLength(3);
    expect(bell()).toHaveAttribute("aria-expanded", "true");
  });
  it("Escape fecha e devolve o foco ao sino", async () => {
    mount();
    await userEvent.click(bell());
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(bell()).toHaveFocus();
  });
  it("clique fora fecha", async () => {
    mount();
    await userEvent.click(bell());
    await userEvent.click(screen.getByRole("button", { name: "fora" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("marcar uma como lida atualiza lista e contagem e persiste só no navegador", async () => {
    mount();
    await userEvent.click(bell());
    const first = screen.getAllByRole("listitem")[0];
    await userEvent.click(within(first).getByRole("button", { name: "Marcar como lida" }));
    expect(bell()).toHaveAccessibleName("Notificações (demonstração): 2 não lidas");
    expect(first.className).not.toMatch(/is-unread/);
    expect(JSON.parse(localStorage.getItem("vs-notif-read") ?? "[]")).toHaveLength(1);
  });
  it("marcar todas como lidas zera a contagem; 'Não lidas' mostra o estado vazio", async () => {
    mount();
    await userEvent.click(bell());
    await userEvent.click(screen.getByRole("button", { name: "Marcar todas como lidas" }));
    expect(bell()).toHaveAccessibleName("Notificações (demonstração): nenhuma não lida");
    expect(screen.getByRole("button", { name: "Marcar todas como lidas" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Não lidas" }));
    expect(screen.getByRole("status")).toHaveTextContent("Nenhuma notificação não lida.");
  });
  it("filtra por categoria", async () => {
    mount();
    await userEvent.click(bell());
    await userEvent.click(screen.getByRole("button", { name: "Colheita" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Colheita" })).toHaveAttribute("aria-pressed", "true");
  });
  it("'Reiniciar demonstração' volta tudo para não lida", async () => {
    mount();
    await userEvent.click(bell());
    await userEvent.click(screen.getByRole("button", { name: "Marcar todas como lidas" }));
    await userEvent.click(screen.getByRole("button", { name: "Reiniciar demonstração" }));
    expect(bell()).toHaveAccessibleName("Notificações (demonstração): 3 não lidas");
  });
  it("o conteúdo muda com o perfil (painel do administrador)", async () => {
    nav.pathname = "/admin";
    mount();
    await userEvent.click(bell());
    expect(screen.getByText("Dispositivo demonstrativo sem comunicação")).toBeInTheDocument();
    expect(screen.queryByText("Condição climática fora da faixa de referência")).toBeNull();
  });
  it("'Ver tela' aponta para a tela relacionada, marca como lida e fecha", async () => {
    mount();
    await userEvent.click(bell());
    const link = within(screen.getAllByRole("listitem")[0]).getByRole("link", { name: "Ver tela" });
    expect(link).toHaveAttribute("href", "/produtor/clima");
    await userEvent.click(link);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(bell()).toHaveAccessibleName("Notificações (demonstração): 2 não lidas");
  });
});
