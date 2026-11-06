import { describe, expect, it } from "vitest";
import { validateUserInput } from "./validation";

const base = { name: "Usuário Demo 9", email: "usuario.demo9@exemplo.invalid", profile: "analista", status: "ativo" } as const;

describe("validateUserInput", () => {
  it("aceita entrada válida e normaliza espaços/caixa", () => {
    const r = validateUserInput({ ...base, name: "  Usuário   Demo 9 ", email: " Usuario.Demo9@Exemplo.Invalid " });
    expect(r.valid).toBe(true);
    expect(r.value).toEqual(base);
  });
  it("campos vazios geram mensagens em pt-BR", () => {
    const r = validateUserInput({});
    expect(r.valid).toBe(false);
    expect(r.errors).toEqual({
      name: "Informe o nome.", email: "Informe o e-mail.",
      profile: "Escolha um perfil: Produtor, Analista ou Administrador.", status: "Escolha uma situação: ativo, inativo ou pendente.",
    });
  });
  it("nome curto/longo", () => {
    expect(validateUserInput({ ...base, name: "Jo" }).errors.name).toMatch(/ao menos 3/);
    expect(validateUserInput({ ...base, name: "x".repeat(81) }).errors.name).toMatch(/no máximo 80/);
  });
  it.each(["sem-arroba", "a@b", "a b@c.com", "a@@c.com", "a@.com", "a@c..com"])("rejeita e-mail inválido %s", (email) => {
    expect(validateUserInput({ ...base, email }).errors.email).toMatch(/e-mail válido/);
  });
  it("rejeita perfil/situação desconhecidos e tipos errados", () => {
    const r = validateUserInput({ ...base, profile: "root", status: 3, name: 5 });
    expect(r.errors).toMatchObject({ profile: expect.any(String), status: expect.any(String), name: "Informe o nome." });
  });
});
