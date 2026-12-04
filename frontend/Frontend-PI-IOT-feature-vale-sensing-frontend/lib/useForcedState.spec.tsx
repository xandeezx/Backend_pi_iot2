import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useForcedState } from "./useForcedState";

afterEach(() => window.history.replaceState(null, "", "/"));

describe("useForcedState (QA)", () => {
  it.each(["loading", "error", "empty"])("lê ?state=%s da URL", (s) => {
    window.history.replaceState(null, "", `/x?state=${s}`);
    const { result } = renderHook(() => useForcedState());
    expect(result.current[0]).toBe(s);
  });
  it("valor desconhecido ou ausente vira null", () => {
    window.history.replaceState(null, "", "/x?state=stale");
    expect(renderHook(() => useForcedState()).result.current[0]).toBeNull();
    window.history.replaceState(null, "", "/x");
    expect(renderHook(() => useForcedState()).result.current[0]).toBeNull();
  });
  it("clear() remove o parâmetro da URL, mantém os demais e atualiza o estado", () => {
    window.history.replaceState(null, "", "/x?a=1&state=error");
    const { result } = renderHook(() => useForcedState());
    expect(result.current[0]).toBe("error");
    act(() => result.current[1]());
    expect(result.current[0]).toBeNull();
    expect(window.location.search).toBe("?a=1");
  });
});
