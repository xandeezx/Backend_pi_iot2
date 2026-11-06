import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef } from "react";
import { describe, expect, it } from "vitest";
import { useFocusTrap } from "./useFocusTrap";

function Box({ active }: { active: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, active);
  return <div><button>antes</button><div ref={ref}><button>a</button><button disabled>desabilitado</button><button>b</button></div><button>depois</button></div>;
}

describe("useFocusTrap", () => {
  it("ativo: Tab no último volta ao primeiro, Shift+Tab no primeiro vai ao último, ignora desabilitados", async () => {
    render(<Box active />);
    screen.getByRole("button", { name: "b" }).focus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "a" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(screen.getByRole("button", { name: "b" })).toHaveFocus();
  });
  it("se o foco está fora da região, Tab o traz para dentro", async () => {
    render(<Box active />);
    screen.getByRole("button", { name: "antes" }).focus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "a" })).toHaveFocus();
  });
  it("inativo: não interfere no Tab normal", async () => {
    render(<Box active={false} />);
    screen.getByRole("button", { name: "b" }).focus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "depois" })).toHaveFocus();
  });
});
