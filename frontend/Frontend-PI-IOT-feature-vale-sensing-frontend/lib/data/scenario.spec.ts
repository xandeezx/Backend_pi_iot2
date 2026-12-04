import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveScenario, respond, makeError, effectiveScenario, scenarioPreviewEnabled, STALE_AGE_MS } from "./scenario";
import { makeContext, contextFromSearchParams, parseCulture, parsePeriod } from "./context";

afterEach(() => vi.unstubAllEnvs());

describe("resolveScenario", () => {
  it("honra os cenários fora de produção", () => {
    vi.stubEnv("NODE_ENV", "development");
    for (const s of ["loading", "error", "empty", "stale"] as const) expect(resolveScenario(s)).toBe(s);
    expect(resolveScenario("outro")).toBe("ok");
    expect(resolveScenario(undefined)).toBe("ok");
    expect(resolveScenario(["error", "empty"])).toBe("error");
  });
  it("ignora tudo em produção, exceto com NEXT_PUBLIC_STATE_PREVIEW=1", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_STATE_PREVIEW", "");
    expect(scenarioPreviewEnabled()).toBe(false);
    expect(resolveScenario("error")).toBe("ok");
    expect(effectiveScenario(makeContext({ scenario: "error" }))).toBe("ok");
    vi.stubEnv("NEXT_PUBLIC_STATE_PREVIEW", "1");
    expect(resolveScenario("error")).toBe("error");
  });
});

describe("respond e erros", () => {
  const ctx = (scenario?: "ok" | "loading" | "error" | "empty" | "stale") => makeContext({ scenario, loadingDelayMs: 5 });
  it("ok: demo/mock, asOf = agora", async () => {
    const e = await respond(ctx("ok"), () => [1], () => []);
    expect(e).toMatchObject({ data: [1], provenance: { source: "mock", status: "demo" }, asOf: ctx().now().toISOString() });
    expect(e.error).toBeUndefined();
  });
  it("error: dado nulo, erro retryable, status indisponivel", async () => {
    const e = await respond(ctx("error"), () => [1], () => []);
    expect(e.data).toBeNull();
    expect(e.error).toMatchObject({ kind: "unavailable", retryable: true });
    expect(e.provenance.status).toBe("indisponivel");
  });
  it("empty: dado vazio coerente, sem erro", async () => {
    const e = await respond(ctx("empty"), () => [1], () => []);
    expect(e.data).toEqual([]);
    expect(e.error).toBeUndefined();
  });
  it("stale: dado presente, status stale, asOf antigo", async () => {
    const e = await respond(ctx("stale"), () => [1], () => []);
    expect(e.data).toEqual([1]);
    expect(e.provenance.status).toBe("stale");
    expect(new Date(e.provenance.fetchedAt).getTime() - new Date(e.asOf).getTime()).toBe(STALE_AGE_MS);
  });
  it("loading: espera o atraso configurado e devolve ok", async () => {
    const t0 = Date.now();
    const e = await respond(ctx("loading"), () => [1], () => []);
    expect(Date.now() - t0).toBeGreaterThanOrEqual(4);
    expect(e.provenance.status).toBe("demo");
  });
  it("retryable por tipo de erro", () => {
    expect(makeError("timeout").retryable).toBe(true);
    expect(makeError("rate-limited").retryable).toBe(true);
    expect(makeError("not-found").retryable).toBe(false);
    expect(makeError("invalid-schema").retryable).toBe(false);
    expect(makeError("forbidden").retryable).toBe(false);
  });
});

describe("context", () => {
  it("interpreta parâmetros de URL", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(parseCulture("uva")).toBe("uva");
    expect(parseCulture("soja")).toBeUndefined();
    expect(parsePeriod(["30d"])).toBe("30d");
    const c = contextFromSearchParams({ cultura: "manga", periodo: "safra", state: "empty" });
    expect(c).toMatchObject({ culture: "manga", period: "safra", scenario: "empty" });
  });
});
