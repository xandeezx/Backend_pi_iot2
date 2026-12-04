import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
vi.mock("@/components/shell/PageHeader", () => ({ PageHeader: ({ title }: { title: string }) => <h1>{title}</h1> }));
import { RouteLoading } from "./RouteLoading";

describe("RouteLoading (Produtor)", () => {
  it("mostra texto visível, esqueleto acessível e um único h1", () => {
    render(<RouteLoading title="Clima" subtitle="x" />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Clima");
    expect(screen.getByText("Carregando informações...")).toBeVisible();
    expect(screen.getAllByLabelText("Carregando dados").length).toBeGreaterThan(0);
  });
});
