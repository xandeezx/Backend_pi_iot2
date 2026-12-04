import { describe, expect, it, vi } from "vitest";

const nf = vi.hoisted(() => vi.fn(() => { throw new Error("NEXT_NOT_FOUND"); }));
vi.mock("next/navigation", () => ({ notFound: nf }));

import DeviceLayout from "./layout";

describe("/admin/dispositivos/[id] layout (404 real)", () => {
  it("id inexistente chama notFound() antes do limite de Suspense", async () => {
    await expect(DeviceLayout({ children: null, params: Promise.resolve({ id: "XYZ" }) })).rejects.toThrow("NEXT_NOT_FOUND");
    expect(nf).toHaveBeenCalled();
  });
  it("id existente renderiza os filhos sem notFound()", async () => {
    nf.mockClear();
    const child = "conteudo";
    await expect(DeviceLayout({ children: child, params: Promise.resolve({ id: "ESP32-003" }) })).resolves.toBe(child);
    expect(nf).not.toHaveBeenCalled();
  });
});
