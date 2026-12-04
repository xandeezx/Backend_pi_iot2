import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeContext, listAdminDevices } from "@/lib/data";
import { EnvelopeGate } from "./states";
import { ProfilesView } from "./ProfilesView";
import { getProfiles } from "@/lib/data";

const ctx = (scenario: "ok" | "error" | "empty" | "stale") => makeContext({ scenario });
const gate = (env: Awaited<ReturnType<typeof listAdminDevices>>) =>
  render(<EnvelopeGate env={env} retryHref="/x" emptyMessage="Vazio!" isEmpty={(d) => d.length === 0}>{(d) => <p>{d.length} itens</p>}</EnvelopeGate>);

describe("EnvelopeGate (estados)", () => {
  it("ok", async () => { gate(await listAdminDevices(ctx("ok"))); expect(screen.getByText(/itens/)).toBeInTheDocument(); expect(screen.queryByRole("status")).not.toBeInTheDocument(); });
  it("error com link de nova tentativa", async () => {
    gate(await listAdminDevices(ctx("error")));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Tentar novamente" })).toHaveAttribute("href", "/x");
  });
  it("empty", async () => { gate(await listAdminDevices(ctx("empty"))); expect(screen.getByText("Vazio!")).toBeInTheDocument(); });
  it("stale mostra aviso de defasagem e o conteúdo", async () => {
    gate(await listAdminDevices(ctx("stale")));
    expect(screen.getByText(/pode estar defasado/)).toBeInTheDocument();
    expect(screen.getByText(/itens/)).toBeInTheDocument();
  });
});

describe("ProfilesView", () => {
  it("descreve perfis sem afirmar proteção real", async () => {
    const env = await getProfiles(ctx("ok"));
    render(<ProfilesView profiles={env.data!} />);
    expect(screen.getByRole("note")).toHaveTextContent(/Não define nem bloqueia acessos/);
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(3);
  });
});
