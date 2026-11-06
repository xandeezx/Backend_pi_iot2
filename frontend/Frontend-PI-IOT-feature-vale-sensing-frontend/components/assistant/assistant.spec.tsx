import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({ pathname: "/produtor" }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname, useRouter: () => ({ push: vi.fn() }) }));

import { ProfileProvider } from "@/components/providers/ProfileProvider";
import { AssistantProvider } from "./AssistantProvider";
import { AssistantWidget } from "./AssistantWidget";
import { UNAVAILABLE_MESSAGE, getAssistantAdapter, preparingAdapter, apiAssistantAdapter } from "@/lib/assistant/adapter";
import { SUGGESTIONS } from "@/lib/assistant/suggestions";
import type { AssistantAdapter } from "@/lib/assistant/types";

const mount = (adapter?: AssistantAdapter) => render(<ProfileProvider><AssistantProvider adapter={adapter}><AssistantWidget /></AssistantProvider></ProfileProvider>);
const fab = () => screen.getByRole("button", { name: /assistente virtual/i });
beforeEach(() => { nav.pathname = "/produtor"; try { localStorage.clear(); } catch {} });
afterEach(() => { Reflect.deleteProperty(window, "matchMedia"); });

describe("AssistantWidget — botão e janela", () => {
  it("começa fechado; o botão tem nome acessível e aria-expanded", () => {
    mount();
    expect(fab()).toHaveAttribute("aria-expanded", "false");
    expect(fab()).toHaveAccessibleName(/em preparação/i);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("abre com clique, mostra título, selo 'Em preparação' e a mensagem de indisponibilidade; foco vai ao campo", async () => {
    mount();
    await userEvent.click(fab());
    const dlg = screen.getByRole("dialog", { name: "Assistente Vale Sensing" });
    expect(within(dlg).getByText("Em preparação")).toBeInTheDocument();
    expect(within(dlg).getByRole("status")).toHaveTextContent(UNAVAILABLE_MESSAGE);
    expect(screen.getByLabelText("Mensagem para o assistente")).toHaveFocus();
    expect(fab()).toHaveAttribute("aria-expanded", "true");
  });
  it("Escape fecha e devolve o foco ao botão; dá para reabrir", async () => {
    mount();
    await userEvent.click(fab());
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(fab()).toHaveFocus();
    await userEvent.click(fab());
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
  it("botão de fechar do cabeçalho fecha", async () => {
    mount();
    await userEvent.click(fab());
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Fechar janela do assistente" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

const setViewport = (mobile: boolean) => {
  Object.defineProperty(window, "matchMedia", { configurable: true, writable: true, value: (q: string) => ({ matches: mobile && q.includes("max-width: 767px"), media: q, addEventListener: () => {}, removeEventListener: () => {} }) });
};

describe("AssistantWidget — janela como folha no mobile (modal)", () => {
  it("no mobile: aria-modal e o foco fica preso na janela", async () => {
    setViewport(true);
    mount();
    await userEvent.click(fab());
    const dlg = screen.getByRole("dialog");
    expect(dlg).toHaveAttribute("aria-modal", "true");
    const send = within(dlg).getByRole("button", { name: "Enviar mensagem" });
    send.focus();
    await userEvent.tab(); // depois do último controle volta ao primeiro, sem sair para a página
    expect(dlg.contains(document.activeElement)).toBe(true);
    await userEvent.tab({ shift: true });
    expect(dlg.contains(document.activeElement)).toBe(true);
  });
  it("no desktop: continua não modal (sem aria-modal) e o Tab pode sair da janela", async () => {
    setViewport(false);
    mount();
    await userEvent.click(fab());
    expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-modal");
  });
});

describe("AssistantWidget — mensagens e estados", () => {
  it("estado inicial sem mensagens", async () => {
    mount();
    await userEvent.click(fab());
    expect(screen.getByText(/Nenhuma mensagem ainda/)).toBeInTheDocument();
  });
  it("campo vazio mostra aviso e não envia", async () => {
    mount();
    await userEvent.click(fab());
    await userEvent.click(screen.getByRole("button", { name: "Enviar mensagem" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Digite uma mensagem para enviar.");
    expect(screen.queryByRole("list")).toBeNull();
  });
  it("enviar mostra a mensagem do usuário (autor, horário, 'Enviada') e UM aviso do sistema — nunca resposta inventada", async () => {
    mount();
    await userEvent.click(fab());
    await userEvent.type(screen.getByLabelText("Mensagem para o assistente"), "Como funciona a colheita?");
    await userEvent.click(screen.getByRole("button", { name: "Enviar mensagem" }));
    const items = await screen.findAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("Você");
    expect(items[0]).toHaveTextContent("Como funciona a colheita?");
    expect(items[0]).toHaveTextContent(/Enviada/);
    expect(items[0].querySelector("time")?.textContent).toMatch(/^\d{2}:\d{2}$/);
    expect(items[1]).toHaveTextContent("Aviso do sistema");
    expect(items[1]).toHaveTextContent(UNAVAILABLE_MESSAGE);
    expect(screen.queryByText("Assistente Vale Sensing", { selector: ".vs-as__author" })).toBeNull(); // nenhuma fala atribuída ao "assistente"
    expect(screen.getByLabelText("Mensagem para o assistente")).toHaveValue("");
  });
  it("o histórico tem região 'log' rolável com nome acessível", async () => {
    mount();
    await userEvent.click(fab());
    expect(screen.getByRole("log", { name: "Conversa com o assistente" })).toBeInTheDocument();
  });
});

describe("Sugestões contextuais", () => {
  it.each([["/produtor", "produtor"], ["/analista/historico", "analista"], ["/admin/usuarios", "admin"]] as const)("%s mostra as sugestões do perfil %s", async (path, profile) => {
    nav.pathname = path;
    mount();
    await userEvent.click(fab());
    const group = screen.getByRole("group", { name: /Sugestões para este painel/ });
    expect(within(group).getAllByRole("button").map((b) => b.textContent)).toEqual([...SUGGESTIONS[profile]]);
  });
  it("sugestão só preenche o campo: não envia nem gera resposta", async () => {
    mount();
    await userEvent.click(fab());
    await userEvent.click(screen.getByRole("button", { name: "Como interpretar os alertas?" }));
    expect(screen.getByLabelText("Mensagem para o assistente")).toHaveValue("Como interpretar os alertas?");
    expect(screen.queryByRole("list")).toBeNull();
  });
});

describe("Ponto de integração (AssistantAdapter)", () => {
  it("modo API mostra indisponibilidade do modelo como aviso do sistema", async () => {
    const spy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ kind: "unavailable", code: "MODEL_UNAVAILABLE", text: "Modelo indisponível para esta chave." }), { status: 502, headers: { "Content-Type": "application/json" } }));
    try {
      mount(apiAssistantAdapter);
      await userEvent.click(fab());
      expect(screen.getByRole("status")).not.toHaveTextContent(UNAVAILABLE_MESSAGE);
      await userEvent.type(screen.getByLabelText("Mensagem para o assistente"), "Explique sensores");
      await userEvent.click(screen.getByRole("button", { name: "Enviar mensagem" }));
      const items = await screen.findAllByRole("listitem");
      expect(items[1]).toHaveTextContent("Aviso do sistema");
      expect(items[1]).toHaveTextContent("Modelo indisponível para esta chave.");
      expect(spy).toHaveBeenCalledWith("/api/assistant", expect.objectContaining({ method: "POST" }));
    } finally { spy.mockRestore(); }
  });
  it("o adaptador atual não acessa rede, é 'unavailable' e devolve só o aviso", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    expect(getAssistantAdapter()).toBe(preparingAdapter);
    expect(preparingAdapter.availability).toBe("unavailable");
    await expect(preparingAdapter.send({ text: "oi", context: { profile: "produtor", pathname: "/" } })).resolves.toEqual({ kind: "unavailable", text: UNAVAILABLE_MESSAGE });
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
  it("se o adaptador falhar, mostra aviso do sistema (nunca fala do assistente) e não quebra", async () => {
    const broken: AssistantAdapter = { availability: "available", send: vi.fn(async () => { throw new Error("rede"); }) };
    mount(broken);
    await userEvent.click(fab());
    await userEvent.type(screen.getByLabelText("Mensagem para o assistente"), "oi");
    await act(async () => { await userEvent.click(screen.getByRole("button", { name: "Enviar mensagem" })); });
    const items = await screen.findAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[1]).toHaveTextContent("Aviso do sistema");
    expect(items[1]).toHaveTextContent("Não foi possível enviar a mensagem agora.");
  });
  it("um adaptador real futuro entra pelo AssistantProvider sem mudar a interface (a resposta aparece como 'Assistente')", async () => {
    const real: AssistantAdapter = { availability: "available", send: vi.fn(async () => ({ kind: "answer" as const, text: "resposta de teste do adaptador" })) };
    mount(real);
    await userEvent.click(fab());
    await userEvent.type(screen.getByLabelText("Mensagem para o assistente"), "teste");
    await act(async () => { await userEvent.click(screen.getByRole("button", { name: "Enviar mensagem" })); });
    expect(real.send).toHaveBeenCalledWith({ text: "teste", context: { profile: "produtor", pathname: "/produtor" } });
    const items = await screen.findAllByRole("listitem");
    expect(items[1]).toHaveTextContent("Assistente Vale Sensing");
    expect(items[1]).toHaveTextContent("resposta de teste do adaptador");
    expect(items[0]).toHaveTextContent('Enviada · respondida');
    expect(items[0]).not.toHaveTextContent('em preparação');
  });
});
