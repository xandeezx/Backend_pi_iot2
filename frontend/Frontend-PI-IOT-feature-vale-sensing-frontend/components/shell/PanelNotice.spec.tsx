import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PanelNotice } from "./PanelNotice";

const nav = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname, useRouter: () => ({ push: vi.fn() }) }));

describe("PanelNotice", () => {
  it.each([["/produtor", "Produtor"], ["/analista/mercado", "Analista"], ["/admin/dispositivos/x", "Administrador"]])("%s mostra a faixa", (p, label) => {
    nav.pathname = p;
    render(<PanelNotice />);
    expect(screen.getByRole("note")).toHaveTextContent(`Perfil demonstrativo (${label}) · dados simulados · sem autenticação real`);
  });
  it.each(["/", "/monitoramento", "/dispositivos", "/dispositivos/ESP32-003", "/historico", "/alertas"])("%s (tela de operação) avisa que os dados são simulados", (p) => {
    nav.pathname = p;
    render(<PanelNotice />);
    expect(screen.getByRole("note")).toHaveTextContent("simulados e não representam uma operação real");
    expect(screen.getByRole("note")).not.toHaveTextContent("Perfil demonstrativo");
  });
  it.each(["/configuracoes", "/perfil"])("%s avisa que preferências e perfil são demonstrativos, sem conta real", (p) => {
    nav.pathname = p;
    render(<PanelNotice />);
    expect(screen.getByRole("note")).toHaveTextContent("sem conta real");
  });
  it.each(["/xyz", "/dispositivosx", "/login"])("%s (fora de qualquer área) não mostra a faixa", (p) => {
    nav.pathname = p;
    render(<PanelNotice />);
    expect(screen.queryByRole("note")).toBeNull();
  });
});
