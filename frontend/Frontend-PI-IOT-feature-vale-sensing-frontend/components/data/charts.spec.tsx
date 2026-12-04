import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Legend } from "./Legend";
import { MetricStrip } from "./MetricStrip";
import { Metric } from "./Metric";
import { MultiLineChart, type MultiLineChartProps } from "./MultiLineChart";
import { BarChart } from "./BarChart";
import { WindowTimeline } from "./WindowTimeline";

describe("Legend", () => {
  it("lista itens com rótulo e forma (data-shape), além da cor", () => {
    const { container } = render(<Legend items={[{ label: "Real", tone: "accent", shape: "line" }, { label: "Previsto", tone: "info", shape: "dashed" }, { label: "Evento", tone: "crit", shape: "diamond" }]} />);
    expect(screen.getByRole("list", { name: "Legenda" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect([...container.querySelectorAll(".vs-lg__sw")].map((e) => e.getAttribute("data-shape"))).toEqual(["line", "dashed", "diamond"]);
  });
  it("não renderiza nada sem itens", () => {
    const { container } = render(<Legend items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("MetricStrip", () => {
  it("define --cols e acomoda Metrics", () => {
    const { container } = render(<MetricStrip columns={5}>{[1, 2, 3, 4, 5].map((i) => <Metric key={i} label={`M${i}`} value={`${i}`} tone="var(--vs-ok)" />)}</MetricStrip>);
    expect((container.firstElementChild as HTMLElement).style.getPropertyValue("--cols")).toBe("5");
    expect(container.querySelectorAll(".vs-metric")).toHaveLength(5);
  });
});

const base: MultiLineChartProps = {
  series: [
    { id: "a", label: "Temperatura", tone: "accent", data: [20, 22, null, 25, 26] },
    { id: "b", label: "Referência", tone: "info", data: [18, 19, 20, 21, 22], dashed: true },
  ],
  xLabels: ["D1", "D2", "D3", "D4", "D5"],
  xTicks: ["D1", "D5"],
  domain: [15, 30],
  unit: "°C",
  ariaLabel: "Temperatura por dia",
};

describe("MultiLineChart", () => {
  it("renderiza grupo nomeado, legenda com formas e tabela alternativa", () => {
    const { container } = render(<MultiLineChart {...base} />);
    expect(screen.getByRole("group", { name: /Temperatura por dia/ })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Legenda" })).toBeInTheDocument();
    expect([...container.querySelectorAll(".vs-lg__sw")].map((e) => e.getAttribute("data-shape"))).toEqual(["line", "dashed"]);
    const t = screen.getByRole("table");
    expect(within(t).getAllByRole("row")).toHaveLength(6);
    expect(within(t).getByText("sem dado")).toBeInTheDocument();
  });

  it("teclado: setas/Home/End/Esc controlam o tooltip; séries nulas são omitidas", async () => {
    render(<MultiLineChart {...base} />);
    const plot = screen.getByRole("group", { name: /Temperatura por dia/ });
    await userEvent.tab();
    expect(plot).toHaveFocus();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    await userEvent.keyboard("{ArrowLeft}"); // parte do último (D5) -> D4
    expect(screen.getByRole("status")).toHaveTextContent("D4");
    expect(screen.getByRole("status")).toHaveTextContent("25 °C");
    expect(screen.getByRole("status")).toHaveTextContent("21 °C");
    await userEvent.keyboard("{ArrowLeft}"); // D3: série a é nula
    const tip = screen.getByRole("status");
    expect(tip).toHaveTextContent("D3");
    expect(tip).not.toHaveTextContent("Temperatura");
    expect(tip).toHaveTextContent("Referência");
    await userEvent.keyboard("{Home}");
    expect(screen.getByRole("status")).toHaveTextContent("D1");
    await userEvent.keyboard("{End}");
    expect(screen.getByRole("status")).toHaveTextContent("D5");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("anomalias: losango com rótulo acessível e legenda", () => {
    render(<MultiLineChart {...base} anomalies={[{ seriesId: "a", index: 3, label: "Pico de calor" }]} />);
    expect(screen.getByRole("img", { name: "Ocorrência: Pico de calor" })).toBeInTheDocument();
    expect(screen.getByText("Ocorrência")).toBeInTheDocument();
  });

  it("projeção demonstrativa: faixa rotulada", () => {
    render(<MultiLineChart {...base} forecastFromIndex={3} />);
    expect(screen.getAllByText("projeção demonstrativa").length).toBeGreaterThan(0);
  });

  it("estados: vazio (domínio inválido), carregando e erro com retry", async () => {
    const { rerender } = render(<MultiLineChart {...base} domain={[NaN, 10]} />);
    expect(screen.getByRole("status")).toHaveTextContent("Nenhum dado disponível");
    rerender(<MultiLineChart {...base} domain={[30, 10]} />);
    expect(screen.getByRole("status")).toHaveTextContent("Nenhum dado disponível");
    rerender(<MultiLineChart {...base} state="loading" />);
    expect(screen.getByRole("status", { name: "Carregando dados" })).toBeInTheDocument();
    const onRetry = vi.fn();
    rerender(<MultiLineChart {...base} state="error" onRetry={onRetry} />);
    await userEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(onRetry).toHaveBeenCalled();
  });

  it("entradas inválidas nunca geram NaN/Infinity no HTML", async () => {
    const bad: MultiLineChartProps[] = [
      { ...base, series: [{ id: "a", label: "A", tone: "ok", data: [NaN, Infinity, null, -Infinity, 5] }] },
      { ...base, series: [{ id: "a", label: "A", tone: "ok", data: [7] }], xLabels: [] },
      { ...base, series: [{ id: "a", label: "A", tone: "ok", data: [] }] },
      { ...base, series: [], xLabels: [] },
      { ...base, domain: [5, 5] },
      { ...base, domain: [Infinity, 1] },
      { ...base, band: [NaN, 3], threshold: NaN, forecastFromIndex: 99, anomalies: [{ seriesId: "zz", index: 0, label: "x" }, { seriesId: "a", index: 2, label: "y" }], yTicks: [{ value: NaN, label: "?" }] },
      { ...base, forecastFromIndex: 0, domain: [20, 26] },
    ];
    for (const props of bad) {
      const { container, unmount } = render(<MultiLineChart {...props} />);
      const plot = container.querySelector(".vs-vchart__plot");
      if (plot) { await userEvent.click(plot); await userEvent.hover(plot); }
      expect(container.innerHTML).not.toMatch(/NaN|Infinity|undefined/);
      unmount();
    }
  });

  it("série de 1 ponto não quebra e mostra o ponto", () => {
    const { container } = render(<MultiLineChart {...base} series={[{ id: "a", label: "A", tone: "ok", data: [22] }]} xLabels={["Hoje"]} />);
    expect(container.querySelector(".vs-vchart__pt")).toBeInTheDocument();
  });
});

describe("BarChart", () => {
  const props = {
    series: [{ id: "m", label: "Manga", tone: "accent" as const }, { id: "u", label: "Uva", tone: "info" as const }],
    items: [
      { id: "eu", label: "Europa", values: [{ seriesId: "m", value: 12.5 }, { seriesId: "u", value: 8 }] },
      { id: "us", label: "EUA", values: [{ seriesId: "m", value: null }, { seriesId: "u", value: 4 }] },
    ],
    unit: "t",
    ariaLabel: "Exportação por destino",
  };
  it("mostra valores em texto, 'sem dado' para null e tabela alternativa equivalente", () => {
    const { container } = render(<BarChart {...props} />);
    expect(screen.getAllByText("12,5 t").length).toBeGreaterThan(0);
    const t = screen.getByRole("table", { name: "Exportação por destino" });
    expect(within(t).getByRole("row", { name: /Europa/ })).toHaveTextContent("12,5 t");
    expect(within(t).getByRole("row", { name: /EUA/ })).toHaveTextContent("sem dado");
    expect(container.innerHTML).not.toMatch(/NaN|undefined/);
    expect(screen.getByRole("list", { name: "Legenda" })).toBeInTheDocument();
  });
  it("showValues=false oculta valores no desenho mas a tabela os mantém", () => {
    render(<BarChart {...props} showValues={false} orientation="vertical" />);
    expect(screen.getAllByText("12,5 t")).toHaveLength(1); // só na tabela
  });
  it("estados vazio e erro", () => {
    const { rerender } = render(<BarChart {...props} items={[]} />);
    expect(screen.getByRole("status")).toHaveTextContent("Nenhum dado");
    rerender(<BarChart {...props} state="error" />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    rerender(<BarChart {...props} items={[{ id: "x", label: "X", values: [{ seriesId: "m", value: NaN }] }]} />);
    expect(screen.getByRole("status")).toHaveTextContent("Nenhum dado");
  });
});

describe("WindowTimeline", () => {
  const days = [
    { date: "2025-05-10", label: "10/05", state: "favoravel" as const },
    { date: "2025-05-11", label: "11/05", state: "atencao" as const },
    { date: "2025-05-12", label: "12/05", state: "desfavoravel" as const },
    { date: "2025-05-13", label: "13/05", state: "sem-dado" as const },
  ];
  it("cada dia tem ícone + texto; legenda tem forma/ícone e texto; janela marcada; aviso demo", () => {
    const { container } = render(<WindowTimeline days={days} windowStart="2025-05-11" windowEnd="2025-05-12" ariaLabel="Dias de colheita" />);
    expect(screen.getByRole("region", { name: "Dias de colheita" })).toHaveAttribute("tabindex", "0");
    const items = within(screen.getByRole("region", { name: "Dias de colheita" })).getAllByRole("listitem");
    expect(items.map((i) => i.querySelector(".vs-wt__icon")?.textContent)).toEqual(["✓", "!", "✕", "–"]);
    expect(items[1]).toHaveAttribute("title", "11/05: Atenção (dentro da janela)");
    expect(items[1]).toHaveAttribute("data-window", "true");
    expect(items[0]).not.toHaveAttribute("data-window");
    expect(container.textContent).toContain("Janela: 11/05/2025 a 12/05/2025");
    expect(container.textContent).toContain("Exemplo ilustrativo — não é recomendação agrícola");
    expect(screen.getByText("Demonstração")).toBeInTheDocument();
    const lg = screen.getByRole("list", { name: "Legenda dos dias" });
    expect(lg).toHaveTextContent("Favorável");
    expect(lg).toHaveTextContent("✓");
    expect(lg).toHaveTextContent("Desfavorável");
  });
  it("demo=false oculta aviso e sem janela não marca dias", () => {
    const { container } = render(<WindowTimeline days={days} demo={false} ariaLabel="x" />);
    expect(container.textContent).not.toContain("Exemplo ilustrativo");
    expect(container.querySelector("[data-window]")).toBeNull();
  });
});

describe("MultiLineChart — escala do eixo Y", () => {
  it("sem yTicks mostra mínimo, meio e máximo do domínio", () => {
    const { container } = render(<MultiLineChart ariaLabel="g" series={[{ id: "a", label: "A", tone: "accent", data: [1, 2, 3] }]} xLabels={["a", "b", "c"]} domain={[10, 30]} unit="°C" />);
    const labels = Array.from(container.querySelectorAll(".vs-vchart__yaxis span")).map((s) => s.textContent);
    expect(labels).toEqual(["10", "20", "30"]);
  });
  it("com yTicks informados usa os informados", () => {
    const { container } = render(<MultiLineChart ariaLabel="g" series={[{ id: "a", label: "A", tone: "accent", data: [1, 2, 3] }]} xLabels={["a", "b", "c"]} domain={[10, 30]} unit="°C" yTicks={[{ value: 15, label: "15°" }]} />);
    expect(Array.from(container.querySelectorAll(".vs-vchart__yaxis span")).map((s) => s.textContent)).toEqual(["15°"]);
  });
});
